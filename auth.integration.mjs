import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('migrations/0001.sql','utf8'))
const DB={prepare(sql){return {bind(...args){let stmt=db.prepare(sql);return {first:()=>stmt.get(...args),run:()=>stmt.run(...args),all:()=>({results:stmt.all(...args)})}}}}}
import {auth} from './workers/auth.ts'
db.exec(readFileSync('migrations/0002.sql','utf8'))
db.exec(readFileSync('migrations/0005.sql','utf8'))
DB.batch=xs=>xs.map(x=>x.run())
const env={DB,GOOGLE_CLIENT_ID:'test',GOOGLE_CLIENT_SECRET:'test'}
const origin='https://enigma-dev.enigma-lab-47262174.workers.dev'
let cookie='agent='+crypto.randomUUID()
db.prepare('INSERT INTO runs VALUES (?,?,?,?,?,?)').run(cookie.slice(6),'2026-12-22','{}',3,900,1000)
const call=(path,body)=>auth.request(origin+path,{headers:{cookie,origin,'x-game':'1'},body,method:body==null?'GET':'POST'},env)
const start=await call('/google')
const url=new URL(start.headers.get('location'))
assert.equal(url.searchParams.get('code_challenge_method'),'S256')
cookie=start.headers.getSetCookie()[0].split(';')[0]
assert.match((await call('/callback/google?state=bad&code=x')).headers.get('location'),/login=failed&reason=state&ref=[a-f0-9]{8}/)
const {SignJWT,generateKeyPair,exportJWK}=await import('jose')
const keys=await generateKeyPair('RS256')
const jwk={...await exportJWK(keys.publicKey),kid:'fixture',alg:'RS256'}
const sign=(nonce,aud='test',verified=true)=>new SignJWT({nonce,email_verified:verified})
.setProtectedHeader({kid:'fixture',alg:'RS256'}).setSubject('123').setIssuer('https://accounts.google.com')
.setAudience(aud).setIssuedAt().setExpirationTime('5m').sign(keys.privateKey)
let token=await sign(url.searchParams.get('nonce'))
globalThis.fetch=async r=>Response.json(String(r.url||r).includes('/certs')?{keys:[jwk]}:{id_token:token,token_type:'Bearer',access_token:'unused'})
const path='/callback/google?code=test&state='+url.searchParams.get('state')
const cb=await call(path)
assert.equal(cb.headers.get('location'),'/')
assert.match((await call(path)).headers.get('location'),/login=failed&reason=expired&ref=[a-f0-9]{8}/)
cookie=cb.headers.getSetCookie().find(c=>c.startsWith('__Host-enigma=')).split(';')[0]
assert.equal((await (await call('/me')).json()).points,900)
assert.equal(JSON.parse(db.prepare("SELECT state FROM runs WHERE finished=1000").get().state).unranked,1)
assert.equal((await call('/name','Andrija')).status,200)
assert.equal((await (await call('/me')).json()).name,'Andrija')
db.prepare("INSERT INTO profiles VALUES ('u:b','b','Čeda','čeda')").run()
assert.equal((await call('/name',' ČEDA ')).status,409)
await call('/logout','')
assert.equal(await (await call('/me')).json(),null)
console.log('Mock OAuth, migration, username and logout OK')

for(const reason of ['token','nonce','email']){
 const login=await call('/google')
 const params=new URL(login.headers.get('location')).searchParams
 cookie=login.headers.getSetCookie()[0].split(';')[0]
 token=await sign(reason==='nonce'?'wrong':params.get('nonce'),reason==='token'?'other':'test',reason!=='email')
 const res=await call('/callback/google?code=test&state='+params.get('state'))
 assert(res.headers.get('location').includes('reason='+reason))
 assert.equal(db.prepare('SELECT count(*) AS n FROM sessions').get().n,0)
}

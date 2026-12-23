import {Hono,type Context} from 'hono'
import {getCookie,setCookie} from 'hono/cookie'
import {Google,generateState,generateCodeVerifier} from 'arctic'
import {createRemoteJWKSet,jwtVerify,customFetch} from 'jose'
const googleKeys=createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'),{
 [customFetch]:(url,init)=>fetch(url,{...init,redirect:'manual'})
})
type Env={DB:D1Database,GOOGLE_CLIENT_ID:string,GOOGLE_CLIENT_SECRET:string}
const origin='https://enigma-dev.enigma-lab-47262174.workers.dev'
const callback=origin+'/api/auth/callback/google'
const opts={httpOnly:true,secure:true,path:'/',sameSite:'Lax' as const}
const session='__Host-enigma',flow='__Host-login'
const lifetime=30*86400
const google=(e:Env)=>new Google(e.GOOGLE_CLIENT_ID,e.GOOGLE_CLIENT_SECRET,callback)
const digest=async(s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).map(n=>n.toString(16).padStart(2,'0')).join('')
export async function identity(c:Context){
 const token=getCookie(c,session)
 if(!token)return null
 const db:D1Database=c.env.DB
 return db.prepare('SELECT p.id,p.nickname FROM profiles p JOIN sessions s ON s.profile=p.id WHERE s.digest=? AND s.expires>?').bind(await digest(token),Date.now()).first<{id:string,nickname:string}>()
}
export async function player(c:Context){
 const guest=getCookie(c,'agent'); return (await identity(c))?.id||(guest&&/^[a-f0-9-]{36}$/.test(guest)?guest:undefined)
}
export const auth=new Hono<{Bindings:Env}>()
auth.use('*',async(c,next)=>{
 c.header('Cache-Control','no-store')
 c.header('Referrer-Policy','no-referrer')
 if(c.req.method==='POST'&&(c.req.header('origin')!==origin||c.req.header('x-game')!=='1'))return c.text('',403)
 await next()
})
auth.get('/google',async c=>{
 if(!c.env.GOOGLE_CLIENT_SECRET||new URL(c.req.url).origin!==origin)return c.text('Login unavailable',503)
 const state=generateState(),verifier=generateCodeVerifier(),guest=getCookie(c,'agent')
 const url=google(c.env).createAuthorizationURL(state,verifier,['openid','profile','email'])
 url.searchParams.set('nonce',await digest(verifier))
 url.searchParams.set('prompt','select_account')
 await c.env.DB.prepare('INSERT INTO logins VALUES (?,?,?)').bind(state,guest&&/^[a-f0-9-]{36}$/.test(guest)?guest:null,Date.now()+600000).run()
 setCookie(c,flow,state+'.'+verifier,{...opts,maxAge:600})
 console.info('enigma.oauth.start')
 return c.redirect(url.toString())
})
auth.get('/callback/google',async c=>{
 const [state,verifier]=(getCookie(c,flow)||'').split('.'),code=c.req.query('code')
 const fail=(reason:string)=>{
 const ref=crypto.randomUUID().slice(0,8)
 console.warn('enigma.oauth.failed',reason,ref)
 return c.redirect('/?login=failed&reason='+reason+'&ref='+ref)
 }
 if(c.req.query('error'))return fail('denied')
 if(!verifier||!state||state!==c.req.query('state')||!code)return fail('state')
 let stage='storage'
 setCookie(c,flow,'',{...opts,maxAge:0})
 try{
 const db=c.env.DB
 const login=await db.prepare('DELETE FROM logins WHERE state=? AND expires>? RETURNING guest').bind(state,Date.now()).first<{guest:string|null}>()
 if(!login)return fail('expired')
 stage='exchange'
 const tokens=await google(c.env).validateAuthorizationCode(code,verifier)
 stage='token'
 const idToken=tokens.idToken()
 const {payload:info}=await jwtVerify(idToken,googleKeys,{
 algorithms:['RS256'],issuer:['accounts.google.com','https://accounts.google.com'],
 audience:c.env.GOOGLE_CLIENT_ID,requiredClaims:['exp','iat','sub','nonce'],maxTokenAge:'10m',clockTolerance:30
 })
 if(info.nonce!==await digest(verifier))return fail('nonce')
 if(!info.sub||typeof info.sub!=='string')return fail('subject')
 if(info.email_verified!==true)return fail('email')
 stage='storage'
 const uuid=crypto.randomUUID()
 const user=await db.prepare("INSERT INTO profiles(id,subject,nickname,name_key) VALUES (?,?,?,?) ON CONFLICT(subject) DO UPDATE SET subject=excluded.subject RETURNING id").bind('u:'+uuid,info.sub,'Agent-'+uuid.slice(0,13),'agent-'+uuid.slice(0,13)).first<{id:string}>()
 if(!user)throw Error()
 const token=crypto.randomUUID()+crypto.randomUUID()
 const jobs=[db.prepare('INSERT INTO sessions VALUES (?,?,?)').bind(await digest(token),user.id,Date.now()+lifetime*1000)]
 if(login.guest){
 jobs.push(db.prepare(`UPDATE OR IGNORE runs SET player=?,state=CASE WHEN finished IS NULL THEN state ELSE json_set(state,'$.unranked',1) END WHERE player=?`).bind(user.id,login.guest))
 }
 await db.batch(jobs)
 setCookie(c,session,token,{...opts,maxAge:lifetime})
 setCookie(c,'agent','',{...opts,maxAge:0})
 console.info('enigma.oauth.success')
 return c.redirect('/')
 }catch(e){
 if(stage==='token'&&e instanceof Error){
 const code='code' in e?String(e.code):''
 if(['ERR_JWKS_TIMEOUT','ERR_JOSE_GENERIC','ERR_JWKS_NO_MATCHING_KEY'].includes(code)||e.name==='TypeError')return fail('keys')
 }
 return fail(stage)
 }
})
auth.get('/me',async c=>{
 const u=await identity(c)
 if(!u)return c.json(null)
 const stats=await c.env.DB.prepare("SELECT EXISTS(SELECT 1 FROM admins WHERE player=?) admin,count(*) completed,coalesce(sum(score),0) points FROM runs WHERE player=? AND finished IS NOT NULL AND score IS NOT NULL AND game NOT LIKE '%practice'").bind(u.id,u.id).first()
 return c.json({name:u.nickname,...stats})
})
auth.post('/name',async c=>{
 const u=await identity(c)
 if(!u)return c.text('',401)
 const name=(await c.req.text()).normalize('NFKC').trim().replace(/ +/g,' ')
 if(!/^[\p{L}\p{N}_ -]{3,24}$/u.test(name))return c.text('',400)
 const saved=await c.env.DB.prepare('UPDATE OR IGNORE profiles SET nickname=?,name_key=? WHERE id=? RETURNING id').bind(name,name.toUpperCase().toLowerCase(),u.id).first()
 if(!saved)return c.text('taken',409)
 return c.json(true)
})
auth.post('/logout',async c=>{
 await c.env.DB.prepare('DELETE FROM sessions WHERE digest=?').bind(await digest(getCookie(c,session)||'')).run()
 setCookie(c,session,'',{...opts,maxAge:0})
 return c.json(true)
})

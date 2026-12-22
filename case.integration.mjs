import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {month} from './workers/month.ts'
import {puzzle,dossier} from './packages/case.ts'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('migrations/0001.sql','utf8'))
const DB={prepare(sql){return {bind(...args){let stmt=db.prepare(sql);return {first:()=>Object.values(stmt.get(...args)??{})[0],run:()=>stmt.run(...args),all:()=>({results:stmt.all(...args)})}}}}}
let cookie=''
async function play(body,code=200){
 const response=await month.request('/',{method:'POST',body:JSON.stringify(body),headers:{'x-game':'1',cookie}},{DB})
 cookie=response.headers.get('set-cookie')?.split(';')[0]??cookie
 assert.equal(response.status,code)
 if(code===200)return response.json()
}
let today='2026-12-22'
const RealDate=Date
globalThis.Date=class extends RealDate{constructor(...args){super(...(args.length?args:[today+'T12:00:00Z']))}}
await play({i:23},400)
await play({i:0,value:'0000'},403)
const first=await play({i:1})
assert.equal(first.pieces.filter(Boolean).length,0)
const seed=db.prepare("select seed from missions where day='case-2026-12'").get().seed
today='2026-12-31'
for(let i=1;i<=31;i++){
 const r=await play({i,value:puzzle(seed,i).answer})
 assert.equal(r.pieces.filter(Boolean).length,i)
}
const {answer,ending}=dossier('2026-12',seed)
assert.equal((await play({i:0,value:'xxxx'})).ending,null)
assert.equal((await play({i:0,value:answer})).ending,ending)
today='2027-01-01'
assert.equal((await play({m:'2026-12',i:0})).ending,ending)
assert.equal((await play({})).available,1)
console.log('OK: complete case, rollover and archive')

import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {month} from './workers/month.ts'
import {puzzle,dossier} from './packages/case.ts'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('migrations/0001.sql','utf8'))
db.exec(readFileSync('migrations/0007.sql','utf8'))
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
const {episode,validScript,originals}=await import('./packages/seasons.ts')
assert(originals.every(validScript))
for(const m of ['2027-01','2027-02','2027-04','2028-02']){
 const length=new RealDate(Date.UTC(+m.slice(0,4),+m.slice(5),0)).getUTCDate()
 today=m+'-'+length
 const file=await play({m,i:1})
 assert.equal(file.available,length)
 assert(!file.ending)
 const n=db.prepare("select seed from missions where day=?").get('case-'+m).seed
 const d=episode(m,n)
 assert.equal(file.title,d.title)
 for(let i=1;i<=length;i++){
 const p=puzzle(n,i,false,true)
 assert.equal(p.answer,puzzle(n,i,true,true).answer)
 if(i===length)await play({m,i:0,value:d.answer},403)
 const r=await play({m,i,value:p.answer})
 assert.equal(r.pieces[i-1],d.pieces[i-1])
 }
 for(const en of [false,true]){
 const set=episode(m,n,en)
 const solved=set.labels.map((label,k)=>{
 const candidates=set.groups[k].map((_,i)=>i)
 for(const item of set.pieces.filter(x=>x.startsWith(label+' — '))){
 const [,options]=item.split(' · ')
 const match=options.split(' / ')
 for(const pos of [...candidates])if(match.includes(set.groups[k][pos])===(match.length===1))candidates.splice(candidates.indexOf(pos),1)
 }
 assert.equal(candidates.length,1)
 return candidates[0]
 }).join('')
 assert.equal(solved,d.answer)
 assert.equal((await play({m,i:0,value:solved,en})).ending,set.ending)
 }
}
console.log('28–31 day investigations, English and Serbian, archive and finale OK')

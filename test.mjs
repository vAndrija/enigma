import {day,mission,start,view,advance,score} from './packages/engine.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
test('Belgrade cutoff',()=>assert.equal(day(new Date('2026-12-21T23:01Z')),'2026-12-22'))
test('1000 missions, both languages',()=>{
 const names=new Set()
 for(let seed=0;seed<1000;seed++){
 const r=start(), ps=mission(seed)
 assert.equal(new Set(ps.map(p=>p.name)).size,5)
 assert.deepEqual(ps.map(p=>p.answer),mission(seed,true).map(p=>p.answer))
 for(const p of ps){
 names.add(p.name)
 assert(!('answer' in view(r,seed,true).p))
 advance(r,seed,p.answer)
 }
 assert.equal(score(r),1000);assert(r.finished)
 }
 assert.equal(names.size,16)
})
test('penalties',()=>{let r=start(); for(const v of ['hint','hint','999999',mission(1)[0].answer])advance(r,1,v);assert.equal(score(r),140)})
import {expert} from './packages/expert.ts'
import {trains,cargo,pins} from './packages/templates.ts'
function perm(s,k){
 return k?[...s].flatMap(x=>perm(s.replace(x,''),k-1).map(v=>x+v)):['']
}
test('each expert template has exactly one solution',()=>{
 for(const rows of trains)assert.deepEqual(perm('01234',5).filter(s=>rows.every(([a,b,k])=>{
 const d=s.indexOf(b+'')-s.indexOf(a+'')
 return [d>0,d===1,Math.abs(d)===2,Math.abs(d)>1,Math.abs(d)===3][k]
 })),['01234'])
 for(const rows of cargo)assert.deepEqual(perm('0123456',3).filter(s=>s[0]<s[1]&&s[1]<s[2]&&rows.every(row=>row.slice(0,3).filter(i=>s.includes(i)).length===row[3])),['012'])
 for(const rows of pins)assert.deepEqual(perm('012345',4).filter(s=>rows.every(row=>{
 const exact=row.slice(0,4).filter((v,i)=>+s[i]===v).length
 return exact===row[4]&&row.slice(0,4).filter(v=>s.includes(v)).length===exact+row[5]
 })),['0123'])
})
test('all 512 switch combinations are distinct',()=>{
 const seen=new Set()
 for(let i=0;i<512;i++){
 let v=0
 ;[11,23,38,89,186,308,200,464,416].forEach((flip,j)=>{if(i&(1<<j))v^=flip})
 seen.add(v)
 }
 assert.equal(seen.size,512)
})
test('1000 expert games',()=>{
 for(let i=0;i<1000;i++){
 const r=start()
 for(const p of expert(i)){
 assert.equal(view(r,i,true,true).p.data,expert(i,true)[r.step].data)
 advance(r,i,p.answer,true)
 }
 assert.equal(score(r),1000)
 }
})
import {rail,valid} from './packages/rail.ts'
test('365 unique-solution night puzzles',()=>{
 for(let i=0;i<365;i++){
 const {solution,stops,count}=rail(new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10))
 assert.equal(count,1)
 assert.equal(solution.length,25)
 assert(valid(solution,stops))
 assert(!valid([0,24],stops))
 }
})

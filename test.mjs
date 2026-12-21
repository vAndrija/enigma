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

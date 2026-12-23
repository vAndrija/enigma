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
import {calendar,dossier,puzzle,days} from './packages/case.ts'
test('month gates and leap day',()=>{
 assert.equal(calendar('2026-12','2026-12-22'),22)
 assert.equal(calendar('2027-01','2026-12-31'),0)
 assert.equal(calendar('2026-12','2027-01-01'),31)
 assert.equal(days('2028-02'),29)
})
test('reconstruct all monthly reports from their evidence',()=>{
 for (const m of ['2026-12','2027-02','2027-04','2028-02']){
 for(let seed=0;seed<100;seed++){
 const d=dossier(m,seed)
 const digits=[16,33,45,78].map(rpm=>d.pieces.filter(x=>x.includes(rpm+' RPM')).reduce((a,x)=>a+Number(x.match(/RPM.*?(\d)/)[1]),0)%4)
 assert.equal(digits.join(''),d.answer)
 assert.equal(d.answer,dossier(m,seed,true).answer)
 assert(d.pieces.every(x=>x&&!x.includes('undefined')))
 }}
})
test('daily cases and unique radio settings',()=>{
 for(let i=1;i<=310;i++){
 const p=puzzle(i,i)
 assert.equal(p.answer,puzzle(i,i,true).answer)
 if(!p.kind)assert.equal(Array.from({length:90},(_,i)=>90+i).filter(v=>[7,11,5].every(d=>v%d===+p.answer%d)).length,1)
 }
})

import {stages as byLevel} from './packages/engine.ts'
test('four tiers, localized stages, full playthrough and hint limits',()=>{
 for(const level of ['easy','medium','hard','nightmare']){
 const strict=level==='hard'||level==='nightmare'
 for(let seed=0;seed<500;seed++){
 const r=start(), ps=byLevel(seed,false,level)
 assert.equal(ps.length,5)
 assert.deepEqual(ps.map(p=>p.answer),byLevel(seed,true,level).map(p=>p.answer))
 if(level==='nightmare')assert.throws(()=>advance(r,seed,'hint',strict,level))
 for(const p of ps){
 assert(!('answer' in view(r,seed,false,strict,level).p))
 advance(r,seed,p.answer,strict,level)
 }
 assert.ok(r.finished)
 }
 }
})

import {bonus,bands} from './packages/timing.ts'
test('time bands, cutoffs and penalties',()=>{
 for(const l of ['easy','medium','hard','nightmare']){
 const list=bands(l)
 list.forEach(({limit,points},i)=>{
 assert.equal(bonus(l,limit),points)
 assert.equal(bonus(l,limit+1),list[i+1]?.points??0)
 })
 const r={...start(),step:5,started:100,finished:60100,hints:[2],mistakes:2}
 assert.equal(view(r,1,false,false,l).score,1430)
 assert.equal(view({...r,finished:undefined},1,false,false,l).score,930)
 }
})

import {scenes,ids,challenge,seasonDay} from './packages/season100.ts'
test('100 days, 12 modes and distinct solvable question formats',()=>{
 assert.equal(scenes.length,100)
 assert.equal(new Set(scenes).size,100)
 assert.equal(seasonDay('2026-12-22'),1)
 assert.equal(seasonDay('2027-03-31'),100)
 assert.equal(ids.length,12)
 assert.ok(!ids.includes('escape'))
 for(const id of ids){
 const qs=scenes.map((_,i)=>challenge(id,i+1))
 assert.equal(new Set(qs.map(q=>q.question)).size,100)
 for(const q of qs){assert.match(q.answer,/^\d{1,8}$/);assert(q.why)}
 }
})

test('creative runs, cards, translations, final and switchboard',()=>{
 for(const level of ['easy','medium','hard','nightmare']){
 const hard=['hard','nightmare'].includes(level)
 for(let seed=0;seed<300;seed++){
 const r={...start(),creative:true}
 const deck=byLevel(seed,false,level,true)
 assert.deepEqual(deck.map(p=>p.answer),byLevel(seed,true,level,true).map(p=>p.answer))
 assert.equal(deck.filter(p=>p.options).length,hard?3:4)
 assert.equal(new Set(deck.map(p=>p.name)).size,5)
 for(const p of deck){
 const item=view(r,seed,false,hard,level).p
 assert(!('answer' in item))
 if(p.options){
 assert.equal(p.take,p.answer.length)
 assert.equal(p.options.length,new Set(p.options).size)
 assert([...p.answer].every(i=>p.options[+i-1]))
 }
 advance(r,seed,p.answer,hard,level)
 }
 assert(r.finished)
 }
 }
})

import {puzzle as arcadePuzzle,matches,titles} from './packages/arcade.ts'
test('24 collections × 10 distinct puzzles, hints, selection and lock',()=>{
 assert.equal(titles.length,24)
 titles.forEach((_,id)=>{
 const seen=new Set()
 for(let level=1;level<=10;level++){
 const p=arcadePuzzle(id,level)
 seen.add(JSON.stringify([p.data,p.options]))
 assert(p.keys.length&&p.hint&&p.keys.every(i=>i>=0&&i<p.options.length))
 assert.deepEqual(p.keys,arcadePuzzle(id,level,true).keys)
 if(!p.cols)assert.equal(p.options.length,new Set(p.options).size)
 assert(matches(p,p.keys))
 assert(!matches(p,p.keys.slice(1)))
 if(p.keys.length>1)assert.equal(matches(p,[...p.keys].reverse()),p.unordered)
 }
 assert.equal(seen.size,10,titles[id])
 assert.throws(()=>arcadePuzzle(id,11))
 })
})

import {workshop,move,cleared} from './packages/workshop.ts'
test('Workshop: six games, 60 distinct playable layouts and level cap',()=>{
 for(let kind=0;kind<6;kind++){
 const seen=new Set()
 for(let level=1;level<=10;level++){
 const g=workshop(kind,level)
 let state=g.initial
 seen.add(state.join(','))
 assert(!cleared(g,state))
 for(const key of g.solution){
 const next=move(g,state,key)
 assert.notEqual(next,state)
 state=next
 if(cleared(g,state))break
 }
 assert(cleared(g,state))
 }
 assert.equal(seen.size,10)
 assert.throws(()=>workshop(kind,11))
 }
})

import {ekavica} from './packages/ekavica.ts'
import {readdirSync,readFileSync} from 'node:fs'
test('Serbian site copy stays Ekavian',()=>{
 assert.equal(ekavica('Sljedeći mjesec • VRIJEME | Time'), 'Sledeći mesec • VREME | Time')
 for(const dir of ['apps','packages','workers']){
  for(const name of readdirSync(dir)){
   if(name==='ekavica.ts')continue
   const file=dir+'/'+name
   const copy=readFileSync(file,'utf8').replaceAll('\\n',' ')
   assert.ok(copy===ekavica(copy),file+' mora da koristi ekavicu')
  }
 }
})

import {schedule,editionFor} from './packages/rotation.ts'
import {textCase} from './packages/cases500.ts'
import {voices} from './packages/voices.ts'
test('Night Train rotation, localized cases and dated answers',()=>{
 assert.equal(editionFor('2026-12-23'),undefined)
 assert.equal(editionFor('2026-12-24'),0)
 assert.equal(voices.length,100)
 assert(voices.every(v=>v.length===4&&v.every(Boolean)))
 for(const level of ['easy','hard']){
 const hard=level==='hard'
 const seen=[new Set(),new Set()], types=new Set()
 for(let day=0;day<500;day++){
 const window=Array.from({length:11},(_,i)=>schedule(day-day%11+i,hard)).flat()
 assert.equal(new Set(Array.from({length:10},(_,i)=>schedule(day+i,hard)).flat()).size,30)
 assert.equal(new Set(window).size,33)
 const seed=Math.imul(day+3,3735928559)>>>0
 const r={...start(),creative:true,edition:day}
 const deck=byLevel(seed,false,level,true,day)
 assert.equal(deck.length,5)
 assert.equal(new Set(deck.map(p=>p.name)).size,5)
 const english=byLevel(seed,true,level,true,day)
 assert.deepEqual(deck.map(p=>p.answer),english.map(p=>p.answer))
 for(const lang of [0,1]){
 const q=textCase((day+(hard?251:0))%500,!!lang,hard,seed)
 seen[lang].add(q.task+'|'+q.data)
 assert((lang?english:deck).some(p=>p.data===q.data&&p.task===q.task))
 }
 for(const [j,p] of deck.entries()){
 if(j<4)types.add(p.name)
 assert.match(p.answer,/^\d{1,24}$/)
 assert(!JSON.stringify(p).includes('undefined'))
 if(p.options){
 const sel=p.answer.match(p.cols?/\d{2}/g:/\d/g)
 assert.equal(sel.length,new Set(sel).size)
 assert.equal(p.answer.length,p.take)
 assert(sel.every(x=>p.options[Number(x)-1]))
 if(p.cols)assert.equal(p.cols*p.cols,p.options.length)
 else assert.equal(new Set(p.options).size,p.options.length)
 if(p.unordered)assert.deepEqual(sel,sel.slice().sort())
 }else if(p.board){
 const lit=[...p.data].map(Number)
 for(const key of p.answer){
 const a=Number(key)-1
 for(let i=0;i<9;i++)if(Math.abs(i%3-a%3)+Math.abs(Math.floor(i/3)-Math.floor(a/3))<=1)lit[i]^=1
 }
 assert(lit.every(v=>!v))
 }else assert.equal(j,4)
 const payload=view(r,seed,true,hard,level)
 assert(!('answer' in payload.p))
 assert.equal(payload.p.name,english[j].name)
 advance(r,seed,p.answer,hard,level)
 }
 assert(r.finished)
 }
 assert.equal(types.size,54)
 assert.deepEqual(seen.map(x=>x.size),[500,500])
 }
})
test('Missing locale defaults to Serbian for duels and every story format',()=>{
 for(let i=0;i<25;i++){
 const r={...start(),creative:true,edition:i}
 assert.deepEqual(view(r,17,undefined).p,view(r,17,false).p)
 }
})

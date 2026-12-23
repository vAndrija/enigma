import {mysteries} from './packages/mysteries.ts'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {hub} from './workers/hub.ts'
import {files,solution} from './workers/files.ts'
import {career} from './packages/career.ts'
const db=new DatabaseSync(':memory:')
for (const i of [1,2,3])db.exec(readFileSync('migrations/000'+i+'.sql','utf8'))
const DB={prepare(sql){return {bind(...args){const stmt=db.prepare(sql);return {first:k=>k?stmt.get(...args)?.[k]:stmt.get(...args),run:()=>({meta:stmt.run(...args)}),all:()=>({results:stmt.all(...args)})}}}}}
const origin='https://example.com'
async function call(service,who,data,path='/'){
 const res=await service.request(origin+path,{headers:{origin,cookie:'__Host-enigma='+who,'x-game':'1'},method:data?'POST':'GET',body:data?JSON.stringify(data):undefined},{DB})
 assert.equal(res.status,200)
 return res.json()
}
for(const who of ['one','two']){
 const hash=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(who))).toString('hex')
 db.prepare('INSERT INTO profiles VALUES (?,?,?)').run('u:'+who,who,who)
 db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(hash,'u:'+who,Date.now()+1e5)
 assert.equal((await call(hub,who)).xp,0)
}
const target=(await call(hub,'two')).agent.tag
await call(hub,'one',{tag:target})
assert.equal((await call(hub,'one')).friends.length,1)
for(const game of ['hotel','phone','vault','loop','agent','duo']){
 const room='bbccddee',value=solution(game,room)
 for(let i=0;i<2;i++)assert((await call(files,'two',{game,room,value})).solved)
}
assert.equal((await call(hub,'two')).xp,600)
assert.equal((await call(hub,'one',null,'/rank?scope=friends')).length,0)
await call(hub,'two',{avatar:3,listed:true})
assert.equal((await call(hub,'one',null,'/rank?scope=friends'))[0].xp,600)
await call(hub,'one',{tag:target,remove:true})
assert.equal((await call(hub,'one')).friends.length,0)
assert.equal(career(['2026-12-20','expert-2026-12-21'].map(game=>({game,score:1000})),'2026-12-22').streak,2)
console.log('Career, opt-in rankings, friends and unique XP OK')
import {salon} from './workers/salon.ts'
import {room} from './workers/escape.ts'
db.exec(readFileSync('migrations/0004.sql','utf8'))
for(const who of ['three','four','five','six','seven']){
 const hash=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(who))).toString('hex')
 db.prepare('INSERT INTO profiles VALUES (?,?,?)').run('u:'+who,who,who)
 db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(hash,'u:'+who,Date.now()+1e5)
}
const guests=['one','two','three','four']
const party=await call(salon,'one',{action:'new'})
const action=(who,action,vote)=>call(salon,who,{action,room:party.room,vote})
for(const name of guests.slice(1))await action(name,'join')
await action('one','start')
const seats=await Promise.all(guests.map(x=>action(x,'read')))
assert.equal(seats.filter(x=>x.place===null).length,1)
assert(seats.every(x=>x.spy===null))
const spy=seats.findIndex(x=>x.place===null)
let result
for(const [i,name] of guests.entries())result=await action(name,'vote',spy===i?(i+1)%4:spy)
assert(result.winner&&result.finished&&result.spy===spy)
for(let s=0;s<4096;s++){
 const {totals:[x,y,z,w],order,answer}=room(s)
 const a=(x+w-y)/2,c=w-a
 assert.equal(order.map(i=>[a,x-a,c,z-c][i]).join(''),answer)
}
console.log('Party roles, votes and escape puzzles OK')
import {event} from './workers/event.ts'
import {expert} from './packages/expert.ts'
for(const name of guests.slice(0,3)){
 let v=await call(event,name,{})
 const seed=db.prepare('SELECT seed FROM missions WHERE day=?').get('relay-'+v.cycle).seed
 for(let i=0;i<3;i++){
 const value=expert(seed^parseInt(name,16))[[0,1,3][i]].answer
 v=await call(event,name,{value,index:i,cycle:v.cycle})
 assert.equal(v.mine,i+1)
 }
 assert.equal(v.task,null)
 assert.equal(v.pieces.length,3*(1+guests.indexOf(name)))
}
console.log('Shared event gates OK')
import {duel} from './workers/duel.ts'
const challenge=await call(duel,'one',{action:'create',hard:true})
assert.equal(challenge.run,null)
const duelId=challenge.room
const six=[...guests,'five','six']
const status=async(who,action)=>(await duel.request(origin+'/',{headers:{origin,cookie:'__Host-enigma='+who,'x-game':'1'},method:'POST',body:JSON.stringify({action,room:duelId})},{DB})).status
assert.equal(await status('one','begin'),409)
await Promise.all(six.slice(1).map(name=>call(duel,name,{room:duelId,action:'join'})))
assert.equal(await status('seven','join'),403)
assert.equal(await status('two','begin'),403)
const launch=await call(duel,'one',{room:duelId,action:'begin'})
assert.equal(launch.seats.length,6)
assert.equal(await status('one','begin'),409)
await Promise.all(six.map(async name=>{
 let match=await call(duel,name,{room:duelId,action:'read'})
 assert.equal(match.run.started,launch.run.started)
 assert.deepEqual(match.run.p,launch.run.p)
 assert(!('seed' in match.run))
 const seed=JSON.parse(db.prepare('SELECT doc FROM salons WHERE id=?').get('d:'+duelId).doc).seed
 for(const task of mysteries(seed,false,'hard',match.run.edition)){
 match=await call(duel,name,{room:duelId,action:'answer',rev:match.run.rev,value:task.answer})
 }
 assert.equal(match.run.score,1500)
}))
const resultDuel=await call(duel,'one',{room:duelId,action:'read'})
assert(resultDuel.seats.every(x=>x.points===1500))
console.log('Six simultaneous players, shared start, capacity and finish OK')
const again=await call(duel,'three',{action:'create',hard:true})
const act=(who,action)=>call(duel,who,{room:again.room,action})
await act('two','join')
await act('one','join')
await act('three','leave')
assert.equal((await act('two','read')).host,true)
assert((await act('two','begin')).run)
const histories=db.prepare("SELECT doc FROM salons WHERE id LIKE 'recent:%'").all().map(r=>JSON.parse(r.doc))
assert.equal(histories.filter(h=>h.length===2).length,2)
await act('one','leave')
assert.equal((await act('one','read')).run,null)
assert.equal((await act('two','read')).seats.filter(s=>s.out).length,1)
console.log('Host transfer, recent rounds and withdrawal OK')
const crowd=Array.from({length:31},(_,i)=>'racer'+i)
for(const who of crowd){
 const hash=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(who))).toString('hex')
 db.prepare('INSERT INTO profiles VALUES (?,?,?)').run('u:'+who,who,who)
 db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(hash,'u:'+who,Date.now()+86400000)
}
const arena=await call(duel,crowd[0],{action:'create',mode:'survival',level:'easy'})
const raceCall=(i,action,value,rev=1)=>call(duel,crowd[i],{room:arena.room,action,rev,value})
await Promise.all(crowd.slice(1,30).map((_,i)=>raceCall(i+1,'join')))
await assert.rejects(raceCall(30,'join'),/403/)
let running=await raceCall(0,'begin')
assert.equal(running.seats.length,30)
assert.equal(running.run.p.answer,undefined)
const stored=JSON.parse(db.prepare('SELECT doc FROM salons WHERE id=?').get('d:'+arena.room).doc)
const solution1=mysteries(stored.seed,false,'easy',stored.edition)[0].answer
const real=Date.now
let clock=real()
Date.now=()=>clock
const leader=await raceCall(0,'answer',solution1)
assert.equal(leader.race.until,clock+10000)
assert.equal(leader.run,null)
clock+=1000
await Promise.all(crowd.slice(1,30).map((_,i)=>raceCall(i+1,'answer',i===0?solution1:'999999999999')))
running=await raceCall(0,'read')
assert.equal(running.seats[0].hp,1000)
assert.equal(running.seats[1].hp,950)
assert.equal(running.seats[2].hp,760)
assert(running.race.break)
clock+=5000
running=await raceCall(1,'answer',solution1)
assert.equal(running.run.rev,2)
assert.equal(running.seats[1].answered,false)
for(let round=2;round<=4;round++){
 const answer=mysteries(stored.seed,false,'easy',stored.edition)[round-1].answer
 await raceCall(0,'answer',answer,round)
 clock+=11000
 running=await raceCall(2,'read')
 clock+=5000
 await raceCall(0,'read')
}
assert.equal(running.seats[2].hp,0)
assert.equal((await raceCall(2,'answer','1',5)).run,null)
await raceCall(1,'leave')
running=await raceCall(0,'read')
assert(running.race.done)
assert.equal(running.seats.filter(s=>s.hp).length,1)
Date.now=real
console.log('30-player survival, cutoff, deadline, scoring, spectating and victory OK')

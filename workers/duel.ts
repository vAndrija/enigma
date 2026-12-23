import {chooseRound,signature} from '../packages/variety.ts'
import {bonus} from '../packages/timing.ts'
import {levelOf,type Level} from '../packages/levels.ts'
import {notify} from './live.ts'
import {Hono} from 'hono'
import {identity} from './auth.ts'
import {advance,start,view,score,type Run} from '../packages/engine.ts'
type Seat={id:string,name:string,out?:boolean,run?:Run}
type Match={phase?:"waiting"|"playing",edition?:number,creative?:boolean,level?:Level,seed:number,hard:boolean,seats:Seat[]}
export const duel=new Hono<{Bindings:{DB:D1Database}}>()
duel.post('/',async c=>{
 if(c.req.header('x-game')!=='1'||c.req.header('origin')!==new URL(c.req.url).origin)return c.text('',403)
 const u=await identity(c)
 if(!u)return c.text('',401)
 const {action,room,level,hard,value,rev,en}=await c.req.json() as {level?:string,action:string,room:string,hard:boolean,value:string,rev:number,en:boolean}
 const db=c.env.DB,seat:Seat={id:u.id,name:u.nickname}
 for(let attempt=0;attempt<8;attempt++){
 let key=room,match:Match,revision=0
 if(action==='create'){
 key=crypto.randomUUID()
 const selected=levelOf(level,!!hard)
 match={phase:'waiting',edition:crypto.getRandomValues(new Uint32Array(1))[0]%5500,creative:true,level:selected,seed:crypto.getRandomValues(new Uint32Array(1))[0],hard:selected==='hard'||selected==='nightmare',seats:[seat]}
 await db.prepare('INSERT INTO salons VALUES (?,?,0,?)').bind('d:'+key,JSON.stringify(match),Date.now()+86400000).run()
 }else{
 if(!/^[a-f0-9-]{36}$/.test(key))return c.text('',400)
 const row=await db.prepare('SELECT doc,rev FROM salons WHERE id=? AND expires>?').bind('d:'+key,Date.now()).first<{doc:string,rev:number}>()
 if(!row)return c.text('',404)
 match=JSON.parse(row.doc);revision=row.rev
 }
 const tier=match.level??levelOf(undefined,match.hard)
 let me=match.seats.find(s=>s.id===u.id)
 const capacity=match.phase?6:2
 if(!match.seats.length)return c.text('',404)
 if(!me&&(match.phase==='playing'||match.seats.length>=capacity))return c.text('',403)
 let write=false
 let remember:{key:string,doc:string}[]=[]
 if(action==='leave'){
 if(!me||!match.phase)return c.text('',403)
 if(match.phase==='waiting'){
 match.seats=match.seats.filter(s=>s!==me)
 }else{
 if(!me.run||me.run.finished)return c.text('',409)
 me.out=true
 }
 write=true
 }
 if(action==='join'&&!me){
 if(match.phase!=='waiting')return c.text('',409)
 me=seat;match.seats.push(me);write=true
 }
 if(action==='begin'&&match.phase){
 if(me!==match.seats[0])return c.text('',403)
 if(match.phase!=='waiting'||match.seats.length<2)return c.text('',409)
 const ids=match.seats.map(s=>'recent:'+s.id)
 const previous=await db.prepare('SELECT id,doc FROM salons WHERE expires>? AND id IN ('+ids.map(()=>'?').join(',')+')').bind(Date.now(),...ids).all<{id:string,doc:string}>()
 const histories:number[][][]=ids.map(id=>JSON.parse(previous.results.find(r=>r.id===id)?.doc||'[]'))
 match.edition=chooseRound(histories,match.hard,crypto.getRandomValues(new Uint32Array(256)))
 const stamp=signature(match.edition,match.hard)
 remember=ids.map((key,i)=>({key,doc:JSON.stringify([stamp,...histories[i].slice(0,7)])}))
 const started=Date.now()
 for(const member of match.seats)member.run={...start(),started,edition:match.edition,creative:true}
 match.phase='playing';write=true
 }else if(action==='begin'&&!me?.run){
 if(!me){me=seat;match.seats.push(me)}
 me.run={...start(),edition:match.edition,creative:match.creative};write=true
 }
 if(action==='answer'){
 if(tier==='nightmare'&&value==='hint')return c.text('',400)
 if(me?.out||!me?.run||me.run.rev!==rev||me.run.finished||typeof value!=='string'||!/^(hint|[0-9]{1,24})$/.test(value))return c.text('',409)
 advance(me.run,match.seed,value,match.hard,tier);write=true
 }
 if(write){
 const result=await db.prepare('UPDATE salons SET doc=?,rev=rev+1 WHERE id=? AND rev=?').bind(JSON.stringify(match),'d:'+key,revision).run()
 if(!result.meta.changes)continue
 if(remember.length){
 const values=remember.map(()=>'(?,?,0,?)').join(',')
 try{await db.prepare('INSERT OR REPLACE INTO salons(id,doc,rev,expires) VALUES '+values).bind(...remember.flatMap(r=>[r.key,r.doc,Date.now()+30*86400000])).run()}catch{console.warn("Failed to save recent puzzle history")}
 }
 await notify(c.env,'d:'+key)
 if(action==='leave')return c.json({left:true})
 }
 const seats=match.seats.map(s=>({name:s.name,out:!!s.out,me:s.id===u.id,step:s.run?.step||0,points:s.run?.finished?score(s.run)+bonus(tier,s.run.finished-s.run.started):null,elapsed:s.run?.finished?s.run.finished-s.run.started:null}))
 return c.json({phase:match.phase,capacity,room:key,level:tier,seats,host:me===match.seats[0],hard:match.hard,run:me?.run&&!me.out?view(me.run,match.seed,en,match.hard,tier):null})
 }
 return c.text('',409)
})

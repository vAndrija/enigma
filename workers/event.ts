import {Hono} from 'hono'
import {identity} from './auth.ts'
import {expert} from '../packages/expert.ts'
export const event=new Hono<{Bindings:{DB:D1Database}}>()
const duration=72*3600000
event.post('/',async c=>{
 if(c.req.header('x-game')!=='1'||c.req.header('origin')!==new URL(c.req.url).origin)return c.text('',403)
 const u=await identity(c)
 if(!u)return c.text('',401)
 const cycle=Math.floor(Date.now()/duration),key='relay-'+cycle
 const b=await c.req.json() as {value?:string,cycle?:number,index?:number,en:boolean}
 const db=c.env.DB
 const read=async()=> (await db.prepare('SELECT game,player=? AS me FROM runs WHERE game IN (?,?,?)').bind(u.id,key+'-0',key+'-1',key+'-2').all<{game:string,me:number}>()).results
 let rows=await read()
 const index=rows.filter(r=>r.me).length
 const find=()=>db.prepare('SELECT seed FROM missions WHERE day=?').bind(key).first<number>('seed')
 let seed=await find()
 if(seed==null){
 await db.prepare('INSERT OR IGNORE INTO missions VALUES (?,?)').bind(key,crypto.getRandomValues(new Uint32Array(1))[0]).run()
 seed=await find()
 }
 const offset=[0,1,3][index]
 const puzzles=expert(seed!^Number.parseInt(u.id.slice(2,10),16),b.en)
 const task=puzzles[offset]
 let wrong=false
 if(task&&b.value&&b.cycle===cycle&&b.index===index){
 if(b.value===task.answer){
 await db.prepare("INSERT OR IGNORE INTO runs(player,game,state,rev,finished) VALUES (?,?,'{}',1,?)").bind(u.id,key+'-'+index,Date.now()).run()
 rows=await read()
 }else wrong=true
 }
 const total=rows.length,mine=rows.filter(r=>r.me).length
 const next=puzzles[[0,1,3][mine]]
 const messages=[
 ['Ispod|starog|mosta|čeka|brod|sa|tri|plava|svjetla.','Under|the old|bridge|a boat|waits|with|three|blue|lights.'],
 ['Na|dnu|kofera|skrivena|je|karta|za|posljednji|voz.','At|the bottom|of the case|lies|a ticket|for|the|last|train.'],
 ['Na|zidu|iza|sata|ostao|je|otisak|zlatnog|ključa.','On|the wall|behind|the clock|lies|the imprint|of a|golden|key.']]
 const pieces=messages[cycle%3][+!!b.en].split('|').slice(0,total)
 return c.json({pieces,total,mine,cycle,end:(cycle+1)*duration,wrong,task:next?{name:next.name,task:next.task,data:next.data}:null})
})

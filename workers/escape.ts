import {Hono} from 'hono'
import {player} from './auth.ts'
import {setCookie} from 'hono/cookie'
import {day} from '../packages/engine.ts'
export const escape=new Hono<{Bindings:{DB:D1Database}}>()
export function room(seed:number){
 const a=seed%8+1,b=Math.floor(seed/8)%8+1,c=Math.floor(seed/64)%8+1,d=Math.floor(seed/512)%8+1
 const digits=[a,b,c,d]
 const order=[0,1,2,3]
 for(let i=3;i>0;i--){const j=(seed>>>(12+3*i))%(i+1);[order[i],order[j]]=[order[j],order[i]]}
 return {totals:[a+b,b+c,c+d,a+c],order,answer:order.map(i=>digits[i]).join('')}
}
escape.post('/',async c=>{
 if(c.req.header('x-game')!=='1')return c.text('',403)
 const db=c.env.DB,key='room-'+day()
 const read=()=>db.prepare('SELECT seed FROM missions WHERE day=?').bind(key).first<number>('seed')
 let seed=await read()
 if(seed==null){
 await db.prepare('INSERT OR IGNORE INTO missions VALUES (?,?)').bind(key,crypto.getRandomValues(new Uint32Array(1))[0]).run()
 seed=await read()
 }
 let id=await player(c)
 if(!id){id=crypto.randomUUID();setCookie(c,'agent',id,{httpOnly:true,secure:true,path:'/',sameSite:'Strict',maxAge:31536000})}
 const {totals,order,answer}=room(seed!)
 const {value}=await c.req.json() as {value:string}
 if(value===answer)await db.prepare("INSERT OR IGNORE INTO runs(player,game,state,rev,finished) VALUES (?,?,'{}',1,?)").bind(id,key,Date.now()).run()
 const solved=await db.prepare('SELECT finished FROM runs WHERE game=? AND player=?').bind(key,id).first()
 const total=await db.prepare("SELECT COUNT(*) n FROM runs WHERE game=? AND player LIKE 'u:%'").bind(key).first<number>('n')
 return c.json({totals,order,solved:!!solved,total})
})

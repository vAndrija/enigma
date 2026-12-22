import {notify} from './live.ts'
import {Hono} from 'hono'
import {identity} from './auth.ts'
type Seat={id:string,name:string,vote?:number}
type Game={seats:Seat[],spy:number,location:number}
const rand=(n:number)=>crypto.getRandomValues(new Uint32Array(1))[0]%n
export function state(g:Game,id:string){
 const me=g.seats.findIndex(x=>x.id===id),started=g.spy>=0,finished=started&&g.seats.every(x=>x.vote!==undefined)
 const counts=g.seats.map((_,j)=>g.seats.filter(x=>x.vote===j).length)
 const winner=finished&&counts[g.spy]>g.seats.length/2
 return {me,started,finished,winner,spy:finished?g.spy:null,place:finished||started&&me>=0&&me!==g.spy?g.location:null,seats:g.seats.map((x,i)=>({name:x.name,voted:x.vote!==undefined,total:finished?counts[i]:null}))}
}
export const salon=new Hono<{Bindings:{DB:D1Database}}>()
salon.post('/',async c=>{
 if(c.req.header('x-game')!=='1'||c.req.header('origin')!==new URL(c.req.url).origin)return c.text('',403)
 c.header('Cache-Control','no-store')
 const u=await identity(c)
 if(!u)return c.text('',401)
 const {action,room,vote}=await c.req.json() as {action:string,room:string,vote:number}
 const db=c.env.DB,seat={id:u.id,name:u.nickname}
 if(action==='new'){
 const id=crypto.randomUUID(),g={seats:[seat],spy:-1,location:-1}
 await db.prepare('INSERT INTO salons VALUES (?,?,0,?)').bind(id,JSON.stringify(g),Date.now()+7200000).run()
 return c.json({...state(g,u.id),room:id})
 }
 if(!room||!/^[a-f0-9-]{36}$/.test(room))return c.text('',400)
 const row=await db.prepare('SELECT doc,rev FROM salons WHERE id=? AND expires>?').bind(room,Date.now()).first<{doc:string,rev:number}>()
 if(!row)return c.text('',404)
 const g=JSON.parse(row.doc) as Game,me=g.seats.findIndex(x=>x.id===u.id)
 if(me<0&&action!=='join')return c.text('',403)
 if(action==='join'&&me<0){
 if(g.seats.length>=8||g.spy!==-1)return c.text('',409)
 g.seats.push(seat)
 }else if(action==='start'){
 if(me!==0||g.spy!==-1||g.seats.length<4)return c.text('',409)
 g.spy=rand(g.seats.length);g.location=rand(12)
 }else if(action==='vote'){
 if(g.spy<0||g.seats[me].vote!==undefined||!Number.isInteger(vote)||!g.seats[vote]||vote===me)return c.text('',409)
 g.seats[me].vote=vote
 }
 if(JSON.stringify(g)!==row.doc){
 const changed=await db.prepare('UPDATE salons SET doc=?,rev=rev+1 WHERE id=? AND rev=?').bind(JSON.stringify(g),room,row.rev).run()
 if(!changed.meta.changes)return c.text('',409)
 await notify(c.env,room)
 }
 return c.json({...state(g,u.id),room})
})

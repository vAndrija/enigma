import {Hono} from 'hono'
import {getCookie,setCookie} from 'hono/cookie'
import {player} from './auth.ts'
export const files=new Hono<{Bindings:{DB:D1Database}}>()
function duo(room:string){
 const a=Number.parseInt(room.slice(0,4),16),b=Number.parseInt(room.slice(4),16)
 const codes=[(a%8)+1,(b%8)+1,((a+b)%8)+1,((a*3+b)%8)+1]
 const route=[(a%7)+1,(b%7)+1,((a+b)%7)+1,((a*3+b)%7)+1]
 const keys=[1,2,3,4].map((i)=>(i*a+13*i*i+b)%9+1)
 return {codes,route,keys,answer:codes.map((v,i)=>(v*route[i]+keys[i])%10).join('')}
}
export function solution(game:string,room:string){
 if(game==='duo')return duo(room).answer
 return ({hotel:'213',phone:'132',vault:'7432',loop:'231',agent:'312'} as Record<string,string>)[game]
}
files.post('/',async c=>{
 c.header('Cache-Control','no-store')
 if(c.req.header('x-game')!=='1')return c.text('',403)
 const {game,room,role,value}=await c.req.json() as {game:string,room:string,role:string,value:string}
 if(!['hotel','phone','vault','loop','agent','duo'].includes(game)||game==='duo'&&!/^[a-f0-9]{8}$/.test(room))return c.text('',400)
 let id=await player(c)
 if(!id){
 id=crypto.randomUUID()
 setCookie(c,'agent',id,{httpOnly:true,secure:true,sameSite:'Strict',path:'/',maxAge:31536000})
 }
 const key=game==='duo'?'duo-'+room:'file-'+game
 const db=c.env.DB
 const done=await db.prepare('SELECT finished FROM runs WHERE player=? AND game=?').bind(id,key).first()
 const answer=solution(game,room)
 if(!done&&value===answer){
 // Room links may be replayed, so award campaign XP once per player.
 if(game==='duo'){
 await db.prepare("INSERT OR IGNORE INTO runs(player,game,state,rev,finished) VALUES (?,'duo-first','{}',1,?)").bind(id,Date.now()).run()
 }else await db.prepare("INSERT OR IGNORE INTO runs(player,game,state,rev,finished) VALUES (?,?,'{}',1,?)").bind(id,key,Date.now()).run()
 }
 const d=game==='duo'?duo(room):null
 return c.json({solved:!!done||value===answer,part:d?(role==='A'?{codes:d.codes}:{route:d.route,keys:d.keys}):null})
})

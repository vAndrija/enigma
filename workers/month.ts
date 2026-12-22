import {player,auth} from './auth.ts'
import {Hono} from 'hono'
import {getCookie,setCookie} from 'hono/cookie'
import {day} from '../packages/engine.ts'
import {calendar,dossier,puzzle} from '../packages/case.ts'
export const month=new Hono<{Bindings:{DB:D1Database}}>()
month.post('/',async c=>{
 c.header('Cache-Control','no-store')
 if(c.req.header('x-game')!=='1')return c.text('',403)
 const b=await c.req.json() as {m?:string,i?:number,en?:boolean,value?:string,hint?:boolean}
 const date=day(),m=b.m||date.slice(0,7),available=calendar(m,date),i=b.i??available
 if(!available||!Number.isInteger(i)||i<0||i>available)return c.text('',400)
 let id=await player(c)
 if(!id||! /^(u:)?[a-f0-9-]{36}$/.test(id)){
 id=crypto.randomUUID()
 setCookie(c,'agent',id,{httpOnly:true,secure:c.req.url.startsWith('https'),sameSite:'Strict',path:'/',maxAge:31536000})
 }
 const db=c.env.DB,key='case-'+m
 const readSeed=()=>db.prepare('SELECT seed FROM missions WHERE day=?').bind(key).first<number>()
 let seed=await readSeed()
 if(seed==null){
 await db.prepare('INSERT OR IGNORE INTO missions VALUES (?,?)').bind(key,crypto.getRandomValues(new Uint32Array(1))[0]).run()
 seed=(await readSeed())!
 }
 const {title,groups,pieces,answer,ending}=dossier(m,seed,!!b.en)
 const read=async()=>new Set((await db.prepare('SELECT game FROM runs WHERE player=? AND game LIKE ?').bind(id,key+':%').all<{game:string}>()).results.map(r=>Number(r.game.split(':')[1])))
 const done=await read()
 const unlocked=pieces.every((_,j)=>done.has(j+1))&&available===pieces.length
 const p=puzzle(seed,i||1,!!b.en)
 let wrong=false
 if(b.value!==undefined){
 if(!i&&!unlocked)return c.text('',403)
 if(b.value===(i?p.answer:answer)){
 await db.prepare("INSERT OR IGNORE INTO runs(player,game,state,rev,finished) VALUES (?,?,'{}',1,?)").bind(id,key+':'+i,Date.now()).run()
 done.add(i)
 }else wrong=true
 }
 return c.json({title,date,m,available,i,wrong,groups,pieces:pieces.map((v,j)=>done.has(j+1)?v:null),ending:done.has(0)?ending:null,
 puzzle:i&&!done.has(i)?{name:p.name,data:p.data,task:p.task,kind:p.kind,hint:b.hint?p.hint:null}:null})
})

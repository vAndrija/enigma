import {levelOf,prefix,levels} from '../packages/levels.ts'
import {autoEdition} from './editions.ts'
import {prepare} from './planner.ts'
import {news} from './news.ts'
import {live} from './live.ts'
export {LiveRoom} from './live.ts'
import {duel} from './duel.ts'
import {event} from './event.ts'
import {salon} from './salon.ts'
import {escape} from './escape.ts'
import {files} from './files.ts'
import {hub} from './hub.ts'
import {player,auth} from './auth.ts'
import {month} from './month.ts'
import { Hono } from 'hono'
import {getCookie,setCookie} from 'hono/cookie'
import {advance,day,score,start,view,type Run} from '../packages/engine.ts'
import html from '../dist/index.html'
type Env={DB:D1Database,AI:Ai}
const app=new Hono<{Bindings:Env}>()
app.route('/api/auth',auth)
app.route('/news',news)
app.route('/live',live)
app.route('/case',month)
app.route('/hub',hub)
app.route('/files',files)
app.route('/duel',duel)
app.route('/salon',salon)
app.route('/escape',escape)
app.route('/event',event)
app.on('GET',['/', '/admin'],c=>{c.header('Cache-Control','no-store');return c.html(html)})
async function seedFor(db:D1Database,key:string){
 const get=()=>db.prepare('SELECT seed FROM missions WHERE day=?').bind(key).first<number>('seed')
 const found=await get()
 if(found!==null)return found
 await db.prepare('INSERT OR IGNORE INTO missions VALUES (?,?)').bind(key,crypto.getRandomValues(new Uint32Array(1))[0]).run()
 return (await get())!
}
function week(date:string){
 const d=new Date(date)
 d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7)
 return 'cup-'+d.toISOString().slice(0,10)
}
const standings="SELECT r.score,r.player=? AS me, r.finished-json_extract(r.state,'$.started') elapsed,CASE WHEN a.listed=1 THEN p.nickname END name FROM runs r LEFT JOIN agents a ON a.player=r.player LEFT JOIN profiles p ON p.id=r.player WHERE r.game=? AND r.finished IS NOT NULL ORDER BY r.score DESC,elapsed,r.finished LIMIT 10"
app.get('/cup',async c=>{
 c.header('Cache-Control','no-store')
 const id=await player(c),game=week(day())
 const entry=id?await c.env.DB.prepare('SELECT finished FROM runs WHERE player=? AND game=?').bind(id,game).first<{finished:number|null}>():null
 const board=(await c.env.DB.prepare(standings).bind(id||'',game).all()).results
 return c.json({game,board,status:entry?entry.finished?'done':'resume':'new',signed:id?.startsWith('u:')})
})
app.get('/status',async c=>{
 c.header('Cache-Control','no-store')
 const id=await player(c),date=day()
 const rows=id?await c.env.DB.prepare('SELECT game,rev,finished FROM runs WHERE player=? AND game IN (?,?,?,?,?,?,?,?)').bind(id,...levels.flatMap(l=>[prefix(l)+date,prefix(l)+'practice'])).all<{game:string,rev:number,finished:number|null}>():null
 return c.json({date,games:Object.fromEntries((rows?.results??[]).map(r=>[r.game,r.finished?'done':r.rev?'resume':'new']))})
})
app.post('/play',async c=>{
 if(c.req.header('x-game')!=='1')return c.text('invalid',403)
 c.header('Cache-Control','no-store')
 const db=c.env.DB, body=await c.req.json() as {level?:string,cup?:boolean,begin?:boolean,hard?:boolean,game?:string,rev?:number,practice?:boolean,en:boolean,value?:string}
 let id=await player(c)
 const cup=body.cup===true
 if(cup&&(!id?.startsWith('u:')||body.practice||body.hard!==true))return c.text('',403)
 if(!id||! /^(u:)?[a-f0-9-]{36}$/.test(id)){
 id=crypto.randomUUID()
 setCookie(c,'agent',id,{httpOnly:true,secure:c.req.url.startsWith('https'),sameSite:'Strict',path:'/',maxAge:31536000})
 }
 const level=cup?'hard':levelOf(body.level,body.hard===true)
 if(level==='nightmare'&&body.value==='hint')return c.text('',400)
 const hard=level==='hard'||level==='nightmare',date=day(),game=cup?week(date):prefix(level)+(body.practice?'practice':date)
 const read=()=>db.prepare('SELECT state FROM runs WHERE player=? AND game=?').bind(id,game).first<string>('state')
 let raw=await read()
 if(!body.begin&&(!raw||body.game!==game))return c.json({expired:true},409)
 if(!raw){
 const initial={...start(),rev:1,seed:body.practice?crypto.getRandomValues(new Uint32Array(1))[0]:await seedFor(db,cup||level==='medium'||level==='nightmare'?game:date)}
 await db.prepare('INSERT OR IGNORE INTO runs(player,game,state,rev) VALUES (?,?,?,1)').bind(id,game,JSON.stringify(initial)).run()
 raw=await read()
 }
 let r=JSON.parse(raw!) as Run & {seed:number}
 if(body.begin&&r.rev===0){
 // Old clients created idle sessions just by opening the page.
 r.started=Date.now()
 r.rev=1
 await db.prepare('UPDATE runs SET state=?,rev=1 WHERE player=? AND game=? AND rev=0').bind(JSON.stringify(r),id,game).run()
 r=JSON.parse((await read())!)
 }
 if(body.rev===r.rev&&body.game===game&&typeof body.value==='string'){
 if(body.value==='reset'&&body.practice)r={...start(),rev:r.rev+1,seed:crypto.getRandomValues(new Uint32Array(1))[0]}
 else if(!r.finished&&/^(hint|[0-9]{1,6})$/.test(body.value))advance(r,r.seed,body.value,hard,level)
 else return c.text('invalid',400)
 await db.prepare('UPDATE runs SET state=?,rev=?,score=?,finished=? WHERE player=? AND game=? AND rev=?').bind(JSON.stringify(r),r.rev,score(r),r.finished??null,id,game,body.rev).run()
 r=JSON.parse((await read())!)
 }
 const {seed,...state}=r
 const board=!body.practice&&r.finished?(await db.prepare(cup?standings:'SELECT score, player=? AS me FROM runs WHERE game=? AND finished IS NOT NULL ORDER BY score DESC,finished LIMIT 10').bind(id,game).all()).results:[]
 return c.json({...view(state,seed,body.en,hard,level),level,board,game,date})
})
export default {fetch:app.fetch,async scheduled(_:ScheduledController,env:Env){
 if(_.cron!=='0 3 * * *'){await prepare(env);return}
 await env.DB.batch(['sessions','logins','salons'].map(table=>env.DB.prepare('DELETE FROM '+table+' WHERE expires<=?').bind(Date.now())))
 await seedFor(env.DB,day(new Date(Date.now()+86400000)))
 await autoEdition(env)
}}

import {Hono} from 'hono'
import {identity} from './auth.ts'
import {day} from '../packages/engine.ts'
import {modes} from '../packages/lineup.ts'
import {review,fill,valid,ask,writer,type Story} from './planner.ts'
export const news=new Hono<{Bindings:{DB:D1Database,AI:Ai}}>()
news.use('*',async(c,next)=>{c.header('Cache-Control','no-store');await next()})
news.get('/',async c=>{
 const mode=c.req.query('mode')
 const r=await c.env.DB.prepare("SELECT id,doc,mode FROM stories WHERE published=1 AND (release IS NULL OR release<=?) AND (?='' OR mode=?) ORDER BY coalesce(release,date(created/1000,'unixepoch')) DESC,created DESC LIMIT 30").bind(day(),mode||'',mode||'').all<{id:string,doc:string,mode:string}>()
 return c.json(r.results.map(({id,doc,mode})=>{
 const {title,scene,clues,choices}=JSON.parse(doc)
 return {id,title,scene,clues,choices,mode}
 }))
})
news.post('/',async c=>{
 if(c.req.header('x-game')!=='1'||c.req.header('origin')!==new URL(c.req.url).origin)return c.text('',403)
 const db=c.env.DB
 const {action,id,doc,choice,theme,mode,date}=await c.req.json() as {action:string,id:string,doc:Story,choice:number,theme:string,mode?:string,date?:string}
 if(action==='solve'){
 const row=await db.prepare('SELECT doc FROM stories WHERE id=? AND published=1 AND (release IS NULL OR release<=?)').bind(id,day()).first<string>('doc')
 if(!row)return c.text('',404)
 const d:Story=JSON.parse(row)
 return c.json({why:d.answer===choice?d.why:null})
 }
 const user=await identity(c)
 if(!user||!await db.prepare('SELECT player FROM admins WHERE player=?').bind(user.id).first())return c.text('',403)
 if(action==='generate'){
 if(!c.env.AI)return c.text('',503)
 try{
 const d=await ask(c.env,writer,'Write a fictional detective logic puzzle in Serbian Latin. Only JSON, no markdown. Exactly this structure: {"title":"short title","scene":"incident, question and suspects","clues":["fact","fact","fact","fact"],"choices":["name","name","name"],"answer":0,"why":"deduction eliminating both innocent suspects"}. answer is the zero-based index of the only possible culprit. Use named characters. Specify the exact minute of the crime, give two independent verifiable alibis that rule out exactly two suspects, and a timeline. Give concrete facts, no ambiguity, no real people, no spoilers outside why.',(modes[mode||'news']||'')+' '+String(theme||'Noćna smjena na stanici').slice(0,160))
 if(valid(d))return c.json(d)
 }catch{console.warn('Draft generation failed')}
 return c.text('',502)
 }
 let savedId=''
 const days=await fill(db)
 if(action==='save'){
 if(!valid(doc)||!Object.hasOwn(modes,mode||'news'))return c.text('',400)
 savedId=crypto.randomUUID()
 let verdict=null
 try{verdict=JSON.stringify(await review(c.env,doc))}catch{console.warn('Saved without review')}
 await db.prepare('INSERT INTO stories(id,doc,created,mode,review) VALUES(?,?,?,?,?)').bind(savedId,JSON.stringify(doc),Date.now(),mode||'news',verdict).run()
 }else if(action==='review'){
 const row=await db.prepare('SELECT doc FROM stories WHERE id=? AND published=0').bind(id).first<string>('doc')
 if(!row)return c.text('',409)
 try{
 const report=await review(c.env,JSON.parse(row))
 await db.prepare('UPDATE stories SET review=? WHERE id=? AND published=0').bind(JSON.stringify(report),id).run()
 }catch(e){return c.text('',String(e)==='Error: limit'?429:502)}
 }else if(action==='publish'){
 if(date&&!days.includes(date))return c.text('',400)
 const saved=await db.prepare("UPDATE OR IGNORE stories SET published=1,release=? WHERE id=? AND json_extract(review,'$.ok')=1 RETURNING id").bind(date||null,id).first()
 if(!saved)return c.text('',409)
 }else if(action==='hide'){
 await db.prepare('UPDATE stories SET published=0,release=NULL WHERE id=?').bind(id).run()
 }else if(action==='retry'){
 if(!date||!days.includes(date))return c.text('',400)
 await db.prepare('UPDATE lineup SET attempts=0,lease=0 WHERE date=? AND story IS NULL AND lease<?').bind(date,Date.now()).run()
 }else if(action!=='list')return c.text('',400)
 const plan=(await db.prepare('SELECT * FROM lineup WHERE date BETWEEN ? AND ? ORDER BY date').bind(days[0],days[29]).all()).results
 const stats=await db.prepare('SELECT (SELECT count(*) FROM profiles) players,(SELECT count(*) FROM runs WHERE finished IS NOT NULL) done,(SELECT count(*) FROM salons WHERE expires>?) rooms').bind(Date.now()).first()
 const rows=await db.prepare('SELECT * FROM stories WHERE id IN (SELECT id FROM stories ORDER BY created DESC LIMIT 80) OR id IN (SELECT story FROM lineup WHERE date>=?) OR release>=? ORDER BY created DESC').bind(days[0],days[0]).all()
 return c.json({savedId,plan,stats,rows:rows.results})
})

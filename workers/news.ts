import {Hono} from 'hono'
import {identity} from './auth.ts'
type Story={title:string,scene:string,clues:string[],choices:string[],answer:number,why:string}
function valid(d:Story){
 const good=(s:string)=>typeof s==='string'&&s.trim().length>0&&s.length<=1200
 return d&&good(d.title)&&d.title.length<=120&&good(d.scene)&&good(d.why)&&
 Array.isArray(d.clues)&&d.clues.length===4&&d.clues.every(good)&&
 Array.isArray(d.choices)&&d.choices.length===3&&d.choices.every(good)&&new Set(d.choices).size===3&&
 Number.isInteger(d.answer)&&d.answer>=0&&d.answer<3
}
export const news=new Hono<{Bindings:{DB:D1Database,AI:Ai}}>()
news.use('*',async(c,next)=>{c.header('Cache-Control','no-store');await next()})
news.get('/',async c=>{
 const r=await c.env.DB.prepare('SELECT id,doc FROM stories WHERE published=1 ORDER BY created DESC LIMIT 12').all<{id:string,doc:string}>()
 return c.json(r.results.map(({id,doc})=>{
 const {title,scene,clues,choices}=JSON.parse(doc)
 return {id,title,scene,clues,choices}
 }))
})
news.post('/',async c=>{
 if(c.req.header('x-game')!=='1'||c.req.header('origin')!==new URL(c.req.url).origin)return c.text('',403)
 const db=c.env.DB
 const {action,id,doc,choice,theme}=await c.req.json() as {action:string,id:string,doc:Story,choice:number,theme:string}
 if(action==='solve'){
 const row=await db.prepare('SELECT doc FROM stories WHERE id=? AND published=1').bind(id).first<string>('doc')
 if(!row)return c.text('',404)
 const d:Story=JSON.parse(row)
 return c.json({why:d.answer===choice?d.why:null})
 }
 const user=await identity(c)
 if(!user||!await db.prepare('SELECT player FROM admins WHERE player=?').bind(user.id).first())return c.text('',403)
 if(action==='generate'){
 if(!c.env.AI)return c.text('',503)
 try{
 const r=await c.env.AI.run('@cf/mistralai/mistral-small-3.1-24b-instruct',{messages:[
 {role:'system',content:'Write a fictional detective logic puzzle in Serbian Latin. Only JSON, no markdown. Exactly this structure: {"title":"short title","scene":"incident, question and suspects","clues":["fact","fact","fact","fact"],"choices":["name","name","name"],"answer":0,"why":"deduction eliminating both innocent suspects"}. answer is the zero-based index of the only possible culprit. Use named characters. Specify the exact minute of the crime, give two independent verifiable alibis that rule out exactly two suspects, and a timeline. Give concrete facts, no ambiguity, no real people, no spoilers outside why.'},
 {role:'user',content:String(theme||'Noćna smjena na stanici').slice(0,160)}],max_tokens:1000}) as unknown as {response?:string,choices?:{message:{content:string}}[]}
 const raw=r.response??r.choices?.[0]?.message.content??''
 const d=JSON.parse(raw.slice(raw.indexOf('{'),raw.lastIndexOf('}')+1))
 if(valid(d))return c.json(d)
 }catch{console.warn('Draft generation failed')}
 return c.text('',502)
 }
 if(action==='save'){
 if(!valid(doc))return c.text('',400)
 await db.prepare('INSERT INTO stories(id,doc,created) VALUES(?,?,?)').bind(crypto.randomUUID(),JSON.stringify(doc),Date.now()).run()
 }else if(action==='publish'||action==='hide'){
 await db.prepare('UPDATE stories SET published=? WHERE id=?').bind(+(action==='publish'),id).run()
 }else if(action!=='list')return c.text('',400)
 const stats=await db.prepare('SELECT (SELECT count(*) FROM profiles) players,(SELECT count(*) FROM runs WHERE finished IS NOT NULL) done,(SELECT count(*) FROM salons WHERE expires>?) rooms').bind(Date.now()).first()
 const rows=await db.prepare('SELECT * FROM stories ORDER BY created DESC LIMIT 50').all()
 return c.json({stats,rows:rows.results})
})

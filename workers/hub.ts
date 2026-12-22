import {Hono} from 'hono'
import {identity,player} from './auth.ts'
import {day} from '../packages/engine.ts'
import {career,type Activity} from '../packages/career.ts'
export const hub=new Hono<{Bindings:{DB:D1Database}}>()
hub.use('*',async(c,next)=>{
 c.header('Cache-Control','no-store')
 if(c.req.method==='POST'&&(c.req.header('x-game')!=='1'||c.req.header('origin')!==new URL(c.req.url).origin))return c.text('',403)
 await next()
})
hub.get('/',async c=>{
 const db=c.env.DB,id=await player(c),signed=id?.startsWith('u:'),date=day()
 let agent=null
 if(signed){
 const find=()=>db.prepare('SELECT a.tag,a.avatar,a.listed,p.nickname FROM profiles p JOIN agents a ON a.player=p.id WHERE p.id=?').bind(id).first()
 agent=await find()
 if(!agent){
 await db.prepare('INSERT OR IGNORE INTO agents(player,tag) VALUES (?,?)').bind(id,crypto.randomUUID().slice(0,8)).run()
 agent=await find()
 }
 }
 const rows=id?(await db.prepare("SELECT game,score,finished,CASE WHEN json_array_length(state,'$.hints')=0 THEN 1 ELSE 0 END AS clean FROM runs WHERE player=? AND finished IS NOT NULL AND game NOT LIKE '%practice' ORDER BY finished DESC LIMIT 1500").bind(id).all<Activity>()).results:[]
 const friends=signed?(await db.prepare('SELECT a.tag,p.nickname FROM contacts c JOIN agents a ON a.player=c.friend JOIN profiles p ON p.id=a.player WHERE c.owner=? LIMIT 50').bind(id).all()).results:[]
 return c.json({...career(rows,date),agent,friends})
})
hub.post('/',async c=>{
 const db=c.env.DB,u=await identity(c)
 if(!u)return c.text('',401)
 const b=await c.req.json() as {avatar:number,listed:boolean,tag:string,remove:boolean}
 if(b.tag){
 const friend=await db.prepare('SELECT player FROM agents WHERE tag=?').bind(String(b.tag).trim().toLowerCase()).first<string>('player')
 if(!friend||friend===u.id)return c.text('',404)
 await db.prepare(b.remove?'DELETE FROM contacts WHERE owner=? AND friend=?':'INSERT OR IGNORE INTO contacts SELECT ?,? WHERE (SELECT COUNT(*) FROM contacts WHERE owner=?)<50').bind(...(b.remove?[u.id,friend]:[u.id,friend,u.id])).run()
 }else{
 if(!Number.isInteger(b.avatar)||b.avatar<0||b.avatar>5||typeof b.listed!=='boolean')return c.text('',400)
 await db.prepare('UPDATE agents SET avatar=?,listed=? WHERE player=?').bind(b.avatar,+b.listed,u.id).run()
 }
 return c.json(true)
})
hub.get('/rank',async c=>{
 const id=await player(c),type=c.req.query('scope')
 const from=type==='all'?0:Date.now()-7*86400000
 const sql="SELECT p.nickname,a.avatar,SUM(COALESCE(r.score,100)) xp, a.player=? me FROM agents a JOIN profiles p ON p.id=a.player JOIN runs r ON a.player=r.player WHERE a.listed=1 AND r.finished IS NOT NULL AND r.finished>=? AND r.game NOT LIKE '%practice' "+(type==='friends'?'AND (a.player=? OR a.player IN (SELECT friend FROM contacts WHERE owner=?)) ':'')+'GROUP BY a.player ORDER BY xp DESC,a.tag LIMIT 10'
 return c.json((await c.env.DB.prepare(sql).bind(id||'',from,...(type==='friends'?[id||'',id||'']:[])).all()).results)
})

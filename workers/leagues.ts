import {Hono} from 'hono'
import {identity} from './auth.ts'
import {day} from '../packages/engine.ts'
export const leagues=new Hono<{Bindings:{DB:D1Database}}>()
const code=()=>crypto.randomUUID().replaceAll('-','').slice(0,16)
export function monday(date:string){
 const d=new Date(date)
 d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7)
 return d.toISOString().slice(0,10)
}
leagues.post('/',async c=>{
 c.header('Cache-Control','no-store')
 if(c.req.header('x-game')!=='1'||c.req.header('origin')!==new URL(c.req.url).origin)return c.text('',403)
 const u=await identity(c)
 if(!u)return c.text('',401)
 const db=c.env.DB,{action,id='',value=''}=await c.req.json() as Record<string,string>
 if(typeof id!=='string'||typeof value!=='string')return c.text('',400)
 let selected=id
 if(action==='new'){
 const title=value.trim()
 if(!title||title.length>40)return c.text('',400)
 selected=crypto.randomUUID()
 const [created]=await db.batch([
 db.prepare('INSERT INTO leagues SELECT ?,?,?,? WHERE (SELECT count(*) FROM members WHERE player=?)<10').bind(selected,u.id,title,code(),u.id),
 db.prepare('INSERT INTO members SELECT id,owner FROM leagues WHERE id=?').bind(selected)])
 if(!created.meta.changes)return c.text('',409)
 }else if(action==='join'){
 const row=await db.prepare('INSERT OR IGNORE INTO members SELECT id,? FROM leagues WHERE invite=? AND (SELECT count(*) FROM members WHERE player=?)<10 AND (SELECT count(*) FROM members WHERE league=leagues.id)<50 RETURNING league').bind(u.id,value.trim().toLowerCase(),u.id).first<{league:string}>()
 if(!row)return c.text('',409)
 selected=row.league
 }else if(action==='leave'){
 await db.prepare('DELETE FROM members WHERE player=? AND league=? AND EXISTS(SELECT 1 FROM leagues WHERE id=? AND owner<>?)').bind(u.id,id,id,u.id).run()
 selected=''
 }else if(action==='rotate'){
 if(!(await db.prepare('UPDATE leagues SET invite=? WHERE id=? AND owner=?').bind(code(),id,u.id).run()).meta.changes)return c.text('',403)
 }else if(action!=='list')return c.text('',400)
 const list=(await db.prepare('SELECT l.id,l.title,l.owner=? owner,CASE WHEN l.owner=? THEN l.invite END invite FROM members m JOIN leagues l ON l.id=m.league WHERE m.player=? ORDER BY l.title').bind(u.id,u.id,u.id).all<{id:string}>()).results
 if(!selected)selected=list[0]?.id
 if(!selected)return c.json({list,board:[]})
 if(!list.some(x=>x.id===selected))return c.text('',403)
 const start=monday(day())
 const board=(await db.prepare(`SELECT p.nickname,m.player=? me,coalesce(sum(r.score),0) xp,count(r.finished) games
 FROM members m JOIN profiles p ON p.id=m.player LEFT JOIN runs r ON r.player=m.player AND r.finished IS NOT NULL
 AND (r.game GLOB '20??-??-??' OR r.game GLOB 'medium-20??-??-??' OR r.game GLOB 'expert-20??-??-??' OR r.game GLOB 'nightmare-20??-??-??')
 AND substr(r.game,-10) BETWEEN ? AND ?
 WHERE m.league=? GROUP BY m.player ORDER BY xp DESC,p.nickname`).bind(u.id,start,day(),selected).all()).results
 return c.json({list,selected,start,board})
})

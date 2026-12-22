import {Miniflare,convertV4MiniflareOptions} from 'miniflare'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {build} from 'esbuild'
const bundle=await build({entryPoints:['workers/api.ts'],bundle:true,format:'esm',loader:{'.html':'text'},write:false})
const mf=new Miniflare(convertV4MiniflareOptions({modules:true,script:bundle.outputFiles[0].text,compatibilityDate:'2026-10-01',d1Databases:['DB'],durableObjects:{LIVE:{className:'LiveRoom',useSQLite:true}}}))
try{
 const db=await mf.getD1Database('DB')
 for(const file of readdirSync('migrations').sort()){
 for(const sql of readFileSync('migrations/'+file,'utf8').split(';').filter(x=>x.trim()))await db.prepare(sql).run()
 }
 const origin='https://example.com'
 for(const name of ['one','two']){
 const hash=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(name))).toString('hex')
 const id='u:'+crypto.randomUUID()
 await db.prepare('INSERT INTO profiles VALUES (?,?,?,?)').bind(id,name,name,name).run()
 await db.prepare('INSERT INTO sessions VALUES (?,?,?)').bind(hash,id,Date.now()+60000).run()
 if(name==='one')await db.prepare('INSERT INTO admins VALUES (?)').bind(id).run()
 }
 const call=(path,name,body)=>mf.dispatchFetch(origin+path,{headers:{cookie:'__Host-enigma='+name,origin,'x-game':'1',...path.startsWith('/live/')?{Upgrade:'websocket'}:{}},method:body?'POST':'GET',body:body?JSON.stringify(body):undefined})
 assert.equal((await call('/admin','one')).status,200)
 assert.equal((await (await call('/api/auth/me','one')).json()).admin,1)
 assert.equal((await (await call('/api/auth/me','two')).json()).admin,0)
 assert.equal((await call('/news','two',{action:'list'})).status,403)
 assert.equal((await call('/news','one',{action:'list'})).status,200)
 assert.equal((await call('/news','two')).status,200)
 const feed=await (await call('/news','two')).json()
 assert(!('answer' in feed[0]))
 assert((await (await call('/news','two',{action:'solve',id:feed[0].id,choice:0})).json()).why)
 const {prepare,assemble,review,judge}=await import('./workers/planner.ts')
 const base={title:'Nestanak',scene:'Nestao je sat.',choices:['Ana','Boba','Ceca']}
 for(let i=0;i<8000;i++)assemble(base,i)
 const story=assemble(base,33)
 const result={unique:true,coherent:true,difficulty:3,answer:story.answer,reason:'primjer'}
 const env={DB:db,AI:{async run(model,{messages}){
 if(model!==judge)return {response:base}
 assert(!('answer' in JSON.parse(messages[1].content)))
 return {choices:[{message:{content:JSON.stringify(result)}}]}
 }}}
 assert((await review(env,story)).ok)
 result.difficulty=5
 assert(!(await review(env,story)).ok)
 await prepare(env)
 const list=async()=>await (await call('/news','one',{action:'list'})).json()
 const report={action:'report',mode:'night',issue:'1',note:'Probna prijava igrača'}
 assert.equal((await call('/news','guest',report)).status,401)
 assert.equal((await call('/news','two',report)).status,200)
 assert.equal((await call('/news','two',report)).status,409)
 const reportId=(await list()).reports[0].id
 assert.equal((await call('/news','two',{action:'resolve',id:reportId})).status,403)
 await call('/news','one',{action:'resolve',id:reportId})
 assert.equal((await list()).reports[0].resolved,1)
 const plan=(await list()).plan
 assert.equal(plan.length,30)
 const {date,story:id}=plan[0]
 assert(id)
 const schedule=()=>call('/news','one',{action:'publish',id,date})
 assert.equal((await schedule()).status,409)
 await db.prepare("UPDATE stories SET review=? WHERE id=?").bind('{"ok":true}',id).run()
 assert.equal((await schedule()).status,200)
 assert.equal((await call('/news','two',{action:'solve',id,choice:0})).status,404)
 assert(!(await (await call('/news','two')).json()).some(r=>r.id===id))
 console.log('30-day queue, 8000 puzzles, blind review, difficulty gate, embargo OK')
 const {saveEdition,upcoming}=await import('./workers/editions.ts')
 const {originals}=await import('./packages/seasons.ts')
 const future=upcoming()[0]
 const mock={DB:db,AI:{run:async()=>({response:{coherent:true,difficulty:3,reason:'Test'}})}}
 assert(await saveEdition(mock,future,originals[0],''))
 assert(!await saveEdition(mock,future,originals[1],''))
 const entry=(await list()).editions[0]
 const lock={action:'edition-lock',date:future,revision:entry.revision}
 assert.equal((await call('/news','two',lock)).status,403)
 assert.equal((await call('/news','one',lock)).status,200)
 assert.equal((await call('/news','one',lock)).status,409)
 assert.equal((await call('/news','one',{...lock,date:'2026-12'})).status,400)
 assert.equal((await call('/case','two',{m:future})).status,400)
 assert(!(await (await call('/news','two')).text()).includes('Negativ 17'))
 const start={cup:true,begin:true,hard:true}
 assert.equal((await call('/play','guest',start)).status,403)
 const enter=async()=>await (await call('/play','one',start)).json()
 const run=await enter()
 assert(run.game.startsWith('cup-'))
 assert.equal((await enter()).started,run.started)
 assert.equal((await call('/play','one',{...start,practice:true})).status,403)
 assert.equal((await (await call('/cup','one')).json()).status,'resume')
 for(const path of ['/duel','/salon']){
 const duel=path==='/duel'
 const {room}=await (await call(path,'one',{action:duel?'create':'new'})).json()
 const live='/live/'+(duel?'d:':'')+room
 assert.equal((await call(live,'two')).status,403)
 const {webSocket:socket}=await call(live,'one')
 socket.accept()
 const update=new Promise(resolve=>socket.addEventListener('message',e=>resolve(e.data)))
 assert.equal((await call(path,'two',{action:duel?'begin':'join',room})).status,200)
 assert.equal(await Promise.race([update,new Promise(r=>setTimeout(r,3000).unref())]),'refresh')
 socket.close()
 }
 console.log('Admin, hidden answers, weekly cup and both live rooms OK')
}finally{await mf.dispose()}

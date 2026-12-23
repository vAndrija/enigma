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
 const {repair}=await import('./workers/planner.ts')
 const flagged=assemble(base,41)
 await db.prepare('INSERT INTO stories(id,doc,created,mode,review) VALUES(?,?,?,?,?)').bind('rejected',JSON.stringify(flagged),Date.now(),'night',JSON.stringify({ok:false,issues:['Drugi odgovor']})).run()
 assert(await repair(env,date))
 assert((await list()).repairs.some(r=>r.original==='rejected'&&r.correction))
 let calls=0
 const fixed={...originals[1],evidence:Array.from({length:12},(_,i)=>'Dokaz '+i+'|Evidence '+i)}
 const rewriting={DB:db,AI:{run:async model=>({response:model===judge?{coherent:++calls===2,difficulty:3,reason:'Test'}:fixed})}}
 assert(await saveEdition(rewriting,upcoming()[1],originals[0],''))
 const revised=(await list()).editions.find(e=>e.month===upcoming()[1])
 assert(JSON.parse(revised.verdict).repaired)
 assert.equal(revised.approved,0)
 const ids=new Set()
 for(const level of ['easy','medium','hard','nightmare']){
 const first=await (await call('/play','two',{level,begin:true})).json()
 assert.equal(first.level,['medium','easy'].includes(level)?'easy':'hard')
 ids.add(first.game)
 }
 assert.equal(ids.size,2)
 const {stages}=await import('./packages/engine.ts')
 const finish=async(practice)=>{
 const play=async(data)=>await (await call('/play','two',{level:'easy',practice,...data})).json()
 let cur=await play({begin:true})
 const seed=JSON.parse(await db.prepare('SELECT state FROM runs WHERE game=?').bind(cur.game).first('state')).seed
 for(const puzzle of stages(seed,false,'easy',cur.creative,cur.edition))cur=await play({game:cur.game,rev:cur.rev,value:puzzle.answer})
 assert.equal(cur.score,1500)
 assert(cur.stats.record)
 return cur
 }
 const done=await finish(false)
 assert.equal(done.stats.n,0)
 for(const [player,ms,points] of [['slow',300000,1000],['fast',10000,900],['guest',1,1000],['imported',1,1000]]){
 if(player!=='guest')await db.prepare('INSERT INTO profiles VALUES (?,?,?,?)').bind('u:'+player,player,player,player).run()
 await db.prepare('INSERT INTO runs(player,game,state,rev,score,finished) VALUES (?,?,?,1,?,?)').bind(player==='guest'?crypto.randomUUID():'u:'+player,done.game,JSON.stringify({started:100,unranked:player==='imported'?1:0}),points,100+ms).run()
 }
 const replay=await (await call('/play','two',{level:'easy',begin:true})).json()
 assert.equal(replay.stats.average,155000)
 assert.equal(replay.stats.faster,100)
 assert.deepEqual(replay.board.map(x=>x.score),[1500,1400,1200])
 const daily=await (await call('/daily?level=easy','two')).json()
 assert.deepEqual(daily.board,replay.board)
 const spectator=await (await call('/daily?level=easy','guest')).json()
 assert.equal(spectator.personal,null);assert.equal(spectator.total,3)
 assert.equal(daily.total,3);assert.equal(daily.personal.place,1)
 assert.equal((await (await call('/daily?level=hard','two')).json()).board.length,0)
 const practiceRun=await finish(true)
 const reset=await (await call('/play','two',{level:'easy',practice:true,game:practiceRun.game,rev:practiceRun.rev,value:'reset'})).json()
 assert.equal(reset.best,practiceRun.stats.best)
 console.log('Speed, practice records, averages and standings OK')
 let next=reset
 for(let stage=2;stage<=10;stage++){
 assert.equal(next.stage,stage)
 await db.prepare("UPDATE runs SET state=json_set(state,'$.finished',1000) WHERE game=?").bind(next.game).run()
 const res=await call('/play','two',{level:'easy',practice:true,game:next.game,rev:next.rev,value:'reset'})
 if(stage===10){assert.equal(res.status,403);break}
 next=await res.json()
 }
 const league=(user,action,id='',value='')=>call('/leagues',user,{action,id,value})
 assert.equal((await league('guest','new','','Test')).status,401)
 const made=await (await league('one','new','','Voz')).json()
 const lid=made.selected
 assert.equal((await league('two','list',lid)).status,403)
 const joined=await (await league('two','join','',made.list[0].invite)).json()
 assert.equal(joined.list[0].invite,null)
 assert.equal(joined.board.length,2)
 assert.equal(joined.board[0].xp,1000)
 assert.equal((await league('two','rotate',lid)).status,403)
 assert.equal((await league('one','rotate',lid)).status,200)
 assert.equal((await league('two','leave',lid)).status,200)
 assert.equal((await league('two','join','',made.list[0].invite)).status,409)
 console.log('League privacy, scores, invite rotation and stage 11 lock OK')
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
 assert.equal((await call(path,'two',{action:'join',room})).status,200)
 assert.equal(await Promise.race([update,new Promise(r=>setTimeout(r,3000).unref())]),'refresh')
 if(duel){
 const launch=await (await call('/duel','one',{action:'begin',room})).json()
 const guest=await (await call('/duel','two',{action:'read',room})).json()
 assert.equal(guest.run.started,launch.run.started)
 assert.deepEqual(guest.run.p,launch.run.p)
 }
 socket.close()
 }
 console.log('Admin, hidden answers, weekly cup and both live rooms OK')
}finally{await mf.dispose()}

import {Arcade} from './arcade'
import {Clues} from './clues'
import {Season} from './season'
import {Speed,clock} from './speed'
import {levelOf,prefix,label,levels,type Level} from '../packages/levels'
import {feedback} from './feedback'
import {Report} from './report'
import {Guide} from "./guide"
import {News,Bonus} from './news'
import {Duel} from './duel'
import {Lab} from './lab'
import {Party,Escape,Relay} from './party'
import {Hub,Express} from './hub'
import {Studio} from './studio'
import {Profile} from './profile'
import {Flash} from './flash'
import {Board} from './board'
import {Monthly} from './month'
import {Night} from './night.tsx'
import React,{useRef,useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import './style.css'
import './shell.css'
import './play.css'
import {games,Directory,Library,Icon,GameTitle} from './directory'
function Notes({id,en}:{id:string,en:boolean}){
 return <details><summary>{en?'Scratchpad':'Beleške'}</summary><textarea maxLength={1800} aria-label={en?'Notes':'Beleške'} defaultValue={localStorage.getItem(id)||''} onChange={e=>localStorage.setItem(id,e.target.value)}/></details>
}
const pending=sessionStorage.getItem('pendingInvite')
if(pending==='/admin'&&!location.search){history.replaceState(null,'','/admin');sessionStorage.removeItem('pendingInvite')}
if(pending&&/^#(duo|room|duel)-[a-f0-9-]+$/.test(pending)&&!location.hash&&!location.search){
 history.replaceState(null,'',pending);sessionStorage.removeItem('pendingInvite')
}
function route(){
 if(location.pathname==='/admin')return 'admin'
 const id=location.hash.slice(1)
 if(Object.hasOwn(games,id)||id==='arcade'||id==='library'||id==='rank')return id
 if(id.startsWith('room-'))return 'party'
 return ['duo','duel','sprint'].find(x=>id.startsWith(x+'-'))||'train'
}
function App(){
 const [page,show]=useState(route)
 const generation=useRef(0)
 const [visit,setVisit]=useState(0)
 function navigate(id:string){
 generation.current++
 setVisit(v=>v+1)
 B(false);leave();show(id)
 window.dispatchEvent(new Event('navigateGame'))
 window.scrollTo({top:0,behavior:'instant'})
 }
 function go(id:string){
 if(id!==page||s){
 history.pushState({from:page},'',id==='admin'?'/admin':id==='train'?'/':'/#'+id)
 }
 navigate(id)
 }
 function library(){
 if(history.state?.from==='library')history.back()
 else go('library')
 }
 useEffect(()=>{
 const old=history.scrollRestoration
 history.scrollRestoration='manual'
 function pop(){
 const id=route(),state=history.state
 navigate(id)
 if(state?.run&&state.page===id&&(id==='cup'||id==='train')){
 H(state.level);P(state.training);S(state.run);T(Date.now())
 }
 }
 window.addEventListener('popstate',pop)
 return ()=>{window.removeEventListener('popstate',pop);history.scrollRestoration=old}
 },[])
 const [level,H]=useState<Level>(()=>levelOf(localStorage.mode,localStorage.mode!=='classic'))


 const [en,E]=useState(localStorage.lang==='en'),[training,P]=useState(false),[s,S]=useState<any>(),[busy,B]=useState(false),[answer,A]=useState(''),[error,F]=useState(''),[now,T]=useState(Date.now())
 const cup=page==='cup',tier=cup?'hard':level,hard=tier==='hard'||tier==='nightmare',practice=!cup&&training
 const [ranking,rank]=useState<any>()
 useEffect(()=>{if(!cup)return
 const ctrl=new AbortController()
 fetch('/cup',{signal:ctrl.signal}).then(r=>r.json()).then(rank).catch(()=>{})
 return ()=>ctrl.abort()
 },[cup,s?.finished])
 const t=(a:string,b:string)=>en?b:a
 const [status,setStatus]=useState<Record<string,string>>({})
 const key=prefix(tier)+(practice?'practice':new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Belgrade'}).format(new Date()))
 const mode=cup?ranking?.status:status[key]
 useEffect(()=>{
 const ctrl=new AbortController()
 fetch('/status',{signal:ctrl.signal}).then(r=>r.json()).then((data:any)=>setStatus(data?.games||{})).catch(()=>{})
 return ()=>ctrl.abort()
 },[tier,practice])
 function leave(){S(null);A('');F('')}
 const board=hard&&s?.step===2
 async function play(value?:string){
 const token=generation.current
 B(true);F('')
 try{
 const res=await fetch('/play',{method:'POST',headers:{'x-game':'1','Content-Type':'application/json'},body:JSON.stringify({cup,level:tier,begin:!s,hard,practice,en,value,rev:s?.rev,game:s?.game})})
 if(token!==generation.current)return
 if(res.status===409){leave();return}
 if(!res.ok)throw Error()
 const next:any=await res.json()
 if(token!==generation.current)return
 next.offset=next.serverNow-Date.now()
 const entry={page,level,training,run:next}
 if(!s&&!history.state?.run)history.pushState(entry,'',location.href)
 else history.replaceState(entry,'',location.href)
 if(value&&value!=='hint'&&value!=='reset'&&value!=='repeat')feedback(next.finished?'win':next.step>s.step?'good':'bad')
 if(value&&next.step===s.step&&next.mistakes>s.mistakes)F(t('Pokušaj ponovo. −10','Try again. −10'))
 S(next);if(value!=='hint')A('');T(Date.now())
 }catch{if(token===generation.current)F(t('Veza je prekinuta. Osveži stranicu.','Connection lost. Refresh the page.'))}finally{if(token===generation.current)B(false)}
 }
 useEffect(()=>{if(s)play();document.documentElement.lang=en?'en':'sr-Latn-RS';localStorage.mode=level;localStorage.lang=en?'en':'sr'},[practice,en,tier])
 useEffect(()=>{if(!s||s.finished)return;let i=setInterval(()=>T(Date.now()),1000);return()=>clearInterval(i)},[s?.started,s?.finished])
 React.useLayoutEffect(()=>{if(s)window.scrollTo({top:0,behavior:"instant"})},[s?.started,s?.finished])
 const sec=s?Math.max(0,Math.floor(((s.finished??now+(s.offset||0))-s.started)/1000)):0
 return <main className="desk" data-page={page} data-playing={!!s} data-level={tier}><header><button className="brand" aria-label={en?"Enigma home":"Enigma početna"} onClick={()=>go('train')}><strong><svg width="35" height="35" viewBox="0 0 36 36" aria-hidden="true"><path fill="#ad9aff" d="M18 0L36 18L18 36L0 18Z"/><path fill="#181729" d="M18 5L21 15L31 18L21 21L18 31L15 21L5 18L15 15Z"/><circle cx="18" cy="18" r="3" fill="#133c39"/></svg> ENIGMA</strong></button><Directory en={en} page={page} go={go}/><Profile en={en} go={go}/><button disabled={busy} onClick={()=>E(!en)}>{en?'SR':'EN'} ⇄</button></header>

 <div className="middle" key={visit}><Guide page={page} en={en}/>  {page==='arcade'?<Arcade en={en} back={library}/>:page==='library'?<Library en={en} go={go} full/>:page==='rank'?<><h2>{t('Rang-lista i napredak','Leaderboard and progress')}</h2><Hub en={en} refresh={page}/></>:page==='admin'||page==='news'?<News en={en} admin={page==='admin'}/>:page==='night'?<Night en={en}/>:page==='sprint'?<Flash en={en}/>:page==='month'?<Monthly key={String(en)} en={en} back={library}/>:page==='duel'?<Duel en={en} level={level} back={library}/>:page==='lab'?<Lab en={en} back={library}/>:page==='relay'?<Relay en={en} back={library}/>:page==='party'?<Party en={en} back={library}/>:page==='escape'?<Escape en={en} back={library}/>:page!=='train'&&!cup?<Studio en={en} duo={page==='duo'} back={library}/>:<>
 {cup?<><small>ENIGMA {t('KUP','CUP')}　/　{ranking?.game.slice(4)}</small><GameTitle id="cup">{t('Nedeljni turnir','Weekly cup')}</GameTitle>
 {!s&&<><p>{t('Jedan pokušaj po profilu. Prvo bodovi, zatim kraće vreme od starta, uključujući pauze. Novi turnir ponedeljkom u ponoć po Beogradu.','One entry per profile. Highest score wins, then fastest time including breaks. Resets Monday at midnight in Belgrade.')}</p>
 {ranking&&!ranking.signed&&<p>{t('Prijavi se za učešće.','Sign in to compete.')}</p>}
 {ranking?.board.map((r:any,i:number)=><aside key={i}>{i+1}. {r.me?t('Ti','You'):r.name||'Agent'}<span>{r.score} · {(r.elapsed/1000).toFixed(1)} s</span></aside>)}</>}</>:s?<div className="chooser">
 <nav className="mode" aria-label={t('Težina','Difficulty')}>{levels.map(l=><button key={l} disabled={busy} aria-pressed={tier===l} onClick={()=>{if(tier!==l){leave();H(l)}}}>{label(l,en)}</button>)}</nav>
 <nav>{[t('Dnevna misija','Daily case'),t('Trening','Practice')].map((v,i)=><button key={i} aria-pressed={practice===!!i} disabled={busy} onClick={()=>{if(practice!==!!i){leave();P(!!i)}}}>{v}</button>)}</nav>
 </div>:null}
 {!s&&(!cup||ranking?.signed)&&<article className="intro">{!cup&&<Express/>}<div className="panelbody">
 <small><i/>{cup?t('TEŠKO','HARD'):practice?t('TRENING','PRACTICE'):t('DNEVNA MISIJA','DAILY MISSION')}　·　{t('5 ZADATAKA','5 STAGES')}</small>
 <h1>{cup?t('Turnirska misija','Cup mission'):t('Poslednji voz','The last train')}</h1>
 <p>{practice?t('Složi tragove, prati zamene i otvori izlazni peron.','Order clues, track swaps and reach the exit platform.'):t('Četiri traga i poslednji sef. Možeš li uhvatiti voz?','Four clues and a final vault. Can you catch the train?')}{tier==='nightmare'?t(' Bez pomoći.',' No hints.'):''}</p>
 {!cup&&<div className="chooser">
 <nav className="mode" aria-label={t('Težina','Difficulty')}>{levels.map(l=><button key={l} disabled={busy} aria-pressed={tier===l} onClick={()=>{if(tier!==l){leave();H(l)}}}>{label(l,en)}</button>)}</nav>
 <nav>{[t('Dnevna misija','Daily case'),t('Trening','Practice')].map((v,i)=><button key={i} aria-pressed={practice===!!i} disabled={busy} onClick={()=>{if(practice!==!!i){leave();P(!!i)}}}>{v}</button>)}</nav>
 </div>}
 {practice&&<p>{t("10 nivoa po težini","10 levels per tier")} · 🔒 11+ ENIGMA+</p>}<Speed level={tier} en={en} now={now}/>
  <button disabled={busy||(cup&&!ranking?.signed)} onClick={()=>play()}>{mode==='done'?t('Pogledaj rezultat','View result'):mode==='resume'?t('Nastavi igru','Continue game'):t('Započni igru','Start game')} <Icon id="arrow"/></button>
 <footer>{mode==='done'?t('Misija završena','Mission complete'):mode==='resume'?t('Vreme teče od prvog pokretanja.','Time runs from your first start.'):t('Do 1.500 bodova','Up to 1,500 points')}</footer>
 </div></article>}
 {s&&<><aside>{cup?s.game:s.date} <span>◷ {Math.floor(sec/60)}:{String(sec%60).padStart(2,'0')}　{s.score} / 1500</span></aside><Speed level={tier} en={en} now={now} run={s}/>
 <progress className="missionMeter" aria-label={t('Napredak','Progress')} value={s.step} max={5}/>
 <article className="activeRun"  key={s.step}><small>{label(tier,en)}　/　{practice?t('NIVO ','LEVEL ')+(s.stage||1)+'/10':t('DOSIJE • POSLEDNJI VOZ','CASE • THE LAST TRAIN')}</small>
 {s.p?<><h1>{s.p.name}</h1><p>{s.p.task}</p>
 <section className={hard?'expert':''}>{board?<Board data={s.p.data} answer={answer} set={A} en={en}/>:s.p.options?<Clues p={s.p} value={answer} set={A} en={en}/>:<pre>{s.p.data}</pre>}</section></>:<><h1 className="celebrate">{t('Sef je otvoren.','Vault opened.')}</h1><p>{t('Pronašao si kartu za poslednji voz.','You found a ticket for the last train.')} +{s.score}</p></>}
 <div>{Array.from({length:5},(_,i)=><mark key={i} className={i===s.step?'current':''}><small>0{i+1}</small>{s.past[i]||'·'}</mark>)}</div>
 {s.p?<>{hard&&<Notes key={s.game+s.started} id={s.game+s.started} en={en}/>}<form onSubmit={e=>{e.preventDefault();if(!busy&&answer)play(answer)}}>{board?<button type="button" onClick={()=>A('')}>{t('Vrati tablu','Reset board')}</button>:s.p.options?null:<input aria-label={t('Odgovor','Answer')} inputMode="numeric" autoComplete="off" maxLength={6} placeholder={t('Tvoj odgovor','Your answer')} value={answer} onChange={e=>A(e.target.value.replace(/\D/g,''))}/>}<button disabled={busy||!answer||!!s.p.take&&answer.length!==s.p.take}>{t('Proveri','Submit')} →</button></form>
 {practice&&!s.creative&&<button disabled={busy} onClick={()=>confirm(t('Zameni ovu vežbu novim zagonetkama?','Replace this practice with new puzzles?'))&&play('repeat')}>{t('Nove zagonetke','New riddles')}</button>}
 {tier==='nightmare'?<p>{label(tier,en)} · {t('Bez pomoći','No hints')}</p>:s.p.hint?<p>✳ {s.p.hint}</p>:<button disabled={busy} onClick={()=>play('hint')}>+ {t('Otkrij trag','Reveal hint')} (−50)</button>}</>:<>
 {s.board.length>0&&<h3>{cup?'Cup • Top 10':t('Danas • Top 10','Today • Top 10')}</h3>}
 {s.board.map((r:any,i:number)=><aside key={i}>{i+1}. {r.me?t('Ti','You'):r.name||t('Putnik','Traveller')}<span>{r.score}{' · '+clock(r.elapsed)}</span></aside>)}
 <button onClick={()=>navigator.clipboard.writeText('ENIGMA '+(cup?t('KUP ','CUP '):label(tier,en)+' ')+s.date+' • '+s.score+'/1500 · '+clock(s.finished-s.started)+' '+location.origin).then(()=>F(t('Kopirano','Copied'))).catch(()=>F(location.origin))}>{t('Kopiraj rezultat','Copy result')} ↗</button></>}
 </article>
 {practice&&<>{(s.stage||1)<10?<button className="tune" disabled={busy} onClick={()=>play('reset')}>{t('Sledeći nivo','Next level')} · {(s.stage||1)+1}/10 →</button>:<p className="locked">🔒 {t('Nivo 11','Level 11')} · ENIGMA+</p>}
 <button disabled={busy} onClick={()=>play('repeat')}>↻ {t('Ponovi nivo','Replay level')}</button></>}
 {!practice&&!cup&&<footer>{t('Novi dosije u ponoć • Beograd','Next case at midnight • Belgrade')}</footer>}</>}
 {(!s||s.finished)&&!cup&&<Library en={en} go={go}/>}<p role="status">{error}</p></>}{!en&&!s&&<Season page={page}/>}{!en&&!s&&!['news','admin','rank','library','arcade'].includes(page)&&<Bonus mode={page}/>}<Report page={page} en={en}/></div></main>
}
createRoot(document.getElementById('root')!).render(<App/>)

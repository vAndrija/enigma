import {Journey} from './journey'
import {Clues} from './clues'
import {Speed,clock} from './speed'
import {levelOf,prefix,label,levels,type Level} from '../packages/levels'
import {feedback} from './feedback'
import {Report} from './report'
import {Guide} from "./guide"
import {News} from './news'
import {Duel} from './duel'
import {Hub,Express} from './hub'
import {Profile} from './profile'
import {Board} from './board'
import React,{useRef,useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import './style.css'
import './shell.css'
import './play.css'
import './departure.css'
import './journey.css'
import {Directory,Icon} from './directory'
function Notes({id,en}:{id:string,en:boolean}){
 return <details><summary>{en?'Scratchpad':'Beleške'}</summary><textarea maxLength={1800} aria-label={en?'Notes':'Beleške'} defaultValue={localStorage.getItem(id)||''} onChange={e=>localStorage.setItem(id,e.target.value)}/></details>
}
const pending=sessionStorage.getItem('pendingInvite')
if(pending==='/admin'&&!location.search){history.replaceState(null,'','/admin');sessionStorage.removeItem('pendingInvite')}
if(pending&&/^#(duel)-[a-f0-9-]+$/.test(pending)&&!location.hash&&!location.search){
 history.replaceState(null,'',pending);sessionStorage.removeItem('pendingInvite')
}
function route(){
 if(location.pathname==='/admin')return 'admin'
 const id=location.hash.slice(1)
 return id==='rank'?'rank':/^duel(?:-[a-f0-9-]{36})?$/.test(id)?'duel':'train'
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
 function library(){go('train')}
 useEffect(()=>{
 const old=history.scrollRestoration
 history.scrollRestoration='manual'
 function pop(){
 const id=route(),state=history.state
 navigate(id)
 if(state?.run&&state.page===id&&id==='train'&&!state.training){
 H(levelOf(state.level,false));S(state.run);T(Date.now())
 }
 }
 window.addEventListener('popstate',pop)
 return ()=>{window.removeEventListener('popstate',pop);history.scrollRestoration=old}
 },[])
 const [level,H]=useState<Level>(()=>levelOf(localStorage.mode,localStorage.mode!=='classic'))
 const [en,E]=useState(localStorage.lang==='en'),[s,S]=useState<any>(),[busy,B]=useState(false),[answer,A]=useState(''),[error,F]=useState(''),[now,T]=useState(Date.now())
 const tier=level,hard=tier==='hard'
 const t=(a:string,b:string)=>en?b:a
 const [status,setStatus]=useState<Record<string,string>>({})
 const key=prefix(tier)+new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Belgrade'}).format(new Date())
 const mode=status[key]
 useEffect(()=>{
 const ctrl=new AbortController()
 fetch('/status',{signal:ctrl.signal}).then(r=>r.json()).then((data:any)=>setStatus(data?.games||{})).catch(()=>{})
 return ()=>ctrl.abort()
 },[tier,page])
 useEffect(()=>{
 if(!error)return
 const timer=setTimeout(()=>F(''),4000)
 return ()=>clearTimeout(timer)
 },[error])
 function leave(){S(null);A('');F('')}
 const board=s?.p?.board
 async function play(value?:string){
 const token=generation.current
 B(true);F('')
 try{
 const res=await fetch('/play',{method:'POST',headers:{'x-game':'1','Content-Type':'application/json'},body:JSON.stringify({level:tier,begin:!s,hard,en,value,rev:s?.rev,game:s?.game})})
 if(token!==generation.current)return
 if(res.status===409){leave();setStatus({});F(t('Izazov je promenjen. Pokreni današnju igru.','The challenge changed. Start today’s game.'));return}
 if(!res.ok)throw Error()
 const next:any=await res.json()
 if(token!==generation.current)return
 next.offset=next.serverNow-Date.now()
 const entry={page,level,run:next}
 if(!s&&!history.state?.run)history.pushState(entry,'',location.href)
 else history.replaceState(entry,'',location.href)
 if(value&&value!=='hint'&&value!=='reset'&&value!=='repeat')feedback(next.finished?'win':next.step>s.step?'good':'bad')
 if(value&&next.step===s.step&&next.mistakes>s.mistakes)F(t('Pokušaj ponovo. −10','Try again. −10'))
 setStatus(prev=>({...prev,[next.game]:next.finished?"done":"resume"}));S(next);if(value!=='hint')A('');T(Date.now())
 }catch{if(token===generation.current)F(t('Veza je prekinuta. Osveži stranicu.','Connection lost. Refresh the page.'))}finally{if(token===generation.current)B(false)}
 }
 useEffect(()=>{if(s)play();document.documentElement.lang=en?'en':'sr-Latn-RS';localStorage.mode=level;localStorage.lang=en?'en':'sr'},[en,tier])
 useEffect(()=>{if(!s||s.finished)return;let i=setInterval(()=>T(Date.now()),1000);return()=>clearInterval(i)},[s?.started,s?.step,s?.finished])
 React.useLayoutEffect(()=>{if(s)window.scrollTo({top:0,behavior:"instant"})},[s?.started,s?.step,s?.finished])
 
 return <main className="desk" data-page={page} data-playing={!!s} data-level={tier}><header><button className="brand" aria-label={en?"Enigma home":"Enigma početna"} onClick={()=>go('train')}><strong><svg width="35" height="35" viewBox="0 0 36 36" aria-hidden="true"><path fill="#ad9aff" d="M18 0L36 18L18 36L0 18Z"/><path fill="#181729" d="M18 5L21 15L31 18L21 21L18 31L15 21L5 18L15 15Z"/><circle cx="18" cy="18" r="3" fill="#133c39"/></svg> ENIGMA</strong></button><Directory en={en} page={page} go={go}/><Profile en={en} go={go}/><button disabled={busy} onClick={()=>E(!en)}>{en?'SR':'EN'} ⇄</button></header>
 <div className="middle" key={visit}>{(page!=='train'||s)&&<Guide page={page} en={en}/>}
 {page==='rank'?<Hub en={en} level={tier} choose={H} play={()=>go('train')}/>:page==='admin'?<News en={en} admin/>:page==='duel'?<Duel en={en} level={level} back={library}/>:<>
 {!s&&<>
 <div className="nightSky"><Express/></div>
 <div className="departure">
 <div className="dateLine"><i/>{t('Dnevni izazov','Daily challenge')}<span/> {new Intl.DateTimeFormat(en?'en-GB':'sr-Latn-RS',{day:'numeric',month:'long',timeZone:'Europe/Belgrade'}).format(new Date())}</div>
 <h1>{t('Noćni','Night')} <em>{t('voz','train')}</em></h1>
 <p>{t('Reši četiri zagonetke i otvori sef. U njemu je tvoja karta za noćni voz.','Solve four puzzles and open the vault. Your ticket for the night train is inside.')}</p>
 <nav aria-label={t('Težina','Difficulty')}>{levels.map(l=><button key={l} disabled={busy} aria-pressed={tier===l} onClick={()=>{if(tier!==l){leave();H(l)}}}><svg width="18" height="16" viewBox="0 0 18 16" aria-hidden="true">{[0,1,2].map(j=><rect key={j} x={1+j*6} y={10-j*4} width="4" height={5+j*4} rx="1" fill="currentColor" opacity={l==='hard'||!j?1:.3}/>)}</svg>{label(l,en)}</button>)}</nav>
 <button className="depart" disabled={busy} onClick={()=>play()}>{mode==='done'?t('Pogledaj rezultat','View result'):mode==='resume'?t('Nastavi igru','Continue game'):t('Započni igru','Start game')} <Icon id="arrow"/></button>
 {mode==='resume'&&<small>{t('Vreme teče od prvog pokretanja.','Time runs from your first start.')}</small>}
 </div>
 <div className="platform"><Guide page={page} en={en}/><Speed level={tier} en={en} now={now}/></div>
 </>}
 {s&&<><Journey en={en} run={s} now={now}/><Speed level={tier} en={en} now={now} run={s}/>
 <article className="activeRun" key={s.step}><small>{label(tier,en)}　/　{t('NOĆNI VOZ','NIGHT TRAIN')}</small>
 {s.p?<><h1>{s.p.name}</h1><p>{s.p.task}</p>
 <section className={hard?'expert':''}>{board?<Board data={s.p.data} answer={answer} set={A} en={en}/>:s.p.options?<Clues p={s.p} value={answer} set={A} en={en}/>:<pre>{s.p.data}</pre>}</section></>:<><h1 className="celebrate">{t('Sef je otvoren.','Vault opened.')}</h1><p>{t('Pronašao si kartu za noćni voz.','You found a ticket for the night train.')} +{s.score}</p></>}
 <div className="stubs">{Array.from({length:5},(_,i)=><mark key={i} className={i===s.step?'current':''}><small>0{i+1}</small>{s.past[i]?.length>6?s.past[i][0]+"…"+s.past[i].slice(-1):s.past[i]||'·'}</mark>)}</div>
 {s.p?<>{hard&&<Notes key={s.game+s.started} id={s.game+s.started} en={en}/>}<form onSubmit={e=>{e.preventDefault();if(!busy&&answer)play(answer)}}>{board?<button type="button" onClick={()=>A('')}>{t('Vrati tablu','Reset board')}</button>:s.p.options?null:<input aria-label={t('Odgovor','Answer')} inputMode="numeric" autoComplete="off" maxLength={6} placeholder={t('Tvoj odgovor','Your answer')} value={answer} onChange={e=>A(e.target.value.replace(/\D/g,''))}/>}<button disabled={busy||!answer||!!s.p.take&&answer.length!==s.p.take}>{t('Proveri','Submit')} →</button></form>
 {s.p.hint?<p>✳ {s.p.hint}</p>:<button disabled={busy} onClick={()=>play('hint')}>+ {t('Otkrij trag','Reveal hint')} (−50)</button>}</>:<>
 {s.board.length>0&&<h3>{t('Danas • Top 10','Today • Top 10')}</h3>}
 {s.board.map((r:any,i:number)=><aside key={i}>{i+1}. {r.me?t('Ti','You'):r.name||t('Putnik','Traveller')}<span>{r.score}{' · '+clock(r.elapsed)}</span></aside>)}
 <button className="tune" onClick={()=>navigator.clipboard.writeText('ENIGMA '+(label(tier,en)+' ')+s.date+' • '+s.score+'/1500 · '+clock(s.finished-s.started)+' '+location.origin).then(()=>F(t('Kopirano','Copied'))).catch(()=>F(location.origin))}>{t('Kopiraj rezultat','Copy result')} ↗</button></>}
 </article>
 {<footer>{t('Novi dosije u ponoć • Beograd','Next case at midnight • Belgrade')}</footer>}</>}
 {s?.finished&&<div className="raceLinks"><button onClick={()=>go('duel')}><Icon id="duel"/>{t('Igraj sa društvom','Play together')}</button><button onClick={()=>go('rank')}><Icon id="rank"/>{t('Današnji rezultati','Today’s scores')}</button></div>}
 {error&&<p className="railToast" role="status">{error}</p>}</>}<Report page={page} en={en}/></div></main>
}
createRoot(document.getElementById('root')!).render(<App/>)

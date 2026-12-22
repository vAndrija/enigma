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
import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import './style.css'
function Notes({id,en}:{id:string,en:boolean}){
 return <details><summary>{en?'Scratchpad':'Bilješke'}</summary><textarea maxLength={1800} aria-label={en?'Notes':'Bilješke'} defaultValue={localStorage.getItem(id)||''} onChange={e=>localStorage.setItem(id,e.target.value)}/></details>
}
const pending=sessionStorage.getItem('pendingInvite')
if(pending&&/^#(duo|room|duel)-[a-f0-9-]+$/.test(pending)&&!location.hash&&!location.search){
 history.replaceState(null,'',pending);sessionStorage.removeItem('pendingInvite')
}
function App(){
 const [page,show]=useState(location.hash.startsWith('#duel-')?'duel':location.hash.startsWith('#room-')?'party':location.hash.startsWith('#duo-')?'duo':'train')
 function go(id:string){
 if(busy)return
 if(['duo','party','duel'].includes(page)&&page!==id)history.replaceState(null,'',location.pathname)
 leave();show(['night','sprint'].includes(id)?'train':id)
 requestAnimationFrame(()=>{if(id==='night'||id==='sprint')document.querySelector(id==='night'?'.night':'#sprint')?.scrollIntoView();else window.scrollTo(0,0)})
 }
 const [hard,H]=useState(localStorage.mode!=='classic')


 const [en,E]=useState(localStorage.lang==='en'),[practice,P]=useState(false),[s,S]=useState<any>(),[busy,B]=useState(false),[answer,A]=useState(''),[error,F]=useState(''),[now,T]=useState(Date.now())
 const t=(a:string,b:string)=>en?b:a
 const [status,setStatus]=useState<Record<string,string>>({})
 const key=(hard?'expert-':'')+(practice?'practice':new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Belgrade'}).format(new Date()))
 const mode=status[key]
 useEffect(()=>{
 const ctrl=new AbortController()
 fetch('/status',{signal:ctrl.signal}).then(r=>r.json()).then((data:any)=>setStatus(data.games)).catch(()=>{})
 return ()=>ctrl.abort()
 },[hard,practice])
 function leave(){S(null);A('');F('')}
 const board=hard&&s?.step===2
 async function play(value?:string){
 B(true);F('')
 try{
 const res=await fetch('/play',{method:'POST',headers:{'x-game':'1','Content-Type':'application/json'},body:JSON.stringify({begin:!s,hard,practice,en,value,rev:s?.rev,game:s?.game})})
 if(res.status===409){leave();return}
 if(!res.ok)throw Error()
 const next:any=await res.json()
 if(value&&next.step===s.step&&next.mistakes>s.mistakes)F(t('Pokušaj ponovo. −10','Try again. −10'))
 S(next);if(value!=='hint')A('');T(Date.now())
 }catch{F(t('Veza je prekinuta. Osvježi stranicu.','Connection lost. Refresh the page.'))}finally{B(false)}
 }
 useEffect(()=>{if(s)play();document.documentElement.lang=en?'en':'sr';localStorage.mode=hard?'expert':'classic';localStorage.lang=en?'en':'sr'},[practice,en,hard])
 useEffect(()=>{if(!s||s.finished)return;let i=setInterval(()=>T(Date.now()),1000);return()=>clearInterval(i)},[s?.started,s?.finished])
 const sec=s?Math.max(0,Math.floor(((s.finished||now)-s.started)/1000)):0
 return <main className="desk"><header><strong><b>✳</b> ENIGMA</strong><Profile en={en}/><button disabled={busy} onClick={()=>E(!en)}>{en?'SR':'EN'} ⇄</button></header>
 <Hub en={en} refresh={page+String(s?.finished)} go={go}/>
 <div className="middle">{page==='month'?<Monthly key={String(en)} en={en} back={()=>go('train')}/>:page==='duel'?<Duel en={en} hard={hard} back={()=>go('train')}/>:page==='lab'?<Lab en={en} back={()=>go('train')}/>:page==='relay'?<Relay en={en} back={()=>go('train')}/>:page==='party'?<Party en={en} back={()=>go('train')}/>:page==='escape'?<Escape en={en} back={()=>go('train')}/>:page!=='train'?<Studio en={en} duo={page==='duo'} back={()=>go('train')}/>:<>
 <div className="chooser">
 <nav className="mode">{[t('Ekspert','Expert'),t('Osnovni','Classic')].map((label,i)=><button key={i} disabled={busy} aria-pressed={hard===!i} onClick={()=>{if(hard!==!i){leave();H(!i)}}}>{label}</button>)}</nav>
 <nav>{[t('Dnevna misija','Daily case'),t('Trening','Practice')].map((v,i)=><button key={i} aria-pressed={practice===!!i} disabled={busy} onClick={()=>{if(practice!==!!i){leave();P(!!i)}}}>{v}</button>)}</nav>
 </div>
 {!s&&<article className="intro"><Express/><div className="panelbody">
 <small>{hard?t('EKSPERT','EXPERT'):t('OSNOVNI','CLASSIC')}　/　{practice?t('TRENING','PRACTICE'):t('DNEVNA MISIJA','DAILY CASE')}</small>
 <h1>{t('Posljednji voz','The last train')}</h1>
 <p>{hard?t('Rekonstruiši red vožnje, pronađi skriveni teret i ugasi signalne lampice. Četiri rješenja otvaraju posljednji sef.','Rebuild the timetable, locate hidden cargo and turn off the lights. Four solutions unlock the final vault.'):t('Prati obrasce i poveži četiri rješenja da otvoriš posljednji sef.','Follow the patterns and combine four answers to unlock the final vault.')}</p>
 <aside>05 {t('zadataka','stages')} <span>1 000 {t('bodova','points')}</span></aside>
 <button disabled={busy} onClick={()=>play()}>{mode==='done'?t('Pogledaj rezultat','View result'):mode==='resume'?t('Nastavi igru','Continue game'):t('Započni igru','Start game')} →</button>
 <footer>{mode==='done'?t('Misija završena','Mission complete'):mode==='resume'?t('Vrijeme teče od prvog pokretanja.','Time runs from your first start.'):t('Vrijeme počinje tek kad pokreneš igru.','The timer starts when you press play.')}</footer>
 </div></article>}
 {!s&&<button className="duellink" onClick={()=>go('duel')}>1 × 1　{t('Izazovi prijatelja','Challenge a friend')} →</button>}
 {s&&<><aside>{s.date} <span>◷ {Math.floor(sec/60)}:{String(sec%60).padStart(2,'0')}　{s.score} / 1000</span></aside>
 <article><small>{practice?t('VJEŽBA','TRAINING'):t('DOSIJE • POSLJEDNJI VOZ','CASE • THE LAST TRAIN')}</small>
 {s.p?<><h1>{s.p.name}</h1><p>{s.p.task}</p>
 <section className={hard?'expert':''}>{board?<Board data={s.p.data} answer={answer} set={A} en={en}/>:<pre>{s.p.data}</pre>}</section></>:<><h1>{t('Sef je otvoren.','Vault opened.')}</h1><p>{t('Pronašao si kartu za posljednji voz.','You found a ticket for the last train.')} +{s.score}</p></>}
 <div>{Array.from({length:5},(_,i)=><mark key={i} className={i===s.step?'current':''}><small>0{i+1}</small>{s.past[i]||'·'}</mark>)}</div>
 {s.p?<>{hard&&<Notes key={s.game+s.started} id={s.game+s.started} en={en}/>}<form onSubmit={e=>{e.preventDefault();if(!busy&&answer)play(answer)}}>{board?<button type="button" onClick={()=>A('')}>{t('Vrati tablu','Reset board')}</button>:<input aria-label={t('Odgovor','Answer')} inputMode="numeric" autoComplete="off" maxLength={6} placeholder={t('Tvoj odgovor','Your answer')} value={answer} onChange={e=>A(e.target.value.replace(/\D/g,''))}/>}<button disabled={busy||!answer}>{t('Provjeri','Submit')} →</button></form>
 {s.p.hint?<p>✳ {s.p.hint}</p>:<button disabled={busy} onClick={()=>play('hint')}>+ {t('Otkrij trag','Reveal hint')} (−50)</button>}</>:<>
 {s.board.length>0&&<h3>{t('Danas • Top 10','Today • Top 10')}</h3>}
 {s.board.map((r:any,i:number)=><aside key={i}>{i+1}. {r.me?t('Ti','You'):t('Putnik','Traveller')}<span>{r.score}</span></aside>)}
 <button onClick={()=>navigator.clipboard.writeText('ENIGMA '+(hard?'Expert ':'Classic ')+s.date+' • '+s.score+'/1000 '+location.origin).then(()=>F(t('Kopirano','Copied'))).catch(()=>F(location.origin))}>{t('Kopiraj rezultat','Copy result')} ↗</button></>}
 </article>
 {practice&&<button disabled={busy} onClick={()=>play('reset')}>↻ {t('Nova vježba','New practice')}</button>}
 {!practice&&<footer>{t('Novi dosije u ponoć • Beograd','Next case at midnight • Belgrade')}</footer>}</>}
 {(!s||s.finished)&&<div className="pair"><button onClick={()=>go('studio')}><small>▤　ENIGMA OS</small>{t('Istražni sto','Case desk')} ↗</button><button onClick={()=>go('duo')}><small>◷　ENIGMA DUO</small>{t('Misija za dvoje','Duo mission')} ↗</button></div>}
 {(!s||s.finished)&&<button className="caseLink" disabled={busy} onClick={()=>{go('month')}}><small>{t('MJESEČNA MISTERIJA','MONTHLY MYSTERY')}</small><em>{t('Šesti vagon','The sixth car')} ↗</em>{t('Otvori dosije','Open file')} →</button>}
 {(!s||s.finished)&&<><div className="pair extra"><button onClick={()=>go('escape')}><small>ESCAPE　/　24 H</small>{t('Čekaonica','Waiting room')} ↗</button><button onClick={()=>go('party')}><small>PARTY　/　4 – 8</small>{t('Saboter','Saboteur')} ↗</button></div><button className="relaylink" onClick={()=>go('relay')}>◎　{t('Protokol 17 · Zajednička misija','Protocol 17 · Community mission')} ↗</button><button className="relaylink" onClick={()=>go('lab')}>✳　{t('Poligon · 6 mini-igara','Lab · 6 mini games')} ↗</button><Night en={en}/><Flash en={en}/></>}<p role="status">{error}</p></>}</div></main>
}
createRoot(document.getElementById('root')!).render(<App/>)

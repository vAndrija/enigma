import {Night} from './night.tsx'
import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import './style.css'
function Board({data,answer,set,en}:{data:string,answer:string,set:(s:string)=>void,en:boolean}){
 return <fieldset>{[...data].map((bit,i)=>{
 const on=[...answer].reduce((lit,n)=>{
 const j=+n-1
 return Math.abs(j%3-i%3)+Math.abs(Math.floor(j/3)-Math.floor(i/3))<=1?!lit:lit
 },bit==='1')
 const key=String(i+1),active=answer.includes(key)
 return <button key={i} aria-pressed={active} aria-label={key+' '+(on?(en?'on':'upaljeno'):(en?'off':'ugašeno'))} className={on?'lit':''} onClick={()=>set(active?answer.replace(key,''):[...answer,key].sort().join(''))}>{key}{on?' ●':' ○'}</button>
 })}</fieldset>
}
function Notes({id,en}:{id:string,en:boolean}){
 return <details><summary>{en?'Scratchpad':'Bilješke'}</summary><textarea maxLength={1800} aria-label={en?'Notes':'Bilješke'} defaultValue={localStorage.getItem(id)||''} onChange={e=>localStorage.setItem(id,e.target.value)}/></details>
}
function App(){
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
 return <main><header><strong><b>✳</b> ENIGMA</strong><button disabled={busy} onClick={()=>E(!en)}>{en?'SR':'EN'} ↗</button></header>
 <nav className="mode">{[t('Ekspert','Expert'),t('Osnovni','Classic')].map((label,i)=><button key={i} disabled={busy} aria-pressed={hard===!i} onClick={()=>{if(hard!==!i){leave();H(!i)}}}>{label}</button>)}</nav>
 <nav>{[t('Dnevna misija','Daily case'),t('Trening','Practice')].map((v,i)=><button key={i} aria-pressed={practice===!!i} disabled={busy} onClick={()=>{if(practice!==!!i){leave();P(!!i)}}}>{v}</button>)}</nav>
 {!s&&<article className="intro">
 <small>{hard?t('EKSPERT','EXPERT'):t('OSNOVNI','CLASSIC')}　/　{practice?t('TRENING','PRACTICE'):t('DNEVNA MISIJA','DAILY CASE')}</small>
 <h1>{t('Posljednji voz','The last train')}</h1>
 <p>{hard?t('Rekonstruiši red vožnje, pronađi skriveni teret i ugasi signalne lampice. Četiri rješenja otvaraju posljednji sef.','Rebuild the timetable, locate hidden cargo and turn off the lights. Four solutions unlock the final vault.'):t('Prati obrasce i poveži četiri rješenja da otvoriš posljednji sef.','Follow the patterns and combine four answers to unlock the final vault.')}</p>
 <aside>05 {t('zadataka','stages')} <span>1 000 {t('bodova','points')}</span></aside>
 <button disabled={busy} onClick={()=>play()}>{mode==='done'?t('Pogledaj rezultat','View result'):mode==='resume'?t('Nastavi igru','Continue game'):t('Započni igru','Start game')} →</button>
 <footer>{mode==='done'?t('Misija završena','Mission complete'):mode==='resume'?t('Vrijeme teče od prvog pokretanja.','Time runs from your first start.'):t('Vrijeme počinje tek kad pokreneš igru.','The timer starts when you press play.')}</footer>
 </article>}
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
 {(!s||s.finished)&&<Night en={en}/>}<p role="status">{error}</p></main>
}
createRoot(document.getElementById('root')!).render(<App/>)

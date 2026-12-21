import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import './style.css'
function App(){
 const [en,E]=useState(localStorage.lang==='en'),[practice,P]=useState(false),[s,S]=useState<any>(),[busy,B]=useState(false),[answer,A]=useState(''),[error,F]=useState(''),[now,T]=useState(Date.now())
 const t=(a:string,b:string)=>en?b:a
 async function play(value?:string){
 B(true);F('')
 try{
 const res=await fetch('/play',{method:'POST',headers:{'x-game':'1','Content-Type':'application/json'},body:JSON.stringify({practice,en,value,rev:s?.rev,game:s?.game})})
 if(!res.ok)throw Error()
 const next:any=await res.json()
 if(value&&next.step===s.step&&next.mistakes>s.mistakes)F(t('Pokušaj ponovo. −10','Try again. −10'))
 S(next);A('');T(Date.now())
 }catch{F(t('Veza je prekinuta. Osvježi stranicu.','Connection lost. Refresh the page.'))}finally{B(false)}
 }
 useEffect(()=>{play();document.documentElement.lang=en?'en':'sr';localStorage.lang=en?'en':'sr'},[practice,en])
 useEffect(()=>{let i=setInterval(()=>T(Date.now()),1000);return()=>clearInterval(i)},[])
 const sec=s?Math.max(0,Math.floor(((s.finished||now)-s.started)/1000)):0
 return <main><header><strong><b>✳</b> ENIGMA</strong><button disabled={busy} onClick={()=>E(!en)}>{en?'SR':'EN'} ↗</button></header>
 <nav>{[t('Dnevna misija','Daily case'),t('Trening','Practice')].map((v,i)=><button key={i} aria-pressed={practice===!!i} disabled={busy} onClick={()=>P(!!i)}>{v}</button>)}</nav>
 {s&&<><aside>{s.date} <span>◷ {Math.floor(sec/60)}:{String(sec%60).padStart(2,'0')}　{s.score} / 1000</span></aside>
 <article><small>{practice?t('VJEŽBA','TRAINING'):t('DOSIJE • POSLJEDNJI VOZ','CASE • THE LAST TRAIN')}</small>
 {s.p?<><h1>{s.p.name}</h1><p>{s.p.task}</p>
 <section><pre>{s.p.data}</pre></section></>:<><h1>{t('Sef je otvoren.','Vault opened.')}</h1><p>{t('Pronašao si kartu za posljednji voz.','You found a ticket for the last train.')} +{s.score}</p></>}
 <div>{Array.from({length:5},(_,i)=><mark key={i} className={i===s.step?'current':''}><small>0{i+1}</small>{s.past[i]||'·'}</mark>)}</div>
 {s.p?<><form onSubmit={e=>{e.preventDefault();if(!busy&&answer)play(answer)}}><input aria-label={t('Odgovor','Answer')} inputMode="numeric" autoComplete="off" maxLength={6} placeholder={t('Tvoj odgovor','Your answer')} value={answer} onChange={e=>A(e.target.value.replace(/\D/g,''))}/><button disabled={busy||!answer}>{t('Provjeri','Submit')} →</button></form>
 {s.p.hint?<p>✳ {s.p.hint}</p>:<button disabled={busy} onClick={()=>play('hint')}>+ {t('Otkrij trag','Reveal hint')} (−50)</button>}</>:<>
 {s.board.length>0&&<h3>{t('Danas • Top 10','Today • Top 10')}</h3>}
 {s.board.map((r:any,i:number)=><aside key={i}>{i+1}. {r.me?t('Ti','You'):t('Putnik','Traveller')}<span>{r.score}</span></aside>)}
 <button onClick={()=>navigator.clipboard.writeText('ENIGMA '+s.date+' • '+s.score+'/1000 '+location.origin).then(()=>F(t('Kopirano','Copied'))).catch(()=>F(location.origin))}>{t('Kopiraj rezultat','Copy result')} ↗</button></>}
 </article>
 {practice&&<button disabled={busy} onClick={()=>play('reset')}>↻ {t('Nova vježba','New practice')}</button>}
 {!practice&&<footer>{t('Novi dosije u ponoć • Beograd','Next case at midnight • Belgrade')}</footer>}</>}
 <p role="status">{error}</p></main>
}
createRoot(document.getElementById('root')!).render(<App/>)

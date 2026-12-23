import {Clues} from './clues'
import {Speed,clock} from './speed'
import {GameTitle} from './directory'
import {label,levels,type Level} from '../packages/levels'
import {feedback} from './feedback'
import {useLive} from './live'
import React,{useState,useEffect} from 'react'
import {Board} from './board'
export function Duel({en,level:initial,back}:{en:boolean,level:Level,back:()=>void}){
 const t=(a:string,b:string)=>en?b:a
 const id=location.hash.match(/^#duel-([a-f0-9-]{36})$/)?.[1]
 const [m,M]=useState<any>(),[value,V]=useState(''),[busy,B]=useState(false),[msg,F]=useState(''),[now,T]=useState(Date.now())
 const [level,L]=useState(initial)
 const run=m?.run
 React.useLayoutEffect(()=>{if(run)window.scrollTo({top:0,behavior:"instant"})},[run?.started,run?.step])
 async function send(action:string,answer?:string){
 const originUrl=location.href
 B(true);F('')
 try{
 const res=await fetch('/duel',{method:'POST',headers:{'x-game':'1'},body:JSON.stringify({action,level,en,room:m?.room||id,value:answer,rev:run?.rev})})
 if(!res.ok)throw Error(String(res.status))
 const next=await res.json() as any
 if(action==='answer'&&answer!=='hint')feedback(next.run?.finished?'win':next.run?.step>run?.step?'good':'bad')
 if(next.run?.mistakes>run?.mistakes&&action==='answer')F(t('Pogrešno · −10','Incorrect · −10'))
 if(action==='answer'&&answer!=='hint')V('')
 if(next.run)next.run.offset=next.run.serverNow-Date.now()
 M(next);T(Date.now());localStorage.latestDuel=next.room
 if(action!=='read'&&location.href===originUrl)history.replaceState(history.state,'','#duel-'+next.room)
 }catch(e){
 const code=(e as Error).message
 F(code==='401'?t('Prijavi se za duel.','Sign in to play.'):code==='409'?t('Drugi igrač je upravo odigrao. Osveži duel i ponovi.','Refresh the duel and retry.'):t('Duel je pun, istekao ili nije dostupan.','Duel is full, expired or unavailable.'))
 }finally{B(false)}
 }
 useEffect(()=>{if(id)send('read')},[en])
 useEffect(()=>{if(!run||run.finished)return;const timer=setInterval(()=>T(Date.now()),1000);return()=>clearInterval(timer)},[run?.started,run?.finished])
 const ready=m?.seats.length===2&&m.seats.every((s:any)=>s.points!=null)
 const [a,b]=m?.seats||[]
 const diff=ready?(a.points-b.points||b.elapsed-a.elapsed):0
 const last=localStorage.latestDuel
 const live=useLive(!ready&&m?.seats.some((s:any)=>s.me)?'d:'+m.room:undefined,busy,()=>send('read'))
 return <article className="studio"><button onClick={back}>← {t('Noćni voz','Night train')}</button>
 <small>1 VS 1　/　24 H</small><GameTitle id={'duel'}>{t('Dvoboj','Duel')}</GameTitle>{live&&<small role="status">🟢 {t('Uživo','Live')}</small>}
 {!run&&<p>{t('Dvoboj ima poseban niz zadataka i ne menja dnevni rezultat. Pošalji link prijatelju. Igrate istih pet zadataka, svako u svom terminu. Više bodova pobeđuje, a kod izjednačenja odlučuje vreme. Oba igrača se prijavljuju i vide nadimke.','Duels have separate puzzles and do not affect daily scores. Share a link. Solve the same five tasks at your own pace. Points decide, then elapsed time. Both players sign in and see nicknames.')}</p>}
 {!m&&!id?<div className="duelLevels">{levels.map(l=><button key={l} aria-pressed={level===l} onClick={()=>L(l)}>{label(l,en)}</button>)}</div>:<h3>{label(m?.level||level,en)}</h3>}
 <Speed level={m?.level||level} en={en} run={run} now={now}/>
 {!m&&!id&&<><button className="tune" disabled={busy} onClick={()=>send('create')}>{t('Kreiraj duel','Create duel')}</button>
 {last&&<button onClick={()=>{location.hash='duel-'+last;location.reload()}}>{t('Poslednji duel','Latest duel')} ↗</button>}</>}
 {m&&<>
 {m.seats.map((s:any,i:number)=><aside key={i}>{s.name}{s.me?' ◉':''}<span>{s.points===null?s.step+'/5':s.points+' pts · '+(s.elapsed/1000).toFixed(2)+' s'}</span></aside>)}
 {m.host&&<button onClick={()=>navigator.clipboard.writeText(location.href).then(()=>F(t('Link kopiran','Link copied'))).catch(()=>F(location.href))}>↗ {t('Kopiraj poziv','Copy invite')}</button>}
 {!run&&<button disabled={busy} className="tune" onClick={()=>send('begin')}>{t('Započni igru','Start game')} →</button>}
 {run?.p&&<><aside>{clock(now+(run.offset||0)-run.started)} <span>{run.score} pts</span></aside><h2>{run.p.name}</h2><p>{run.p.task}</p>
 {run.p.board?<section><Board data={run.p.data} set={V} answer={value} en={en}/></section>:run.p.options?<Clues p={run.p} value={value} set={V} en={en}/>:<pre>{run.p.data}</pre>}
 <p>{run.past.map((v:string)=>v.length>6?v[0]+'…'+v.slice(-1):v).join('  ·  ')}</p>
 <form onSubmit={e=>{e.preventDefault();if(!busy&&value)send('answer',value)}}>
 {!run.p.options&&!(run.p.board)&&<input inputMode="numeric" aria-label={en?"Answer":"Odgovor"} maxLength={6} value={value} onChange={e=>V(e.target.value.replace(/\D/g,''))}/>}
 <button disabled={busy||!value||!!run.p.take&&value.length!==run.p.take}>{t('Proveri','Submit')}</button></form>
 {m.level==='nightmare'?null:run.p.hint?<p>{run.p.hint}</p>:<button disabled={busy} onClick={()=>send('answer','hint')}>{t('Trag','Hint')} −50</button>}</>}
 {ready?<div className="solved">{diff?t('Pobednik · ','Winner · ')+(diff>0?a:b).name:t('Nerešeno','Draw')}</div>:run?.finished?<p>{t('Čeka se drugi rezultat.','Waiting for opponent.')}</p>:null}</>}
 {(id||m)&&<button disabled={busy} onClick={()=>send('read')}>↻ {t('Osveži duel','Refresh duel')}</button>}
 <output>{msg}</output></article>
}

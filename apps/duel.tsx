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
 B(true);if(action!=='read')F('')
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
 F(code==='401'?t('Prijavi se za igru sa društvom.','Sign in to play.'):code==='409'?t('Osveži sobu i pokušaj ponovo.','Refresh the room and retry.'):t('Soba je puna, igra je počela ili je poziv istekao.','The room is full, started or expired.'))
 }finally{B(false)}
 }
 useEffect(()=>{if(id)send('read')},[en])
 useEffect(()=>{if(!run||run.finished)return;const timer=setInterval(()=>T(Date.now()),1000);return()=>clearInterval(timer)},[run?.started,run?.finished])
 const ready=m?.seats.length>=2&&m.seats.every((s:any)=>s.points!=null)
 const members=m?.seats||[]
 const joined=members.some((s:any)=>s.me)
 const ranked=[...members].sort((x,y)=>(y.points??-1)-(x.points??-1)||x.elapsed-y.elapsed||y.step-x.step)
 const winners=ready?ranked.filter(s=>s.points===ranked[0].points&&s.elapsed===ranked[0].elapsed):[]
 const waiting=m?.phase==='waiting'
 const last=localStorage.latestDuel
 const live=useLive(!ready&&m?.seats.some((s:any)=>s.me)?'d:'+m.room:undefined,busy,()=>send('read'))
 return <article className="studio"><button onClick={back}>← {t('Noćni voz','Night train')}</button>
 <small>{m?.capacity===2?'2':'2–6'} {t('IGRAČA','PLAYERS')}　/　24 H</small><GameTitle id={'duel'}>{t('Sa društvom','Play together')}</GameTitle>{live&&<small role="status">🟢 {t('Uživo','Live')}</small>}
 {!run&&<p>{t('Svi rešavate istih pet zadataka. Više bodova donosi pobedu, a kod izjednačenja odlučuje kraće vreme. Rezultat je odvojen od dnevne liste.','Everyone solves the same five puzzles. Highest score wins, then fastest time. Scores are separate from the daily board.')}</p>}
 {!m&&!id&&<p>{t('Prijavi se, izaberi težinu i pošalji link za najviše pet prijatelja. Kada se okupite, pokreni igru za sve.','Sign in, choose a difficulty and send the link to up to five friends. Start together when everyone is ready.')}</p>}
 {!m&&!id?<div className="duelLevels">{levels.map(l=><button key={l} aria-pressed={level===l} onClick={()=>L(l)}>{label(l,en)}</button>)}</div>:<h3>{label(m?.level||level,en)}</h3>}
 <Speed level={m?.level||level} en={en} run={run} now={now}/>
 {!m&&!id&&<><button className="tune" disabled={busy} onClick={()=>send('create')}>{t('Napravi sobu','Create room')}</button>
 {last&&<button onClick={()=>{location.hash='duel-'+last;location.reload()}}>{t('Poslednja soba','Last room')} ↗</button>}</>}
 {m&&<>
 <div className="crew">
 <small>{waiting?t('U SOBI','IN ROOM'):ready?t('KONAČNI PLASMAN','FINAL RESULTS'):t('NAPREDAK','PROGRESS')} · {members.length}/{m.capacity}</small>
 {ranked.map((s:any,i:number)=><aside key={s.name+i} className={s.me?'ownSeat':''}><span>{s.points!==null&&ranked.findIndex(x=>x.points===s.points&&x.elapsed===s.elapsed)+1+'. '}{s.name}{s.me?t(' (ti)',' (you)'):''}</span><span>{waiting?(s===members[0]?t('Domaćin','Host'):t('Spreman','Ready')):s.points===null?s.step+'/5':s.points+t(' bod.',' pts')+' · '+(s.elapsed/1000).toFixed(3)+' s'}</span></aside>)}
 </div>
 {m.host&&(waiting||!m.phase)&&<button onClick={()=>navigator.clipboard.writeText(location.href).then(()=>F(t('Link kopiran','Link copied'))).catch(()=>F(location.href))}>↗ {t('Kopiraj poziv','Copy invite')}</button>}
 {waiting&&<p>{m.host?t('Sačekaj sve prijatelje. Kada pokreneš igru, sat kreće za sve i soba se zaključava.','Wait for everyone. Starting the game locks the room and starts every clock.'):joined?t('Ostani ovde. Domaćin pokreće igru za sve.','Stay here. The host will start the game for everyone.'):t('Ulaskom deliš nadimak sa grupom. Domaćin pokreće igru za sve.','Joining shares your nickname. The host starts the game for everyone.')}</p>}
 {waiting&&!joined&&<button disabled={busy} className="tune" onClick={()=>send('join')}>{t('Pridruži se','Join room')}</button>}
 {!run&&(m.host||!m.phase)&&<button disabled={busy||(waiting&&members.length<2)} className="tune" onClick={()=>send('begin')}>{waiting?t('Pokreni za sve','Start for everyone'):t('Započni igru','Start game')} →</button>}
 {run?.p&&<><aside>{clock(now+(run.offset||0)-run.started)} <span>{run.score} pts</span></aside><h2>{run.p.name}</h2><p>{run.p.task}</p>
 {run.p.board?<section><Board data={run.p.data} set={V} answer={value} en={en}/></section>:run.p.options?<Clues p={run.p} value={value} set={V} en={en}/>:<pre>{run.p.data}</pre>}
 <p>{run.past.map((v:string)=>v.length>6?v[0]+'…'+v.slice(-1):v).join('  ·  ')}</p>
 <form onSubmit={e=>{e.preventDefault();if(!busy&&value)send('answer',value)}}>
 {!run.p.options&&!(run.p.board)&&<input inputMode="numeric" aria-label={en?"Answer":"Odgovor"} maxLength={6} value={value} onChange={e=>V(e.target.value.replace(/\D/g,''))}/>}
 <button disabled={busy||!value||!!run.p.take&&value.length!==run.p.take}>{t('Proveri','Submit')}</button></form>
 {m.level==='nightmare'?null:run.p.hint?<p>{run.p.hint}</p>:<button disabled={busy} onClick={()=>send('answer','hint')}>{t('Trag','Hint')} −50</button>}</>}
 {ready?<div className="solved">{winners.length===1?t('Pobednik','Winner'):t('Dele prvo mesto','Joint winners')} · {winners.map(s=>s.name).join(', ')}</div>:run?.finished?<p>{t('Završili','Finished')} · {ranked.filter(s=>s.points!==null).length}/{ranked.length}</p>:null}</>}
 {(id||m)&&<button disabled={busy} onClick={()=>send('read')}>↻ {t('Osveži sobu','Refresh room')}</button>}
 <output>{msg}</output></article>
}

import {Clues} from './clues'
import {Speed} from './speed'
import {Journey} from './journey'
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
 const [compact,fold]=useState(true)
 const [notice,notify]=useState('')
 const [copied,copy]=useState(false)
 const [offline,connection]=useState(false)
 const request=React.useRef(0)
 const room=location.origin+'/#duel-'+(m?.room||id)
 async function invite(){
 try{await navigator.clipboard.writeText(room);copy(true);setTimeout(()=>copy(false),3000)}
 catch{notify(room)}
 }
 React.useLayoutEffect(()=>{if(run)window.scrollTo({top:0,behavior:"instant"})},[run?.started,run?.step])
 async function send(action:string,answer?:string){
 const originUrl=location.href
 const seq=++request.current
 if(action!=='read'){B(true);F('')}
 try{
 const res=await fetch('/duel',{method:'POST',headers:{'x-game':'1'},body:JSON.stringify({action,level,en,room:m?.room||id,value:answer,rev:run?.rev})})
 if(seq!==request.current)return
 if(!res.ok)throw Error(String(res.status))
 const next=await res.json() as any
 if(seq!==request.current)return
 connection(false)
 if(next.left){localStorage.removeItem('latestDuel');back();return}
 if(next.run?.step!==run?.step||next.room!==m?.room){V('');notify('');F('')}
 if(action==='answer'&&answer!=='hint')feedback(next.run?.finished?'win':next.run?.step>run?.step?'good':'bad')
 if(next.run?.mistakes>run?.mistakes&&action==='answer')F(t('Pogrešno · −10','Incorrect · −10'))
 if(action==='answer'&&answer!=='hint')V('')
 if(next.run)next.run.offset=next.run.serverNow-Date.now()
 M(next);T(Date.now());if(next.seats.some((s:any)=>s.me&&!s.out))localStorage.latestDuel=next.room
 if(action!=='read'&&location.href===originUrl)history.replaceState(history.state,'','#duel-'+next.room)
 }catch(e){
 if(seq!==request.current)return
 const code=(e as Error).message
 if(!/^\d+$/.test(code)){connection(true);return}
 if(code==='404'&&localStorage.latestDuel===id)localStorage.removeItem('latestDuel')
 F(code==='401'?t('Prijavi se za igru sa društvom.','Sign in to play.'):code==='409'?t('Osveži sobu i pokušaj ponovo.','Refresh the room and retry.'):t('Soba je puna, igra je počela ili je poziv istekao.','The room is full, started or expired.'))
 }finally{if(action!=='read')B(false)}
 }
 useEffect(()=>{if(id)send('read')},[en])
 useEffect(()=>{if(!run||run.finished)return;const timer=setInterval(()=>T(Date.now()),1000);return()=>clearInterval(timer)},[run?.started,run?.finished])
 const ready=m?.seats.length>=2&&m.seats.every((s:any)=>s.points!=null||s.out)
 const members=m?.seats||[]
 const joined=members.some((s:any)=>s.me&&!s.out)
 const ranked=[...members].sort((x,y)=>Number(x.out)-Number(y.out)||(y.points??-1)-(x.points??-1)||x.elapsed-y.elapsed||y.step-x.step)
 const winners=ready?ranked.filter(s=>!s.out&&s.points===ranked[0].points&&s.elapsed===ranked[0].elapsed):[]
 const waiting=m?.phase==='waiting'
 const last=localStorage.latestDuel
 const live=useLive(!ready&&joined?'d:'+m.room:undefined,busy,()=>send('read'))
 useEffect(()=>{
 if(!joined||ready||busy||(live&&!offline))return
 const timer=setInterval(()=>{if(!document.hidden)send('read')},5000)
 return ()=>clearInterval(timer)
 },[joined,ready,busy,live,offline,m?.room,en])
 return <article className="studio groupRide">
 <div className="roomTop"><button onClick={back}>← {t('Noćni voz','Night train')}</button>
 <small>{live?t('● Uživo','● Live'):t('Privatna soba','Private room')} · 24 h</small></div>
 {!run&&<><h1>{waiting?t('Okupljanje','Lobby'):t('Sa društvom','Play together')}</h1>
 {!m&&!id&&<><div className="seatStrip" aria-hidden="true">{[1,2,3,4,5,6].map(i=><span key={i}>{'0'+i}</span>)}</div>
 <p>{t('Okupi 2 do 6 igrača. Svi krećete u isto vreme i rešavate istih pet zadataka. Više bodova pobeđuje, a zatim kraće vreme.','Gather 2–6 players. Same start, same five puzzles. Highest score wins, then fastest time.')}</p>
 <p>{t('Prijavi se, izaberi težinu i podeli poziv.','Sign in, choose a difficulty and share the invite.')}</p></>}</>}
 {offline&&<p role="alert">{t('Veza je prekinuta.','Connection lost.')} <button onClick={()=>send(m||id?'read':'create')}>{t('Pokušaj ponovo','Retry')}</button></p>}
 {msg&&<output role="status">{msg}</output>}
 {run&&<Journey run={run} en={en} now={now}/>}
 {!m&&!id?<div className="duelLevels">{levels.map(l=><button key={l} aria-pressed={level===l} onClick={()=>L(l)}>{label(l,en)}</button>)}</div>:!run&&m?<h3>{label(m.level,en)}</h3>:null}
 <Speed level={m?.level||level} en={en} run={run} now={now}/>
 {!m&&!id&&<><button className="tune" disabled={busy} onClick={()=>send('create')}>{t('Napravi sobu','Create room')}</button>
 {last&&<button onClick={()=>{location.hash='duel-'+last;location.reload()}}>{t('Poslednja soba','Last room')} ↗</button>}</>}
 {m&&<>
 {run?.p&&<button className="foldCrew" onClick={()=>fold(!compact)} aria-expanded={!compact}>{t('Poredak','Standings')} · {members.length} {compact?'＋':'−'}</button>}
 {(!run?.p||!compact)&&<div className="crew">
 <small>{waiting?t('U SOBI','IN ROOM'):ready?t('KONAČNI PLASMAN','FINAL RESULTS'):t('NAPREDAK','PROGRESS')} · {members.length}/{m.capacity}</small>
 {ranked.map((s:any,i:number)=><aside key={s.name+i} className={s.me?'ownSeat':''}><span>{s.points!==null&&ranked.findIndex(x=>x.points===s.points&&x.elapsed===s.elapsed)+1+'. '}{s.name}{s.me?t(' (ti)',' (you)'):''}</span><span>{waiting?(s===members[0]?t('Domaćin','Host'):t('Spreman','Ready')):s.out?t('Odustao','Withdrew'):s.points===null?s.step+'/5':s.points+t(' bod.',' pts')+' · '+(s.elapsed/1000).toFixed(3)+' s'}</span></aside>)}
 </div>}
 {m.host&&(waiting||!m.phase)&&<><button className="inviteBtn" onClick={invite}>{copied?t('✓ Poziv kopiran','✓ Invite copied'):t('Kopiraj poziv','Copy invite')} ↗</button>
 {typeof navigator.share==='function'&&<button onClick={()=>navigator.share({title:'ENIGMA',url:room}).catch(()=>{})}>{t('Podeli','Share')}</button>}
 {notice&&<output>{notice}</output>}</>}
 {waiting&&<p>{m.host?t('Sačekaj sve prijatelje. Kada pokreneš igru, sat kreće za sve i soba se zaključava.','Wait for everyone. Starting the game locks the room and starts every clock.'):joined?t('Ostani ovde. Domaćin pokreće igru za sve.','Stay here. The host will start the game for everyone.'):t('Ulaskom deliš nadimak sa grupom. Domaćin pokreće igru za sve.','Joining shares your nickname. The host starts the game for everyone.')}</p>}
 {waiting&&!joined&&<button disabled={busy} className="tune" onClick={()=>send('join')}>{t('Pridruži se','Join room')}</button>}
 {!run&&(m.host||!m.phase)&&<button disabled={busy||(waiting&&members.length<2)} className="tune" onClick={()=>send('begin')}>{waiting?t('Pokreni za sve','Start for everyone'):t('Započni igru','Start game')} →</button>}
 {run?.p&&<><h2>{run.p.name}</h2><p>{run.p.task}</p>
 {run.p.board?<section><Board data={run.p.data} set={V} answer={value} en={en}/></section>:run.p.options?<Clues p={run.p} value={value} set={V} en={en}/>:<pre>{run.p.data}</pre>}
 <p>{run.past.map((v:string)=>v.length>6?v[0]+'…'+v.slice(-1):v).join('  ·  ')}</p>
 <form onSubmit={e=>{e.preventDefault();if(!busy&&value)send('answer',value)}}>
 {!run.p.options&&!(run.p.board)&&<input inputMode="numeric" aria-label={en?"Answer":"Odgovor"} maxLength={6} value={value} onChange={e=>V(e.target.value.replace(/\D/g,''))}/>}
 <button disabled={busy||!value||!!run.p.take&&value.length!==run.p.take}>{t('Proveri','Submit')}</button></form>
 {m.level==='nightmare'?null:run.p.hint?<p>{run.p.hint}</p>:<button disabled={busy} onClick={()=>send('answer','hint')}>{t('Trag','Hint')} −50</button>}</>}
 {m.phase&&joined&&!run?.finished&&<button className="quitRide" disabled={busy} onClick={()=>{if(confirm(waiting?t('Napusti sobu?','Leave room?'):t('Odustaješ od ove partije? Nećeš moći da nastaviš.','Withdraw from this game? You cannot rejoin.')))send('leave')}}>{waiting?t('Napusti sobu','Leave room'):t('Odustani od partije','Withdraw')}</button>}
 {ready&&winners.length>0?<div className="solved">{winners.length===1?t('Pobednik','Winner'):t('Dele prvo mesto','Joint winners')} · {winners.map(s=>s.name).join(', ')}</div>:run?.finished?<p>{t('Završili','Finished')} · {ranked.filter(s=>s.points!==null).length}/{ranked.length}</p>:null}</>}
 {ready&&<button className="tune" disabled={busy} onClick={()=>send('create')}>{t('Nova soba','New room')} →</button>}
 {(id||m)&&!ready&&<button disabled={busy} onClick={()=>send('read')}>↻ {t('Osveži sobu','Refresh room')}</button>}
 </article>
}

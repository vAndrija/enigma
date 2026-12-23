import React,{useEffect,useState} from 'react'
import './hub.css'
import {levels,label,type Level} from '../packages/levels'
import {clock} from './speed'
type Row={name:string|null,score:number,elapsed:number,me:number}
type Agent={listed:number,avatar:number}
export function Hub({en,level,choose,play}:{en:boolean,level:Level,choose:(l:Level)=>void,play:()=>void}){
 const t=(sr:string,eng:string)=>en?eng:sr
 const [data,set]=useState<{board:Row[],date:string,places:number[],total:number,personal?:Row&{place:number}}>(),[agent,user]=useState<Agent>(),[version,reload]=useState(0),[error,fail]=useState(false),[saving,busy]=useState(false)
 useEffect(()=>{
 const ctrl=new AbortController()
 set(undefined);fail(false)
 fetch('/daily?level='+level,{signal:ctrl.signal}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(v=>set(v as typeof data)).catch(()=>{if(!ctrl.signal.aborted)fail(true)})
 return ()=>ctrl.abort()
 },[level,version])
 useEffect(()=>{
 const ctrl=new AbortController()
 fetch('/hub',{signal:ctrl.signal}).then(r=>r.json()).then((v:any)=>user(v.agent)).catch(()=>{})
 return ()=>ctrl.abort()
 },[])
 async function visibility(){
 if(!agent)return
 busy(true);fail(false)
 try{
 const listed=!agent.listed
 const r=await fetch('/hub',{method:'POST',headers:{'x-game':'1'},body:JSON.stringify({avatar:agent.avatar,listed})})
 if(!r.ok)throw Error()
 user({...agent,listed:+listed});reload(x=>x+1)
 }catch{fail(true)}finally{busy(false)}
 }
 return <article className="studio dailyScores">
 <small>{t('NOĆNI VOZ','NIGHT TRAIN')}　/　{data?.date}</small>
 <h2>{t('Dnevni plasman','Daily standings')}</h2>
 {data&&<div className="scoreBanner"><span>{t('Tvoje mesto','Your rank')}<strong>{data.personal?'#'+data.personal.place:'—'}</strong></span><span>{t('Bodovi','Score')}<strong>{data.personal?.score??'—'}</strong></span><span>{t('Rangirani','Ranked')}<strong>{data.total}</strong></span></div>}
 <div className="duelLevels">{levels.map(l=><button key={l} aria-pressed={l===level} onClick={()=>choose(l)}>{label(l,en)}</button>)}</div>
 <p>{t('Rangiraju se samo igrači koji završe izazov dok su prijavljeni. Prikazujemo prvih 10 po broju bodova. Kod izjednačenja odlučuje vreme. Novi izazov stiže u ponoć po vremenu u Beogradu.','Only players who finish while signed in are ranked. Higher scores win. Faster times break ties. A new challenge starts at midnight in Belgrade.')}</p>
 {error?<p role="alert">{t('Proveri vezu i pokušaj ponovo.','Check your connection and retry.')}</p>:!data?<p>…</p>:!data.board.length?<p>{t('Još nema rezultata. Osvoji prvo mesto!','No scores yet. Claim first place!')}</p>:data.board.map((r,i)=><aside className={r.me?'myScore':''} key={i}><b><i>{data.places?.[i]??i+1}</i> {r.me?t('Ti','You'):r.name||t('Putnik','Traveler')}</b><span>{r.score} · {clock(r.elapsed)}.{String(r.elapsed%1000).padStart(3,'0')}</span></aside>)}
 {agent&&<label><input type="checkbox" checked={!!agent.listed} disabled={saving} onChange={visibility}/> {t('Prikaži moj nadimak na javnoj rang-listi','Show my nickname on the public leaderboard')}</label>}
 <div className="raceLinks"><button onClick={play}>{t('Noćni voz','Night train')} →</button><button onClick={()=>reload(x=>x+1)}>↻ {t('Osveži','Refresh')}</button></div>
 </article>
}
export function Express(){
 return <svg className="express" viewBox="0 -112 720 407" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
 <defs>
 <linearGradient id="dusk" x2="0" y2="1"><stop stopColor="#090e20"/><stop offset=".30" stopColor="#253163"/><stop offset=".53" stopColor="#7366ab"/><stop offset=".68" stopColor="#ee8c83"/><stop offset=".80" stopColor="#ffbf75"/></linearGradient>
 <radialGradient id="aura"><stop stopColor="#ffcd8d" stopOpacity=".55"/><stop offset="1" stopColor="#ff9c85" stopOpacity="0"/></radialGradient>
 <linearGradient id="goldMoon" x2="0" y2="1"><stop stopColor="#fffae1"/><stop offset="1" stopColor="#ffc18d"/></linearGradient>
 <linearGradient id="beam"><stop stopColor="#fff3ba" stopOpacity=".9"/><stop offset="1" stopColor="#ffec9f" stopOpacity="0"/></linearGradient>
 <path id="pine" d="M0 0L-7 21L-3 20L-12 36L-6 34L-16 53L-8 50L-20 70H20L8 50L16 53L6 34L12 36L3 20L7 21Z"/>
 </defs>
 <rect y="-112" width="720" height="310" fill="url(#dusk)"/>
 <circle cx="532" cy="36" r="153" fill="url(#aura)"/>
 {Array.from({length:172},(_,i)=><circle key={i} cx={i*139%720} cy={(i*137+i*i*5)%170-111} r={i%7===0?1:.47} fill="#fff9eb" opacity={.3+i%6*.12}/>)}
 <circle cx="532" cy="36" r="65" fill="url(#goldMoon)"/>
 <g fill="none" stroke="#4c345a" strokeWidth="1.2">{[[513,19],[504,26],[522,29],[536,16]].map(([x,y])=><path key={x} d={'M'+x+' '+y+'q3 -1 5 2q1 -3 5 -4'}/>)}</g>
 <path className="meteor" stroke="url(#beam)" strokeWidth="2" strokeLinecap="round" d="M360 13l82-34"/>
 <path className="mist" fill="#efc89e" opacity=".65" d="M350 89L446 85L492 89ZM504 66L608 62L672 66ZM84 51L151 47L264 51Z"/>
 <path fill="#59527e" d="M0 151L122 67L175 90L229 46L273 72L288 69L384 142L457 85L485 98L567 52L668 121L720 68V210H0Z"/>
 <path fill="#e5c2a2" d="M178 88L229 46L273 72L247 65L254 80L226 58L212 76L215 65ZM501 89L567 52L624 91L580 72L587 83L565 63L548 81L550 71Z"/>
 <path fill="#303963" d="M0 66L94 108L138 96L196 123L284 90L390 155L491 116L563 127L720 57V235H0Z"/>
 <g fill="#172746">{Array.from({length:98},(_,i)=><use href="#pine" key={i} transform={'translate('+i*7.5+' '+(147-52*Math.cos(i/15)**2+i*19%22)+') scale('+(.28+i%6*.08)+')'}/>)}</g>
 <path fill="#182543" d="M0 122Q250 172 399 158T720 107V235H0Z"/>
 <path fill="#0b1021" d="M0 177H720V296H0Z"/>
 {Array.from({length:9},(_,i)=><path key={i} transform={'translate('+i*85+' 0)'} fill="#303e64" d="M0 296V224A34 34 0 0 1 68 224V296Z"/>)}
 <path stroke="#b27a5e" strokeWidth="2" d="M0 178H720M0 184H720"/>
 <path stroke="#12172b" strokeWidth="3" d="M559 177V101M550 106H568M601 177V84M592 89H610"/>
 <path fill="none" stroke="#12172b" d="M359 88Q458 126 559 106Q580 104 601 89Q691 82 740 34"/>
 <rect x="550" y="103" width="17" height="32" rx="8" fill="#0b1629"/><circle cx="558.5" cy="112" r="5" fill="#ff7251"/><circle cx="558.5" cy="126" r="4" fill="#354060"/>
 <g className="locomotive"><path className="trainBeam" fill="url(#beam)" d="M474 165L647 133V185H474Z"/>
 <g fill="#f7e0ae" stroke="#102c34" strokeWidth="2">
 {[0,1,2].map(i=><g key={i} transform={'translate('+(-20+132*i)+' 0)'}><rect y="134" width="131" height="40" rx="6"/><path fill="#d94f39" stroke="none" d="M1 157H130V170H1Z"/><rect y="139" width="130" height="16" fill="#16313b"/>
 {Array.from({length:8},(_,j)=><rect key={j} x={6+j*15} y="141" width="11" height="12" rx="2" fill={j%4===i?'#41616a':'#ffc86c'} stroke="none"/>)}</g>)}
 <path d="M376 173V134H418Q439 134 476 162L481 172Z"/>
 <path fill="#122e37" d="M414 139H432L452 153H414ZM383 139H405V153H383Z"/>
 <path fill="#d94f39" stroke="none" d="M377 157H458L477 168H377Z"/>
 <circle className="headlight" cx="473" cy="165" r="11" fill="#fff19d" opacity=".22" stroke="none"/><circle cx="473" cy="165" r="4" fill="#fffac9"/>
 </g>
 </g><g fill="#080f21">{[[-3,16,3.4],[50,59,2.7],[90,121,1.8],[605,151,1.25],[650,83,2.5],[693,41,3],[718,3,4]].map(([x,y,k])=><use key={x} href="#pine" transform={'translate('+x+' '+y+') scale('+k+')'}/>)}</g>
 </svg>
}

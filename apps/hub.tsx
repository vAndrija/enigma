import {Leagues} from './leagues'
import React,{useEffect,useState} from 'react'
import './hub.css'
const icons=['◈','♞','✦','◉','♜','✳']
export function Hub({en,refresh}:{en:boolean,refresh:string}){
 const t=(a:string,b:string)=>en?b:a
 const [me,M]=useState<any>(),[scope,S]=useState('week'),[rank,R]=useState<any[]>([]),[version,U]=useState(0),[error,F]=useState('')
 useEffect(()=>{
 const a=new AbortController()
 const request=(url:string)=>fetch(url,{signal:a.signal}).then(r=>{if(!r.ok)throw Error();return r.json()})
 request('/hub').then(M).catch(()=>{if(!a.signal.aborted)F('Offline')})
 request('/hub/rank?scope='+scope).then(v=>R(v as any[])).catch(()=>{if(!a.signal.aborted)F('Offline')})
 return ()=>a.abort()
 },[scope,refresh,version])
 useEffect(()=>{const fn=()=>U(x=>x+1);window.addEventListener('career',fn);return()=>window.removeEventListener('career',fn)},[])
 async function save(b:object){
 F('')
 try{
 const r=await fetch('/hub',{method:'POST',headers:{'x-game':'1'},body:JSON.stringify(b)})
 if(!r.ok)throw Error()
 U(x=>x+1)
 }catch{F(t('Provjeri oznaku ili prijavu.','Check the tag or sign in.'))}
 }
 const a=me?.agent
 const badges=t('Prvi trag|Savršena misija|Tri dana|7 dokaza|10 bez pomoći|Cijeli mjesec|Detektiv|U paru','First clue|Perfect run|Three days|7 clues|10 unaided|Full month|Detective|Partner').split('|')
 return <>
 <Leagues en={en} signed={!!a}/>
 <div className="playerRail"><div className="railpanel leftpane">
 <div className="identity"><span>{icons[a?.avatar||0]}</span><div><small>{t('NIVO','LEVEL')} {me?.level||1}</small><h3>{a?.nickname||t('Gost','Guest')}</h3></div></div>
 <progress max={1000} value={(me?.xp||0)%1000}/><aside>{me?.xp||0} XP<span>+{1000-(me?.xp||0)%1000} XP ↗</span></aside>
 <div className="dashstats"><span>{me?.streak||0}<small>{t('DANA U NIZU','DAY STREAK')}</small></span><span>{me?.completed||0}<small>{t('MISIJA','MISSIONS')}</small></span></div>
 <details><summary>{t('Aktivnost i bedževi','Activity & badges')}</summary>
 <p>{t('Dnevne misije · 28 dana','Daily missions · 28 days')}</p><div className="heat">{me?.days.map((v:any)=><i key={v.date} title={v.date} className={v.played?'yes':''}/>)}</div>
 {badges.map((b,i)=><p key={i} style={{opacity:me?.badges[i]?1:.55}}>{me?.badges[i]?'✦':'○'}　{b}</p>)}
 <small>{t('POSLJEDNJE PARTIJE','RECENT RUNS')}</small>
 {me?.history.map((r:any)=><aside key={r.game}>{r.game}<span>{r.score} XP</span></aside>)}
 </details>
 {a&&<details><summary>{t('Avatar i vidljivost','Avatar & visibility')}</summary><div className="avatars">{icons.map((x,i)=><button key={x} aria-pressed={i===a.avatar} onClick={()=>save({avatar:i,listed:!!a.listed})}>{x}</button>)}</div>
 <label><input type="checkbox" checked={!!a.listed} onChange={e=>save({avatar:a.avatar,listed:e.target.checked})}/>{t('Prikaži nadimak i XP na javnoj listi','List nickname and XP publicly')}</label></details>}
 <output>{error}</output></div>
 <div className="railpanel rightpane">
 <small>✦　{t('RANG-LISTA','LEADERBOARD')}</small>
 <div className="tabs">{['week','all','friends'].map((q,i)=><button key={q} onClick={()=>S(q)} aria-pressed={q===scope}>{t('7 dana|Sve|Prijatelji','7 days|All|Friends').split('|')[i]}</button>)}</div>
 {rank.length?rank.map((u,i)=><aside key={i}>{i+1}　{icons[u.avatar]} <b>{u.nickname}</b><span>{u.xp}</span></aside>):<p>{t('Još nema javnih rezultata. Uključi vidljivost da se pridružiš.','No public scores yet. Enable visibility to join.')}</p>}
 <details><summary>{t('Prijatelji','Friends')} · {me?.friends.length||0}</summary>
 {a?<><p>{t('Tvoja oznaka','Your tag')} <code>{a.tag}</code></p>
 <form onSubmit={e=>{e.preventDefault();save({tag:new FormData(e.currentTarget).get('tag')})}}><input name="tag" required maxLength={8} placeholder={t('Oznaka','Tag')}/><button>+</button></form>
 {me.friends.map((f:any)=><aside key={f.tag}>{f.nickname}<button onClick={()=>save({tag:f.tag,remove:true})}>×</button></aside>)}<p>{t('Pratiš javne rezultate. Lista prijatelja pokriva 7 dana.','You follow public scores. Friends shows 7 days.')}</p></>:<p>{t('Prijavi se za praćenje prijatelja.','Sign in to follow friends.')}</p>}</details>
 <details><summary>{t('Kako do XP-a?','How to earn XP')}</summary><p>{t('Dnevne misije donose osvojene bodove. Svaki mjesečni trag, rasplet i završeni dosije donose po 100 XP. Trening je van konkurencije.','Daily runs earn their score. Monthly clues, finales and solved files earn 100 XP each. Practice is unranked.')}</p></details>
 </div></div></>
}
export function Express(){
 return <svg className="express" viewBox="0 0 720 235" aria-hidden="true">
 <defs>
 <linearGradient id="dusk" x2="0" y2="1"><stop stopColor="#101733"/><stop offset=".44" stopColor="#5764a2"/><stop offset=".78" stopColor="#e18e74"/></linearGradient>
 <linearGradient id="beam"><stop stopColor="#fff3ba" stopOpacity=".9"/><stop offset="1" stopColor="#ffec9f" stopOpacity="0"/></linearGradient>
 <path id="pine" d="M0 0L-7 21L-3 20L-12 36L-6 34L-16 53L-8 50L-20 70H20L8 50L16 53L6 34L12 36L3 20L7 21Z"/>
 </defs>
 <rect width="720" height="235" fill="url(#dusk)"/>
 {Array.from({length:65},(_,i)=><circle key={i} cx={(i*139)%720} cy={(i*37+i*i*5)%82} r={i%7===0?1.35:.65} fill="#ffedc7"/>)}
 <circle cx="532" cy="94" r="83" fill="#fff3c4" opacity=".08"/><circle cx="532" cy="94" r="66" fill="#fff1ba"/>
 <path className="meteor" stroke="url(#beam)" strokeWidth="2" strokeLinecap="round" d="M268 58l82-34"/>
 <path className="mist" fill="#efc89e" opacity=".65" d="M350 89L446 85L492 89ZM504 66L608 62L672 66ZM84 51L151 47L264 51Z"/>
 <path fill="#59527e" d="M0 151L122 67L175 90L229 46L273 72L288 69L384 142L457 85L485 98L567 52L668 121L720 68V210H0Z"/>
 <path fill="#e5c2a2" d="M178 88L229 46L273 72L247 65L254 80L226 58L212 76L215 65ZM501 89L567 52L624 91L580 72L587 83L565 63L548 81L550 71Z"/>
 <path fill="#303963" d="M0 66L94 108L138 96L196 123L284 90L390 155L491 116L563 127L720 57V235H0Z"/>
 <g fill="#172746">{Array.from({length:98},(_,i)=><use href="#pine" key={i} transform={'translate('+i*7.5+' '+(147-52*Math.cos(i/15)**2+i*19%22)+') scale('+(.28+i%6*.08)+')'}/>)}</g>
 <path fill="#182543" d="M0 122Q250 172 399 158T720 107V235H0Z"/>
 <path fill="#0b1021" d="M0 177H720V235H0Z"/>
 {Array.from({length:9},(_,i)=><path key={i} transform={'translate('+i*85+' 0)'} fill="#303e64" d="M0 235V224A34 34 0 0 1 68 224V235Z"/>)}
 <path stroke="#b27a5e" strokeWidth="2" d="M0 178H720M0 184H720"/>
 <path stroke="#12172b" strokeWidth="3" d="M559 177V101M550 106H568M601 177V84M592 89H610"/>
 <path fill="none" stroke="#12172b" d="M359 88Q458 126 559 106Q580 104 601 89Q691 82 740 34"/>
 <rect x="550" y="103" width="17" height="32" rx="8" fill="#0b1629"/><circle cx="558.5" cy="112" r="5" fill="#ff7251"/><circle cx="558.5" cy="126" r="4" fill="#354060"/>
 <g className="locomotive"><path className="trainBeam" fill="url(#beam)" d="M474 165L647 133V185H474Z"/>
 <g fill="#f7e0ae" stroke="#102c34" strokeWidth="2">
 {[0,1,2].map(i=><g key={i} transform={'translate('+(-20+132*i)+' 0)'}><rect y="134" width="131" height="40" rx="6"/><path fill="#cd532f" stroke="none" d="M1 157H130V170H1Z"/><rect y="139" width="130" height="16" fill="#16313b"/>
 {Array.from({length:8},(_,j)=><rect key={j} x={6+j*15} y="141" width="11" height="12" rx="2" fill={j%4===i?'#41616a':'#ffc86c'} stroke="none"/>)}</g>)}
 <path d="M376 173V134H418Q439 134 476 162L481 172Z"/>
 <path fill="#122e37" d="M414 139H432L452 153H414ZM383 139H405V153H383Z"/>
 <path fill="#cd532f" stroke="none" d="M377 157H458L477 168H377Z"/>
 <circle className="headlight" cx="473" cy="165" r="11" fill="#fff19d" opacity=".22" stroke="none"/><circle cx="473" cy="165" r="4" fill="#fffac9"/>
 </g>
 </g><g fill="#080f21">{[[-3,16,3.4],[50,59,2.7],[90,121,1.8],[605,151,1.25],[650,83,2.5],[693,41,3],[718,3,4]].map(([x,y,k])=><use key={x} href="#pine" transform={'translate('+x+' '+y+') scale('+k+')'}/>)}</g>
 </svg>
}

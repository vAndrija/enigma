import React,{useEffect,useState} from 'react'
import './hub.css'
const icons=['◈','♞','✦','◉','♜','✳']
export function Hub({en,refresh,go}:{en:boolean,refresh:string,go:(id:string)=>void}){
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
 <div className="railpanel leftpane">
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
 <div className="shortcuts"><small>{t('ISTRAŽI','EXPLORE')}</small>
 {['train','studio','duo','month','night','sprint','escape','party','relay','lab','cup','news','duel'].map((v,i)=><button key={v} aria-current={refresh.startsWith(v)?"page":undefined} onClick={()=>go(v)}><span>{String(i+1).padStart(2,'0')}</span>{t('Posljednji voz|Istražni sto|Misija za dvoje|Šesti vagon|Noćna linija|Lažna karta|Čekaonica|Saboter|Protokol 17|Poligon|Sedmični turnir|Kratke istrage|Dvoboj','The last train|Case desk|Duo mission|The sixth car|Night line|Fake ticket|Waiting room|Saboteur|Protocol 17|Lab|Weekly cup|Short cases|Duel').split('|')[i]}</button>)}</div>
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
 </div></>
}
export function Express(){
 return <svg className="express" viewBox="0 0 680 172" aria-hidden="true">
 <rect width="680" height="172" fill="#efb884"/><circle cx="492" cy="70" r="58" fill="#fff3cf"/>
 <path fill="#cc7957" d="M0 40L76 70L152 38L213 81L327 12L470 98L612 51L680 68V172H0"/>
 <path fill="#3d6461" d="M0 44L148 98L299 64L380 107L513 84L680 30V172H0"/>
 <path fill="#183f40" d="M0 68L92 74L205 123L369 143L680 72V172H0"/>
 <path d="M0 142H680M0 152H680" stroke="#ebbb85" strokeWidth="2"/>
 {Array.from({length:13},(_,i)=><path key={i} d={'M'+i*58+' 172v-21h9v21'} fill="#0b2529"/>)}
 <g fill="#f7e4bd"><path d="M-5 90H392Q429 90 485 131L475 136H-5Z"/><path fill="#bb462d" d="M0 122H470L485 131H0Z"/>
 <path fill="#173b40" d="M398 95Q425 97 450 116H405Z"/>
 {Array.from({length:18},(_,i)=><rect key={i} x={i*22-3} y="99" rx="3" width="15" height="17" fill="#173b40"/>)}</g>
 <path d="M570 140V64M551 69H588M535 141V90M522 94H550" stroke="#102f30" strokeWidth="4"/>
 <path d="M397 35l7 4 6-6M420 24l7 3 6-6" fill="none" stroke="#163f40" strokeWidth="2"/>
 </svg>
}

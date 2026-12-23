import {GameTitle} from './directory'
import {feedback} from './feedback'
import {useLive} from './live'
import React,{useState,useEffect} from 'react'
type Props={en:boolean,back:()=>void}
async function request(path:string,b:object){
 const r=await fetch('/'+path,{method:'POST',headers:{'x-game':'1'},body:JSON.stringify(b)})
 if(!r.ok)throw Error(String(r.status))
 return await r.json() as any
}
export function Party({en,back}:Props){
 const t=(s:string,b:string)=>en?b:s
 const incoming=location.hash.match(/^#room-([a-f0-9-]{36})$/)?.[1]
 const [g,G]=useState<any>(),[msg,M]=useState(''),[busy,B]=useState(false),[reveal,R]=useState(false)
 const places=t('Sahat-kula|Botanička bašta|Opera|Biblioteka|Brod|Tramvaj|Opservatorija|Svetionik|Cirkus|Hotel|Stadion|Muzej','Clock tower|Botanical garden|Opera|Library|Ship|Tram|Observatory|Lighthouse|Circus|Hotel|Stadium|Museum').split('|')
 async function act(action:string,vote?:number){
 const originUrl=location.href
 B(true);M('')
 try{
 const data=await request('salon',{action,vote,room:g?.room||incoming})
 if(g&&!g.finished&&data.finished)feedback(data.winner===(data.spy!==data.me)?'win':'bad')
 G(data);if(action!=='read')R(false)
 if(action!=='read'&&location.href===originUrl)history.replaceState(history.state,'','#room-'+data.room)
 }catch(e){
 const code=(e as Error).message
 M(code==='401'?t('Prijavi se na vrhu stranice. Nakon prijave ponovo otvori poziv.','Sign in above, then reopen the invite.'):code==='404'?t('Soba je istekla.','Room expired.'):t('Soba se promenila ili je puna. Osveži i pokušaj ponovo.','Room changed or is full. Refresh and retry.'))
 }finally{B(false)}
 }
 const live=useLive(g&&!g.finished?g.room:undefined,busy,()=>act('read'))
 return <article className="studio"><button onClick={back}>← {t('Sve igre','All games')}</button><small>04 – 08　/　{t('DRUŠTVO','PARTY')}</small>
 <GameTitle id={'party'}>{t('Saboter','Saboteur')}</GameTitle>{live&&<small role="status">🟢 {t('Uživo','Live')}</small>}
 <p>{t('Svi osim sabotera znaju istu lokaciju. Postavljajte pitanja naglas ili na pozivu. Nakon rasprave glasajte jednom. Stroga većina mora pronaći sabotera.','Everyone but the saboteur knows the location. Ask questions in person or on a call. Vote once after discussing. A strict majority must identify the saboteur.')}</p>
 <p>{t('Potrebna je prijava. Članovi vide nadimke. Soba traje dva sata.','Sign-in required. Players see nicknames. Rooms last two hours.')}</p>
 {!g?<button className="tune" disabled={busy} onClick={()=>act(incoming?'join':'new')}>{incoming?t('Pridruži se','Join room'):t('Otvori sobu','Create room')}</button>:<>
 <button className="tune" disabled={busy} onClick={()=>act('read')}>↻ {t('Osveži stanje','Refresh room')} · {g.seats.length}/8</button>
 {!g.started?<><button onClick={()=>navigator.clipboard.writeText(location.href).then(()=>M(t('Poziv kopiran','Invite copied'))).catch(()=>M(location.href))}>↗ {t('Kopiraj poziv','Copy invite')}</button>
 {g.me===0&&<button className="tune" disabled={busy||g.seats.length<4} onClick={()=>act('start')}>{t('Podeli uloge','Deal roles')}</button>}</>:g.finished?<div className="solved">{g.winner?t('Istražitelji pobeđuju','Agents win'):t('Saboter pobeđuje','Saboteur wins')} · {g.seats[g.spy].name} / {places[g.place]}</div>:<button onClick={()=>R(!reveal)}>{!reveal?t('Otkrij svoju ulogu','Show role'):g.place===null?t('Ti si saboter','You are the saboteur'):places[g.place]}</button>}
 {g.seats.map((s:any,i:number)=><aside key={i}>{i+1}　{s.name} {i===g.me?'◉':''} {s.voted?'✓':''}
 {g.finished?s.total:g.started&&i!==g.me&&!g.seats[g.me].voted&&<button disabled={busy} onClick={()=>{if(confirm(t('Potvrdi glas za ','Vote for ')+s.name+'?'))act('vote',i)}}>{t('Glasaj','Vote')}</button>}</aside>)}
 </>}<output>{msg}</output></article>
}
export function Escape({en,back}:Props){
 const t=(a:string,b:string)=>en?b:a
 const [g,G]=useState<any>(),[seen,S]=useState<number[]>([]),[open,O]=useState(-1),[value,V]=useState(''),[msg,M]=useState('')
 const signs=['☀','▲','●','◆']
 const labels=t('Sat,Prozor,Lampa,Sto','Clock,Window,Lamp,Desk').split(',')
 const pairs=[[0,1],[1,2],[2,3],[0,2]]
 async function run(code?:string){
 try{
 const v=await request('escape',{value:code});G(v)
 M(code&&!v.solved?t('Brava je zaključana.','Still locked.'):'')
 if(code)feedback(v.solved?'win':'bad')
 if(v.solved)window.dispatchEvent(new Event('career'))
 }catch{M('Offline')}
 }
 useEffect(()=>{run()},[])
 return <article className="studio"><button onClick={back}>← {t('Sve igre','All games')}</button><small>{t('BEKSTVO','ESCAPE')}　/　24 H</small>
 <GameTitle id={'escape'}>{t('Čekaonica','Waiting room')}</GameTitle>
 <p>{t('Otvori četiri predmeta. Svaki znak je jedna cifra. Različiti znakovi mogu imati istu vrednost.','Inspect four objects. Each symbol is a digit. Different symbols may share values.')}</p>
 {g&&<>
 <div className="scene">
 <svg viewBox="0 0 500 320" aria-hidden="true">
 <rect width="500" height="320" fill="#2a484a"/>
 <path d="M0 215H500V320H0" fill="#614740"/>
 <path d="M0 230H500M0 255H500M0 290H500M220 215L180 320M360 215L430 320M115 215L0 300" stroke="#392f2e" strokeWidth="3"/>
 <path d="M0 164H500" stroke="#dab776" strokeWidth="6"/>
 <rect x="190" y="15" width="147" height="147" fill="#efc78e" stroke="#0f2b2c" strokeWidth="12"/>
 <circle cx="287" cy="58" r="27" fill="#fef8d7"/>
 <path d="M195 118L232 67L267 117L331 61V157H195" fill="#b6684a"/>
 <path d="M192 119L255 88L287 111L331 86V157H192Z" fill="#596b63"/>
 <path d="M263 15V156M190 86H337" stroke="#173232" strokeWidth="8"/>
 <circle cx="91" cy="57" r="43" fill="#edd4a4" stroke="#172728" strokeWidth="10"/>
 <path d="M91 27V57L114 68" stroke="#2a484a" strokeWidth="5" fill="none"/>
 <path d="M390 60L309 224H500L444 60" fill="#f7c870" opacity=".16"/>
 <path d="M417 66V224M389 224H445" stroke="#152f32" strokeWidth="10"/>
 <path d="M391 28H443L465 82H370" fill="#d9964b"/>
 <rect x="21" y="181" width="310" height="26" fill="#aa5539"/>
 <path d="M39 207V269M310 207V269" stroke="#281f20" strokeWidth="17"/>
 <rect x="77" y="170" width="72" height="11" fill="#eec593"/>
 </svg>{labels.map((label,i)=><button className={seen.includes(i)?'seen':''} key={label} onClick={()=>{O(i);if(!seen.includes(i))S([...seen,i])}}>{label} {seen.includes(i)?'✓':'+'}</button>)}</div>
 {open>=0&&<div className="paper"><small>{labels[open]}</small><h2>{pairs[open].map(x=>signs[x]).join(' + ')} = {g.totals[open]}</h2></div>}
 {g.solved?<div className="solved">✓ {t('Vrata su otvorena.','The door is open.')}</div>:seen.length===4?<><pre>{g.order.map((i:number)=>signs[i]).join('　')}</pre><form onSubmit={e=>{e.preventDefault();run(value)}}><input aria-label="PIN" placeholder="0000" value={value} onChange={e=>V(e.target.value)} inputMode="numeric" required pattern="[0-9]{4}"/><button>{t('Otvori','Unlock')}</button></form></>:<p>{seen.length}/4</p>}
 <footer>{t('Danas izašlo prijavljenih igrača','Signed-in escapes today')} · {g.total}</footer>
 </>}<output>{msg}</output></article>
}
export function Relay({en,back}:Props){
 const t=(a:string,b:string)=>en?b:a
 const [g,G]=useState<any>(),[v,V]=useState(''),[msg,M]=useState(''),[busy,B]=useState(false)
 async function load(value?:string){
 B(true)
 try{
 const data=await request('event',{value,en,cycle:g?.cycle,index:g?.mine})
 if(value)feedback(data.wrong?'bad':data.total>=9?'win':'good')
 if(data.mine>g?.mine)window.dispatchEvent(new Event('career'))
 G(data);V('');M(data.wrong?t('Pokušaj ponovo.','Try again.'):'')
 }catch(e){M((e as Error).message==='401'?t('Prijavi se na vrhu stranice za zajedničku misiju.','Sign in above for the community mission.'):'Offline')}
 finally{B(false)}
 }
 useEffect(()=>{load()},[en])
 return <article className="studio"><button onClick={back}>← {t('Sve igre','All games')}</button><small>{t('SVET','GLOBAL')}　/　72 H</small>
 <GameTitle id={'relay'}>{t('Protokol 17','Protocol 17')}</GameTitle>
 <p>{t('Svi igrači skupljaju devet fragmenata jedne poruke. Svako može vratiti do tri. Novi krug počinje svaka 72 sata.','Together, recover nine message fragments. Each player can recover up to three. A new round begins every 72 hours.')}</p>
 {g&&<>
 <aside>{t('Do','Until')} {new Date(g.end).toLocaleString(en?'en-GB':'sr-Latn-RS',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}<span>{Math.min(g.total,9)}/9</span></aside>
 <progress value={Math.min(g.total,9)} max={9} aria-label={en?"Fragments":"Fragmenti"}/><div className="paper">{Array.from({length:9},(_,i)=>g.pieces[i]||'▰').join(' ')}</div>
 <p>{t('Tvoj doprinos','Your contribution')} · {g.mine}/3</p>
 {g.task&&<><h2>{g.task.name}</h2><p>{g.task.task}</p><pre>{g.task.data}</pre><form onSubmit={e=>{e.preventDefault();load(v)}}><input placeholder="…" inputMode="numeric" aria-label={en?"Answer":"Odgovor"} maxLength={5} required value={v} onChange={e=>V(e.target.value)}/><button disabled={busy}>{t('Proveri','Check')}</button></form></>}
 <button disabled={busy} onClick={()=>load()}>↻ {t('Osveži','Refresh')}</button></>}
 <output>{msg}</output></article>
}

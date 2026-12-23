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

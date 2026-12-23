import {feedback} from './feedback'
import React,{useEffect,useState} from 'react'
const faces=['6258','8836','8998','7371','5326','3665','8695','2194','5447','2859','1787','5513']
export function Flash({en}:{en:boolean}){
 const t=(a:string,b:string)=>en?b:a
 const hash=location.hash.match(/^#sprint-(20\d{2}-\d\d-\d\d)-(\d{1,4})$/)
 const [date]=useState(()=>hash?.[1]||new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Belgrade'}).format(new Date()))
 const [open,O]=useState(true),[end,D]=useState(0),[time,T]=useState(60),[round,R]=useState(0),[errors,E]=useState(0),[msg,M]=useState('')
 const key='sprint:'+date,running=end>0&&time>0,score=Math.max(0,round-errors)
 useEffect(()=>{
 if(!running)return
 let finished=false
 function tick(){
 const left=Math.max(0,Math.ceil((end-performance.now())/1000));T(left)
 if(!left&&!finished){finished=true;feedback(score>0?'win':'bad');localStorage[key]=Math.max(Number(localStorage[key]||0),score)}
 }
 const id=setInterval(tick,150)
 return ()=>clearInterval(id)
 },[end,score,running])
 const size=round<4?3:round<10?4:5
 let z=Math.imul(+date.replaceAll('-','')+round,2654435761)>>>0
 const target=(z^(z>>>13))>>>0,odd=target%(size*size)
 const face=faces[(z>>>10)%faces.length],pos=(z>>>16)%4
 const alt=face.slice(0,pos)+((Number(face[pos])+1+(z%8))%10)+face.slice(pos+1)
 async function share(){
 const link=location.origin+'/#sprint-'+date+'-'+score
 try{await navigator.clipboard.writeText(link);M(t('Link kopiran','Link copied'))}catch{M(link)}
 }
 return <div id="sprint" className="flash">
 <button className="openFlash" disabled={running} onClick={()=>O(!open)}><small>60 s　 /　{t('IZAZOV','CHALLENGE')}</small><em>{t('Lažna karta','Fake ticket')} {open?'↑':'↓'}</em></button>
 {open&&<>
 <p>{t('Dodirni kartu čiji broj odudara. Svaki pogodak vredi bod, svaka greška oduzima bod.','Tap the odd ticket. Gain one point per hit and lose one per mistake.')}</p>
 <aside>{date}<span>{t('Rekord','Best')} · {localStorage[key]||0}</span></aside>
 {hash&&<p>{t('Cilj prijatelja','Friend’s target')} · {Number(hash[2])}</p>}
 {running?<><progress aria-label={en?"Timer":"Tajmer"} max={60} value={time}/><aside>{time} s<span>{score} pts　/　{errors} ✕</span></aside>
 <div className="tiles" style={{gridTemplateColumns:'repeat('+size+',1fr)'}}>
 {Array.from({length:size*size},(_,j)=><button key={j} onClick={()=>{
 if(performance.now()>=end)return
 feedback(j===odd?'good':'bad');if(j===odd)R(r=>r+1);else E(e=>e+1)
 }}>{j===odd?alt:face}</button>)}</div></>:<>
 {end>0&&<><h2>{score} / {t('bodova','points')}</h2><button onClick={share}>{t('Kopiraj izazov za prijatelja','Copy challenge link')} ↗</button><p>{msg}</p></>}
 <button className="tune" onClick={()=>{R(0);E(0);T(60);M('');D(performance.now()+60000)}}>{t('Započni izazov','Start challenge')} →</button></>}
 </>}</div>
}

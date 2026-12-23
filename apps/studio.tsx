import {GameTitle} from './directory'
import {feedback} from './feedback'
import React,{useState,useEffect} from 'react'
import {evidence} from './evidence'
type Lang={en:boolean}
function Desk({en,index}:{en:boolean,index:number}){
 const [tab,T]=useState(0),[pins,P]=useState<number[]>(()=>[0,1,2,3].filter(i=>localStorage[evidence[index][0]+'Pins']?.includes(String(i)))),[guess,G]=useState(['','','']),[dials,D]=useState([0,0,0,0])
 const [result,R]=useState(''),[loading,B]=useState(true)
 const t=(v:string)=>v.split('|')[+en]||v.split('|')[0]
 const row=evidence[index],vault=index===2
 useEffect(()=>{localStorage[row[0]+'Pins']=pins.join(',')},[pins])
 const docs=[row[3],row[4],row[5],row[6]]
 async function check(value?:string){
 B(true)
 try{
 const res=await fetch('/files',{method:'POST',headers:{'x-game':'1'},body:JSON.stringify({game:row[0],value})})
 if(!res.ok)throw Error()
 const data=await res.json() as {solved:boolean}
 R(data.solved?'solved':value?'wrong':'')
 if(value)feedback(data.solved?'win':'bad')
 if(data.solved)window.dispatchEvent(new Event('career'))
 }catch{R('error')}finally{B(false)}
 }
 useEffect(()=>{check()},[])
 return <div className="dossier">
 <p>{t(row[2])}</p>
 <div className="workspace"><div className="folders"><small>{t('DOKAZI|EVIDENCE')} / 04</small>{docs.map((d,i)=><button key={i} aria-pressed={i===tab} onClick={()=>T(i)}><small>0{i+1}</small> {t(d[0])} {pins.includes(i)?'◆':''}</button>)}</div>
 <div className="paper" key={tab}><h3>{t(docs[tab][0])}</h3><small>ENIGMA　/　{row[0].toUpperCase()}　/　0{tab+1}</small><p>{t(docs[tab][1])}</p>
 <button onClick={()=>P(pins.includes(tab)?pins.filter(i=>i!==tab):[...pins,tab])}>{pins.includes(tab)?t('− Ukloni sa table|− Unpin'):t('+ Dodaj na tablu|+ Pin evidence')}</button></div></div>
 {pins.length>0&&<div className="pinboard">{pins.map(i=><button key={i} onClick={()=>T(i)}>{t(docs[i][0])}</button>)}</div>}
 <details className="notebook"><summary>{t('Istražne beleške|Case notes')}</summary><textarea placeholder={t('Upiši vreme, imena ili teoriju…|Record times, names or a theory…')} aria-label={en?"Notes":"Beleške"} defaultValue={localStorage[row[0]+'Notes']||''} onChange={e=>localStorage[row[0]+'Notes']=e.target.value}/></details>
 {result==='solved'?<div className="solved"><small>✓　{t('SLUČAJ ZATVOREN|CASE CLOSED')}</small><p>{t(row[10])}</p></div>:<>
 {vault?<div className="dials">{dials.map((x,i)=><button key={i} onClick={()=>D(dials.map((n,k)=>i===k?(n+1)%10:n))}>⌃<br/>{x}<br/>↻</button>)}</div>:<div className="choices">{[row[7],row[8],row[9]].map((list,i)=><label key={i}>{t(list[0])}<select value={guess[i]} onChange={e=>G(guess.map((x,k)=>i===k?e.target.value:x))}><option value="">—</option>{list.slice(1).map((x,j)=><option key={j} value={j+1}>{t(x)}</option>)}</select></label>)}</div>}
 <button className="tune" disabled={loading||(!vault&&guess.includes(''))} onClick={()=>check(vault?dials.join(''):guess.join(''))}>{vault?t('Otvori sef|Open vault'):t('Predaj izveštaj|File report')} →</button>
 <output>{result==='wrong'?t('Dokazi se ne slažu. Proveri ponovo.|Inconsistent evidence. Try again.'):result==='error'?'Offline':''}</output></>}
 </div>
}
function Duo({en}:{en:boolean}){
 const t=(a:string,b:string)=>en?b:a
 const incoming=location.hash.match(/^#duo-([a-f0-9]{8})$/)?.[1]
 const [room,N]=useState(incoming||sessionStorage.duoRoom||''),[part,P]=useState<any>(),[answer,A]=useState(''),[msg,M]=useState(''),[done,D]=useState(false)
 const role=incoming?'B':'A'
 const link=location.origin+'/#duo-'+room
 async function get(value?:string){
 try{
 const res=await fetch('/files',{method:'POST',headers:{'x-game':'1'},body:JSON.stringify({game:'duo',room,role,value})})
 if(!res.ok)throw Error()
 const data=await res.json() as any
 P(data.part);D(data.solved)
 M(!data.solved&&value?t('Pokušajte ponovo.','Try again.'):'')
 if(value)feedback(data.solved?'win':'bad')
 if(data.solved)window.dispatchEvent(new Event('career'))
 }catch{M('Offline')}
 }
 useEffect(()=>{if(room)get()},[room])
 function create(){sessionStorage.duoRoom=crypto.randomUUID().slice(0,8);N(sessionStorage.duoRoom);P(null);D(false);A('')}
 return <><p>{t('Dva uređaja, dva vremena. Razgovarajte uživo ili pozivom. Svako ima polovinu podataka. Oboje upisujete isti kod. Prvo rešenje donosi 100 XP.','Two devices, two eras. Talk in person or call. Each has half the data. Both enter the same code. First solve earns 100 XP.')}</p>
 {role==='A'&&<button className="tune" onClick={create}>{room?t('Novi par tragova','New puzzle'):t('Započni misiju','Start mission')} →</button>}
 {room&&role==='A'&&<button onClick={()=>navigator.clipboard.writeText(link).then(()=>M(t('Poziv kopiran','Invite copied'))).catch(()=>M(link))}>↗ {t('Kopiraj link za drugog igrača','Copy partner link')}</button>}
 {part&&<><div className="paper"><small>{role==='A'?'1986':'2026'}　/　{room}</small>
 <p>{role==='A'?t('Upari svaki impuls sa istim kanalom iz budućnosti. Pomnoži impuls i brzinu, pa dodaj pomak. Sačuvaj samo poslednju cifru.','Match pulses to future channels. Multiply pulse by speed and add offset. Keep the last digit.'):t('Pitaj partnera za impulse i pravilo. Konačni redosled kanala je A, B, C, D.','Ask for pulses and the rule. Read channels A, B, C, D.')}</p>
 {['A','B','C','D'].map((k,i)=><aside key={k}>{k}<span>{part.codes?t('Impuls ','Pulse ')+part.codes[i]:t('Brzina ','Speed ')+part.route[i]+t(' · Pomak ',' · Offset ')+part.keys[i]}</span></aside>)}</div>
 {done?<p>✓ {t('Signal je stigao kroz vreme.','Signal received across time.')}</p>:<form onSubmit={e=>{e.preventDefault();get(answer)}}><input aria-label={en?"Code":"Šifra"} required pattern="[0-9]{4}" inputMode="numeric" maxLength={4} placeholder="0000" value={answer} onChange={e=>A(e.target.value)}/><button>{t('Potvrdi','Submit')}</button></form>}</>}
 <output>{msg}</output></>
}
export function Studio({en,duo,back}:Lang&{duo:boolean,back:()=>void}){
 const [index,I]=useState(0)
 return <article className="studio"><button onClick={back}>← {en?'All games':'Sve igre'}</button>
 <small>{duo?'ENIGMA DUO':'ENIGMA OS'}</small>
 <GameTitle id={duo?'duo':'studio'}>{duo?(en?'Time bridge':'Most kroz vreme'):(en?'Case desk':'Istražni sto')}</GameTitle>
 {duo?<Duo en={en}/>:<>
 <div className="filebar">{evidence.map((f,i)=><button key={i} aria-pressed={i===index} onClick={()=>I(i)}><svg width="38" height="30" viewBox="0 0 38 30" aria-hidden="true"><path fill="#cd8648" d="M1 28V2H14L18 6H35V28Z"/><path fill="#fff5df" d="M4 8H33V24H4Z"/><path fill="#ffcc83" d="M1 28L4 11H38L35 28Z"/></svg><span>{f[1].split('|')[+en]||f[1]}</span></button>)}</div>
 <Desk en={en} key={index} index={index}/></>}
 </article>
}

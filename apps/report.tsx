import React,{useState} from 'react'
import {modes} from '../packages/lineup'
export function Report({page,en}:{page:string,en:boolean}){
 const [msg,M]=useState(''),[busy,B]=useState(false)
 const t=(a:string,b:string)=>en?b:a
 if(!Object.hasOwn(modes,page))return null
 return <details className="reportBug"><summary>{t('Prijavi problem','Report an issue')}</summary>
 <p>{t('Jedna prijava dnevno po igri za prijavljene igrače. Ne unosi lične podatke.','One report per game per day for signed-in players. Do not include personal information.')}</p>
 <form onSubmit={async e=>{
 e.preventDefault()
 const f=e.currentTarget,data=new FormData(f)
 B(true);M('')
 try{
 const res=await fetch('/news',{method:'POST',headers:{'x-game':'1'},body:JSON.stringify({action:'report',mode:page,issue:data.get('issue'),note:data.get('note')})})
 if(res.ok){M(t('Prijava je stigla u redakciju.','Report sent.'));f.reset()}
 else if(res.status===401)M(t('Prijavi se na vrhu stranice.','Sign in above.'))
 else if(res.status===409)M(t('Već si prijavio problem u ovoj igri danas.','Already reported today.'))
 else throw Error()
 }catch{M(t('Slanje nije uspjelo.','Could not send report.'))}finally{B(false)}
 }}>
 <select name="issue" aria-label={t('Razlog','Reason')}>{['Greška u igri|Bug','Nelogičan trag|Inconsistent clue','Preteško|Too hard','Prelako|Too easy','Prikaz|Layout'].map((s,i)=><option key={s} value={i}>{s.split('|')[+en]}</option>)}</select>
 <textarea name="note" required maxLength={450} minLength={5} aria-label={t('Opis','Description')} placeholder={t('Koji zadatak? Šta se desilo?','Which task? What happened?')}/>
 <button disabled={busy}>{t('Pošalji','Send')}</button></form><output role="status">{msg}</output>
 </details>
}

import React,{useEffect,useState} from 'react'
export function Leagues({en,signed}:{en:boolean,signed:boolean}){
 const t=(a:string,b:string)=>en?b:a
 const [data,D]=useState<any>(),[busy,B]=useState(false),[msg,M]=useState('')
 async function load(action='list',value='',id=''){
 B(true);M('')
 try{
 const r=await fetch('/leagues',{method:'POST',headers:{'x-game':'1'},body:JSON.stringify({action,value,id})})
 if(!r.ok)throw Error(String(r.status))
 D(await r.json())
 }catch(e){M(String(e).includes('409')?t('Proveri kod, članstvo ili limit lige.','Check the code, membership or league limit.'):t('Pokušaj ponovo.','Try again.'))}finally{B(false)}
 }
 useEffect(()=>{if(signed)load()},[signed])
 const current=data?.list.find((l:any)=>l.id===data.selected)
 return <section className="leagueBox"><small>ENIGMA　/　WEEKLY</small><h2>{t('Privatne lige','Private leagues')}</h2>
 {!signed?<p>{t('Prijavi se za kreiranje lige ili ulazak kodom.','Sign in to create a league or join with a code.')}</p>:<>
 <p>{t('Od ponedeljka se sabira osnovni XP dnevnih misija na sve četiri težine. Članovi vide nadimke i rezultat.','Daily mission base XP across all four tiers counts from Monday. Members see nicknames and scores.')}</p>
 {current&&<><select aria-label={en?"League":"Liga"} disabled={busy} value={current.id} onChange={e=>load('list','',e.target.value)}>{data.list.map((x:any)=><option key={x.id} value={x.id}>{x.title}</option>)}</select>
 <small>{data.start} · {data.board.length}/50</small>
 {data.board.map((x:any,i:number)=><aside key={i}><b>{data.board.findIndex((v:any)=>v.xp===x.xp)+1}. {x.nickname}{x.me?' ◉':''}</b><span>{x.xp} XP</span></aside>)}
 <button disabled={busy} onClick={()=>load('list','',current.id)}>↻ {t('Osveži','Refresh')}</button>
 {current.owner?<details><summary>{t('Pozovi društvo','Invite friends')}</summary><code>{current.invite}</code>
 <button onClick={()=>navigator.clipboard.writeText(current.invite).then(()=>M('✓')).catch(()=>M(current.invite))}>{t('Kopiraj kod','Copy code')}</button>
 <button disabled={busy} onClick={()=>confirm(t('Poništiti stari kod?','Invalidate old code?'))&&load('rotate','',current.id)}>{t('Promeni kod','Rotate code')}</button></details>:<button disabled={busy} onClick={()=>confirm(t('Napustiti ligu?','Leave league?'))&&load('leave','',current.id)}>{t('Napusti','Leave')}</button>}</>}
 {['new','join'].map(a=><form key={a} onSubmit={e=>{e.preventDefault();load(a,String(new FormData(e.currentTarget).get('value')));e.currentTarget.reset()}}>
 <input name="value" required maxLength={a==='new'?40:16} placeholder={a==='new'?t('Naziv lige','League name'):t('Pozivni kod','Invite code')}/><button disabled={busy}>{a==='new'?t('Kreiraj','Create'):t('Pridruži se','Join')}</button></form>)}
 <output>{msg}</output></>}</section>
}

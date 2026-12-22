import React,{useEffect,useState} from 'react'
type User={name:string,completed:number,points:number}
export function Profile({en}:{en:boolean}){
 const t=(sr:string,enText:string)=>en?enText:sr
 const [u,U]=useState<User|null>(),[open,O]=useState(location.search.includes('login=failed')),[err,E]=useState(''),[name,N]=useState('')
 const failure=t('Provjeri vezu i pokušaj ponovo.','Check your connection and retry.')
 async function refresh(){
 try{
 const r=await fetch('/api/auth/me')
 if(!r.ok)throw Error()
 const data=await r.json() as User|null
 U(data);N(data?.name||'')
 }catch{E(failure)}
 }
 useEffect(()=>{refresh()},[open])
 async function submit(path:string){
 try{
 const r=await fetch('/api/auth/'+path,{method:'POST',headers:{'x-game':'1'},body:name})
 if(!r.ok)throw Error()
 if(path==='logout')location.replace('/')
 else {await refresh();E(t('Sačuvano','Saved'))}
 }catch{E(failure)}
 }
 return <><button className="user" onClick={()=>O(!open)}>{u?t('Profil','Profile'):t('Prijava','Sign in')}</button>
 {open&&<dialog open className="account"><button className="close" onClick={()=>O(false)} aria-label={t('Zatvori','Close')}>×</button>
 {u?<><small>ENIGMA / {t('PROFIL','PROFILE')}</small><h2>{u.name}</h2>
 <p>{t('Završene dnevne misije','Daily cases completed')} · {u.completed}<br/>{t('Bodovi','Points')} · {u.points}</p>
 <form onSubmit={e=>{e.preventDefault();submit('name')}}><input aria-label={t('Nadimak','Nickname')} pattern="[\p{L}\p{N}_ \-]{3,24}" required minLength={3} maxLength={24} value={name} onChange={e=>N(e.target.value)}/><button>{t('Sačuvaj','Save')}</button></form>
 <button onClick={()=>submit('logout')}>{t('Odjavi se','Sign out')}</button></>:<>
 <small>ENIGMA / GOOGLE</small><h2>{t('Sačuvaj napredak','Save progress')}</h2>
 {location.search.includes('login=failed')&&<p role="alert">{t('Prijava nije završena.','Sign-in did not finish.')}</p>}
 <p>{t('Prijavom prenosiš misije i mjesečne tragove ovog gosta na Google profil u igri. Ako ista partija već postoji, zadržava se ona s profila.','Sign in to transfer guest missions and monthly clues. Existing account runs take priority.')}</p>
 <p>{t('Karte, bilješke i sprint ostaju na ovom uređaju.','Tickets, notes and sprint stay on this device.')}</p>
 <a href="/api/auth/google">{t('Nastavi sa Google nalogom','Continue with Google')} →</a>
 <button onClick={()=>O(false)}>{t('Igraj kao gost','Play as guest')}</button></>}
 <output>{err}</output></dialog>}</>
}

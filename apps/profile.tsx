import React,{useEffect,useState} from 'react'
type User={admin:number,name:string,completed:number,points:number}
export function Profile({en,go}:{en:boolean,go:(s:string)=>void}){
 const t=(sr:string,enText:string)=>en?enText:sr
 const [u,U]=useState<User|null>(),[open,O]=useState(location.search.includes('login=failed')||location.hash==='#login'),[err,E]=useState(''),[name,N]=useState('')
 const query=new URLSearchParams(location.search)
 const reason=query.get('reason'),ref=query.get('ref')
 const messages:Record<string,string>={
 keys:t('Google ključevi trenutno nisu dostupni. Pokušaj ponovo.','Google signing keys unavailable. Please retry.'),
 token:t('Potvrda prijave nije važeća. Pokreni novu prijavu.','Invalid sign-in token. Start again.'),
 nonce:t('Potvrda ne odgovara ovoj prijavi. Pokušaj ponovo.','Session mismatch. Please retry.'),
 subject:t('Nedostaje oznaka Google naloga.','Missing Google account identifier.'),
 email:t('Google nije potvrdio email adresu ovog naloga.','Google has not verified this email address.'),
 state:t('Prijava se nije vratila u istu sesiju. Omogući kolačiće i pokušaj ponovo u istom tabu.','Enable cookies and try again in the same tab.'),
 expired:t('Prijava je istekla. Pokreni je ponovo.','Login expired. Try again.'),
 denied:t('Google nije odobrio prijavu ili je izbor otkazan.','Google declined the request or sign-in was cancelled.'),
 exchange:t('Google nije prihvatio kod za prijavu.','Google did not accept the sign-in code.'),
 google:t('Google nije potvrdio podatke profila.','Google could not verify your profile.'),
 storage:t('Nije moguće sačuvati sesiju.','Unable to save the session.')
 }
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
 useEffect(()=>{const close=()=>O(false);window.addEventListener('navigateGame',close);return()=>window.removeEventListener('navigateGame',close)},[])
 async function submit(path:string){
 try{
 const r=await fetch('/api/auth/'+path,{method:'POST',headers:{'x-game':'1'},body:name})
 if(r.status===409)return E(t('Nadimak je zauzet. Izaberi drugi.','Nickname taken. Choose another.'))
 if(!r.ok)throw Error()
 if(path==='logout')location.replace('/')
 else {await refresh();window.dispatchEvent(new Event('career'));E(t('Sačuvano','Saved'))}
 }catch{E(failure)}
 }
 return <>{!!u?.admin&&<button className="adminlink" onClick={()=>go('admin')}>Admin</button>}<button className="user"  onClick={()=>O(!open)}>{u?t('Profil','Profile'):t('Prijava','Sign in')}</button>
 {open&&<dialog open className="account"><button className="close" onClick={()=>O(false)} aria-label={t('Zatvori','Close')}>×</button>
 {u?<><small>ENIGMA / {t('PROFIL','PROFILE')}</small><h2>{u.name}</h2>{!!u.admin&&<button className="tune" onClick={()=>go('admin')}>Admin · Redakcija →</button>}
 <p>{t('Završene dnevne misije','Daily cases completed')} · {u.completed}<br/>{t('Bodovi','Points')} · {u.points}</p>
 <form onSubmit={e=>{e.preventDefault();submit('name')}}><input aria-label={t('Nadimak','Nickname')} pattern="[\p{L}\p{N}_ \-]{3,24}" required minLength={3} maxLength={24} value={name} onChange={e=>N(e.target.value)}/><button>{t('Sačuvaj','Save')}</button></form>
 <button onClick={()=>submit('logout')}>{t('Odjavi se','Sign out')}</button></>:<>
 <small>ENIGMA / GOOGLE</small><h2>{t('Sačuvaj napredak','Save progress')}</h2>
 {location.search.includes('login=failed')&&<p role="alert">{messages[reason||'']||failure} {ref&&/^[a-f0-9]{8}$/.test(ref)?'#'+ref:''}</p>}
 <p>{t('Prijavom prenosiš misije i mjesečne tragove ovog gosta na Google profil u igri. Ako ista partija već postoji, zadržava se ona s profila.','Sign in to transfer guest missions and monthly clues. Existing account runs take priority.')}</p>
 <p>{t('Karte, bilješke i sprint ostaju na ovom uređaju.','Tickets, notes and sprint stay on this device.')}</p>
 <a onClick={()=>{if(location.pathname==='/admin')sessionStorage.pendingInvite='/admin';else if(/^#(duo|room|duel)-/.test(location.hash))sessionStorage.pendingInvite=location.hash;else sessionStorage.removeItem('pendingInvite')}} href="/api/auth/google">{t('Nastavi sa Google nalogom','Continue with Google')} →</a>
 <button onClick={()=>O(false)}>{t('Igraj kao gost','Play as guest')}</button></>}
 <output>{err}</output></dialog>}</>
}

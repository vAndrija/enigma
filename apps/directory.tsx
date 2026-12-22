import React,{useRef} from 'react'
const games:Record<string,string[]> = {
 train:['Posljednji voz','The last train','M6 17V6Q6 3 12 3T18 6V17H6ZM6 11H18M12 5V11M9 14H9.1M15 14H15.1M9 17L5 21M15 17L19 21'],
 month:['Šesti vagon','The sixth car','M3 5H21V21H3ZM3 10H21M8 3V7M16 3V7M8 15H11V18H8Z'],
 studio:['Istražni sto','Case desk','M3 19V5H10L12 8H21V19ZM3 11H21'],
 news:['Kratke istrage','Short cases','M16 10A6 6 0 1 1 4 10A6 6 0 1 1 16 10M14 14L21 21M8 10L10 12L13 8'],
 escape:['Čekaonica','Waiting room','M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17'],
 night:['Noćna linija','Night line','M20 15A9 9 0 0 1 9 4A9 9 0 1 0 20 15ZM17 3V9M14 6H20'],
 sprint:['Lažna karta','Fake ticket','M3 5H21V10A2 2 0 0 0 21 14V19H3V14A2 2 0 0 0 3 10ZM15 5V7M15 11V13M15 17V19'],
 lab:['Poligon','Lab','M8 3H16M10 3V10L4 20H20L14 10V3M8 14H16'],
 duo:['Misija za dvoje','Duo mission','M11 7A4 4 0 1 1 3 7A4 4 0 1 1 11 7M2 20V18Q2 14 7 14T12 18V20M15 4Q22 7 15 11M16 14Q22 14 22 20'],
 party:['Saboter','Saboteur','M2 6Q12 10 22 6V11Q21 22 12 16Q3 22 2 11ZM6 11L9 12M15 12L18 11'],
 relay:['Protokol 17','Protocol 17','M12 11V21M8 16Q4 11 8 6M16 16Q20 11 16 6M5 19Q-2 11 5 3M19 3Q26 11 19 19'],
 duel:['Dvoboj','Duel','M3 3L7 4L20 20M14 19L19 14M3 3L4 7L9 12M14 9L20 3L21 7L16 12M4 20L10 14M5 14L10 19'],
 cup:['Sedmični turnir','Weekly cup','M7 4H17V10A5 5 0 0 1 7 10ZM7 6H3Q3 12 8 12M17 6H21Q21 12 16 12M12 15V20M7 21H17']
}
const groups=[['Misije','Missions','train','month'],['Istrage','Cases','studio','news','escape'],['Brze igre','Quick play','night','sprint','lab'],['S drugima','Multiplayer','duel','duo','party','relay','cup']]
type Props={en:boolean,page:string,go:(id:string)=>void}
function Icon({id}:{id:string}){
 return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={games[id][2]}/></svg>
}
function Links({en,page,go}:Props){
 return <nav className="directory" aria-label={en?'Games':'Igre'}>{groups.map(([sr,english,...ids])=><div key={sr}><small>{en?english:sr}</small>{ids.map(id=><button key={id} data-id={id} aria-current={page===id?'page':undefined} onClick={()=>go(id)}><Icon id={id}/>{games[id][+en]}{page===id&&<i/>}</button>)}</div>)}</nav>
}
export function Directory(props:Props){
 const dialog=useRef<HTMLDialogElement>(null)
 return <><div className="sidegames"><Links {...props}/></div>
 <button className="menukey" aria-haspopup="dialog" onClick={()=>dialog.current?.showModal()}><svg width="17" height="16" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M0 2H17M0 8H17M0 14H17"/></svg>{props.en?'Games':'Igre'}</button>
 <dialog ref={dialog} className="gameDrawer" aria-label={props.en?'Games':'Igre'} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}><div><button className="dismiss" onClick={()=>dialog.current?.close()}>{props.en?'Close':'Zatvori'}　×</button><Links {...props} go={id=>{dialog.current?.close();props.go(id)}}/></div></dialog></>
}
export function Picks({en,go}:Omit<Props,'page'>){
 return <><h2 className="pickTitle">{en?'Explore more':'Istraži dalje'}</h2><div className="picks">{['month','studio','cup','duel'].map((id,i)=><button key={id} onClick={()=>go(id)}><Icon id={id}/><span><small>{(en?['Monthly mystery','Enigma OS','Competition','1 vs 1']:['Mjesečna misterija','Enigma OS','Takmičenje','1 na 1'])[i]}</small>{games[id][+en]}</span><svg className="outArrow" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 13L13 3M4 3H13V12"/></svg></button>)}</div></>
}

import React,{useState} from 'react'
export const games:Record<string,string[]> = {
 train:['Posljednji voz','The last train','M6 17V6Q6 3 12 3T18 6V17H6ZM6 11H18M12 5V11M9 14H9.1M15 14H15.1M9 17L5 21M15 17L19 21'],
 month:['Mjesečna misterija','Monthly mystery','M3 5H21V21H3ZM3 10H21M8 3V7M16 3V7M8 15H11V18H8Z'],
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
const captions:Record<string,string[]>={
 train:['Pet povezanih zagonetki','Five connected puzzles'],
 studio:['Pregledaj dokaze i zatvori slučaj','Study evidence and close the case'],
 night:['Poveži svih 25 stanica','Connect all 25 stops'],
 duel:['Izazovi prijatelja na dvoboj','Challenge a friend'],
 month:['Novi trag svakog dana','A new clue every day'],
 sprint:['Uoči razliku za 60 sekundi','Spot the odd ticket in 60s'],
 cup:['Jedan pokušaj sedmično','One attempt per week'],
 escape:['Pronađi izlaz iz čekaonice','Find a way out'],
 duo:['Dva igrača, dvije epohe','Two players, two eras'],
 relay:['Zajednička misija svih igrača','A community mission'],
 lab:['Krijesnice, Signal i još četiri igre','Fireflies, Signal and four more'],
 news:['Otkrij ko laže','Find out who is lying'],
 party:['Pronađi uljeza u grupi','Find the impostor']
}
const sets=[
 ['Sve','All','night','studio','duel','month','sprint','cup','escape','duo','news','lab','party','relay','train'],
 ['Istrage','Cases','studio','month','news','escape','train'],
 ['Brze igre','Quick play','night','sprint','lab'],
 ['Za društvo','Multiplayer','duel','duo','party','relay','cup'],
 ['Omiljene','Favorites']
]
const paths:Record<string,string>={
 home:'M3 11L12 3L21 11V21H15V14H9V21H3Z',
 grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
 heart:'M12 21L3 12C-3 4 8 0 12 7C16 0 27 4 21 12Z',
 search:'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21',
 rank:'M3 20V11H9V20ZM9 20V4H15V20ZM15 20V14H21V20Z',
 arrow:'M4 12H20M13 5L20 12L13 19'
}
export function Icon({id,fill=false}:{id:string,fill?:boolean}){
 return <svg width="19" height="19" viewBox="0 0 24 24" fill={fill?'currentColor':'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[id]||games[id]?.[2]}/></svg>
}
type Props={en:boolean,page:string,go:(id:string)=>void}
export function Directory({en,page,go}:Props){
 return <nav className="toplinks">{[['train','home','Početna','Home'],['library','grid','Sve igre','All games'],['cup','cup','Turnir','Cup'],['rank','rank','Rang-lista','Rankings']].map(([id,icon,sr,english])=><button key={id} aria-current={page===id?'page':id==='library'&&Object.hasOwn(games,page)&&!['train','cup'].includes(page)?'true':undefined} onClick={()=>go(id)}><Icon id={icon}/>{en?english:sr}</button>)}</nav>
}
const colors:Record<string,string[]>={
 night:['#123961','#45cfd1'],studio:['#633231','#ffbc6d'],duel:['#413270','#b594fe'],month:['#742337','#ff795c'],sprint:['#66501e','#ffd575'],cup:['#57371b','#ffb93c'],escape:['#134941','#83e9ae'],duo:['#223573','#80adff'],news:['#673044','#ffa9aa'],lab:['#08514e','#62dfd6'],party:['#671d35','#ff669e'],relay:['#193952','#51c6f8'],train:['#603b37','#ff9958']
}
function Cover({id}:{id:string}){
 const [base,ink]=colors[id],dark='#0d1526'
 return <svg className="gameArt" viewBox="0 0 300 143" aria-hidden="true">
 <defs><radialGradient id={'glow'+id}><stop stopColor={ink}/><stop offset="1" stopColor={base}/></radialGradient></defs>
 <rect width="300" height="143" fill={base}/><ellipse cx="150" cy="80" rx="172" ry="128" fill={'url(#glow'+id+')'} opacity=".65"/>
 {Array.from({length:23},(_,i)=><circle key={i} cx={i*53%300} cy={i*i*17%137} r={i%3===0?1.7:1} fill="#fff" opacity=".42"/>)}
 {id==='night'?<>
 <circle cx="76" cy="49" r="28" fill="#fff1b7"/><path fill="#153855" d="M0 110L70 59L116 99L180 54L240 106L300 73V143H0Z"/>
 <path fill={dark} d="M0 99L53 79L114 118L241 69L300 94V143H0Z"/>
 <path d="M33 118H86V80H142V44H204V100H261" fill="none" stroke="#ffda86" strokeWidth="4" strokeLinejoin="round"/>
 {[[33,118],[86,80],[142,80],[142,44],[204,44],[204,100],[261,100]].map(([x,y])=><circle key={x+'-'+y} cx={x} cy={y} r="7" fill={dark} stroke="#ffe8aa" strokeWidth="4"/>)}</>:id==='studio'||id==='news'?<>
 <g transform="rotate(-12 150 80)"><rect x="80" y="30" width="123" height="98" rx="5" fill="#b96a39"/><rect x="91" y="25" width="110" height="96" rx="4" fill="#ffe4b4"/><path d="M105 43H153M105 53H178M105 63H166M105 73H175" stroke="#ac744e" strokeWidth="4"/><path d="M65 60H123L135 70H208V128H65Z" fill={ink}/><path d="M80 82H110V90H80Z" fill={base}/></g>
 <path stroke={dark} strokeWidth="15" strokeLinecap="round" d="M187 87L224 121"/><circle cx="168" cy="67" r="34" fill="#ffffff88" stroke={dark} strokeWidth="8"/><path d="M148 66Q150 49 168 48" fill="none" stroke="white" strokeWidth="5" strokeLinecap="round"/></>:id==='duel'?<>
 {[0,1].map(i=><g key={i} transform={i?'translate(300 0) scale(-1 1)':''}><path d="M68 119L170 17L166 41L82 124Z" fill={i?'#ffd391':'#d2e8ff'} stroke="#272039" strokeWidth="3"/><path d="M80 77L116 113M94 97L68 123" stroke={dark} strokeWidth="12" strokeLinecap="round"/><path d="M80 77L116 113" stroke={i?'#ffac46':ink} strokeWidth="7" strokeLinecap="round"/></g>)}<path fill="#fff9df" d="M150 43L156 65L178 71L156 77L150 99L144 77L122 71L144 65Z"/></>:id==='month'||id==='train'?<>
 <circle cx="150" cy="85" r="67" fill="#ffbc7c"/><path fill={base} d="M0 59L130 114L300 47V143H0Z"/><path fill={dark} d="M55 143L142 71H159L246 143Z"/>
 <rect x="107" y="21" width="86" height="102" rx="25" fill={dark}/><rect x="116" y="37" width="68" height="37" rx="8" fill="#ffda92"/><path stroke={dark} strokeWidth="6" d="M150 36V75"/><path stroke={ink} strokeWidth="6" d="M108 85H192"/><circle fill="#fff4b3" cx="128" cy="101" r="7"/><circle fill="#fff4b3" cx="172" cy="101" r="7"/></>:<>
 {[88,68,50].map(r=><circle key={r} cx="150" cy="72" r={r} stroke={ink} strokeWidth="1" fill="none" opacity=".55"/>)}
 <g transform="translate(150 72) rotate(-10)"><rect x="-45" y="-45" width="90" height="90" rx="22" fill={dark}/><g transform="translate(-31 -31) scale(2.6)" stroke={ink} strokeWidth="1.65" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={games[id][2]}/></g></g></>}
 </svg>
}
function readFavorites():string[]{
 try{const list=JSON.parse(localStorage.enigmaStars);if(Array.isArray(list))return list.filter(k=>Object.hasOwn(games,k))}catch{}
 return []
}
const norm=(s:string)=>s.toLowerCase().replaceAll('đ','dj').normalize('NFD').replace(/\p{M}/gu,'')
export function Library({en,go,full=false}:Omit<Props,'page'>&{full?:boolean}){
 const [group,G]=useState(0),[query,Q]=useState(''),[stars,S]=useState(readFavorites)
 const filtered=(group===4?stars:sets[group].slice(2)).filter(id=>(full||id!=='train'||group!==0||!!query.trim())&&norm([...games[id].slice(0,2),...captions[id],id==='studio'?'enigma os':id==='month'?'Šesti vagon Negativ 17 Ponoćna plima':''].join(' ')).includes(norm(query.trim())))
 return <div className="library">
 <div className="libTitle"><h2>{full?(en?'All games':'Sve igre'):(en?'Explore games':'Istraži igre')}</h2>
 {!full?<button onClick={()=>go('library')}>{en?'All games':'Sve igre'} →</button>:<label><Icon id="search"/><input type="search" aria-label={en?'Search games':'Pretraži igre'} placeholder={en?'Search games':'Pretraži igre'} value={query} onChange={e=>Q(e.target.value)}/></label>}</div>
 {full&&<><button className="arcadeEntry" onClick={()=>go('arcade')}><span aria-hidden="true">◈</span><div><b>{en?'Signal room':'Šifarnica'}</b><small>{en?'30 puzzle types · 300 levels':'30 vrsta zagonetki · 300 nivoa'}</small></div><Icon id="arrow"/></button>
 <div className="chips">{sets.map((set,i)=><button key={i} aria-pressed={i===group} onClick={()=>G(i)}>{i===4&&<Icon id="heart"/>}{set[+en]}</button>)}</div>
 </>}
 <div className="gallery">{(full?filtered:['lab','night','escape']).map(id=>{
 const liked=stars.includes(id)
 return <div className="tile" key={id}><button className="gameOpen" data-id={id} onClick={()=>go(id)}><Cover id={id}/><span>{games[id][+en]}<Icon id="arrow"/></span><em>{captions[id][+en]}</em></button>
 <button className="star" aria-label={(en?'Favorite ':'Omiljeno ')+games[id][+en]} aria-pressed={liked} onClick={()=>{const next=liked?stars.filter(x=>x!==id):[...stars,id];S(next);try{localStorage.enigmaStars=JSON.stringify(next)}catch{}}}><Icon id="heart" fill={liked}/></button></div>
 })}</div>
 {!filtered.length&&<p role="status">{group===4&&!stars.length?(en?'Select a heart to save a game on this device.':'Označi igru srcem da je sačuvaš na ovom uređaju.'):(en?'No matches. Try another search or category.':'Nema rezultata. Promijeni pretragu ili kategoriju.')}</p>}
 </div>
}
export function GameTitle({id,children}:{id:string,children:React.ReactNode}){
 return <div className="gameTitle"><h1>{children}</h1><Cover id={id}/></div>
}

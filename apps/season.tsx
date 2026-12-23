import React,{useState} from 'react'
import {challenge,chapters,scenes,ids,seedIndex,seasonDay} from '../packages/season100'
import {feedback} from './feedback'
const messages=['PRONAĐI SAT','PRATI RADIO','OKVIR SLIKE','PRONAĐI LIK','KLJUČ SOBE 7','TRAŽI TUNEL','SIĐI U METRO','NAĐI TRAKU 2','PRONAĐI VOZ','OVO JE VIDIK'].map(x=>x.replaceAll(' ',''))
const paths:Record<string,string[]>={
 studio:['studio','news','sprint','party','month','night','lab','duo','train','duel'],
 party:['party','sprint','studio','duo','news','night','train','lab','duel','relay'],
 duo:['duo','night','lab','relay','month','duel','studio','train','news','sprint'],
 duel:['duel','sprint','cup','lab','night','relay','party','duo','studio','month'],
 news:['news','party','studio','sprint','train','month','lab','night','duo','duel']
}
export function Season({page}:{page:string}){
 if(!ids.includes(page))return null
 const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Belgrade'}).format(new Date())
 const current=Math.min(100,seasonDay(date))
 if(current<1)return null
 return <SeasonPanel page={page} current={current}/>
}
function SeasonPanel({page,current}:{page:string,current:number}){
 const path=paths[page],save='vidik-level-'+page
 const [done,D]=useState(()=>Math.min(10,Number(localStorage[save])||0))
 const [stage,S]=useState(Math.min(done,9)),[campaign,C]=useState(false),[day,N]=useState(current)
 const [message,M]=useState(''),[answer,A]=useState(''),[,update]=useState(0)
 const mode=campaign?path[stage]:page
 const n=campaign?1+((seedIndex(page)*7+stage*9)%100):day
 const q=challenge(mode,n,campaign?seedIndex(page)+1:0)
 const key='vidik-'+page+'-'+day
 const solved=campaign?stage<done:!!localStorage[key]
 const solvedOn=(d:number)=>ids.filter(id=>localStorage['vidik-'+id+'-'+d]).length
 const count=solvedOn(day)
 const chapter=Math.floor((day-1)/10)
 const phrase=[...messages[chapter]].map((letter,i)=>solvedOn(chapter*10+i+1)>=3?letter:'·').join(' ')
 function reset(){A('');M('')}
 return <details className="vidik"><summary>✧ Vidik · Dan {current}/100 {localStorage['vidik-'+page+'-'+current]?'✓':''}{path?'　/　Nivoi 1–10':''}</summary>
 {path&&<div className="storyTabs"><button aria-pressed={!campaign} onClick={()=>{C(false);reset()}}>Dnevni trag</button>
 <button aria-pressed={campaign} onClick={()=>{C(true);reset()}}>Mini-kampanja · {done}/10</button></div>}
 {campaign?<><small>Samostalni zadaci · Na ovom uređaju · Nivo {stage+1}/10</small>
 <div className="steps">{path.map((_,i)=><button key={i} disabled={i>done} aria-pressed={stage===i} onClick={()=>{S(i);reset()}}>{i<done?'✓':i+1}</button>)}</div></>:<>
 <select aria-label="Arhiva 100 dana" value={day} onChange={e=>{N(+e.target.value);reset()}}>{Array.from({length:current},(_,i)=>current-i).map(d=><option key={d} value={d}>Dan {d} · {chapters[Math.floor((d-1)/10)]} {localStorage['vidik-'+page+'-'+d]?'✓':''}</option>)}</select>
 <p>{scenes[day-1]}</p><small>{count}/{ids.length} tragova · Tri igre dnevno otkrivaju deo poruke. Napredak ostaje na uređaju.</small><span className="fragment">{phrase}</span></>}
 <h3>{q.title}</h3><p>{q.question}</p>
 {solved?<><p role="status">✓ {q.answer} · {q.why}</p>
 {campaign&&(stage<9?<button onClick={()=>{S(stage+1);reset()}}>Sledeći nivo →</button>:<p>🔒 Nivo 11 · ENIGMA+</p>)}
 {!campaign&&day<current&&<button onClick={()=>{N(day+1);reset()}}>Sledeći dan →</button>}</>:
 <form onSubmit={e=>{
 e.preventDefault()
 if(answer!==q.answer){feedback('bad');M('Pokušaj ponovo.');return}
 if(campaign){localStorage[save]=stage+1;D(stage+1)}
 else localStorage[key]='1'
 feedback('win');reset();update(v=>v+1)
 }}><input aria-label="Odgovor za Vidik" value={answer} onChange={e=>A(e.target.value.replace(/\D/g,''))} inputMode="numeric" placeholder="Odgovor" maxLength={8} required/><button>Proveri</button></form>}
 <output>{message}</output>
 </details>
}

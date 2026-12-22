import {feedback} from './feedback'
import React,{useState,useEffect,useRef} from 'react'
import {Board} from './board'
import './month.css'
type Case={intro?:string,labels?:string[],m:string,date:string,title:string,groups:string[][],i:number,available:number,pieces:(string|null)[],ending:string|null,wrong:boolean,puzzle:null|{kind:number,task:string,data:string,name:string,hint:string}}
function Memory({data,set,en}:{data:string,set:(s:string)=>void,en:boolean}){
 const [tick,T]=useState(-1),[keys,K]=useState('')
 useEffect(()=>{if(tick<0)return;const id=setTimeout(()=>T(tick===data.length*2-1?-1:tick+1),350);return()=>clearTimeout(id)},[tick])
 function update(v:string){K(v);set(v)}
 return <><button className="tune" disabled={tick>=0} onClick={()=>{update('');T(0)}}>▶ {en?'Play sequence':'Pusti signale'}</button>
 <fieldset>{Array.from({length:9},(_,i)=><button key={i} disabled={tick>=0||keys.length===7} className={tick>=0&&tick%2===0&&+data[tick/2]===i+1?'lit':''} onClick={()=>update(keys+(i+1))}>{i+1}</button>)}</fieldset>
 <button disabled={tick>=0} onClick={()=>update(keys.slice(0,-1))}>{keys.padEnd(7,'·')}　⌫</button></>
}
function nextMonth(m:string,d:number){
 return new Date(Date.UTC(+m.slice(0,4),+m.slice(5)-1+d,1)).toISOString().slice(0,7)
}
export function Monthly({en,back}:{en:boolean,back:()=>void}){
 const t=(a:string,b:string)=>en?b:a
 const [s,S]=useState<Case>(),[busy,B]=useState(false),[v,V]=useState(''),[err,E]=useState(''),[guess,G]=useState(['','','',''])
 const [filter,setFilter]=useState('')
 const ref=useRef<HTMLHeadingElement>(null)
 async function load(i?:number,value?:string,hint=false,m=s?.m){
 B(true);E('')
 try{
 const r=await fetch('/case',{method:'POST',headers:{'x-game':'1','content-type':'application/json'},body:JSON.stringify({en,i,m,value,hint})})
 if(!r.ok)throw Error()
 const a=await r.json() as Case
 if(a.m!==s?.m)setFilter('')
 if(a.i!==s?.i||a.m!==s?.m){V('');G(['','','',''])}
 if(value)feedback(a.wrong?'bad':a.ending?'win':'good')
 S(a)
 if(!hint&&!a.wrong&&s)requestAnimationFrame(()=>ref.current?.scrollIntoView({block:'start'}))
 }catch{E(t('Veza je prekinuta. Pokušaj ponovo.','Connection lost. Please retry.'))}finally{B(false)}
 }
 useEffect(()=>{load()},[])
 const p=s?.puzzle,count=s?.pieces.filter(Boolean).length||0
 return <div className="archive" data-season={s?.m}>
 <button disabled={busy} onClick={back}>← {t('Sve igre','All games')}</button>
 {err&&<p role="alert">{err} <button onClick={()=>load(s?.i)}>↻</button></p>}
 {!s&&!err&&<p>…</p>}
 {s&&<>
 <div className="cover"><small>ENIGMA　 /　{t('MJESEČNA MISTERIJA','MONTHLY MYSTERY')}</small>
 <h1>{s.title.split(' ·')[0]}</h1>
 <p>{s.intro||t('Pet vagona stiglo je u stanicu. Na posljednjoj karti piše vagon broj šest. Vrati izgubljene snimke i otkrij kome je bila namijenjena posljednja najava.','Five cars arrived. The last ticket says car six. Restore the lost tapes and discover who the last announcement was for.')}</p>
 <progress value={count} max={s.pieces.length}/><aside>{count} / {s.pieces.length} {t('tragova','clues')}<span>{s.ending?'✓':s.m}</span></aside></div>
 <nav><button aria-label={t('Prethodni mjesec','Previous month')} disabled={busy||s.m<='2026-12'} onClick={()=>load(undefined,undefined,false,nextMonth(s.m,-1))}>←</button>{s.m}<button aria-label={t('Sljedeći mjesec','Next month')} disabled={busy||s.m>=s.date.slice(0,7)} onClick={()=>load(undefined,undefined,false,nextMonth(s.m,1))}>→</button></nav>
 <div className="calendar">{s.pieces.map((piece,j)=><button key={j} aria-label={t('Dan ','Day ')+(j+1)+(piece?' ✓':j>=s.available?t(' zaključan',' locked'):'')} disabled={busy||j>=s.available} aria-current={j+1===s.i} className={piece?'found':''} onClick={()=>load(j+1)}>{String(j+1).padStart(2,'0')}</button>)}</div>
 <footer>{t('Zeleno = riješeno · Novi trag u ponoć po Beogradu','Green = solved · New clue at midnight in Belgrade')}</footer>
 <article ref={ref} key={s.m+s.i}>
 <small>{s.i?t('DAN ','DAY ')+s.i:t('ZAVRŠNICA','FINALE')}</small>
 {p?<><h2>{p.name}</h2><p>{p.task}</p>
 {p.kind===2?<Memory data={p.data} set={V} en={en}/>:p.kind===5?<><section><Board data={p.data} answer={v} set={V} en={en}/></section><button onClick={()=>V('')}>↺ {t('Vrati tablu','Reset board')}</button></>:<pre>{p.data}</pre>}
 {p.kind===0&&<><output>{v||90} kHz</output><input aria-label="kHz" type="range" min="90" max="179" value={v||90} onChange={e=>V(e.target.value)}/></>}
 <form onSubmit={e=>{e.preventDefault();if(!busy)load(s.i,p.kind===0?v||'90':v,!!p.hint)}}>
 {![0,2,5].includes(p.kind)&&<input aria-label={t('Odgovor','Answer')} inputMode="numeric" value={v} maxLength={7} placeholder={t('Odgovor','Answer')} onChange={e=>V(e.target.value.replace(/\D/g,''))}/>}
 <button disabled={busy||(!v&&p.kind!==0)}>{t('Provjeri','Submit')} →</button></form>
 {p.hint?<p>{p.hint}</p>:<button disabled={busy} onClick={()=>load(s.i,undefined,true)}>+ {t('Pomoć','Hint')}</button>}</>:s.i?<><h2>{t('Trag pronađen','Evidence recovered')}</h2><blockquote>{s.pieces[s.i-1]}</blockquote>
 {count<s.available&&<button className="tune" disabled={busy} onClick={()=>load(s.pieces.findIndex(x=>!x)+1)}>{t('Sljedeći neriješeni trag','Next unsolved clue')} →</button>}</>:s.ending?<><h2>{t('Slučaj zatvoren','Case closed')}</h2><p>{s.ending}</p></>:<>
 <h2>{s.labels?t('Izvještaj o predaji','Handover report'):t('Posljednja najava','Last announcement')}</h2>
 <p>{s.labels?t('U dosijeu uporedi zabilješke za svako polje. Ko je preuzeo ključ, gdje, kada i za koji pretinac?','Compare each field in the evidence file. Who received the key, where, when and for which locker?'):t('Za svaku brzinu saberi brojeve iz dokaza i dodaj pomak sa posljednje četiri trake. Počni na prvoj opciji i pomjeri se za zbir mjesta ukrug. Primjer: zbir 5 daje drugu opciju.','For each speed, total the numbers and add its offset from the last four reels. Move that many places from the first option, wrapping around. A total of 5 picks the second option.')}</p>
 {s.groups.map((g,j)=><label key={j}>{s.labels?s.labels[j]:[16,33,45,78][j]+' RPM · '+t('Ko,Gdje,Kada,Pretinac','Who,Where,When,Locker').split(',')[j]}<select value={guess[j]} onChange={e=>G(guess.map((a,k)=>k===j?e.target.value:a))}><option value="">—</option>{g.map((x,k)=><option key={x} value={k}>{x}</option>)}</select></label>)}
 <button className="tune" disabled={busy||guess.includes('')} onClick={()=>load(0,guess.join(''))}>{t('Predaj izvještaj','File report')}</button></>}
 {s.wrong&&<p role="alert">{t('Nije tačno. Pokušaj ponovo.','Incorrect. Try again.')}</p>}
 </article>
 <button className="tune" disabled={busy||count<s.pieces.length} onClick={()=>load(0)}>{count===s.pieces.length?t('Otvori rasplet','Open finale'):t('Rasplet nakon svih tragova','Finale after all clues')+' · '+count+'/'+s.pieces.length}</button>
 <details open={!s.i}><summary>{t('Dosije dokaza','Evidence file')} · {count}</summary>
 <div className="evidenceFilters">{['',...(s.labels||['16','33','45','78'])].map(tag=><button key={tag} aria-pressed={filter===tag} onClick={()=>setFilter(tag)}>{tag||t('Sve','All')}</button>)}</div>
 {s.pieces.map((piece,j)=>piece&&(!filter||piece.includes(s.labels?filter+' —':filter+' RPM'))&&<blockquote key={j}><small>#{j+1}　</small>{piece}</blockquote>)}</details>
 <details><summary>{t('Moje bilješke','Notes')}</summary><textarea key={s.m} aria-label="Notes" maxLength={5000} defaultValue={localStorage['notes'+s.m]||''} onChange={e=>localStorage['notes'+s.m]=e.target.value}/></details>
 <footer>{t('Napredak je vezan za ovaj browser.','Progress is linked to this browser.')}</footer>
 </>}
 </div>
}

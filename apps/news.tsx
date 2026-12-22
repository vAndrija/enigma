import {GameTitle} from './directory'
import {feedback} from './feedback'
import {Overview,SeasonEditor} from './editorial'
import {modes} from '../packages/lineup'
import React,{useState,useEffect} from 'react'
async function call(data?:object){
 const r=await fetch('/news',data?{method:'POST',headers:{'x-game':'1'},body:JSON.stringify(data)}:{})
 if(!r.ok)throw Error(String(r.status))
 return await r.json() as any
}
const blank={title:'',scene:'',clues:['','','',''],choices:['','',''],answer:0,why:''}
type Draft=typeof blank
function Editor({draft:d,change}:{draft:Draft,change:(d:Draft)=>void}){
 return <fieldset><legend>Nacrt priče</legend>
 <label>Naslov<input value={d.title} maxLength={120} onChange={e=>change({...d,title:e.target.value})}/></label>
 <label>Uvod i pitanje<textarea rows={4} maxLength={1200} value={d.scene} onChange={e=>change({...d,scene:e.target.value})}/></label>
 {d.clues.map((v,i)=><label key={i}>Trag {i+1}<textarea rows={2} maxLength={1200} value={v} onChange={e=>change({...d,clues:d.clues.map((x,j)=>j===i?e.target.value:x)})}/></label>)}
 {d.choices.map((v,i)=><label key={i}>Izbor {i+1}<input maxLength={1200} value={v} onChange={e=>change({...d,choices:d.choices.map((x,j)=>j===i?e.target.value:x)})}/></label>)}
 <label>Tačan odgovor<select value={d.answer} onChange={e=>change({...d,answer:+e.target.value})}>{d.choices.map((v,i)=><option value={i} key={i}>{i+1}. {v}</option>)}</select></label>
 <label>Obrazloženje<textarea rows={4} maxLength={1200} value={d.why} onChange={e=>change({...d,why:e.target.value})}/></label>
 </fieldset>
}
function Preview({story:d}:{story:Draft}){
 return <><p>{d.scene}</p><ol>{d.clues.map((v,i)=><li key={i}>{v}</li>)}</ol><p>{d.choices.map((v,i)=>i===d.answer?'✓ '+v:v).join(' · ')}</p><p>{d.why}</p></>
}
export function Bonus({mode}:{mode:string}){
 const [cases,set]=useState<any[]>([])
 useEffect(()=>{
 const ctrl=new AbortController()
 fetch('/news?mode='+mode,{signal:ctrl.signal}).then(r=>r.json()).then(v=>set(v as any[])).catch(()=>{})
 return ()=>ctrl.abort()
 },[mode])
 return cases.length?<details className="bonus"><summary>✦ Bonus istraga · {cases[0].title}</summary><News admin={false} en={false} initial={cases}/></details>:null
}
function Verdict({row}:{row:any}){
 if(!row.review)return <p>Čeka nezavisnu provjeru.</p>
 const v=JSON.parse(row.review)
 return <div className={v.ok?'approved':'rejected'}><strong>{v.ok?'✓ Prolazi':'Za doradu'} · {v.difficulty}/5</strong>
 <p>{v.issues.join(' · ')} {v.difficulty===1?'Vrlo lako.':''}</p>
 <p>Drugi model bira {JSON.parse(row.doc).choices[v.answer]||'neodređeno'}. {v.reason}</p></div>
}
export function News({admin,en,initial}:{admin:boolean,en:boolean,initial?:any[]}){
 const [items,I]=useState<any>(initial),[theme,T]=useState(''),[msg,M]=useState(''),[busy,B]=useState(false)
 const [draft,D]=useState<Draft>(blank),[answers,A]=useState<Record<string,string>>({})
 const [mode,selectMode]=useState('news'),[date,select]=useState(''),[focus,focusOn]=useState('')
 const [tab,setTab]=useState(0)
 const focused=items?.rows?.find((r:any)=>r.id===focus)
 async function run(action:string,id?:string,choice?:number,when?:string){
 B(true);M('')
 try{
 const r=await call(action==='feed'?undefined:{action,id,choice,theme,mode,date:when,doc:action==='save'?draft:undefined})
 if(action==='generate')D(r)
 else if(action==='solve'){feedback(r.why?'win':'bad');A(x=>({...x,[id!]:r.why?'✓ '+r.why:'Provjeri alibije i pokušaj ponovo.'}))}
 else {I(r);if(action==='publish')M(when?'Zakazano za '+when:'Objavljeno');if(action==='review')M('Provjera završena.');if(action==='save'){setTab(1);D(blank);focusOn(r.savedId);document.querySelector('.calendar')?.scrollIntoView({block:'end'});M('Nacrt sačuvan. Pregledaj ga prije objave.')}}
 }catch(e){M(String(e).includes('409')?'Termin je zauzet ili provjera nije prošla.':String(e).includes('429')?'Dnevni limit je dostignut.':action==='review'?'Provjera nedostupna. Nacrt je sačuvan.':String(e).includes('403')?'Prijavi se na vrhu stranice nalogom koji ima admin prava.':action==='generate'?'AI nije vratio ispravan nacrt. Pokušaj ponovo.':action==='save'?'Popuni sva polja i unesi tri različita odgovora.':'Greška pri učitavanju.')}
 finally{B(false)}
 }
 useEffect(()=>{if(!initial)run(admin?'list':'feed')},[])
 return <article className="studio newsroom"><small>ENIGMA　/　{admin?'ADMIN':'SR'}</small>
 {admin?<h1>Redakcija</h1>:<GameTitle id="news">{en?'Short cases · Serbian':'Kratke istrage'}</GameTitle>}
 <output role="status">{busy?'…':msg}</output>
 {admin&&items&&<>
 <div className="adminTabs">{['Pregled','Kalendar','Editor','Mjesečne priče','Prijave ('+items.reports.filter((r:any)=>!r.resolved).length+')'].map((name,i)=><button key={name} aria-pressed={tab===i} onClick={()=>{M('');setTab(i)}}>{name}</button>)}<button disabled={busy} onClick={()=>run('list')}>↻ Osvježi</button></div>
 {tab===4&&<><h2>Prijave igrača</h2>
 {!items.reports.length&&<p>Nema prijava.</p>}
 {items.reports.map((r:any)=><details key={r.id}><summary>{r.resolved?'✓':'○'} {r.day} · {modes[r.mode]} · {['Greška u igri','Nelogičan trag','Preteško','Prelako','Prikaz'][r.issue]}</summary><p>{r.note}</p><button disabled={busy} onClick={()=>run(r.resolved?'reopen':'resolve',r.id)}>{r.resolved?'Ponovo otvori':'Označi riješenom'}</button></details>)}</>}
 {tab===0&&<Overview items={items} open={id=>{focusOn(id);select('');setTab(1)}}/>}
 <div hidden={tab!==3}><SeasonEditor items={items} itCall={call} update={I}/></div>
 {tab===1&&<>
 <h2>Plan za 30 dana</h2>
 <p>Beograd · 00.00 · {items.plan.filter((p:any)=>p.story).length}/30 pripremljeno. Klikni datum pa izaberi priču. Samo odobrene i zakazane priče izlaze automatski.</p>
 <div className="calendar">{items.plan.map((p:any)=>{
 const scheduled=items.rows.find((r:any)=>r.release===p.date)
 const entry=scheduled||items.rows.find((r:any)=>r.id===p.story)
 const state=scheduled?'Zakazano':entry?JSON.parse(entry.review||'{}').ok?'Spremno':'Doradi':p.attempts>=3&&p.lease<Date.now()?'Greška':'Na čekanju'
 return <button key={p.date} aria-pressed={date===p.date} title={p.date} onClick={()=>{select(p.date);focusOn(entry?.id||'');selectMode(entry?.mode||p.mode)}}><b>{p.date.slice(8)}.{p.date.slice(5,7)}.</b><span>{modes[entry?.mode||p.mode]}</span><small>{state}</small></button>
 })}</div>
 <h3>{date?'Termin · '+date:'Izaberi datum u kalendaru'}</h3>
 {date&&<button disabled={busy} onClick={()=>select('')}>Poništi izbor datuma</button>}
 {items.plan.some((p:any)=>p.date===date&&!p.story&&p.attempts>=3&&p.lease<Date.now())&&<button disabled={busy} onClick={()=>run('retry',undefined,undefined,date)}>Vrati u red</button>}
 <label>Biblioteka · {items.rows.length}<select value={focus} onChange={e=>focusOn(e.target.value)}><option value="">Izaberi slučaj</option>
 {items.rows.map((r:any)=><option key={r.id} value={r.id}>{r.release|| (r.published?'●':'○')} · {JSON.parse(r.doc).title}</option>)}</select></label>
 {focused&&<div className="readcase"><small>{modes[focused.mode]} · {focused.release||(focused.published?'Objavljeno':'Nacrt')}</small>
 {items.repairs.some((v:any)=>v.correction===focused.id)&&<p>Automatski prerađena verzija · original je sačuvan.</p>}
 <Preview story={JSON.parse(focused.doc)}/><Verdict row={focused}/>
 <button disabled={busy} onClick={()=>{D(JSON.parse(focused.doc));selectMode(focused.mode);setTab(2)}}>Kopiraj u editor →</button>
 {focused.published?<button disabled={busy} onClick={()=>run('hide',focused.id)}>Povuci</button>:<>
 <button disabled={busy} onClick={()=>run('review',focused.id)}>Provjeri drugim modelom</button>
 <button className="tune" disabled={busy||!JSON.parse(focused.review||'{}').ok} onClick={()=>run('publish',focused.id,undefined,date)}>{date?'Zakaži za '+date:'Objavi odmah'}</button></>}</div>}
 </>}
 {tab===2&&<>
 <h2>Nova verzija</h2>
 <label>Mod za bonus istragu<select value={mode} onChange={e=>selectMode(e.target.value)}>{Object.entries(modes).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select></label>
 <label>Tema priče<input maxLength={160} value={theme} onChange={e=>T(e.target.value)} placeholder="Krađa tokom predstave"/></label>
 <button disabled={busy} onClick={()=>{if(draft===blank||confirm('Zamijeni trenutni nacrt?'))run('generate')}}>✦ Generiši AI nacrt</button>
 <p>Provjeri da samo jedan odgovor odgovara dokazima. Izmjene se čuvaju kao novi nacrt.</p>
 <Editor draft={draft} change={D}/>
 <button className="tune" disabled={busy||!draft.title} onClick={()=>run('save')}>Sačuvaj i provjeri</button>
 </>}</>}
 {!admin&&items?.length===0&&<p>Redakcija priprema prvi slučaj.</p>}
 {!admin&&items?.map((d:any)=><details key={d.id}><summary>{d.title} · {modes[d.mode]}</summary><p>{d.scene}</p><ol>{d.clues.map((s:string,i:number)=><li key={i}>{s}</li>)}</ol>
 {d.choices.map((v:string,i:number)=><button className="tune" key={i} disabled={busy||answers[d.id]?.startsWith('✓')} onClick={()=>run('solve',d.id,i)}>{v}</button>)}<p role="status">{answers[d.id]}</p></details>)}
 </article>
}

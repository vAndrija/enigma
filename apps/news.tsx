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
export function News({admin,en}:{admin:boolean,en:boolean}){
 const [items,I]=useState<any>(),[theme,T]=useState(''),[msg,M]=useState(''),[busy,B]=useState(false)
 const [draft,D]=useState<Draft>(blank),[answers,A]=useState<Record<string,string>>({})
 async function run(action:string,id?:string,choice?:number){
 B(true);M('')
 try{
 const r=await call(action==='feed'?undefined:{action,id,choice,theme,doc:action==='save'?draft:undefined})
 if(action==='generate')D(r)
 else if(action==='solve')A(x=>({...x,[id!]:r.why?'✓ '+r.why:'Provjeri alibije i pokušaj ponovo.'}))
 else {I(r);if(action==='save'){D(blank);M('Nacrt sačuvan. Pregledaj ga prije objave.')}}
 }catch(e){M(String(e).includes('403')?'Prijavi se na vrhu stranice nalogom koji ima admin prava.':action==='generate'?'AI nije vratio ispravan nacrt. Pokušaj ponovo.':action==='save'?'Popuni sva polja i unesi tri različita odgovora.':'Greška pri učitavanju.')}
 finally{B(false)}
 }
 useEffect(()=>{run(admin?'list':'feed')},[])
 return <article className="studio newsroom"><small>ENIGMA　/　{admin?'ADMIN':'SR'}</small>
 <h1>{admin?'Redakcija':en?'Short cases · Serbian':'Kratke istrage'}</h1>
 <output role="status">{busy?'…':msg}</output>
 {admin&&items&&<>
 <p>{items.stats.players} profila · {items.stats.done} završenih igara · {items.stats.rooms} važećih soba</p>
 <label>Tema priče<input maxLength={160} value={theme} onChange={e=>T(e.target.value)} placeholder="Krađa tokom predstave"/></label>
 <button disabled={busy} onClick={()=>{if(draft===blank||confirm('Zamijeni trenutni nacrt?'))run('generate')}}>✦ Generiši AI nacrt</button>
 <p>Provjeri da samo jedan odgovor odgovara dokazima. Izmjene se čuvaju kao novi nacrt.</p>
 <Editor draft={draft} change={D}/>
 <button className="tune" disabled={busy||!draft.title} onClick={()=>run('save')}>Sačuvaj nacrt</button>
 {items.rows.map((r:any)=><details key={r.id}><summary>{r.published?'● Objavljeno':'○ Nacrt'} · {JSON.parse(r.doc).title}</summary>
 <Preview story={JSON.parse(r.doc)}/>
 <button disabled={busy} onClick={()=>D(JSON.parse(r.doc))}>Kopiraj u editor</button>
 <button disabled={busy} onClick={()=>run(r.published?'hide':'publish',r.id)}>{r.published?'Povuci':'Objavi'}</button></details>)}</>}
 {!admin&&items?.length===0&&<p>Redakcija priprema prvi slučaj.</p>}
 {!admin&&items?.map((d:any)=><details key={d.id}><summary>{d.title}</summary><p>{d.scene}</p><ol>{d.clues.map((s:string,i:number)=><li key={i}>{s}</li>)}</ol>
 {d.choices.map((v:string,i:number)=><button className="tune" key={i} disabled={busy||answers[d.id]?.startsWith('✓')} onClick={()=>run('solve',d.id,i)}>{v}</button>)}<p role="status">{answers[d.id]}</p></details>)}
 </article>
}

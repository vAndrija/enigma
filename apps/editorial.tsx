import React,{useState} from 'react'
import type {Script} from '../packages/seasons'
import './editorial.css'
export function Overview({items:it,open}:{items:any,open:(id:string)=>void}){
 const {stats,activity,plan,rows}=it
 const drafts=plan.map((p:any)=>rows.find((r:any)=>r.id===p.story)).filter(Boolean)
 const flagged=drafts.filter((d:any)=>!d.published&&d.review&&!JSON.parse(d.review).ok)
 const scheduled=plan.filter((p:any)=>rows.some((r:any)=>r.release===p.date))
 return <>
 <div className="metrics">{[['Profili',stats.players],['Igrači · 24 h',activity.recent],['Igrači · 7 dana',activity.active],['Završeci · 7 dana',activity.finishes],['Važeće sobe',stats.rooms],['AI pozivi · UTC',it.calls+' / 60']].map(([k,v])=><div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
 <p>Broje se različiti profili i gosti sa završenim zadatkom u posljednja 24 sata i 7 dana. Broj AI poziva predstavlja interni dnevni limit.</p>
 <div className="columns">
 <div className="metricBox"><h2>Aktivnost · 7 dana</h2>
 {it.modesPlayed.map((row:any)=><div key={row.label}><aside>{row.label}<span>{row.total}</span></aside><progress max={it.modesPlayed[0].total} value={row.total}/></div>)}
 {!it.modesPlayed.length&&<p>Nema završenih zadataka.</p>}
 <p>Prosječno vrijeme partije s tajmerom, uključujući pauze · {activity.seconds==null?'—':activity.seconds+' s'}</p>
 </div>
 <div className="metricBox"><h2>Plan objava</h2>
 {[['Pripremljeno',drafts.length],['Za doradu',flagged.length],['Zakazano',scheduled.length]].map(([k,v])=><aside key={k}>{k}<span>{v} / 30</span></aside>)}
 <progress value={scheduled.length} max={30}/>
 <p>Prvi slobodan termin · {plan.find((p:any)=>!scheduled.includes(p))?.date||'nema'}</p>
 <h3>Potrebna provjera</h3>
 {flagged.slice(0,6).map((r:any)=><button key={r.id} onClick={()=>open(r.id)}>{JSON.parse(r.doc).title} ↗</button>)}
 {!flagged.length&&<p>Nema spornih nacrta u planu.</p>}
 </div></div>
 </>
}
export function SeasonEditor({items,itCall,update}:{items:any,itCall:(b:object)=>Promise<any>,update:(v:any)=>void}){
 const [month,M]=useState<string>(items.months[0]),[theme,T]=useState(''),[wait,W]=useState(false),[message,F]=useState('')
 const existing=items.editions.find((v:any)=>v.month===month)
 const [draft,D]=useState<Script|null>(null)
 const locked=!!existing?.approved
 const verdict=existing&&JSON.parse(existing.verdict)
 const story:Script=draft||(existing?JSON.parse(existing.doc):items.originals[(+month.slice(5)+1)%2])
 async function act(action:string){
 W(true);F('')
 try{
 const result=await itCall({action,date:month,theme,revision:existing?.revision,script:story})
 if(action==='edition-write'){D(result);F('Nacrt je u editoru. Pregledaj oba jezika i sačuvaj za provjeru.')}
 else{update(result);D(null);F(action==='edition-save'?'Provjera završena.':locked?'Objava otkazana.':'Zakazano za prvi dan mjeseca.')}
 }catch(e){F(String(e).includes('409')?'Verzija se promijenila. Osvježi redakciju.':String(e).includes('429')?'Dnevni limit je potrošen.':'Provjera ili generisanje nije uspjelo. Provjeri polja i pokušaj ponovo.')}
 finally{W(false)}
 }
 const fields=[story.title,story.intro,...story.beats,story.ending,...(story.evidence||[])]
 function edit(i:number,lang:number,value:string){
 const parts=fields[i].split('|')
 parts[lang]=value.replaceAll('|','')
 fields[i]=parts.join('|')
 D({title:fields[0],intro:fields[1],beats:fields.slice(2,18),ending:fields[18],evidence:story.evidence?fields.slice(19):undefined})
 }
 return <div className="seasonEditor">
 <h2>Mjesečne misterije</h2>
 <p>Šest budućih mjeseci. Ako nema zakazane verzije, koristi se osnovni scenario. Aktivni i arhivirani slučajevi su zaključani.</p>
 <label>Mjesec<select disabled={wait} value={month} onChange={e=>{if(draft&&!confirm('Odbaci nesačuvane promjene?'))return;M(e.target.value);D(null);F('')}}>{items.months.map((m:string)=><option key={m} value={m}>{m} · {items.editions.find((d:any)=>d.month===m)?.approved?'Zakazano':items.editions.some((d:any)=>d.month===m)?'Nacrt':'Osnovni scenario'}</option>)}</select></label>
 <h3>{story.title.split('|')[0]}</h3>
 {!locked&&<><label>Tema za AI<input maxLength={180} placeholder="Npr. tajna podzemne galerije" value={theme} onChange={e=>T(e.target.value)}/></label>
 <button disabled={wait||!theme.trim()} onClick={()=>{if(!draft||confirm('Zamijeni nesačuvani nacrt?'))act('edition-write')}}>✦ Generiši dvojezični scenario</button></>}
 <p>Uvod, 16 dijelova priče{story.evidence?', 12 dokaza':''} i rasplet. Ako provjera ne prođe, AI jednom dorađuje scenario i ponovo ga provjerava. Igra dodaje zapise za primaoca, mjesto, vrijeme i pretinac. Te podatke izostavi iz teksta.</p>
 <output role="status">{wait?'Obrada u toku…':message}</output>
 {verdict&&!draft&&<div className={verdict.ok?'approved':'rejected'}>{verdict.ok?'Prolazi':'Za doradu'} · {verdict.difficulty}/5<p>{verdict.reason}</p>{verdict.failedRevision&&<p>Dorada nije prošla provjeru. {verdict.failedRevision}</p>}{verdict.repaired&&<details><summary>AI je doradio priču</summary><p>{verdict.previousReview.reason}</p>{!locked&&<button onClick={()=>D(verdict.previous)}>Otvori prvobitnu verziju u editoru</button>}</details>}</div>}
 <div className="editionActions">
 {!locked&&<button disabled={wait||fields.some(s=>s.split('|').some(v=>v.trim().length<2))} onClick={()=>act('edition-save')}>Sačuvaj i provjeri</button>}
 {existing&&!draft&&<button disabled={wait||!verdict?.ok} onClick={()=>act(locked?'edition-unlock':'edition-lock')}>{locked?'Otkaži objavu':'Zakaži objavu'}</button>}</div>
 {fields.map((line,i)=><details key={month+i}><summary>{i===0?'Naslov':i===1?'Uvod':i===18?'Rasplet':i>18?'Dokaz '+(i-18):'Dio '+(i-1)} · {line.split('|')[0]}</summary>
 {line.split('|').map((part,j)=><label key={j}>{j?'English':'Srpski'}<textarea rows={3} readOnly={locked||wait} maxLength={i===0?78:690} value={part} onChange={e=>edit(i,j,e.target.value)}/></label>)}</details>)}
 </div>
}

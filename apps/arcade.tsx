import {Workshop} from './workshop'
import {games} from '../packages/workshop'
import React,{useState} from 'react'
import {groups as originalGroups,titles as originalTitles,puzzle,matches} from '../packages/arcade'
import {feedback} from './feedback'
import './arcade.css'
const groups=[...originalGroups,'Radionica|Workshop']
const titles=[...originalTitles,...games.map(g=>g[0])]
const symbols=['✦','• —','⊞','♫','↑ →','▦','☀','♞','╱','◩','★','→','◎','◌','⇄','⌘','◫','◆','◐','❖','◧','♣','▤','▥','╬','▣','↻','⇄','☀','●']
const saved=(id:number)=>Math.min(10,Math.max(0,parseInt(localStorage['signal'+id])||0))
export function Arcade({en,back}:{en:boolean,back:()=>void}){
 const t=(sr:string,eng:string)=>en?eng:sr
 const read=(s:string)=>s.split('|')[+en]
 const [group,G]=useState(4),[id,I]=useState(-1),[level,L]=useState(1)
 const [sel,S]=useState<number[]>([]),[hint,H]=useState(false),[result,R]=useState('')
 function open(i:number,n=1){
 I(i);L(n);S([]);R('');H(false)
 window.scrollTo({top:0,behavior:'instant'})
 }
 const total=titles.reduce((a,_,i)=>a+saved(i),0)
 const p=id<0||id>=24?null:puzzle(id,level,en),won=result==='won'
 function check(){
 if(!p||won)return
 const good=matches(p,sel)
 if(good)localStorage['signal'+id]=Math.max(saved(id),level)
 R(good?'won':'wrong')
 feedback(good?'win':'bad')
 }
 return <div className={'signals set'+group}>
 <button className="backSignal" onClick={()=>id<0?back():open(-1)}>← {id<0?t('Sve igre','All games'):t('Šifarnica','Signal room')}</button>
 {id<0?<><div className="signalHero"><svg aria-hidden="true" viewBox="0 0 150 140">
 <g fill="none" stroke="currentColor"><circle cx="75" cy="70" r="63" strokeDasharray="1 5"/><circle cx="75" cy="70" r="50"/><path d="M75 7L138 70 75 133 12 70Z M25 70H125 M75 20V120" opacity=".55"/></g>
 <path fill="#ffdb92" d="M75 30L84 61 115 70 84 79 75 110 66 79 35 70 66 61Z"/><circle fill="#362f5d" cx="75" cy="70" r="7"/></svg><small>ENIGMA　/　30 × 10</small><h1>{t('Šifarnica','Signal room')}</h1>
 <p>{t('Izaberi izazov. Bez sata i bez kazne za greške.','Choose a challenge. No timer or penalties.')}</p>
 <progress value={total} max={300}/><b>{total} / 300</b></div>
 <nav>{groups.map((x,i)=><button key={i} aria-pressed={i===group} onClick={()=>G(i)}>{read(x)}</button>)}</nav>
 <div className="signalGrid">{titles.map((x,i)=>Math.floor(i/6)===group&&<button key={i} onClick={()=>open(i,Math.min(saved(i)+1,10))}><span>{symbols[i]}</span><b>{read(x)}</b><small>{saved(i)===10?'✓ ':''}{saved(i)} / 10</small></button>)}</div>
 <p>{t('Napredak se čuva na ovom uređaju.','Progress is saved on this device.')}</p></>:
 <div className="signalGame" key={id+'-'+level}>
 <small>{read(groups[group])}　/　{t('NIVO','LEVEL')} {level} · 10</small>
 <h2>{read(titles[id])}</h2>
 <div className="stageLine">{Array.from({length:10},(_,j)=><button key={j} disabled={j>saved(id)} aria-pressed={level===j+1} onClick={()=>open(id,j+1)}>{j+1}</button>)}</div>
 {!p?<Workshop en={en} kind={id-24} level={level} finish={()=>{localStorage['signal'+id]=Math.max(saved(id),level);R('won')}} next={()=>open(id,level+1)} back={()=>open(-1)}/>:<>
 <p>{p.task}</p>
 {p.data&&<div className="transmission">{p.data}</div>}
 <div className="pickStatus">{p.keys.length===1?t('Odaberi jedan odgovor','Choose one'):p.unordered?t('Redoslijed nije bitan','Any order'):t('Odaberi redom','Select in order')} · {sel.length}/{p.keys.length}</div>
 <div className={p.cols?'cellField':'symbolField'} style={p.cols?{gridTemplateColumns:'repeat('+p.cols+',minmax(0,1fr))'}:{}}>
 {p.options.map((x,i)=>{
 const index=sel.indexOf(i)
 return <button key={i} disabled={won} aria-label={p.cols?'ABCDEF'[i%p.cols]+(1+Math.floor(i/p.cols))+' '+x:x} aria-pressed={index!==-1} onClick={()=>{
 S(index>=0?sel.filter(j=>j!==i):p.keys.length===1?[i]:sel.length<p.keys.length?[...sel,i]:sel)
 R('')
 }}>{x}{index!==-1&&!p.unordered&&p.keys.length>1&&<sup>{index+1}</sup>}</button>
 })}</div>
 <output role="status">{won?t('✓ Riješeno!','✓ Solved!'):result?t('Pokušaj ponovo.','Try again.'):hint?p.hint:''}</output>
 {won?<>{level<10?<button className="verifySignal" onClick={()=>open(id,level+1)}>{t('Sljedeći nivo','Next level')} →</button>:<><p>🔒 {t('Nivo 11','Level 11')} · ENIGMA+</p><button className="verifySignal" onClick={()=>open(-1)}>{t('Izaberi drugu igru','Choose another game')}</button></>}</>:
 <><button className="verifySignal" disabled={sel.length!==p.keys.length} onClick={check}>{t('Provjeri','Check')} →</button>
 <div className="helpers"><button onClick={()=>{S([]);R('')}}>↺ {t('Poništi','Reset')}</button><button onClick={()=>{R('');H(!hint)}}>{hint?t('Sakrij trag','Hide hint'):t('Daj trag','Show hint')}</button></div></>}
 </>}
 </div>}
 </div>
}

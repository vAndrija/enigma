import {feedback} from './feedback'
import React,{useState,useMemo,useRef} from 'react'
import {rail,cells,valid} from '../packages/rail.ts'
import './night.css'
export function Night({en}:{en:boolean}){
 const t=(s:string,e:string)=>en?e:s
 const [date]=useState(()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Belgrade'}).format(new Date()))
 const {solution,stops}=useMemo(()=>rail(date),[date])
 const key='rail:'+date
 const [path,set]=useState<number[]>(()=>{
 try{const p=JSON.parse(localStorage[key]);if(Array.isArray(p)&&valid(p,stops))return p}catch{}
 return [0]
 })
 const [open,show]=useState(true),[hint,h]=useState(-1),[msg,M]=useState('')
 const won=path.length===25
 const album=Object.keys(localStorage).filter(k=>/^rail:\d{4}-\d\d-\d\d$/.test(k)&&localStorage[k].split(',').length===25).sort().reverse()
 function update(p:number[]){
 if(p.length===25&&current.current.length!==25)feedback('win')
 current.current=p;set(p);if(p.length===25||!album.includes(key))localStorage[key]=JSON.stringify(p);h(-1);M('')
 }
 const current=useRef(path),pointer=useRef<number|null>(null)
 function drag(e:React.PointerEvent<HTMLDivElement>){
 if(pointer.current!==e.pointerId)return
 const rect=e.currentTarget.getBoundingClientRect()
 const x=(e.clientX-rect.left)*5/rect.width,y=(e.clientY-rect.top)*5/rect.height
 if(x<0||y<0||x>=5||y>=5)return
 const i=Math.floor(y)*5+Math.floor(x),last=current.current.at(-1)!
 if(i===last)return
 const delta=i-last
 const step=delta%5===0?5:Math.floor(i/5)===Math.floor(last/5)?1:0
 if(!step)return
 for(let n=last;n!==i;){
 n+=step*Math.sign(delta)
 if(current.current.includes(n)&&n!==current.current.at(-2))break
 move(n)
 if(current.current.at(-1)!==n)break
 }
 }
 function move(i:number){
 const path=current.current
 if(path.length===25)return
 if(path.includes(i))return update(path.slice(0,path.indexOf(i)+1))
 const next=[...path,i]
 if(valid(next,stops))update(next)
 else M(i===24?t('Terminal je posljednje, 25. polje.','The terminal is the 25th cell.'):t('Prati red brojeva i idi samo na susjedno polje.','Follow the numbers in order and move to an adjacent cell.'))
 }
 function guide(){
 const bad=path.findIndex((v,i)=>v!==solution[i])
 if(bad>=0){h(solution[bad-1]);M(t('Vrati se na označeno polje.','Go back to the marked cell.'))}
 else {h(solution[path.length]);M(t('Sljedeći potez je označen.','The next move is highlighted.'))}
 }
 return <section className="night">
 <svg className="sky" viewBox="0 0 190 100" aria-hidden="true"><circle cx="125" cy="44" r="31" fill="#ffd48c"/><path d="M0 88L82 30L144 85L190 39V100H0Z" fill="#436573"/><path d="M0 100L57 50L99 82L153 45L190 80V100" fill="#20444c"/><path stroke="#b0d9d1" d="M0 92H190M20 12h5m-2-2v5m137 8h6m-3-3v6M66 8h2"/><path fill="#101e27" d="M30 91V76H134Q147 76 160 91Z"/>{Array.from({length:10},(_,i)=><rect key={i} x={38+i*10} y="80" width="6" height="5" fill="#ffd48c"/>)}</svg>
 <small>✦　{t('DNEVNI BONUS','DAILY BONUS')}</small>
 <h2>{t('Noćna linija','Night line')}</h2>
 <button className="openrail" aria-expanded={open} onClick={()=>show(!open)}>{open?t('Zatvori mapu','Close map'):won?t('Moja karta','My ticket'):t('Otvori mapu','Open map')} {open?'↑':'→'}</button>
 {open&&<>
 <p>{t('Kreni od 1. Prevlači ili dodiruj susjedna polja vodoravno ili uspravno. Obiđi svih 25 polja tačno jednom, a brojeve redom. Dodir na ranije polje vraća te do njega.','Start at 1. Drag or tap adjacent cells horizontally or vertically. Visit all 25 cells exactly once and pass the numbers in order. Tap a visited cell to rewind.')}</p>
 <aside>{date}<span>{path.length} / 25</span></aside>
 <progress value={path.length} max={25} aria-label={en?"Stations":"Stanice"}/>
 <div className="rail" onPointerDown={e=>{
 if(!e.isPrimary||e.button!==0||won)return
 const cell=(e.target as Element).closest('[data-cell]')
 if(!cell)return
 pointer.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId)
 move(Number(cell.getAttribute('data-cell')))
 }} onPointerMove={drag} onLostPointerCapture={()=>pointer.current=null}>
 <svg viewBox="0 0 100 100" aria-hidden="true">{[10,30,50,70,90].map(i=><path key={i} stroke="#41606e" strokeWidth=".45" d={'M10 '+i+'H90 M'+i+' 10V90'}/>)}<polyline points={path.slice(0,-1).map(i=>[10+i%5*20,10+Math.floor(i/5)*20].join(',')).join(' ')} stroke="#ffd48c" strokeWidth="2" fill="none"/>{path.length>1&&<line className="freshTrack" key={path.length} x1={10+path[path.length-2]%5*20} y1={10+Math.floor(path[path.length-2]/5)*20} x2={10+path[path.length-1]%5*20} y2={10+Math.floor(path[path.length-1]/5)*20} pathLength="1" stroke="#ffd48c" strokeWidth="2" strokeLinecap="round"/>}</svg>
 {cells.map(i=><button key={i} data-cell={i} disabled={won} aria-label={String.fromCharCode(65+i%5)+(1+Math.floor(i/5))+(stops.includes(i)?' • '+(stops.indexOf(i)+1):'')} className={[path.includes(i)?'used':'',stops.includes(i)?'stop':'',path.at(-1)===i?'head':'',hint===i?'help':''].join(' ')} onClick={e=>{if(!e.detail)move(i)}}><span>{stops.includes(i)?stops.indexOf(i)+1:''}</span></button>)}
 </div>
 {won?<div className="ticket"><small>ENIGMA　/　{date}</small><h3>{t('Noćna linija • 25 stanica','Night line • 25 stations')}</h3>{t('Ovjerena karta','Validated ticket')}　✓<br/><button onClick={()=>update([0])}>↻ {t('Igraj ponovo','Replay')}</button></div>:<>
 <nav><button onClick={()=>update([0])}>{t('Ispočetka','Reset')}</button><button disabled={path.length===1} onClick={()=>update(path.slice(0,-1))}>↶ {t('Nazad','Undo')}</button><button onClick={guide}>{t('Trag','Hint')} ✦</button></nav>
 <output>{msg}</output></>}
 <p>{t('Bez tajmera i bodova. Napredak i karte ostaju u ovom browseru.','Untimed and unranked. Progress and tickets stay in this browser.')}</p>
 </>}
 <details><summary>{t('Zbirka karata','Ticket collection')} · {album.length}</summary>{album.length?album.map(k=><aside key={k}>✦ {k.slice(5)} <span>25 / 25</span></aside>):<p>{t('Dovrši rutu za prvu kartu.','Finish the route to earn your first ticket.')}</p>}</details>
 </section>
}

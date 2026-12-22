import {GameTitle} from './directory'
import {feedback} from './feedback'
import React,{useEffect,useRef,useState} from 'react'
const range=(n:number)=>Array.from({length:n},(_,i)=>i)
const rand=(n:number)=>Math.floor(Math.random()*n)
function shuffle<T>(a:T[]){
 for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function round(type:number,level:number){
 const cells=shuffle(range(16)),goal=4+Math.min(level,type===5?6:9)
 const pattern=cells.slice(0,goal)
 const target=type===1?pattern.map(i=>4*(i%4)+3-Math.floor(i/4)):pattern
 const series=range(goal).map(()=>rand(4))
 const base=String(100000+rand(900000))
 const error=rand(6)
 const faulty=base.slice(0,error)+(9-Number(base[error]))+base.slice(error+1)
 const start=rand(6),finish=10+rand(6)
 const route=[start],neighbours=(v:number)=>range(16).filter(i=>Math.abs(i%4-v%4)+Math.abs((i>>2)-(v>>2))===1)
 function build(){
 const v=route.at(-1)!
 if(v===finish)return true
 for(const j of shuffle(neighbours(v))){
 if(route.includes(j))continue
 route.push(j)
 if(build())return true
 route.pop()
 }
 return false
 }
 build()
 const barriers=shuffle(cells.filter(i=>!route.includes(i))).slice(0,3+level)
 const hours=shuffle(range(60)).slice(0,goal)
 return {pattern,target,series,base,faulty,start,finish,route,barriers,hours,odd:rand(Math.min(16,7+level))}
}
const names=['Fotografsko pamćenje|Photographic memory','Arhitekta|Architect','Signal|Signal','Inspektor|Inspector','Podzemlje|Underground','Alibi|Alibi']
const instructions=['Zapamti osvijetljena polja. Za tri sekunde ponovi cijeli raspored.|Memorise the lit cells. Rebuild the layout after three seconds.','Zamisli da je uzorak okrenut 90° udesno. Nacrtaj ga u donjoj mreži.|Rebuild the top pattern rotated 90° clockwise in the bottom grid.','Ponovi niz tonova i bljeskova. Uključi zvuk po želji.|Repeat the sequence of tones and flashes. Sound optional.','Koja dozvola ima izmijenjenu jednu cifru?|Which pass has one changed digit?','Stigni do zastavice. Vidiš samo susjedne zidove. Možeš se vratiti.|Reach the flag. Only adjacent walls are visible. You can backtrack.','Odaberi zapise od najranijeg do najkasnijeg prije nego istekne vrijeme.|Select entries from earliest to latest before time runs out.']
const saved=(i:number)=>Math.min(10,Math.max(0,Number(localStorage["enigma-lab-"+i])||0))
export function Lab({en,back}:{en:boolean,back:()=>void}){
 const l=(s:string)=>s.split('|')[+en]
 const [type,Y]=useState(0),[level,L]=useState(()=>Math.min(9,saved(0))),[g,G]=useState(()=>round(0,0)),[phase,P]=useState('idle')
 const [picked,C]=useState<number[]>([]),[tick,T]=useState(0),[sound,S]=useState(false)
 const audio=useRef<AudioContext|null>(null)
 function tone(n:number){
 const ctx=audio.current
 if(!ctx||!sound)return
 const osc=ctx.createOscillator(),gain=ctx.createGain()
 osc.frequency.value=[330,440,554,659][n]
 gain.gain.value=.07;gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.22)
 osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.23)
 }
 useEffect(()=>()=>{audio.current?.close()},[])
 useEffect(()=>{
 if(phase==='show'){
 if(type===2&&tick%2===0)tone(g.series[tick/2])
 const id=setTimeout(()=>{if(type===2&&tick<2*g.series.length-1)T(tick+1);else{T(0);P('play')}},type===2?420-level*16:3000)
 return ()=>clearTimeout(id)
 }
 if(phase==='play'&&type===5){
 const id=setTimeout(()=>tick<14?T(tick+1):P('loss'),1000)
 return ()=>clearTimeout(id)
 }
 },[phase,tick])
 const key='enigma-lab-'+type
 function start(n:number){
 if(n>9||n>saved(type))return
 if(sound&&type===2&&window.AudioContext){
 audio.current??=new AudioContext()
 audio.current.resume()
 }
 const next=round(type,n)
 L(n);G(next);C(type===4?[next.start]:[]);T(0);P(type===0||type===2?'show':'play')
 }
 function finish(ok:boolean){
 feedback(ok?'win':'bad')
 P(ok?'won':'loss')
 if(ok)localStorage[key]=Math.max(level+1,Number(localStorage[key]||0))
 }
 const here=picked.at(-1)??g.start
 const near=(i:number)=>Math.abs(i%4-here%4)+Math.abs((i>>2)-(here>>2))===1
 function choose(i:number){
 if(phase!=='play')return
 if(type<2){C(picked.includes(i)?picked.filter(x=>x!==i):[...picked,i]);return}
 if(type===3){finish(i===g.odd);return}
 if(type===4){
 if(!near(i)||g.barriers.includes(i))return
 C([...picked,i]);if(i===g.finish)finish(true)
 return
 }
 if(type===2)tone(i)
 const seq=type===2?g.series:[...g.hours].sort((a,b)=>a-b)
 if(i!==seq[picked.length])return finish(false)
 C([...picked,i])
 if(picked.length+1===seq.length)finish(true)
 }
 const active=phase==='show'||phase==='play'
 return <article className="studio lab"><button onClick={back}>← {l('Sve igre|All games')}</button><small>LAB　/　06</small>
 <GameTitle id={'lab'}>{l('Poligon|Training lab')}</GameTitle>
 <select aria-label="Game" value={type} onChange={e=>{Y(+e.target.value);P('idle');L(Math.min(9,saved(+e.target.value)));C([])}}>{names.map((name,i)=><option key={i} value={i}>{l(name)}</option>)}</select>
 <p>{l(instructions[type])}</p>
 <aside>{l('Nivo|Level')} {level+1}/10<span>{l('Lični rekord|Personal best')} · {saved(type)}</span></aside>
 {!active&&<div className="steps">{range(10).map(i=><button key={i} disabled={i>saved(type)} aria-pressed={i===level} onClick={()=>{L(i);P('idle')}}>{i<saved(type)?'✓':i+1}</button>)}</div>}
 {!active&&<p className="locked">🔒 {l('Nivo 11|Level 11')} · ENIGMA+</p>}
 {type===2&&!active&&<button onClick={()=>S(!sound)}>{sound?'♪ ON':'♪ OFF'}</button>}
 {active&&<>
 {type===1&&<div className="matrix sample">{range(16).map(i=><i key={i} className={g.pattern.includes(i)?'on':''}/>)}</div>}
 {type===5&&<progress max={15} value={15-tick}/>}
 <div className={'matrix m'+type}>
 {(type===5?g.hours:range(type===2?4:type===3?7+level:16)).map(i=>{
 const on=type<2?(phase==='show'?g.pattern:picked).includes(i):type===2?phase==='show'&&tick%2===0&&g.series[tick/2]===i:type===4?i===here:type===5&&picked.includes(i)
 const wall=type===4&&near(i)&&g.barriers.includes(i)
 return <button key={i} aria-label={type===3?undefined:String(i+1)} className={wall?'wall':on?'on':''} disabled={phase==='show'||(type===5&&picked.includes(i))} onClick={()=>choose(i)}>{type===2?i+1:type===3?i===g.odd?g.faulty:g.base:type===4?wall?'×':i===here?'●':i===g.finish?'⚑':near(i)?'·':'':type===5?'22:'+String(i).padStart(2,'0'):''}</button>
 })}
 </div>
 {type<2&&phase==='play'&&<button className="tune" onClick={()=>finish(picked.length===g.target.length&&g.target.every(i=>picked.includes(i)))}>{l('Provjeri|Check')}</button>}
 {type===2&&<p>{phase==='show'?l('Slušaj…|Listen…'):picked.map(i=>i+1).join(' · ')||l('Tvoj red|Your turn')}</p>}
 </>}
 {phase==='won'&&<p role="status">✓ {l('Tačno!|Correct!')}</p>}
 {phase==='loss'&&<p role="status">{l('Pokušaj ponovo.|Try again.')}</p>}
 {!active&&<button className="tune" onClick={()=>start(phase==='won'&&level<9?level+1:level)}>{phase==='won'&&level<9?l('Sljedeći nivo|Next level'):phase==='idle'?l('Započni igru|Start game'):l('Ponovi nivo|Replay level')} →</button>}
 <footer>{l('Trening bez XP-a · Rezultat ostaje u browseru|Unranked training · Local scores only')}</footer></article>
}

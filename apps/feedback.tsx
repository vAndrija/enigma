import {createPortal} from 'react-dom'
import './motion.css'
import React,{useEffect,useState} from 'react'
let context:AudioContext|undefined
let enabled=localStorage.enigmaAudio==='on'
export function chime(frequency:number,duration:number){
 if(!enabled||!window.AudioContext)return
 try{
 const c=context??=new AudioContext()
 if(c.state==='suspended')void c.resume().catch(()=>{})
 for(const harmonic of [1,2]){
 const o=c.createOscillator(),gain=c.createGain(),now=c.currentTime
 o.frequency.value=frequency*harmonic
 gain.gain.setValueAtTime(.0001,now)
 gain.gain.exponentialRampToValueAtTime(harmonic===1?.1:.018,now+.012)
 gain.gain.exponentialRampToValueAtTime(.0001,now+duration)
 o.connect(gain).connect(c.destination);o.start(now);o.stop(now+duration+.01)
 }
 }catch{}
}
const patterns={tap:[530],good:[520,784],bad:[220,165],win:[392,494,587,784,988]}
export function feedback(kind:keyof typeof patterns){
 if(kind!=='tap')window.dispatchEvent(new CustomEvent('enigma-feedback',{detail:kind}))
 if(!enabled||!window.AudioContext)return
 try{
 const c=context??=new AudioContext()
 if(c.state==='suspended')void c.resume().catch(()=>{})
 patterns[kind].forEach((pitch,i)=>{
 const o=c.createOscillator(),g=c.createGain(),start=c.currentTime+i*.094,end=start+(kind==='tap'?.056:.28)
 o.frequency.value=pitch
 g.gain.setValueAtTime(.0001,start)
 g.gain.exponentialRampToValueAtTime(kind==='tap'?.025:.071,start+.009)
 g.gain.exponentialRampToValueAtTime(.0001,end)
 o.connect(g).connect(c.destination)
 o.start(start);o.stop(end+.01)
 })
 }catch{}
}
export function Effects({en}:{en:boolean}){
 const [audible,A]=useState(enabled),[effect,B]=useState<{kind:string,id:number}|null>(null)
 useEffect(()=>{
 let timeout=0
 function respond(event:Event){
 const kind=(event as CustomEvent).detail
 clearTimeout(timeout)
 B({kind,id:performance.now()})
 timeout=window.setTimeout(()=>B(null),kind==='win'?1800:480)
 }
 function tap(e:MouseEvent){
 if(!(e.target as Element)?.closest('.memoryWorld')&&(e.target as Element)?.closest('button:not(.audioKey):not([disabled])'))feedback('tap')
 }
 window.addEventListener('enigma-feedback',respond)
 document.addEventListener('click',tap,true)
 return ()=>{clearTimeout(timeout);window.removeEventListener('enigma-feedback',respond);document.removeEventListener('click',tap,true)}
 },[])
 return <><button type="button" className="audioKey" aria-pressed={audible} onClick={()=>{
 enabled=!audible;A(enabled);localStorage.enigmaAudio=enabled?'on':'off';feedback('good')
 }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M3 9H7L12 5V19L7 15H3Z"/><path d={audible?'M15 8Q19 12 15 16M18 5Q25 12 18 19':'M16 9L22 15M16 15L22 9'}/></svg>{en?'Sound':'Zvuk'} · {en?(audible?'ON':'OFF'):(audible?'Uključen':'Isključen')}</button>
 {effect&&createPortal(<div aria-hidden="true" className={'resultFX '+effect.kind} key={effect.id}>
 {effect.kind==='win'?<>
 <div className="victorySeal">
 <svg viewBox="0 0 100 100" fill="none" stroke="currentColor">
 <circle cx="50" cy="50" r="45" strokeDasharray="1 6.07" strokeWidth="5"/>
 <path d="M50 9 91 50 50 91 9 50Z" fill="#22213f" strokeWidth="2"/>
 <path className="sealTick" pathLength="1" d="M33 50 45 62 68 38" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
 </svg></div>
 {Array.from({length:36},(_,i)=>{
 const a=(i*137.51)*Math.PI/180,r=18+(i*7%24)
 return <i key={i} style={{'--dx':Math.cos(a)*r+'vmin','--dy':Math.sin(a)*r+'vmin','--spin':(i%2?-1:1)*(100+i*11)+'deg',animationDelay:80+i%5*28+'ms',background:['#ffe099','#84f2d3','#cbb4ff','#ff907f'][i%4]} as React.CSSProperties}/>
 })}
 </>:<div className="answerMark">{effect.kind==='good'?'✓':'×'}</div>}
 </div>,document.body)}
 </>
}

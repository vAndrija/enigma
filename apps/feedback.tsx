import React,{useEffect,useState} from 'react'
let context:AudioContext|undefined
let enabled=localStorage.enigmaAudio==='on'
const patterns={tap:[530],good:[520,784],bad:[220,165],win:[392,494,587,784,988]}
export function feedback(kind:keyof typeof patterns){
 if(kind==='win')window.dispatchEvent(new Event('enigma-win'))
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
 const [audible,A]=useState(enabled),[burst,B]=useState(0)
 useEffect(()=>{
 let timeout=0
 function win(){B(Date.now());clearTimeout(timeout);timeout=window.setTimeout(()=>B(0),1800)}
 function tap(e:MouseEvent){
 if((e.target as Element)?.closest('button:not(.audioKey):not([disabled])'))feedback('tap')
 }
 window.addEventListener('enigma-win',win)
 document.addEventListener('click',tap,true)
 return ()=>{clearTimeout(timeout);window.removeEventListener('enigma-win',win);document.removeEventListener('click',tap,true)}
 },[])
 return <><button type="button" className="audioKey" aria-pressed={audible} onClick={()=>{
 enabled=!audible;A(enabled);localStorage.enigmaAudio=enabled?'on':'off';feedback('good')
 }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M3 9H7L12 5V19L7 15H3Z"/><path d={audible?'M15 8Q19 12 15 16M18 5Q25 12 18 19':'M16 9L22 15M16 15L22 9'}/></svg>{en?'Sound':'Zvuk'} · {audible?'ON':'OFF'}</button>
 {burst>0&&<div className="burst" key={burst} aria-hidden="true">{Array.from({length:32},(_,i)=><i key={i} style={{left:(i*37%100)+'%',animationDelay:i%6*.05+'s',background:['#ffd683','#88e5cc','#cdb6ff','#ff906c'][i%4]}}/>)}</div>}</>
}

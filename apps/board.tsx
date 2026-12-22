import React from 'react'
export function Board({data,answer,set,en}:{data:string,answer:string,set:(s:string)=>void,en:boolean}){
 const cells=[...data].map((bit,i)=>[...answer].reduce((lit,n)=>{
 const j=+n-1
 return Math.abs(j%3-i%3)+Math.abs(Math.floor(j/3)-Math.floor(i/3))<=1?!lit:lit
 },bit==='1'))
 const count=cells.filter(Boolean).length
 return <div className="switchPanel">
 <div role="status">{count?(en?'Lights on: ':'Upaljeno: ')+count+' / '+cells.length:en?'All lights off. Submit your answer.':'Sve su ugašene. Potvrdi odgovor.'}</div>
 <fieldset aria-label={en?'Lights':'Lampice'}>{cells.map((on,i)=>{
 const key=String(i+1),active=answer.includes(key)
 const label=on?(en?'On':'Gori'):(en?'Off':'Ne gori')
 return <button type="button" key={i} aria-pressed={active} aria-label={key+' · '+label} className={on?'lit':''} onClick={()=>set(active?answer.replace(key,''):[...answer,key].sort().join(''))}>
 {key}{on?' ●':' ○'}<span>{label}</span></button>
 })}</fieldset>
 <div>{en?'Purple outline = pressed switch. Tap again to undo.':'Ljubičasti okvir označava pritisnut taster. Pritisni ga opet da poništiš potez.'}</div>
 </div>
}

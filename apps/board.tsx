import React from 'react'
export function Board({data,answer,set,en}:{data:string,answer:string,set:(s:string)=>void,en:boolean}){
 return <fieldset>{[...data].map((bit,i)=>{
 const on=[...answer].reduce((lit,n)=>{
 const j=+n-1
 return Math.abs(j%3-i%3)+Math.abs(Math.floor(j/3)-Math.floor(i/3))<=1?!lit:lit
 },bit==='1')
 const key=String(i+1),active=answer.includes(key)
 return <button key={i} aria-pressed={active} aria-label={key+' '+(on?(en?'on':'upaljeno'):(en?'off':'ugašeno'))} className={on?'lit':''} onClick={()=>set(active?answer.replace(key,''):[...answer,key].sort().join(''))}>{key}{on?' ●':' ○'}</button>
 })}</fieldset>
}

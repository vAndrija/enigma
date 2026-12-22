import React from 'react'
export function Clues({p,value,set,en}:{p:{options:string[],data:string,take:number},value:string,set:(s:string)=>void,en:boolean}){
 const multi=p.take>1
 return <div className="evidenceCards">
 {p.data&&<p>{p.data}</p>}
 <small>{multi?(en?'Choose in order':'Odaberi redom')+' · '+value.length+'/'+p.take:en?'Select one card':'Odaberi jednu karticu'}</small>
 <div>{p.options.map((item,i)=>{
 const id=String(i+1),pos=value.indexOf(id)
 return <button type="button" key={id} aria-pressed={pos>=0} onClick={()=>set(pos>=0?value.replace(id,''):multi?value+id:id)}>
 <span>{id}</span>{item}{pos>=0&&<strong>{multi?pos+1:'✓'}</strong>}</button>
 })}</div>
 {multi&&<button type="button" disabled={!value} onClick={()=>set('')}>{en?'Clear order':'Obriši redoslijed'}</button>}
 </div>
}

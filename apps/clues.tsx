import React from 'react'
type Cards={options:string[],data:string,take:number,cols?:number,unordered?:boolean}
export function Clues({p,value,set,en}:{p:Cards,value:string,set:(s:string)=>void,en:boolean}){
 const cols=p.cols||0,width=cols?2:1,total=p.take/width,multi=total>1
 const selected:string[]=value.match(cols?/\d{2}/g:/\d/g)||[]
 const t=(sr:string,english:string)=>en?english:sr
 const choose=(id:string)=>{
 const next=selected.includes(id)?selected.filter(x=>x!==id):!multi?[id]:selected.length<total?[...selected,id]:selected
 if(p.unordered)next.sort()
 set(next.join(''))
 }
 return <div className={'evidenceCards'+(cols?' hasMatrix':'')}>
 {p.data&&<p>{p.data}</p>}
 <small aria-live="polite">{multi?(p.unordered?t('Označi sva tražena polja','Mark all targets'):t('Odaberi redom','Choose in order'))+' · '+selected.length+'/'+total:cols?t('Izaberi jedno polje','Choose one cell'):t('Odaberi jednu karticu','Select one card')}</small>
 <div className={cols?'trainGrid':''} style={cols?{gridTemplateColumns:'repeat('+cols+',minmax(0,1fr))'}:{}}>{p.options.map((item,i)=>{
 const id=String(i+1).padStart(width,'0'),pos=selected.indexOf(id)
 const coord=cols?'ABCDEF'[i%cols]+(1+Math.floor(i/cols)):id
 return <button type="button" key={id} aria-label={coord+' '+item} aria-pressed={pos>=0} onClick={()=>choose(id)}>
 <span>{coord}</span>{item}{pos>=0&&<strong>{multi&&!p.unordered?pos+1:'✓'}</strong>}</button>
 })}</div>
 {multi&&<button type="button" disabled={!value} onClick={()=>set('')}>{t('Obriši izbor','Clear selection')}</button>}
 </div>
}

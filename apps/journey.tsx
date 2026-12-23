import React from 'react'
import {clock} from './speed'
export function Journey({run,en,now}:{run:any,en:boolean,now:number}){
 const done=!!run.finished
 const elapsed=(run.finished??now+(run.offset||0))-run.started
 return <div className="journey" aria-label={en?'Progress':'Napredak'}>
 <span>{done?(en?'Arrived':'Cilj'):run.step===4?(en?'Vault':'Sef'):(en?'Stop ':'Stanica ')+(run.step+1)}<strong>{run.score} / 1500</strong></span>
 <ol>{Array.from({length:5},(_,i)=><li key={i} className={i<run.step?'passed':i===run.step?'current':''} aria-current={i===run.step?'step':undefined}>{i<run.step?'✓':i+1}</li>)}</ol>
 <time>{clock(Math.max(0,elapsed))}</time>
 </div>
}

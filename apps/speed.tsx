import React from 'react'
import {bands,bonus} from '../packages/timing'
import type {Level} from '../packages/levels'
export function clock(ms:number){
 const seconds=Math.max(0,Math.floor(ms/1000))
 return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
}
export function Speed({level,en,run,now}:{level:Level,en:boolean,run?:any,now:number}){
 const t=(a:string,b:string)=>en?b:a
 const ms=run?(run.finished??now+(run.offset||0))-run.started:0
 const stats=run?.stats
 if(run?.finished)return <section className="speedResult">
 <strong>{run.base} + {run.speed} {t('za brzinu','for speed')} = {run.score}</strong>
 <p>{t('Vreme','Time')} · {clock(ms)}</p>
 {stats?.unranked?<p>{t('Rezultat gosta se ne rangira. Za plasman se prijavi pre završetka izazova.','Guest scores are unranked. Sign in before finishing to qualify.') }</p>:stats&&<><p>{stats.record?t('★ Novi lični rekord','★ New personal best'):t('Lični rekord','Personal best')} · {clock(stats.best)}</p>
 {stats.n>0?<><p>{t('Prosek ostalih','Others’ average')} ({stats.n}) · {clock(stats.average)}</p>
 <strong>{en?'Faster than '+stats.faster+'% of other players':'Brži si od '+stats.faster+'% ostalih igrača'}</strong></>:stats.n===0?<p>{t('Još nema drugih rezultata za ovaj izazov.','No other times for this challenge yet.')}</p>:null}</>}
 </section>
 const points=bonus(level,Math.max(0,ms))
 return <details className="speedInfo"><summary>{t('Vremenski bonus','Time bonus')} · {run?'+':t('do +','up to +')}{points}</summary>
 <p>{t('Računa se po završetku, uključujući pauze. Posle poslednjeg praga nema bonusa.','Awarded at completion, including breaks. No bonus after the final cutoff.')}</p>
 {bands(level).map(b=><div key={b.limit}><span>≤ {clock(b.limit)}</span><b>+{b.points}</b></div>)}</details>
}

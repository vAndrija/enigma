import React from 'react'
import './arena.css'
export function Arena({m,en,now}:{m:any,en:boolean,now:number}){
 const t=(sr:string,english:string)=>en?english:sr
 const r=m.race,all:any[]=m.seats,alive=all.filter(s=>s.hp),me=all.find(s=>s.me)
 const seconds=Math.max(0,Math.ceil((r.until-now-m.offset)/1000))
 const first=all.find(s=>s.first)
 const ordered=[...all].sort((a,b)=>b.hp-a.hp||(b.eliminated||0)-(a.eliminated||0))
 const multiplier=1+(r.round-1)*.25
 return <div className="arena">
 <div className="pulseLine">
 <span>{t('Runda','Round')} {r.round} · ×{multiplier}</span>
 <span>{alive.length}/{all.length} {t('u igri','left')}</span>
 {!r.done&&<strong className={seconds<=10&&!r.break?'urgent':''}>{seconds} s</strong>}</div>
 <div className="health"><i style={{width:me.hp/10+'%'}}/></div>
 <div className="pulseLine"><b>♥ {me.hp} / 1.000</b>
 {me.loss>0&&<strong key={r.round} className="damage">−{me.loss}</strong>}
 {first&&<span>⚡ {first.name}</span>}</div>
 <div role="status" className="battleNote">
 {r.done?(alive.length?t('🏆 Pobednik · ','🏆 Winner · ')+alive[0].name:t('Nerešeno · svi su ispali','Draw · no survivors')):
 r.break?t('Sledeća runda za ','Next round in ')+seconds+' s':
 !me.hp?t('Ispao si · pratiš partiju','Eliminated · spectating'):
 me.answered?(me.correct?t('✓ Tačno!','✓ Correct!'):t('✕ Pogrešno','✕ Incorrect'))+t(' · Čekamo ostale',' · Waiting for others'):
 first?t('Požuri! Stigao je prvi tačan odgovor.','Hurry! First correct answer received.'):t('Jedan pokušaj · prvi tačan čuva sve živote','One try · first correct takes no damage')}
 {r.answer&&<p>{t('Rešenje','Solution')} · {r.answer}</p>}</div>
 <details key={r.round+'-'+String(r.break)} open={r.break||!me.hp||me.answered}>
 <summary>{t('Poredak','Standings')} · {all.length}</summary>
 <div className="crew">{ordered.map((s,i)=><aside key={s.name} className={s.me?'ownSeat':''}>
 <span>{i+1}. {s.name} {s.first?'⚡':s.answered&&!r.break?'✓':''}</span>
 <span>{s.out?t('Odustao','Withdrew'):s.hp?(s.loss?'−'+s.loss+'   ':'')+'♥ '+s.hp:t('Ispao · R','Out · R')+s.eliminated}</span>
 </aside>)}</div></details></div>
}

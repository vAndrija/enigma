import React,{useState,useEffect,useRef} from 'react'
import {Lake,Pad,Firefly} from './lake'
import {feedback,chime} from './feedback'
import './memory.css'
type Phase='idle'|'ready'|'show'|'play'|'won'|'lost'
const indices=(n:number)=>Array.from({length:n},(_,i)=>i)
const pads=indices(16),tones=[261.63,329.63,392,523.25],glyph=['◆','●','▲','✦']
export function MemoryGame({en,signal,change,level,high,back}:{en:boolean,signal:boolean,change:(i:number)=>void,level:number,high:number,back:()=>void}){
 const t=(a:string,b:string)=>en?b:a
 const [stage,L]=useState(level),[phase,P]=useState<Phase>('idle'),[pattern,Q]=useState<number[]>([]),[chosen,C]=useState<number[]>([]),[tick,T]=useState(0),[miss,M]=useState(-1),[pressed,F]=useState(-1),[picker,V]=useState(false)
 const [best,B]=useState(high)
 const release=useRef(0),root=useRef<HTMLDivElement>(null)
 const count=stage+4,watch=phase==='show',play=phase==='play',won=phase==='won',lost=phase==='lost',idle=phase==='idle',ready=phase==='ready'
 const active=watch||play||ready
 const interval=420-stage*16
 const answer=signal?pattern[chosen.length]:-1
 const light=watch&&tick%2===0?pattern[tick/2]:pressed
 function start(next:number){
 if(next>9||next>best)return
 const deck=pads.slice()
 for(let i=15;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
 Q(signal?indices(next+4).map(()=>Math.floor(Math.random()*4)):deck.slice(0,next+4))
 C([]);M(-1);F(-1);T(0);P('ready');L(next);V(false);chime(392,.14)
 root.current?.scrollIntoView({block:'nearest'})
 }
 useEffect(()=>()=>clearTimeout(release.current),[])
 useEffect(()=>{
 if(!ready&&!watch)return
 const timer=window.setTimeout(()=>{
 if(ready){P('show');return}
 if(signal&&tick<pattern.length*2-1){T(tick+1);return}
 P('play');T(0)
 },ready?850:signal?interval:3450)
 if(watch&&signal&&tick%2===0)chime(tones[pattern[tick/2]],.28)
 if(watch&&!signal)chime(660,.37)
 return ()=>clearTimeout(timer)
 },[phase,tick])
 useEffect(()=>{
 function pause(){if(document.hidden&&(ready||watch)){P('idle');T(0)}}
 document.addEventListener('visibilitychange',pause)
 return ()=>document.removeEventListener('visibilitychange',pause)
 },[phase])
 function pick(i:number){
 if(!play)return
 if(!signal&&chosen.includes(i)){C(chosen.filter(n=>n!==i));return}
 if(signal){
 F(i);clearTimeout(release.current);release.current=window.setTimeout(()=>F(-1),160)
 chime(tones[i],.24)
 if(i!==answer){M(i);P('lost');feedback('bad');return}
 }else chime(392*2**(chosen.length/12),.24)
 const next=[...chosen,i];C(next)
 if(signal&&next.length===count)finish(true)
 }
 function finish(ok:boolean){
 if(ok){
 const record=Math.max(best,stage+1)
 localStorage['enigma-lab-'+(signal?2:0)]=String(record);B(record)
 }
 P(ok?'won':'lost');feedback(ok?'win':'bad')
 }
 const demo=[1,7,8,14]
 const status=idle?(signal?t('Signal','Signal'):t('Svici','Fireflies')):ready?t('Pripremi se…','Get ready…'):watch?(signal?t('Prati niz','Watch the sequence'):t('Zapamti listove','Remember the leaves')):play?(signal?t('Ponovi niz','Repeat the sequence'):t('Gde su bili svici?','Where were they?')):won?t('Savršeno!','Perfect!'):t('Još jedan pokušaj?','Try again?')
 const subtitle=idle?(signal?t('Prati bleskove pa ponovi isti redosled.','Watch the lights and repeat them in order.'):t('Zapamti na koje su listove sleteli svici. Kad se ugase, dodirni te listove.','Remember where they landed, then tap those leaves.')):lost?(signal?t('Sledeći znak je ','Next symbol was ')+glyph[answer]:t('Sada vidiš sve svice. × označava pogrešan izbor.','Missed fireflies revealed. × marks a mistake.')):won?(stage===9?t('Svih 10 nivoa završeno!','All 10 levels complete!'):t('Otključan nivo ','Level unlocked · ')+(stage+2)):ready?t('Gledaj pažljivo','Look closely'):watch?(signal?t('Svaki blesak je jedan korak.','One flash per step.'):t('Imaš tri sekunde.','You have three seconds.')):signal?chosen.map(i=>glyph[i]).join('  ')||t('Dodirni prvi znak','Tap the first symbol'):t('Ponovi dodir za poništavanje.','Tap again to deselect.')
 return <div className={'memoryWorld '+(signal?'sonar':'pond')} ref={root} data-phase={phase}>
 <Lake signal={signal}/>
 <div className="gameHUD">
 <div className="worldNav"><button onClick={back}>‹ {t('Sve igre','Games')}</button>
 <button disabled={active} onClick={()=>V(!picker)} aria-expanded={picker}>{t('Nivo','Level')} {stage+1}/10 {active?'':'⌄'}</button>
 {active?<button onClick={()=>{P('idle');T(0);F(-1);C([])}}>{t('Prekini','Stop')}</button>:<button onClick={()=>change(signal?0:2)}>{signal?t('Svici','Fireflies'):'Signal'} ›</button>}</div>
 {picker&&<div className="levelPick">{indices(10).map(i=><button key={i} disabled={i>best} onClick={()=>{L(i);P('idle');V(false)}}>{i+1}{i<best?' ✓':''}</button>)}</div>}
 <h1 aria-live="polite">{status}</h1>
 <div className="memoryNote">{subtitle}</div>
 <div className="memoryProgress">{watch&&!signal?<i className="fadeTime"/>:indices(count).map(i=><i key={i} className={i<(watch&&signal?Math.ceil((tick+1)/2):active||won?chosen.length:0)?'filled':''}/>)}</div>
 {signal?<div className="sonarRing">
 {glyph.map((mark,i)=><button key={i} className={'tone'+i+(light===i||won||lost&&answer===i?' glowing':'')+(lost&&miss===i?' wrong':'')} aria-label={mark} disabled={!play} onClick={()=>pick(i)}>{mark}</button>)}
 <span>{idle?'♫':ready?'…':won?'✓':lost?'×':watch?Math.floor(tick/2)+1:chosen.length}</span>
 </div>:<div className="lilyField">{pads.map(i=>{
 const found=chosen.includes(i),target=pattern.includes(i)
 const lit=idle?demo.includes(i):watch||won||lost?target:false
 const error=lost&&found&&!target
 return <button key={i} className={(lit?'landed ':'')+(found?'picked ':'')+(error?'wrong':'')} aria-label={String.fromCharCode(65+i%4)+(1+Math.floor(i/4))+(lit?' ✦':'')} aria-pressed={found} disabled={!play} onClick={()=>pick(i)}>
 <Pad i={i}/>{lit&&<Firefly/>}{error&&<span>×</span>}{found&&!lit&&!error&&<span>✦</span>}
 </button>
 })}</div>}
 <div className="memoryAction">
 {active?play&&!signal?<button disabled={chosen.length!==count} onClick={()=>finish(chosen.every(i=>pattern.includes(i)))}>{t('Proveri','Check')}　{chosen.length}/{count}</button>:<small>{watch||ready?t('POSMATRAJ','WATCH'):chosen.length+' / '+count}</small>:
 <button onClick={()=>start(won&&stage<9?stage+1:stage)}>{idle?t('Započni igru','Start game'):won&&stage<9?t('Sledeći nivo','Next level'):t('Igraj ponovo','Play again')}　→</button>}
 </div>
 {won&&stage===9&&<small>🔒 11 · ENIGMA+</small>}
 </div></div>
}

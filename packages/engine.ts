import {mysteries,type Puzzle} from './mysteries.ts'
import {bonus} from './timing.ts'
import {logic} from './logic.ts'
import type {Level} from './levels.ts'
import {expert} from './expert.ts'
export const day=(date=new Date())=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Belgrade'}).format(date)
export type Run={edition?:number,creative?:boolean,step:number, hints:number[], mistakes:number, started:number, rev:number, finished?:number}
export const start=():Run=>({step:0,hints:[],mistakes:0,started:Date.now(),rev:0})
export const score=(r:Run)=>Math.max(0,r.step*200-r.hints.length*50-r.mistakes*10)
export function mission(seed:number,en=false){
 let x=seed>>>0
 const n=(k:number)=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return Math.floor(x/4294967296*k)}
 const t=(a:string,b:string)=>en?b:a
 const a=n(7)+2,b=n(6)+2,c=n(8)+1,d=n(7)+1
 const q=(name:string,data:string,task:string,hint:string,v:number)=>({name,data,task,hint,answer:String(v)})
 const f=[a,b];while(f.length<6)f.push(f.at(-1)!+f.at(-2)!)
 const options=[
 q(t('Interval','Interval'),[a,a+b,a+2*b,a+3*b,'?'].join('   '),t('Impulsi rastu za isti broj. Koji sledi?','Each pulse grows by a constant. What comes next?'),'+ '+b,a+4*b),
 q(t('Odjek','Echo'),f.slice(0,5).join('   ')+'   ?',t('Svaki novi signal je zbir dva prethodna.','Each new signal adds the previous two.'),f[3]+' + '+f[4],f[5]),
 q(t('Relej','Relay'),a+' → '+a*b+' → '+a*b*b+' → ?',t('Isti množilac na svakom koraku.','Same multiplier every step.'),'× '+b,a*b*b*b),
 q(t('Težište','Balance'),'◯ + ◯ = '+2*a+'\n◯ + △ = '+(a+b)+'\n△ × ◯ = ?',t('Isti oblici imaju istu vrednost.','Identical shapes have equal values.'),'◯ = '+a,a*b),
 q(t('Peron','Platform'),'0'+a+':45  +  '+(20+5*b)+' min',t('Unesi vreme dolaska kao HHMM.','Enter arrival time as HHMM.'),t('Do punog sata ima 15 minuta.','15 minutes to the next hour.'),(a+1)*100+5+5*b),
 q(t('Koordinate','Coordinates'),[a,b,c].map((v,i)=>[v,v+d,v+2*d].join('   ')).join('\n'),t('Saberi dijagonalu od gore desno do dole levo.','Sum the diagonal from top right to bottom left.'),[a+2*d,b+d,c].join(' + '),a+b+c+3*d),
 q(t('Praznina','Gap'),a+'   '+(a+b)+'   ?   '+(a+b*3),t('Vrati izbrisani član ravnomernog niza.','Restore the missing term in an evenly spaced sequence.'),'+'+b,a+b*2),
 q(t('Ogledalo','Mirror'),''+a+b+c+d,t('Čitaj cifre zdesna nalevo.','Read the digits from right to left.'),d+'…'+a,Number(''+d+c+b+a)),
 q(t('Trake','Strips'),[a,b,c].map(v=>'▮'.repeat(v)).join('\n'),t('Koliko traka nedostaje do 25?','How many more bars to reach 25?'),'25 − ('+[a,b,c].join('+')+')',25-a-b-c),
 q(t('Stepenice','Steps'),[a,a+1,a+3,a+6,a+10,'?'].join('  '),t('Svaki skok je za jedan duži.','Each leap grows by one.'),'+1 +2 +3 +4 +5',a+15),
 q(t('Frekvencija','Frequency'),a+'  '+b+'  '+(a+3)+'  '+(b+2)+'  '+(a+6)+'  ?',t('Dva naizmenična niza, svaki sa stalnim korakom.','Two interleaved sequences with constant steps.'),b+' → '+(b+2)+' → ?',b+4),
 q(t('Šine','Tracks'),'A  '+a+' min\nB  '+b+' min',t('Vozovi kreću sad. Za koliko minuta opet kreću zajedno?','Trains depart now. Minutes until the next simultaneous departure?'),t('Traži najmanji zajednički sadržalac.','Find the least common multiple.'),Array.from({length:a*b},(_,i)=>i+1).find(i=>!(i%a||i%b))!),
 q(t('Putanja','Route'),a+' →  '+b+' ↑  '+d+' ←',t('Najkraći povratak po mreži, u koracima bez dijagonala?','Shortest return on a grid in steps, no diagonals?'),'|'+a+' − '+d+'| + '+b,Math.abs(a-d)+b),
 q(t('Sektor','Sector'),'1 … '+(a*b),t('Koliko oznaka je deljivo sa ','How many labels are divisible by ')+a+'?',a+', '+2*a+'…',b),
 q(t('Rotor','Rotor'),'0 1 2 3 4 5 6 7 8 9',t('Počni na ','Start at ')+a+t('. Pomeri se udesno za ','. Move right by ')+(b+10)+t(' mesta ukrug.',' places around the dial.'),t('Zadrži poslednju cifru zbira.','Keep the last digit of the sum.'),(a+b)%10)]
 for(let i=options.length-1;i>0;i--){let j=n(i+1);[options[i],options[j]]=[options[j],options[i]]}
 const stages=options.slice(0,4)
 const digits=stages.map(p=>p.answer.slice(-1))
 const order=[1,3,0,2]
 return [...stages,{name:t('Sef','Vault'),data:order.map(i=>'0'+(i+1)).join(' → '),task:t('Uzmi poslednju cifru svakog rešenja po prikazanom redosledu.','Take the last digit of each solution in the order shown.'),hint:digits[1]+' • • '+digits[2],answer:order.map(i=>digits[i]).join('')}]
}
export function stages(seed:number,en:boolean,level:Level,creative=false,edition?:number):Puzzle[]{
 if(creative)return mysteries(seed,en===true,level,edition)
 return level==='easy'?mission(seed,en):level==='hard'?expert(seed,en):logic(seed,en,level==='nightmare')
}
export function advance(r:Run,seed:number,value:string,hard=false,level:Level=hard?'hard':'easy'){
 if(level==='nightmare'&&value==='hint')throw Error('No hints')
 const p=stages(seed,false,level,r.creative,r.edition)[r.step]
 if(!p)return
 if(value==='hint'){if(!r.hints.includes(r.step))r.hints.push(r.step)}
 else if(/^\d{1,24}$/.test(value)){
 if(r.edition!==undefined||hard||r.step===4?value===p.answer:Number(value)===Number(p.answer))r.step++
 else r.mistakes++
 }else throw Error('invalid input')
 r.rev++
 if(r.step===5)r.finished=Date.now()
}
export function view(r:Run,seed:number,en:boolean,hard=false,level:Level=hard?'hard':'easy'){
 const list=stages(seed,en,level,r.creative,r.edition),p=list[r.step]
 const base=score(r),speed=r.finished?bonus(level,r.finished-r.started):0
 return {...r,base,speed,score:base+speed,serverNow:Date.now(),past:list.slice(0,r.step).map(p=>p.answer),p:p&&{name:p.name,cols:p.cols,unordered:p.unordered,board:p.board??(!r.creative&&hard&&r.step===2),options:p.options,take:p.take,data:p.data,task:p.task,hint:r.hints.includes(r.step)?p.hint:null}}
}

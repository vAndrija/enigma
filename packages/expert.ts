import {trains,pins,cargo} from './templates.ts'
export function expert(seed:number,en=false,light=false){
 let x=seed|0
 function pick(k:number){
 x=(x+0x6d2b79f5)|0
 let v=Math.imul(x^x>>>15,x|1)
 v^=v+Math.imul(v^v>>>7,v|61)
 return ((v^v>>>14)>>>0)%k
 }
 function shuffle<T>(a:T[]){
 for(let i=a.length-1;i>0;i--){const j=pick(i+1);[a[i],a[j]]=[a[j],a[i]]}
 return a
 }
 const digits=(k:number)=>shuffle([...('123456789'.slice(0,k))])
 const t=(a:string,b:string)=>en?b:a
 const p=digits(5),c=digits(7),v=digits(6)
 const clues=trains[pick(trains.length)].map(([i,j,k])=>{
 const a=p[i],b=p[j]
 return [t(a+' stiže pre '+b,a+' arrives before '+b),t(a+' stiže neposredno pre '+b,a+' arrives immediately before '+b),t('Između '+a+' i '+b+' je 1 voz','1 train between '+a+' and '+b),t(a+' i '+b+' nisu uzastopni',a+' and '+b+' are not consecutive'),t('Između '+a+' i '+b+' su 2 voza','2 trains between '+a+' and '+b)][k]
 })
 const reports=cargo[pick(cargo.length)].map(row=>row.slice(0,3).map(i=>c[i]).sort().join('  ')+'   →   '+row[3])
 const guesses=pins[pick(pins.length)].map(row=>row.slice(0,4).map(i=>v[i]).join(' ')+'   │   '+row[4]+'   '+row[5])
 const switches=digits(9).slice(0,(light?2:5)+pick(2)).sort()
 const lights=Array.from({length:9},(_,i)=>switches.filter(j=>{
 const k=Number(j)-1
 return Math.abs(k%3-i%3)+Math.abs(Math.floor(k/3)-Math.floor(i/3))<=1
 }).length%2).join('')
 const tasks=[
 {name:t('Red vožnje','Timetable'),task:t('Pet vozova s oznakama 1–5 stiže jedan po jedan. Upiši svih pet oznaka od prvog do poslednjeg dolaska.','Five trains numbered 1–5 arrive one by one. Enter all five numbers in arrival order.'),data:clues.join('\n'),answer:p.join(''),hint:t('Treći stiže voz ','The third train is ')+p[2]},
 {name:t('Skriveni teret','Hidden cargo'),task:t('U tri od sedam vagona (1–7) kriju se paketi. Svaki red pokazuje koliko od ta tri pregledana vagona sadrži paket. Upiši oznake puna tri vagona od najmanje do najveće.','Three of seven cars (1–7) carry packages. Each row counts loaded cars among the three scanned. Enter the three loaded car numbers in ascending order.'),data:reports.join('\n'),answer:c.slice(0,3).sort().join(''),hint:t('Vagon s paketom ima oznaku ','One loaded car is ')+c[0]},
 {name:t('Skretnice','Switchboard'),task:t('Ugasi sve žute lampice (●). Pritisak na taster gasi upaljene i pali ugašene lampice na tom polju i neposredno iznad, ispod, levo i desno. Dijagonale se ne menjaju.','Turn off all yellow lights (●). A tap switches lit lights off and unlit lights on in that cell and its neighbours above, below, left and right. Diagonals stay unchanged.'),data:lights,answer:switches.join(''),hint:t('U prvom redu pritisni samo ova polja pa redom gasi lampice iznad. ','In the top row press only these cells, then clear the row above. ')+(switches.filter(j=>+j<4).join(', ')||'∅')},
 {name:t('Kontrolna brava','Control lock'),task:t('Četiri različite cifre od 1 do 6. Desno od pokušaja piše koliko je cifara na pravom mestu, zatim koliko ih je tačno, ali na pogrešnom mestu. Pronađi kod.','Four distinct digits from 1 to 6. After each guess the first number counts exact matches, the second counts correct digits in wrong positions. Find the code.'),data:guesses.join('\n'),answer:v.slice(0,4).join(''),hint:t('U kodu nema cifre ','The code excludes ')+v[4]}
 ]
 const order=shuffle([0,1,2,3])
 const final=order.map(i=>{
 const s=tasks[i].answer,j=pick(s.length),reverse=!!pick(2)
 return {label:'0'+(i+1)+'     '+(reverse?'←':'→')+'  '+(j+1),digit:s[reverse?s.length-1-j:j]}
 })
 return [...tasks,{name:t('Poslednji sef','Final vault'),task:t('Svaki red bira cifru iz ranijeg rešenja. Broj levo označava zadatak. Za → broji sleva, za ← zdesna, počevši od 1. Složi cifre odozgo nadole.','Each row selects one digit from a previous answer. Left number identifies the stage. For → count from the left, for ← from the right, starting at 1. Read from top to bottom.'),data:final.map(f=>f.label).join('\n'),hint:t('Prva cifra je ','First digit is ')+final[0].digit,answer:final.map(f=>f.digit).join('')}]
}

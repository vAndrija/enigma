import {voices} from './voices.ts'
import type {Puzzle} from './mysteries.ts'

export function randomSource(seed:number){
 let state=seed>>>0
 const pick=(n:number)=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state*n/4294967296)}
 function mix<T>(a:T[]){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=pick(i+1);[b[i],b[j]]=[b[j],b[i]]}return b}
 return {pick,mix}
}
// Five-day chapters alternate a classic riddle with four different investigations.
export function textCase(index:number,en:boolean,hard:boolean,seed:number):Puzzle{
 const t=(sr:string,eng:string)=>en?eng:sr
 const {pick,mix}=randomSource(Math.imul(index+1,194737))
 const shuffle=randomSource(seed^0x937b).mix
 function card(name:string,task:string,data:string,hint:string,items:string[],correct:number):Puzzle{
 const order=shuffle(items.map((_,i)=>i))
 return {name,task,data,hint,options:order.map(i=>items[i]),take:1,answer:String(order.indexOf(correct)+1)}
 }
 const chapter=Math.floor(index/5)
 if(index%5===0){
 const i=chapter*37%100
 const row=voices[i],lang=+en
 const others=mix(voices.filter((_,j)=>j!==i)).slice(0,hard?5:3)
 return card(t('Glas iz tunela','Tunnel voice'),t('Šta sam ja?','What am I?'),row[2+lang],t('Prvo slovo je ','First letter: ')+row[lang][0], [row,...others].map(x=>x[lang]),0)
 }
 const variant=Math.floor(chapter/5)
 const kind=((chapter%5)*4+index%5-1)*7%20
 const names=mix(['Vuk','Teo','Ognjen','Luka','Petar','Ivan','Milan','Filip','Pavle','Marko','Boris','Nikola']).slice(0,4)
 const [a,b,c,d]=names
 const hour=18+pick(5),base=hour*60+variant
 const time=(m:number)=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
 const n=3+pick(7),k=2+pick(5),target=pick(4)
 const positions=[0,1,2,3]
 const rows=(values:(string|number)[])=>mix(names.map((x,i)=>x+' · '+values[i])).join('\n')
 const ask=(title:string,task:string,data:string,hint:string,i:number,options=names)=>card(...[title,task,data,hint].map(s=>s.split('|')[+en]??s) as [string,string,string,string],options,i)
 switch(kind){
 case 0:{
 const start=base+12
 return ask('Bez alibija|No alibi',`U ${time(start)} nestao je pečat. Samo jedan putnik tada nije bio u restoranu. Ko?|A stamp vanished at ${time(start)}. Who was outside the restaurant then?`,rows(positions.map(i=>time(start-n-i)+' – '+time(start+(i===target?-1:k+i)))),'Uporedi vreme izlaska sa krađom.|Compare each exit to the theft.',target)
 }
 case 1:{
 const path=mix(names)
 const steps=hard?[...path,path[1],path[0],path[2]]:path
 const at=1+pick(steps.length-2)
 return ask('Kurir|Courier',`Ko je držao ključ odmah posle predaje broj ${at}? Strelica pokazuje ko kome predaje ključ.|Who held the key just after handover ${at}? The arrow points to the recipient.`,steps.slice(1).map((p,i)=>(i+1)+'. '+steps[i]+' → '+p).join('\n'),'Stani na traženom redu i pogledaj desno.|Stop on the requested line and look right.',names.indexOf(steps[at]))
 }
 case 2:{
 const times=mix([0,1,2,3]),offsets=mix([-7,9,3,-4])
 return ask('Četiri sata|Four clocks','Ko je prvi stigao? Uz svako očitavanje piše koliko minuta sat žuri (+) ili kasni (−).|Who arrived first? Each clock is fast (+) or slow (−) by the minutes shown.',rows(times.map((x,i)=>time(base+x*k+offsets[i])+'  ('+(offsets[i]>0?'+':'')+offsets[i]+' min)')),'Od prikazanog vremena oduzmi odstupanje sa znakom.|Subtract the signed offset from each reading.',times.indexOf(0))
 }
 case 3:{
 const x=base+10
 return ask('Presedanje|Connection',`Stižeš u ${time(x)}. Do drugog perona treba ti ${n} min. Koji je prvi polazak na koji stižeš?|You arrive at ${time(x)} and need ${n} min to change platforms. Which is the first departure you can catch?`,'','Dodaj vreme za prelazak.|Add the walking time.',2,[-k,-1,1,k].map(m=>time(x+n+m)))
 }
 case 4:{
 const seats=mix(names)
 return ask('Kupe|Compartment',`Dva reda gledaju jedan u drugi. Ko sedi dijagonalno preko puta putnika čije je ime ${seats[target]}?|Two rows face each other. Who sits diagonally across from ${seats[target]}?`,seats.slice(0,2).join('     ')+'\n'+seats.slice(2).join('     '),'Promeni i red i kolonu.|Change both row and column.',names.indexOf(seats[3-target]))
 }
 case 5:{
 const stamps=mix(['★','●','▲','◆'])
 return ask('Dva spiska|Two lists','Samo jedan putnik ima i rezervaciju i potvrdu uplate. Ko? Pronađi njegov znak.|Only one passenger has both a reservation and a payment receipt. Find their symbol.',rows(stamps)+'\n'+t('Rezervacije','Bookings')+' · '+mix([stamps[0],stamps[2]]).join(' ')+'\n'+t('Uplate','Payments')+' · '+mix([stamps[1],stamps[2],stamps[3]]).join(' '),'Traži znak koji se pojavljuje u oba reda.|Look for the symbol in both rows.',2)
 }
 case 6:{
 const digits=mix([1,2,3,4,5,6,7,8,9])
 const x=1+variant%5,y=0,delta=1+Math.floor(variant/5),z=delta===x?delta+5:delta
 const w=digits.find(v=>v!==x&&v!==z)!
 return ask('Izbledeli broj|Faded number',`Broj karte ima tri različite cifre. Počinje cifrom ${x}, a poslednje dve rastu i razlikuju se za ${Math.abs(y-z)}. Koja je karta prava?|The ticket has three distinct digits. It starts with ${x} and the last two digits increase by ${Math.abs(y-z)}. Which ticket is real?`,'','Proveri sva tri uslova.|Check all three conditions.',0,[x*100+Math.min(y,z)*10+Math.max(y,z),x*100+Math.max(y,z)*10+Math.min(y,z),x*100+w*11,w*100+10*y+z].map(String))
 }
 case 7:{
 const v=36+pick(6)
 return ask('Trag u blatu|Muddy print',`Trag je ostavila cipela broj ${v} sa prugastim đonom. Čija je?|The print came from a size ${v} shoe with a striped sole. Whose?`,rows([v+' ///',v+' •••',(v+k)+' ///',(v+1)+' •••']),'Ukrsti broj i šaru.|Match both size and pattern.',0)
 }
 case 8:{
 const votes=mix([a,b,c,a,b,d,c,d,names[target],names[target]]).concat(names[(target+1)%4])
 return ask('Glasanje|Ballot','Ko ima najviše glasova nakon što se poslednji glas poništi?|Who has the most votes after the last vote is voided?',votes.join(' · '),'Precrtaj poslednje ime, pa prebroj ostala.|Cross out the last name, then tally the rest.',target)
 }
 case 9:{
 const route=mix(['Ada','Bor','Lug','Vir','Rt','Most'])
 const tickets=route.slice(0,4).map((x,i)=>x+' → '+route[i+1])
 return ask('Povratna karta|Round trip',`Ko je kupio povratak za putovanje ${route[target+1]} → ${route[target]}?|Who bought the return leg for ${route[target+1]} → ${route[target]}?`,rows(tickets),'Zameni polaznu i krajnju stanicu.|Reverse the endpoints.',target)
 }
 case 10:{
 const ring=[...names],log:string[]=[]
 let pos=target
 while(ring.length>1){pos=(pos+n-1)%ring.length;log.push(...ring.splice(pos,1))}
 return ask('Poslednji stražar|Last guard',`Broj ukrug počev od imena ${names[target]} kao 1. Svaki ${n}. izlazi. Posle svakog izlaska sledeći je 1. Ko ostaje?|Count around the circle from ${names[target]} as 1. Every ${n}th leaves. Restart at 1 with the next guard. Who remains?`,names.join(' → ')+' ↻',t('Prvi izlazi ','First out: ')+log[0],names.indexOf(ring[0]))
 }
 case 11:{
 const w=12+variant
 return ask('Carina|Customs',`Dozvoljeno je najviše ${w} kg bez težine kofera. Ko jedini plaća doplatu? Prvi broj je ukupna masa, drugi masa praznog kofera.|The limit is ${w} kg excluding the suitcase. Who alone pays extra? The first weight is total, the second is the empty case.`,rows(positions.map(i=>(w+i+2+(i===target?1:-i))+' kg / '+(i+2)+' kg')),'Oduzmi masu praznog kofera.|Subtract the empty case.',target)
 }
 case 12:{
 const xs=mix([1,2,3,4])
 return ask('Fotografije|Snapshots',`Fotografije su pomešane. Čiji snimak je nastao neposredno pre snimka na kom je ${names[xs.indexOf(4)]}?|The photos got mixed up. Whose photo was taken immediately before the one showing ${names[xs.indexOf(4)]}?`,rows(xs.map(x=>time(base+x*n))),'Poređaj vremena od najranijeg.|Sort from earliest to latest.',xs.indexOf(3))
 }
 case 13:{
 const codes='SOVA LIPA MOST RIBA TAMA ZORA VODA SENO LIST ROSA VILA TONA PENA PLIMA STENA LAMPA PESMA PRST VINO MORE'.split(' ')
 const code=mix([codes[variant],...mix(codes.filter((_,i)=>i!==variant)).slice(0,3)])
 const words=t('Sneg Oblak Voz Ada List Igla Pismo Most Oko Sat Trag Reka Iskra Brod Torba Alarm Magla Zvezda Ormar Dim Elipsa Noć','Snow Oak Vine Ash Leaf Ink Paper Moon Owl Sun Train Rain Ice Boat Tower Air Mist Zebra Orange Dust Elm Night').split(' ')
 const line=[...codes[variant]].map(x=>mix(words.filter(w=>w.startsWith(x)))[0]).join(' · ')
 return ask('Poruka sa margine|Margin note','Koju lozinku dobijaš od prvih slova ovih reči?|Read the first letters to recover the password.',line,'Uzmi po jedno slovo sa početka svake reči.|Take one letter from the start of each word.',code.indexOf(codes[variant]),code)
 }
 case 14:{
 const left=base,right=base+2*n
 return ask('Slepa tačka|Blind spot',`Kamera ne radi od ${time(left)} do ${time(right)}. Ko je ušao i izašao dok nije radila?|The camera is down from ${time(left)} to ${time(right)}. Who entered and left during the outage?`,rows([[1,2*n-1],[-2,2],[n,2*n+1],[-1,2*n+2]].map(([x,y])=>time(base+x)+' – '+time(base+y))),'Oba vremena moraju biti unutar prekida.|Both times must be inside the outage.',0)
 }
 case 15:{
 const colors=mix(t('plava crvena bela žuta zelena crna','blue red white yellow green black').split(' '))
 return ask('Dve zastavice|Two flags',`Traži se par u kojem je tačno jedna zastavica boje „${colors[0]}“ i nijedna boje „${colors[1]}“. Ko ga nosi?|Find the pair with exactly one ${colors[0]} flag and no ${colors[1]} flag. Who carries it?`,rows([[0,1],[2,3],[0,0],[0,4]].map(pair=>mix(pair).map(v=>colors[v]).join(' + '))),'Najpre izbaci par iste boje.|First discard the matching pair.',3)
 }
 case 16:{
 const v=base+20
 return ask('Propušten poziv|Missed call',`Telefon je zazvonio u ${time(v)}. Ko je tada već bio u razgovoru? Dati su počeci i trajanja poziva.|A phone rang at ${time(v)}. Who was already on a call? Start times and durations are shown.`,rows([[-n,n-1],[1,k],[-k,k+2],[-n-2,k>n?n:k]].map(([x,y])=>time(v+x)+' + '+y+' min')),'Početak plus trajanje daje kraj.|Add duration to start time.',2)
 }
 case 17:{
 const codes=mix(['AB','AC','BC','BD','CD','AD'])
 const [x,y]=codes[0]
 return ask('Dvostruka kontrola|Double check',`Propusnica mora da otvori oba prolaza, ${x} i ${y}. Ko može da prođe?|A pass must open both gates ${x} and ${y}. Who can pass?`,rows(codes.slice(0,4).map(s=>mix([...s]).join(' · '))),'Redosled oznaka nije važan.|Order does not matter.',0)
 }
 case 18:{
 const bins=mix(['A','B','C','D'])
 return ask('Depo|Depot',`Sanduk kreće iz pregrade ${bins[target]}. Na svaki zvižduk prelazi u sledeću pregradu ukrug. Gde je posle ${n} zvižduka?|The crate starts in ${bins[target]}. Each whistle advances it one slot around the loop. Where is it after ${n} whistles?`,bins.join(' → ')+' ↻','Posle četiri koraka vraćaš se na početak.|Four moves bring you back.',(target+n)%4,bins)
 }
 default:{
 const slots=mix([0,1,2,3]),t0=base+10
 return ask('Noćna smena|Night shift',`Stražari se smenjuju redom sa spiska. Svako dežura ${n} min, prvi počinje u ${time(t0)}. Ko dežura u ${time(t0+target*n+1)}?|Guards work in listed order, ${n} min each, starting at ${time(t0)}. Who is on duty at ${time(t0+target*n+1)}?`,slots.map(i=>names[i]).join(' → '),'Napiši vreme početka svake smene.|Write down each shift start.',slots[target])
 }
 }
}

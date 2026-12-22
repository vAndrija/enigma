import {expert} from './expert.ts'
export function logic(seed:number,en:boolean,extreme=false){
 let state=(seed^(extreme?0x724398:0x342185))>>>0
 const n=(limit:number)=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state/4294967296*limit)}
 function mix<T>(a:T[]){for(let i=a.length-1;i>0;i--){const j=n(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 const t=(a:string,b:string)=>en?b:a
 const q=(name:string,task:string,data:string,answer:string|number,hint:string)=>({name,task,data,answer:String(answer),hint})
 const a=2+n(6),b=2+n(6),c=2+n(6),d=2+n(6)
 const x=10+a,y=10+b,z=10+c
 const fare=x*a+y*b
 const seats=mix([1,2,3,4,5,6])
 const [u,v,w,h,j,k]=seats
 const path=[a+b+d+c,a+d,b+d+c]
 const left=10+n(9),right=left+1+n(4),both=1+n(8)
 const deck=[
 q(t('Dvije tarife','Two fares'),t('Ista cijena po vrsti karte. Koliko košta jedna B karta?','Each ticket type has a fixed price. Find the price of one B ticket.'),a+'A + '+b+'B = '+fare+'\n'+(a+1)+'A + '+(b-1)+'B = '+(fare+x-y),y,t('Razlika računa je A − B.','The bill difference is A − B.')),
 q(t('Kružna linija','Circular line'),t('Na krugu su stanice 1–12. Pomjeri se od početne stanice prema uputama. Gdje završavaš?','Stops 1–12 form a circle. Follow the signed moves. Where do you finish?'),a+'  →  +'+(b+12)+'  →  −'+(c+12)+'  →  +'+d,1+(a+b-c+d+23)%12,t('Poslije 12 slijedi 1.','After 12 comes 1.')),
 q(t('Presjedanje','Transfer'),t('Svaki prelaz traje naznačeni broj minuta u jednom smjeru. Najbrže vrijeme od A do D?','Edges are one way. Find the shortest time from A to D in minutes.'),'A → B  '+a+'     A → C  '+b+'\nB → C  '+b+'     B → D  '+d+'\nC → D  '+(d+c),Math.min(...path),t('Uporedi A–B–D i A–C–D.','Compare A–B–D and A–C–D.')),
 q(t('Spisak putnika','Passenger list'),t('Brojevi su veličine dvije grupe i njihovog presjeka. Koliko je različitih putnika u barem jednoj grupi?','The counts show two groups and their overlap. How many distinct passengers are in at least one?'),'A = '+left+'    B = '+right+'\nA ∩ B = '+both,left+right-both,t('Zajedničke putnike broj samo jednom.','Count shared passengers once.')),
 q(t('Neispravan sat','Faulty clock'),t('Sat žuri za isti broj minuta na svaki stvarni sat. Kada pokazuje navedeno vrijeme, koliko je stvarnih minuta prošlo od podneva?','The clock gains a fixed number of minutes per real hour. How many real minutes since noon when it shows the last reading?'),'12:00 → 13:0'+a+' → '+(12+b)+':'+String(a*b).padStart(2,'0')+'\n'+t('Prvi korak traje 60 min.','First step takes 60 min.'),b*60,t('Svaki sat dodaje 60 + ','Each hour adds 60 + ')+a),
 q(t('Tri rezervoara','Three tanks'),t('Koliko litara ostaje u B ako se iz njega prebace još 3 litra u A?','How many litres remain in B after moving 3 litres from B to A?'),'A+B = '+(x+y)+'\nB+C = '+(y+z)+'\nA+C = '+(x+z),y-3,t('Prvo izdvoji 2B.','Isolate 2B first.')),
 q(t('Otisak','Imprint'),t('Broj ima tri cifre. A, B, C su cifre tim redom. Upiši broj.','A, B, C are the three digits in order. Enter the number.'),'A+B+C = '+(a+b+c)+'\nA+B = '+(a+b)+'\nB−C = '+(b-c),''+a+b+c,t('Prvo izračunaj C.','Find C first.'))
 ]
 const tasks=mix(deck).slice(0,4)
 if(extreme){
 const hard=expert(seed^17237,en)
 tasks[0]=q(t('Šest svjedoka','Six witnesses'),t('Poređaj oznake 1–6 po dolasku. Strelica označava neposredan slijed. Napiši svih šest cifara.','Order arrivals 1–6. An arrow means immediately followed by. Enter six digits.'),mix([u+' → '+v,w+' → '+h,j+' → '+k,t('Između ','Between ')+u+t(' i ',' and ')+h+t(' su dvije osobe',' are two people'),v+t(' prije ',' before ')+w,h+t(' prije ',' before ')+k]).join('\n'),seats.join(''),'')
 tasks[1]=hard[1]
 tasks[2]=hard[2]
 const order=mix([1,2,3,4,5])
 const sums=order.map((v,i)=>v+order[(i+1)%5])
 tasks[3]=q(t('Zatvoreni krug','Closed loop'),t('A–E su različite cifre od 1 do 5. Svaki red je zbir susjeda. Upiši ABCDE.','A–E are distinct digits from 1 to 5. Each row sums neighbours. Enter ABCDE.'),sums.map((v,i)=>'ABCDE'[i]+' + '+'BCDEA'[i]+' = '+v).join('\n'),order.join(''),'')
 }
 const lines=mix([0,1,2,3]).map((i,r)=>{
 const value=tasks[i].answer
 const j=n(value.length),add=extreme?+tasks[(i+1)%4].answer.slice(-1):r+1
 return {data:(i+1)+' ['+(j+1)+'] + '+(extreme?((i+1)%4+1)+' [★]':add),digit:(+value[j]+add)%10}
 })
 return [...tasks,q(t('Noćni sef','Night vault'),t('Broj prije zagrade je zadatak. U zagradi je pozicija cifre slijeva, od 1. ','The number before brackets is the stage. Brackets select a digit from the left, starting at 1. ')+(extreme?t('★ je posljednja cifra tog odgovora. ','★ is the last digit of that answer. '):'')+t('Za svaki red zapiši posljednju cifru zbira.','For each row take the last digit of the sum.'),lines.map(l=>l.data).join('\n'),lines.map(l=>l.digit).join(''),t('Prva cifra je ','First digit is ')+lines[0].digit)]
}

import {expert} from './expert.ts'
export const launch='2026-12'
export const days=(m:string)=>new Date(Date.UTC(+m.slice(0,4),+m.slice(5),0)).getUTCDate()
export function calendar(m:string,date:string){
 const current=date.slice(0,7)
 if(!/^\d{4}-(0[1-9]|1[012])$/.test(m)||m<launch||m>current)return 0
 return m===current?Number(date.slice(-2)):days(m)
}
function random(seed:number){
 let s=seed|0
 return (n:number)=>{s=(s+0x6d2b79f5)|0;let z=Math.imul(s^s>>>15,s|1);z^=z+Math.imul(z^z>>>7,z|61);return ((z^z>>>14)>>>0)%n}
}
export function puzzle(seed:number,i:number,en=false,extended=false){
 const t=(a:string,b:string)=>en?b:a
 const n=random(seed+7919*i),kind=(i-1)%(extended?10:7)
 if(kind===7){
 const a=2+n(11),b=3+n(12),c=4+n(13)
 return {kind,name:t('Tri pošiljke','Three parcels'),task:t('Vaga prikazuje mase parova. Koliko grama teži B?','The scale shows pairs. How many grams does B weigh?'),data:'A + B = '+(a+b)+' g\nB + C = '+(b+c)+' g\nA + C = '+(a+c)+' g',answer:String(b),hint:t('Saberi prva dva mjerenja pa oduzmi treće.','Add the first two measurements and subtract the third.')}
 }
 if(kind===8){
 const period=4+n(8),second=period+1,offset=n(10)
 return {kind,name:t('Smjena straže','Changing guard'),task:t('Dvije patrole upravo su se srele. Koliko će minuta od sada proći do njihovog sljedećeg susreta na ovom mjestu, ako obje prvo miruju naznačeno vrijeme?','Two patrols meet now. Both wait for the listed pause, then begin their rounds. How many minutes from now until both return together?'),data:'A · '+period+' min\nB · '+second+' min\n'+t('Pauza','Pause')+' · '+offset+' min',answer:String(period*second+offset),hint:t('Nađi najmanji zajednički sadržalac i dodaj pauzu.','Find the least common multiple and add the pause.')}
 }
 if(kind===9){
 const x=1+n(8),y=1+n(8),z=1+n(8)
 return {kind,name:t('Oštećena karta','Damaged ticket'),task:t('ABC je trocifreni broj. A, B i C su pojedinačne cifre koje se mogu ponavljati. Rekonstruiši broj.','ABC is a three-digit number. Digits may repeat. Reconstruct the number.'),data:'A + B + C = '+(x+y+z)+'\nA − C = '+(x-z)+'\nB + C = '+(y+z),answer:''+x+y+z,hint:t('Iz zbira sve tri cifre oduzmi zbir B i C.','Subtract B + C from the total.')}
 }
 if(kind===0){
 const v=90+n(90),a=v%7,b=v%11,c=v%5
 return {kind,name:t('Radio Most','Bridge radio'),data:'7 → '+a+'     11 → '+b+'     5 → '+c,
 task:t('Naštimaj prijemnik između 90 i 179 kHz. Broj desno je ostatak pri dijeljenju frekvencije brojem lijevo.','Tune between 90 and 179 kHz. Each right number is the remainder when the frequency is divided by the left number.'),answer:String(v),hint:t('Počni od višekratnika broja 11, dodaj ','Start with multiples of 11, add ')+b+t(' pa provjeri ostale uslove.',' and check the other conditions.')}
 }
 if(kind===1){
 const order=[1,2,3,4]
 for(let k=3;k;k--){let j=n(k+1);[order[k],order[j]]=[order[j],order[k]]}
 const [a,b,c,d]=order
 // If a,b,c,d respectively are guilty, 1,3,2,2 statements are true.
 const lines=[t('To je ','It was ')+b,t('To je ','It was ')+b+t(' ili ',' or ')+c,t('Nije ','It was not ')+a,t('To je ','It was ')+a+t(' ili ',' or ')+d]
 return {kind,name:t('Četiri iskaza','Four statements'),task:t('Samo jedan od četiri čuvara je ušao. Tačno jedan iskaz je istinit. Ko je ušao? Upiši broj čuvara.','Only one of four guards entered. Exactly one statement is true. Who entered? Enter the guard number.'),data:lines.map((l,j)=>(j+1)+'  /  '+l).join('\n'),answer:String(a),hint:t('Za svakog osumnjičenog prebroj tačne iskaze.','Count true statements for each possible suspect.')}
 }
 if(kind===2){
 const seq=Array.from({length:7},()=>1+n(9)).join('')
 return {kind,name:t('Signalna soba','Signal room'),task:t('Pusti niz svjetala, pa ponovi redoslijed dodirivanjem tastera. Ponavljanja su dozvoljena.','Play the lights, then repeat the sequence by tapping the keys. Repeats are allowed.'),data:seq,answer:seq,hint:t('Prva tri signala su ','The first three flashes are ')+seq.slice(0,3)}
 }
 const p=expert(seed^Math.imul(i,191),en)[[0,1,2,3][kind-3]]
 return {...p,kind}
}
const story=[
'Na snimku dolaska vidi se pet vagona. U knjizi polazaka piše šest.|Five cars arrive on film. The departure ledger lists six.',
'Kondukter je prodao kartu za vagon koji nedostaje.|The conductor sold a ticket for the missing car.',
'Na poleđini karte ostao je otisak okruglog pečata.|A round seal left an imprint on the back of the ticket.',
'Pečat pripada tonskom arhivu stare stanice.|The stamp belongs to the old station sound archive.',
'Arhiv je zatvoren prije posljednje vožnje.|The archive closed before the final journey.',
'Lift za prtljag radi i poslije zatvaranja.|The baggage lift still runs after closing.',
'Iz lifta vodi prolaz do slijepog kolosijeka.|A passage leads from the lift to a siding.',
'Na kolosijeku nema tragova kočenja.|There are no braking marks on the siding.',
'Šesti vagon nikada nije ni izašao iz stanice.|The sixth car never left the station.',
'Unutra je skriven studio za snimanje.|A recording studio is hidden inside.',
'Jedna traka nosi oznaku posljednjeg polaska.|One tape bears the time of the final departure.',
'Na traci se prije zvižduka čuje glas djevojčice.|A girl speaks on the tape before the whistle.',
'Djevojčica izgovara ime stanice koje nema na karti.|The girl names a station missing from the map.',
'Na starom nacrtu ta stanica leži ispod rijeke.|An old plan puts that station under the river.',
'Inženjer je precrtao tunel crvenom olovkom.|An engineer crossed out the tunnel in red pencil.',
'U zapisniku piše da je tunel poplavljen.|The log says the tunnel flooded.',
'Ronioci su našli suvu prostoriju iza drugog zida.|Divers found a dry room behind a second wall.',
'Na stolu su četiri fotografije i prazan kalem.|Four photographs and an empty reel lie on a desk.',
'Na sve četiri fotografije ista je žena s mikrofonom.|All four photos show the same woman with a microphone.',
'Žena je godinama snimala najave za putnike.|She spent years recording passenger announcements.',
'Djevojčica sa trake je njena kćerka.|The girl on the tape is her daughter.',
'Kćerka je vratila traku noć prije rušenja stanice.|Her daughter returned the tape the night before demolition.',
'Originalna najava je isječena na četiri dijela.|The original announcement was cut into four pieces.',
'Na svakom dijelu ostao je broj obrtaja.|Each piece retains a rotation count.',
'Stariji magnetofon kreće najsporije.|The old tape machine starts at its slowest speed.',
'Na kutiji piše da se riječi čitaju od manjeg broja ka većem.|The box says to read words from the lowest number to the highest.',
'Glas ne najavljuje voz. Ostavlja uputstvo.|The voice is not announcing a train. It leaves instructions.'
]
export function dossier(m:string,seed:number,en=false){
 const t=(a:string,b:string)=>en?b:a
 const n=random(seed),length=days(m)
 const title=t('Šesti vagon','The sixth car')+' · '+m
 const groups=[['Mila','Dora','Lena','Una'],['Most','Luka','Park','Trg'],['21:10','22:40','23:20','00:15'],['A','B','C','D']]
 const who=n(4),where=n(4),when=n(4),which=n(4)
 const order=[0,1,2,3]
 for(let i=3;i;i--){const j=n(i+1);[order[i],order[j]]=[order[j],order[i]]}
 const answer=[who,where,when,which].join('')
 const words=[groups[0][who],groups[1][where],groups[2][when],groups[3][which]]
 const marks=Array.from({length:length-4},()=>n(4))
 const sums=Array.from({length:4},(_,k)=>marks.reduce((a,v,i)=>a+(i%4===k?v:0),0))
 const pieces=Array.from({length},(_,i)=>{
 const ix=i-(length-4)
 if(ix>=0){
 const k=order[ix]
 return t('Traka','Tape')+' '+[16,33,45,78][k]+' RPM  ·  '+t('pomak ','offset ')+((+answer[k]-sums[k]%4+4)%4)
 }
 return ['16','33','45','78'][i%4]+' RPM  +'+marks[i]+'  ·  '+story[i].split('|')[+en]
 })
 return {title,groups,pieces,answer,ending:t('Na stanici ','At ')+words[1]+t(' u ',' at ')+words[2]+', '+words[0]+t(' otvara pretinac ',' opens locker ')+words[3]+t('. U njemu je majčin posljednji snimak. Šesti vagon bio je studio u kojem su snimljeni glasovi stanica prije njihovog rušenja. Sada mogu ponovo da se čuju.','. Inside is her mother’s final recording. The sixth car was a studio preserving station voices before demolition. Now they can be heard again.')}
}

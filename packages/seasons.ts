import {days} from './case.ts'
export type Script={title:string,intro:string,beats:string[],evidence?:string[],ending:string}
export const originals:Script[]=[
{title:'Negativ 17|Negative 17',intro:'U zatvorenom bioskopu projektor se sam pali svake noći. Na platnu se na trenutak pojavljuje trg koji više ne postoji.|Every night the projector in a closed cinema switches on by itself. A vanished square flashes on screen.',beats:[
'Pronađen je račun za struju. Potrošnja skoči svake noći na tačno devet minuta.|The power bill shows a nine-minute spike every night.',
'Na vratima kabine stoji netaknut pečat iz 1988.|The projection booth door bears an intact seal from 1988.',
'Iza ekrana je svježa piljevina.|Fresh sawdust lies behind the screen.',
'Kroz rupu u zidu pada uzak snop svjetla.|A narrow beam shines through a hole in the wall.',
'Zrno na filmu je krupno, kao na kućnim snimcima.|The film has the grain of home movies.',
'Natpis apoteke na platnu čita se unazad.|The pharmacy sign on screen reads backwards.',
'Neko projektuje film sa zadnje strane platna.|Someone is projecting from behind the screen.',
'U susjednom stanu otkriven je tajmer priključen na mali projektor.|A timer powers a tiny projector in the flat next door.',
'Kutija je označena sa 17. U arhivi nedostaje baš taj broj.|The can is marked 17, the only number missing from the archive.',
'Na trgu svi prolaznici gledaju u isti prozor.|Everyone in the square is looking at the same window.',
'Na prozoru je dijete sa papirom u ruci.|A child holds a sheet of paper at that window.',
'Kad se snimak obrne, na papiru se vidi plan podzemnih prolaza.|Reverse the film and the paper shows a tunnel map.',
'Jedan prolaz završava ispod današnjeg bioskopa.|One tunnel ends under the present cinema.',
'Na tom mjestu pronađen je zazidan ulaz u filmski depo.|A bricked-up entrance to a film vault lies there.',
'Na zidu su imena ljudi iz čitavog naselja.|Names from the entire neighborhood cover the wall.',
'Zapisnik o predaji posljednjeg koluta rasut je u četiri evidencije.|Four records contain the handover details for the last reel.'
],ending:'U pretincu je ugovor kojim su građani sačuvali svoje filmove prije rušenja trga. Projekcija je bila poziv da pronađu depo prije nego što i bioskop nestane. Na posljednjem kadru dijete spušta plan i maše kameri.|The locker holds an agreement to preserve the residents’ films before demolition. The screening was a call to find the vault before the cinema vanished too. In the final frame the child lowers the map and waves.'},
{title:'Ponoćna plima|Midnight tide',intro:'Na suvom riječnom pristaništu zvoni brodsko zvono. Nestali brod upisan je u knjigu dolazaka nakon četrdeset godina.|A ship’s bell rings at a dry dock. A ship lost forty years ago appears in the arrivals ledger.',beats:[
'Knjiga je bila zaključana ispod stakla.|The ledger was locked under glass.',
'Mastilo na posljednjoj stranici još se razmazuje.|Ink on the last page still smudges.',
'Otisak pečata ima udubljenje u obliku polumjeseca.|The stamp has a crescent-shaped notch.',
'Na starim dozvolama isti pečat je neoštećen.|The same stamp is intact on old permits.',
'Ribar pronalazi komadić mesinga među mrežama.|A fisherman finds a brass chip in his nets.',
'Komadić savršeno odgovara oštećenju pečata.|The chip fits the notch perfectly.',
'Rijeka je prošle sedmice otkrila olupinu kod spruda.|Last week the river exposed a wreck by the sandbar.',
'Na olupini nedostaje samo kutija kapetana.|Only the captain’s box is missing from the wreck.',
'Na obali su dva duboka paralelna traga.|Two deep parallel tracks cross the bank.',
'Tragovi vode do kolica za prenos pošte.|The tracks lead to a postal cart.',
'U kolicima je konac kojim se nekad vezivala diplomatska pošta.|The cart holds thread once used for diplomatic mail.',
'Zvono je spojeno užetom sa plovkom ispod mola.|A rope links the bell to a float under the pier.',
'Prolazak teretnog broda podiže plovak svake noći.|A passing freighter lifts the float every night.',
'Ispod plovka je nepromočiva torba.|A waterproof bag hangs beneath the float.',
'U njoj je spisak pisama nikad isporučenih porodicama posade.|It lists letters never delivered to the crew’s families.',
'Četiri odvojena zapisa otkrivaju kome je predat ključ poštanskog sefa.|Four records reveal who received the key to the postal safe.'
],ending:'U pretincu su pisma posade i pečat sa napuklom ivicom. Posljednji upis označio je povratak pošte. Dok porodice čitaju pisma, neko konačno odvezuje zvono.|The locker contains the crew’s letters and the broken stamp. The final entry recorded the return of the mail. As the families read, someone finally unties the bell.'}
]
export function validScript(s:Script){
 const pair=(x:string)=>typeof x==='string'&&x.length<=1400&&x.split('|').length===2&&x.split('|').every(y=>y.trim().length>1)
 return !!s&&pair(s.title)&&s.title.length<=160&&pair(s.intro)&&pair(s.ending)&&Array.isArray(s.beats)&&s.beats.length===16&&s.beats.every(pair)&&new Set(s.beats).size===16&&
 (s.evidence===undefined||(Array.isArray(s.evidence)&&s.evidence.length===12&&s.evidence.every(pair)&&new Set([...s.beats,...s.evidence]).size===28))
}
export function episode(m:string,seed:number,en=false,script?:Script){
 const s=script||originals[(Number(m.slice(5))+1)%2]
 const read=(x:string)=>x.split('|')[+en]
 const t=(x:string,y:string)=>en?y:x
 const groups=[['Iva','Vera','Luka','Teo'],en?['Bridge','Tower','Gate','Market']:['Most','Kula','Kapija','Pijaca'],['19:15','20:30','21:45','23:00'],['A','B','C','D']]
 const labels=en?['Recipient','Location','Time','Locker']:['Primalac','Mjesto','Vrijeme','Pretinac']
 const pick=(n:number)=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return (seed>>>8)%n}
 const order=groups.map(()=>{const a=[0,1,2,3];for(let i=3;i>0;i--){const j=pick(i+1);[a[i],a[j]]=[a[j],a[i]]}return a})
 const answer=order.map(a=>a[3]).join('')
 const clues=Array.from({length:12},(_,i)=>{
 const k=i%4,v=order[k][Math.floor(i/4)]
 const digits=order[k].slice(Math.floor(i/4)+1).concat(order[k].slice(0,Math.floor(i/4)))
 const text=i<4?t('Isključeno','Ruled out')+' · '+groups[k][v]:i<8?t('Jedna od ove tri opcije','One of these three options')+' · '+digits.sort().map(j=>groups[k][j]).join(' / '):t('Od preostale dvije opcije isključi','Of the remaining two eliminate')+' · '+groups[k][v]
 return labels[k]+' — '+(s.evidence?read(s.evidence[i])+' ':'')+text
 })
 const pieces:string[]=[]
 for(let i=0;i<16;i++){
 pieces.push(read(s.beats[i]))
 if(i%2===1)pieces.push(clues.shift()!)
 }
 const extra=days(m)-28
 for(let i=0;i<extra;i++){
 const k=pick(4)
 pieces.push(labels[k]+' — '+t('Ponovljena provjera isključuje','Cross-check excludes')+' · '+groups[k][order[k][pick(2)]])
 }
 pieces.push(...clues)
 return {title:read(s.title)+' · '+m,intro:read(s.intro),labels,groups,pieces,answer,ending:labels.map((l,i)=>l+' · '+groups[i][order[i][3]]).join(' / ')+' — '+read(s.ending)}
}

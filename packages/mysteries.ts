import {rotate} from './rotation.ts'
import type {Level} from './levels.ts'
import {expert} from './expert.ts'
export type Puzzle={name:string,task:string,data:string,hint:string,answer:string,options?:string[],take?:number,cols?:number,unordered?:boolean,board?:boolean}
const riddles=[
 ['Imam gradove bez ljudi, reke bez vode i pruge bez vozova.','I have cities without people, rivers without water and tracks without trains.','Mapa','Map','Možeš me presaviti.','You can fold me.'],
 ['U tunelu ti vratim svaku reč, ali nikad ne započinjem razgovor.','In a tunnel I return every word, but never start a conversation.','Odjek','Echo','Za mene ti treba zvuk.','I need sound.'],
 ['U podne se skratim, predveče porastem. Kad se sva svetla ugase, nestanem.','I shrink at noon and stretch at dusk. I disappear in total darkness.','Senka','Shadow','Zastani na suncu.','Stand in the sun.'],
 ['Što više sušim putnike, to sam mokriji.','The more passengers I dry, the wetter I get.','Peškir','Towel','Potraži me u kupatilu.','Look in a bathroom.'],
 ['Imam lice i dve ruke koje se stalno jure, ali nikad ne napuštam zid.','I have a face and two hands that chase each other, but I never leave the wall.','Sat','Clock','Susreću se više puta dnevno.','They meet many times a day.'],
 ['Čim izgovoriš moje ime naglas, više me nema.','The moment you say my name aloud, I disappear.','Tišina','Silence','Slušaj praznu čekaonicu.','Listen to the empty waiting room.'],
 ['Mogu obići svet a da se ne pomerim iz ugla koverte.','I can travel the world without moving from the corner of an envelope.','Markica','Stamp','Traži me u pošti.','Look at the post office.'],
 ['Svaki put kad uzmeš deo zemlje iz mene, postajem veća.','Every time you take some earth out of me, I grow larger.','Rupa','Hole','Treba ti lopata.','You need a shovel.']
]
export function mysteries(seed:number,en:boolean,level:Level,edition?:number):Puzzle[]{
 let state=(seed^0x7b1931)>>>0
 const pick=(n:number)=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state*n/4294967296)}
 function mix<T>(arr:T[]){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=pick(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 const t=(a:string,b:string)=>en?b:a
 const tier=['easy','medium','hard','nightmare'].indexOf(level),size=3+tier
 const seq=Array.from({length:size},(_,i)=>i)
 function cards(name:string,task:string,data:string,hint:string,items:string[],keys:number[]):Puzzle{
 const perm=mix(items.map((_,i)=>i))
 return {name,task,data,hint,options:perm.map(i=>items[i]),take:keys.length,answer:keys.map(k=>perm.indexOf(k)+1).join('')}
 }
 const r=mix(riddles)
 const voice=cards(t('Glas iz tunela','Tunnel voice'),t('Šta sam ja?','What am I?'),r[0][+en],r[0][4+(+en)],r.slice(0,size+1).map(x=>x[2+(+en)]),[0])
 const icons=mix(['✦','●','▲','■','◆','☂','☀','♞']).slice(0,size)
 const mirror=icons.slice().reverse()
 const wrong=seq.map((i)=>{const a=mirror.slice(),j=(i+1)%size;[a[i],a[j]]=[a[j],a[i]];return a})
 const glass=cards(t('Odraz u prozoru','Window reflection'),t('Nađi odraz niza. Redosled je obrnut, a oblici ostaju isti.','Find the reversed row. The shapes themselves do not change.'),icons.join('  '),t('Kreni od poslednjeg znaka.','Start at the last symbol.'),[mirror,...wrong].map(a=>a.join(' ')),[0])
 const names=mix(['Lana','Vuk','Iva','Ognjen','Mila','Teo','Una','Petar']).slice(0,size)
 const order=cards(t('Nestali snimak','Missing footage'),t('Kamera je sačuvala samo parove. Poređaj putnike od prvog do poslednjeg.','Only pairs survived. Put the passengers in arrival order.'),mix(seq.slice(1).map(i=>pick(2)?names[i-1]+t(' pre ',' before ')+names[i]:names[i]+t(' posle ',' after ')+names[i-1])).join('\n'),t('Prvi je ','First: ')+names[0],names,seq)
 const lockers=mix(['A','B','C','D','E','F']).slice(0,size)
 const target=pick(size)
 const statements=lockers.map((x,i)=>i===0?x+t(' je prazan.',' is empty.'):x+t(' krije ključ.',' holds the key.'))

 const liar=cards(t('Svi lažu','Everyone lies'),t('Ključ je u jednom ormariću. Svaka poruka je laž. U kojem je ključ?','One locker holds a key. Every note is false. Which locker holds it?'),mix(statements).join('\n'),t('Obrni tvrdnju o praznom ormariću.','Reverse the empty locker claim.'),lockers,[0])
 const bags=mix(['☀','☂','♣','✿','◆','☁']).slice(0,size)
 const swaps=Array.from({length:tier+2},()=>{const a=pick(size);return [a,(a+1+pick(size-1))%size]})
 const moved=bags.slice()
 for(const [a,b] of swaps)[moved[a],moved[b]]=[moved[b],moved[a]]
 const luggage=cards(t('Zamena kofera','Baggage shuffle'),t('Zameni kofere na navedenim pozicijama, redom odozgo. Koji znak na kraju stoji na mestu ','Swap bags at the listed positions from top to bottom. Which symbol ends up at position ')+(target+1)+'?',bags.map((x,i)=>(i+1)+'·'+x).join('  ')+'\n'+swaps.map(([a,b])=>(a+1)+' ↔ '+(b+1)).join('\n'),t('Pođi od traženog mesta i prati zamene unazad.','Trace the target position backwards.'),bags,[bags.indexOf(moved[target])])
 const dirs=['↑','→','↓','←'],facing=pick(4),turns=Array.from({length:3+tier*2},()=>pick(3)+1)
 const compass=cards(t('U mraku','In the dark'),t('Prati okrete sleva. ↶ je levo, ↷ desno, a ↺ polukrug. Kuda sada gledaš?','Follow the turns. ↶ means left, ↷ right and ↺ a half turn. Which way are you facing?'),dirs[facing]+'   │   '+turns.map(i=>['','↷','↺','↶'][i]).join(' '),t('Suprotni okreti se poništavaju.','Opposite turns cancel.'),dirs,[turns.reduce((d,j)=>(d+j)%4,facing)])
 const tiles=mix(['☀','☂','●','✦','▲','◆','■']).slice(0,size+1)
 const chain=cards(t('Pocepana karta','Torn ticket'),t('Spoji komade redom. Desni znak mora odgovarati levom znaku sledećeg komada. Bez okretanja.','Order the pieces. Match each right symbol to the next left symbol. Do not flip pieces.'),'',t('Prvi komad počinje znakom ','The first piece starts with ')+tiles[0],seq.map(i=>tiles[i]+' │ '+tiles[i+1]),seq)
 const tracks=mix(['Bor','Lug','Most','Ada','Rt','Vir']).slice(0,size)
 const connections=seq.slice(1).map(i=>tracks[i-1]+' → '+tracks[i])
 const map=cards(t('Karta u jednom smeru','One-way ticket'),t('Poseti svaku stanicu jednom prateći strelice. Dodirni ih redom.','Visit every stop once following the arrows. Tap them in order.'),mix([...connections,tracks[0]+' → '+tracks[size-1],...(size>3?[tracks[1]+' → '+tracks[3]]:[])]).join('\n'),t('Počni na stanici ','Start at ')+tracks[0],tracks,seq)
 const claims=[0,...seq.slice(1,Math.floor((size-1)/2)+1).flatMap(j=>[j,j])]
 const witness=cards(t('Jedan svedok','One witness'),t('Samo jedan iskaz je tačan. Svaki svedok navodi ormarić u kojem je video jedini ključ. Koji ormarić otvaraš?','Exactly one statement is true. Each witness names a locker containing the only key. Which do you open?'),mix(claims).map((j,i)=>names[i]+' → '+lockers[j]).join('\n'),t('Ako se dva iskaza slažu, oba moraju biti lažna.','Matching statements must both be false.'),lockers,[0])
 const hard=tier>=2
 const stages:Puzzle[]=mix([hard?mix([order,chain,map])[0]:mix([voice,liar])[0],mix([luggage,compass])[0],hard?mix([voice,witness,glass])[0]:mix([order,chain,map])[0]])
 const switches={...expert(seed,en,edition!==undefined&&!hard)[2],board:true}
 if(edition===undefined)stages.splice(2,0,hard?switches:glass)
 else stages.splice(0,stages.length,...rotate(edition,seed,en,hard,[order,glass,liar,luggage,compass,chain,map,witness,switches]))
 const route=mix([0,1,2,3])
 const picks=route.map(i=>{const s=stages[i].answer;const last=pick(2);return {digit:last?s.slice(-1):s[0],line:'0'+(i+1)+'  ·  '+(last?t('poslednja','last'):t('prva','first'))}})
 return [...stages,{name:t('Izlazni peron','Exit platform'),task:t('Ispod vidiš brojeve izabranih polja iz svake etape. Za svaki red prepiši prvu ili poslednju cifru odgovarajuće etape. Čitaj odozgo.','Your chosen tile numbers are shown below. For each row copy the first or last digit from that stage. Read top to bottom.'),data:picks.map(p=>p.line).join('\n'),hint:t('Prva cifra je ','First digit: ')+picks[0].digit,answer:picks.map(p=>p.digit).join('')}]
}

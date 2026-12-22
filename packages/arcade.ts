export const groups=['Signali|Signals','Prostor|Space','Istraga|Investigation','Opažanje|Observation']
export const titles=[
 'Noćna depeša|Night dispatch','Radio impulsi|Radio pulses','Koordinate|Coordinates','Klavir|Piano','Semafor|Semaphore','Probušeni list|Punched sheet',
 'Svjetionik|Lighthouse','Skakač|Knight','Laserski hodnik|Laser hall','Sklopljena mapa|Folded map','Otoci|Islands','Skriveni izlaz|Hidden exit',
 'Otisci|Fingerprints','Nijemi svjedok|Silent witness','Rezervacije|Reservations','Porodično stablo|Family tree','Domine|Dominoes','Čuvar tajne|Keeper',
 'Negativ|Negative','Dvostruka ekspozicija|Double exposure','Presavijeni film|Film strip','Neparni pečat|Odd stamp','Nestali prozor|Missing window','Pokidana traka|Broken tape'
]
export function puzzle(id:number,level:number,en=false){
 if(!Number.isInteger(id)||!titles[id]||!Number.isInteger(level)||level<1||level>10)throw Error('invalid puzzle')
 let s=(id+1)*914113+level*130043
 const rand=(n:number)=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return Math.floor(s/4294967296*n)}
 function mix<T>(items:T[]){const a=items.slice();for(let j=a.length-1;j>0;j--){const k=rand(j+1);[a[k],a[j]]=[a[j],a[k]]}return a}
 const range=(n:number)=>Array.from({length:n},(_,i)=>i)
 const t=(a:string,b:string)=>en?b:a
 const size=level<=3?4:level<=7?5:6
 const seq=range(size)
 const marks=mix(['◆','★','●','▲','☂','♣','■','☀','♥']).slice(0,size)
 const letters=mix([...'KLMNPRSTUVZ']).slice(0,size)
 const people=mix(['Vuk','Una','Teo','Iva','Leo','Ana','Mila','Pavle','Lana']).slice(0,size)
 const order=mix(seq)
 const fromLeft=t('Čitaj slijeva nadesno.','Read left to right.')
 function make(task:string,data:string,items:string[],keys:number[],hint:string,cols=0,unordered=false){
 const indices=cols?range(items.length):mix(range(items.length))
 return {task,data,options:indices.map(i=>items[i]),keys:keys.map(k=>indices.indexOf(k)),hint,cols,unordered}
 }
 function signal(tags:string[],out=letters){
 const legend=mix(seq).map(i=>tags[i].replaceAll(' ',' ')+' = '+out[i]).join('   ')
 const shown=order.slice(0,size-1)
 return make(t('Koristi legendu i dodirni znakove poruke redom.','Use the legend and tap the message symbols in order.'),legend+'\n\n'+shown.map(i=>tags[i].replaceAll(' ',' ')).join('   /   '),out,shown,fromLeft+' '+tags[shown[0]]+' → '+out[shown[0]])
 }
 const side=size,all=range(side*side),x=(i:number)=>i%side,y=(i:number)=>Math.floor(i/side)
 const near=(i:number,j:number)=>Math.abs(x(i)-x(j))+Math.abs(y(i)-y(j))===1
 const coord=(i:number)=>'ABCDEF'[x(i)]+(y(i)+1)
 const positions=mix(all),origin=id===7?(7*level+3)%(side*side):positions[0]
 const blank=all.map(()=> '·')
 const gridHint=(i:number)=>t('Jedno traženo polje je ','One target is ')+coord(i)
 switch(id){
 case 0:return signal(marks)
 case 1:return signal(mix(['• —','— •','• •','— —','• — •','— • —','• • —','— — •']).slice(0,size))
 case 2:{
 const keys=positions.slice(0,size)
 return make(t('Kolone su A, B, C… slijeva. Redovi su 1, 2, 3… odozgo. Dodirni koordinate redom.','Columns run A, B, C… from the left. Rows run 1, 2, 3… from the top. Tap in order.'),keys.map(coord).join(' → '),blank,keys,t('A1 je gore lijevo.','A1 is top left.'),side)
 }
 case 3:{
 const notes=['DO','RE','MI','FA','SOL','LA'].slice(0,size)
 const melody=mix(seq)
 const keys=melody.filter(j=>j!==order[0])
 return make(t('Dirka sa × ne radi. Odsviraj melodiju preskačući pokvarenu dirku.','Skip the broken key marked × and play the melody.'),notes.map((v,j)=>v+' '+(j===order[0]?'×':marks[j])).join('   ')+'\n\n'+melody.map(j=>notes[j]).join(' → '),marks,keys,fromLeft+' '+notes[order[0]]+' = ×')
 }
 case 4:return signal(mix(['← ↑','↑ →','← ↓','↓ ↑','↓ ←','↓ →','↑ ↓','→ ↑']).slice(0,size),marks)
 case 5:{
 const holes=positions.slice(0,size).sort((a,b)=>a-b)
 const mat=all.map(i=>holes.includes(i)?letters[holes.indexOf(i)]:letters[rand(size)])
 const stencil=seq.map(j=>mat.slice(j*size,j*size+size).join(' ')).join('\n')
 return make(t('Ispod maske je ovaj list. Otvori na maski označeni su sa ○. Dodirni samo slova koja se vide, red po red.','This sheet sits under the mask. Holes are ○. Tap visible letters in reading order.'),stencil+'\n\n'+seq.map(j=>seq.map(i=>holes.includes(j*size+i)?'○':'■').join(' ')).join('\n'),letters,seq,t('Prvi otvor: ','First hole: ')+coord(holes[0]))
 }
 case 6:{
 const walls=positions.slice(1,1+size).filter(i=>!near(i,origin))
 const keys:number[]=[]
 for(const step of [-1,1,-side,side])for(let j=origin+step;all.includes(j)&&near(j,j-step)&&!walls.includes(j);j+=step)keys.push(j)
 return make(t('Označi sva polja do kojih dopire svjetlost ☀. Svijetli pravo u četiri smjera. Zid ■ zaustavlja svjetlost. Izostavi izvor i zidove.','Mark every cell lit by ☀ in four straight directions. Walls ■ block light. Exclude walls and source.'),'',all.map(i=>i===origin?'☀':walls.includes(i)?'■':'·'),keys,gridHint(keys[0]),side,true)
 }
 case 7:{
 const keys=all.filter(i=>Math.abs((x(i)-x(origin))*(y(i)-y(origin)))===2)
 return make(t('Na koja sve polja skakač može stići jednim potezom?','Mark every square reachable by the knight in one move.'),'',all.map(i=>i===origin?'♞':'·'),keys,t('Dva polja pravo, jedno u stranu.','Two squares straight, one sideways.'),side,true)
 }
 case 8:{
 let j=rand(side)*side,dir=1
 const start=j
 const cells=blank.slice(),seen=new Set<number>()
 for(const i of positions.slice(0,size*2))cells[i]=rand(2)?'╱':'╲'
 while(!seen.has(j*100+dir)){
 seen.add(j*100+dir)
 if(cells[j]==='╱')dir=dir===1?-side:dir===-1?side:dir===side?-1:1
 else if(cells[j]==='╲')dir=dir===1?side:dir===-1?-side:dir===side?1:-1
 if(!all.includes(j+dir)||!near(j,j+dir))break
 j+=dir
 }
 return make(t('Zrak ulazi slijeva → u red ','A ray enters from the left → into row ')+(y(start)+1)+t(' (broji odozgo). Kosa ogledala ga skreću. Dodirni posljednje polje prije izlaza.',' (from top). Mirrors turn the beam. Tap its last square before exit.'),'',cells,[j],t('Kad ideš →, ╱ skreće gore, a ╲ dolje.','Moving →, ╱ turns up and ╲ down.'),side)
 }
 case 9:{
 const a=rand(2),b=level>4
 const keys=all.filter(i=>(x(i)===x(origin)||((b||a===0)&&x(i)===side-1-x(origin)))&&(y(i)===y(origin)||((b||a===1)&&y(i)===side-1-y(origin))))
 return make(t('List je presavijen ','Fold the sheet ')+(b?t('po obje središnje ose','along both centre lines'):a?t('po vodoravnoj sredini','along the horizontal centre'):t('po uspravnoj sredini','along the vertical centre'))+t('. Rupa ● prolazi kroz sve slojeve. Označi sve rupe na otvorenom listu, uključujući ●.','. The punch ● goes through every layer. Mark all holes when unfolded, including ●.'),'',all.map(i=>i===origin?'●':'·'),keys,t('Preslikaj tačku kao u ogledalu.','Reflect the point across each fold.'),side,true)
 }
 case 10:{
 const land=[origin,positions.find(i=>near(origin,i))!]
 for(let j=1;j<size;j++)land.push(mix(all.filter(i=>!land.includes(i)&&land.some(k=>near(i,k))))[0])
 const islands=positions.filter(i=>!land.includes(i)&&!land.some(j=>near(i,j))).slice(0,size)
 return make(t('Označi cijelo ostrvo na kojem je zvijezda ★. Kopno ■ se spaja preko stranica, nikad dijagonalno. Uključi zvijezdu.','Mark the entire island containing ★, including the star. Land ■ connects by sides only.'),'',all.map(i=>i===origin?'★':land.includes(i)||islands.includes(i)?'■':'·'),land,t('Tačke su voda.','Dots are water.'),side,true)
 }
 case 11:{
 const walk=[origin]
 for(let j=0;j<size+2;j++){
 const next=mix(all.filter(i=>near(i,walk.at(-1)!)&&!walk.includes(i)))[0]
 if(next===undefined)break
 walk.push(next)
 }
 return make(t('Prati strelice od ★. Izaberi samo završno polje.','Follow the arrows from ★. Select only the final cell.'),walk.slice(1).map((i,j)=>i-walk[j]===1?'→':i-walk[j]===-1?'←':i>walk[j]?'↓':'↑').join('  '),all.map(i=>i===origin?'★':'·'),[walk.at(-1)!],gridHint(walk[1]).replace('traženo','usputno').replace('target','intermediate'),side)
 }
 case 12:{
 const prints=seq.map(j=>seq.map(k=>marks[(k+j)%size]))
 const target=order[0],slots=mix(seq).slice(0,2)
 return make(t('Samo dva mjesta na otisku su čitljiva. Koji uzorak odgovara?','Only two positions are legible. Which print matches?'),seq.map(k=>slots.includes(k)?prints[target][k]:'?').join(' '),prints.map(a=>a.join(' ')),[target],t('Poredi iste pozicije.','Compare corresponding positions.'))
 }
 case 13:{
 const who=order[0],other=order[1]
 const lines=seq.filter(i=>i!==who).map(i=>people[i]+' → '+people[i===other?who:other])
 return make(t('Svaka strelica vodi od svjedoka do osobe koju optužuje. Samo jedna osoba nije dala iskaz. Ko?','Each arrow points from a witness to the person they accuse. Who never testified?'),mix(lines).join('\n'),people,[who],t('Gledaj samo lijevu kolonu.','Look only at the left column.'))
 }
 case 14:{
 const occupants=seq.slice()
 const swaps=range(1+Math.floor(level/3)).map(j=>{
 const a=order[j],b=order[j+1]
 const ax=occupants.indexOf(a),bx=occupants.indexOf(b)
 ;[occupants[ax],occupants[bx]]=[b,a]
 return people[a]+' ↔ '+people[b]
 })
 const target=order[0]
 const cards=seq.map(i=>people[i]+' · '+marks[i])
 return make(t('Svako ima svoj znak. Putnici mijenjaju mjesta redom odozgo. Ko sada ima traženi znak?','Each seat has a symbol. Apply the seat swaps from top to bottom. Who now has the target symbol?'),mix(cards).join('\n')+'\n\n'+swaps.join('\n')+'\n?   →   '+marks[target],people,[occupants[target]],t('Znak ostaje na mjestu.','Symbols stay with seats.'))
 }
 case 15:{
 const lines=seq.slice(1).map(i=>people[i-1]+' → '+people[i])
 const j=rand(size-2)
 return make(t('Strelica vodi od roditelja do djeteta. Ko je roditelj roditelja osobe ','Arrows lead from parent to child. Who is the grandparent of ')+people[j+2]+'?',mix(lines).join('\n'),people,[j],t('Prati dvije strelice unazad.','Go backwards two arrows.'))
 }
 case 16:{
 const chain=marks.concat('✿')
 const broken=1+rand(size-2)
 const line=seq.map(i=>i===broken?'[ ? ]':chain[i]+'│'+chain[i+1])
 const options=seq.map(i=>chain[i]+'│'+chain[i+1])
 return make(t('Dodirni domino koji popunjava prazninu. Znakovi na dodiru moraju biti isti. Nema okretanja.','Choose the missing domino. Touching ends must match. No flipping.'),line.join('  '),options,[broken],t('Pogledaj oba susjeda.','Check both neighbours.'))
 }
 case 17:{
 const forbidden=mix(seq).slice(1)
 const keep=seq.find(i=>!forbidden.includes(i))!
 const edges=seq.map(i=>people[i]+' → '+marks[i])
 return make(t('Svako čuva jedan predmet. Svi prikazani ispod crte su vraćeni. Ko još čuva predmet?','Everyone guards one item. All items below the line were returned. Who still holds one?'),mix(edges).join('\n')+'\n─────\n'+forbidden.map(i=>marks[i]).join(' '),people,[keep],t('Pronađi znak koji nedostaje.','Identify the missing symbol.'))
 }
 case 18:{
 const bits=seq.map(()=>rand(2))
 const rows=seq.map(j=>bits.map((b,i)=>i===j&&j!==0?b:1-b))
 const print=(a:number[])=>a.map(b=>b?'●':'○').join(' ')
 return make(t('Na negativu svaki pun krug postaje prazan i obrnuto. Izaberi negativ.','Every solid circle becomes hollow and vice versa. Select the negative.'),print(bits),rows.map(print),[0],t('Nijedan krug ne ostaje isti.','Every circle must change.'))
 }
 case 19:{
 const a=positions.slice(0,size),b=positions.slice(size-2,size*2)
 const board=(list:number[])=>seq.map(r=>seq.map(c=>list.includes(r*size+c)?'■':'·').join(' ')).join('\n')
 return make(t('Preklopi snimke bez okretanja. Označi na praznoj tabli sva polja koja su crna na oba snimka.','Overlay the two frames. Mark every square black in both.'),board(a)+'\n──────\n'+board(b),blank,a.filter(i=>b.includes(i)),gridHint(b[0]),side,true)
 }
 case 20:{
 const row=marks.slice(),cut=1+rand(size-2)
 const answer=row.slice(0,cut).concat(row.slice(cut).reverse())
 const rows=seq.map(j=>{
 const copy=answer.slice()
 if(j)[copy[j],copy[j-1]]=[copy[j-1],copy[j]]
 return copy.join(' ')
 })
 return make(t('Dio filma desno od reza │ prikazan je unazad. Koji je pravi redoslijed?','The film after the cut │ is backwards. Which is the original sequence?'),row.slice(0,cut).join(' ')+' │ '+row.slice(cut).join(' '),rows,[0],t('Lijevi dio ostaje isti.','The left section stays unchanged.'))
 }
 case 21:{
 const odd=order[0]
 const rows=seq.map(j=>{
 const row=marks.slice(j).concat(marks.slice(0,j))
 if(j===odd)row[1]=row[0]
 return row.join(' ')
 })
 return make(t('Svi pečati osim jednog sadrže iste znakove različitim redom. Pronađi uljeza.','All stamps but one have the same symbols in different orders. Find the odd one.'),'',rows,[odd],t('Traži ponovljen znak.','Look for a repeated symbol.'))
 }
 case 22:{
 const row=rand(side),col=rand(side)
 const keys=all.filter(i=>y(i)===row||x(i)===col)
 for(let j=0;j<side-2;j++){
 const a=(row+j+1)%side,b=(col+j+1)%side
 keys.push(a*side+b)
 }
 return make(t('Ugasili su se cijeli red i cijela kolona, uz nekoliko pojedinačnih polja. Dodirni njihovo ukrštanje.','A whole row, column and a few isolated lights went dark. Tap the intersection.'),'',all.map(i=>keys.includes(i)?'○':'●'),[row*side+col],t('○ je ugašeno.','○ is dark.'),side)
 }
 default:{
 const slices=seq.map(j=>marks.slice(j).concat(marks.slice(0,j)).slice(0,3).join(' '))
 return make(t('U svakom kadru traka klizi jedno mjesto ulijevo. Složi kadrove redom od prikazanog.','The strip moves one place left per frame. Arrange the frames starting with the one shown.'),slices[0],slices,seq,t('Zadnja dva znaka prelaze na početak sljedećeg kadra.','The last two symbols start the next frame.'))
 }
 }
}
export function matches(p:ReturnType<typeof puzzle>,chosen:number[]){
 return chosen.length===p.keys.length&&new Set(chosen).size===chosen.length&&chosen.every((j,i)=>p.unordered?p.keys.includes(j):p.keys[i]===j)
}

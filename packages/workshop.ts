export const games=[
 ['Vodovod|Waterworks','Okreći cijevi dok voda iz gornjeg lijevog ugla ne stigne do svih polja. Svaki kraj mora imati spoj.|Turn pipes until water from the top left reaches every cell. Connect every pipe end.'],
 ['Teretni lift|Freight lift','Pomjeri susjednu pločicu u prazninu. Složi brojeve po redovima od 1, s prazninom na kraju.|Slide a neighbouring tile into the gap. Sort numbers from 1 in reading order, leaving the gap last.'],
 ['Zupčanici|Gears','Pritisni gornji lijevi ugao bloka 2 × 2 da ga okreneš udesno. Složi brojeve od 1 po redovima.|Press the top left of a 2 × 2 block to rotate it clockwise. Sort the numbers from 1 in reading order.'],
 ['Pokretne trake|Conveyors','Strelicama pomjeraj cijeli red udesno ili kolonu dolje. Posljednja pločica prelazi na početak. Složi brojeve po redovima.|Shift a row right or a column down with the arrows. Tiles wrap around. Sort numbers in reading order.'],
 ['Pomračenje|Eclipse','Pretvori sve mjesece u sunca. Dodir mijenja izabrano polje i četiri dijagonalna susjeda.|Turn every moon into a sun. A tap flips that cell and its four diagonal neighbours.'],
 ['Posljednji skok|Last jump','Odaberi kuglicu i prazno polje dva mjesta dalje u istom redu ili koloni. Preskočena kuglica nestaje. Ostavi samo jednu.|Select a marble and an empty spot two cells away in the same row or column. The jumped marble disappears. Leave just one.']
]
export type Game={kind:number,n:number,initial:number[],solution:number[]}
const indices=(n:number)=>Array.from({length:n},(_,i)=>i)
const dist=(a:number,b:number,n:number)=>Math.abs(a%n-b%n)+Math.abs(Math.floor(a/n)-Math.floor(b/n))
const step=(i:number,d:number,n:number)=>i+[-n,1,n,-1][d]
export function wet(board:number[],n:number){
 const marked=new Set([0])
 for(const i of marked)for(let d=0;d<4;d++){
 const j=step(i,d,n)
 if(dist(i,j,n)===1&&(board[i]&(1<<d))&&(board[j]&(1<<((d+2)%4))))marked.add(j)
 }
 return marked
}
export function cleared({kind,n}:Game,b:number[]){
 if(kind===0)return wet(b,n).size===b.length // a tree has exactly n²−1 connections
 if(kind===5)return b.filter(Boolean).length===1
 return b.every((x,i)=>x===(kind===4?1:i))
}
export function move({kind,n}:Game,b:number[],k:number){
 const a=b.slice(),x=k%n,y=Math.floor(k/n)
 if(!Number.isInteger(k)||k<0||k>=(kind===5?b.length*b.length:kind===3?2*n:b.length))return b
 switch(kind){
 case 0:a[k]=((b[k]<<1)&15)|(b[k]>>3);break
 case 1:{
 const gap=b.indexOf(b.length-1)
 if(dist(gap,k,n)!==1)return b
 a[gap]=b[k];a[k]=b.length-1;break
 }
 case 2:
 if(x===n-1||y===n-1)return b
 a[k]=b[k+n];a[k+1]=b[k];a[k+n+1]=b[k+1];a[k+n]=b[k+n+1];break
 case 3:
 for(let j=0;j<n;j++){
 const prev=(j+n-1)%n
 if(k<n)a[j*n+k]=b[prev*n+k]
 else a[(k-n)*n+j]=b[(k-n)*n+prev]
 }
 break
 case 4:
 for(let i=0;i<b.length;i++)if(i===k||Math.abs(i%n-x)===1&&Math.abs(Math.floor(i/n)-y)===1)a[i]=1-b[i]
 break
 case 5:{
 const from=Math.floor(k/b.length),to=k%b.length,mid=(from+to)/2
 if(!b[from]||b[to]||!b[mid]||dist(from,to,n)!==2||(from%n!==to%n&&Math.floor(from/n)!==Math.floor(to/n)))return b
 a[from]=a[mid]=0;a[to]=1;break
 }
 }
 return a
}
export function workshop(kind:number,level:number):Game{
 if(!games[kind]||!Number.isInteger(level)||level<1||level>10)throw Error('Bad level')
 let s=91413*(level+1)+kind*71237
 const pick=(count:number)=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(s*count/4294967296)}
 const n=kind===5?5:kind===1?3:level<5?3:level<9?4:5
 const cells=indices(n*n)
 const g:Game={kind,n,initial:[],solution:[]}
 for(let attempt=0;attempt<100;attempt++){
 let b=cells.slice()
 const path:number[]=[]
 if(kind===0){
 b.fill(0)
 const tree=[pick(b.length)]
 while(tree.length<b.length){
 const edges=tree.flatMap(i=>indices(4).map(d=>({i,d,j:step(i,d,n)}))).filter(({i,j})=>j>=0&&j<b.length&&dist(i,j,n)===1&&!tree.includes(j))
 const {i,j,d}=edges[pick(edges.length)]
 b[i]|=1<<d;b[j]|=1<<((d+2)%4);tree.push(j)
 }
 for(const i of cells){
 const turns=pick(b[i]===5||b[i]===10?2:b[i]===15?1:4)
 if(!turns)continue
 for(let j=0;j<turns;j++)b=move(g,b,i)
 for(let j=turns;j<(b[i]===5||b[i]===10?2:4);j++)path.push(i)
 }
 }else if(kind===5){
 b.fill(0);b[pick(b.length)]=1
 for(let count=0;count<level+2;count++){
 const choices=cells.flatMap(to=>cells.filter(from=>b[to]&&!b[from]&&b[(from+to)/2]===0&&dist(from,to,n)===2&&(from%n===to%n||Math.floor(from/n)===Math.floor(to/n))).map(from=>({from,to})))
 if(!choices.length)break
 const {from,to}=choices[pick(choices.length)]
 b[to]=0;b[from]=b[(from+to)/2]=1;path.unshift(from*b.length+to)
 }
 if(path.length!==level+2)continue
 }else{
 if(kind===4)b.fill(1)
 let prev=-1
 const seen=new Set([b.join(',')])
 for(let step=0;step<(kind===1?3+level*2:kind===4?level+1:level+1);step++){
 const gap=b.indexOf(b.length-1)
 const possible=(kind===3?indices(2*n):cells).filter(i=>i!==prev&&move(g,b,i)!==b&&!seen.has(move(g,b,i).join(',')))
 if(!possible.length)break
 const i=possible[pick(possible.length)]
 // Scramble counterclockwise so the next move is a single clockwise turn.
 for(let r=0;r<(kind===2?3:kind===3?n-1:1);r++)b=move(g,b,i)
 seen.add(b.join(','));path.unshift(kind===1?gap:i);prev=kind===1?gap:i
 }
 if(path.length<(kind===1?3+level*2:level+1))continue
 }
 if(cleared(g,b))continue
 g.initial=b;g.solution=path
 return g
 }
 throw Error('No layout')
}

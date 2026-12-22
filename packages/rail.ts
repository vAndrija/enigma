export const cells=Array.from({length:25},(_,i)=>i)
export function connected(a:number,b:number){
 return Math.abs(a%5-b%5)+Math.abs(Math.floor(a/5)-Math.floor(b/5))===1
}
const adjacent=cells.map(i=>cells.filter(j=>connected(i,j)))
const paths:number[][]=[]
function visit(path:number[],used:number){
 const end=path.at(-1)!
 if(end===24){if(path.length===25)paths.push(path.slice());return}
 for(const j of adjacent[end])if(!(used&(1<<j))){
 path.push(j);visit(path,used|(1<<j));path.pop()
 }
}
visit([0],1)
export function fits(route:number[],stops:number[]){
 return stops.every((v,i)=>!i||route.indexOf(stops[i-1])<route.indexOf(v))
}
export function rail(date:string){
 const day=Math.floor(Date.parse(date)/86400000)
 const solution=paths[(day*37)%paths.length]
 let pool=paths, stops=[0,24]
 const ordered=(v:number[])=>solution.filter(i=>v.includes(i))
 // A pair of stations with different relative order distinguishes any two paths.
 while(pool.length>1||stops.length<6){
 let best=Infinity,chosen=stops
 for(const i of cells)if(!stops.includes(i)){
 const candidate=ordered([...stops,i])
 const count=pool.filter(p=>fits(p,candidate)).length
 if(count<best){best=count;chosen=candidate}
 }
 stops=chosen
 pool=pool.filter(p=>fits(p,stops))
 }
 return {stops,solution,count:pool.length}
}
export function valid(path:number[],stops:number[]){
 return path[0]===0&&new Set(path).size===path.length&&path.every((v,i)=>cells.includes(v)&&(!i||connected(v,path[i-1]))&&(v!==24||i===24))&&path.filter(i=>stops.includes(i)).every((v,i)=>v===stops[i])
}

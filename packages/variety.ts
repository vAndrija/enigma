import {schedule} from './rotation.ts'
export function signature(edition:number,hard:boolean){
 const story=(edition+(hard?251:0))%500
 return [...schedule(edition,hard),story%5===0?33:34+Math.floor(story/5)%5*4+story%5-1,100+story]
}
// Recent games count more than older ones, repeated stories cost extra.
export function chooseRound(history:number[][][],hard:boolean,random:Uint32Array){
 const weights=new Map<number,number>()
 for(const player of history)player.forEach((round,i)=>{
 for(const id of round)weights.set(id,(weights.get(id)||0)+(id>=100?1000:1)*2**(7-i))
 })
 let best=0,min=Infinity
 for(const value of random){
 const edition=value%60500
 const cost=signature(edition,hard).reduce((sum,id)=>sum+(weights.get(id)||0),0)
 if(cost<min){best=edition;min=cost}
 if(!cost)break
 }
 return best
}

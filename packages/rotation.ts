import {randomSource,textCase} from './cases500.ts'
import {puzzle,titles} from './arcade.ts'
import type {Puzzle} from './mysteries.ts'

// The December 23 edition stays unchanged for everyone who has already played.
export function editionFor(date:string){
 const day=(Date.parse(date)-Date.UTC(2026,11,24))/86400000
 return day>=0?day:undefined
}
// Three independent wheels. Each 11-day block cover all 33 non-story games.
// Separate related signals and distribute the grids across dates.
const wheels=[
 [0,12,18,1,23,26,21,4,20,25,16],
 [2,7,5,9,6,22,8,10,19,11,32],
 [13,24,14,15,27,28,29,17,30,31,3]
]
export function schedule(day:number,hard:boolean){
 const offset=hard?6:0
 // Advance the second and third wheels by one extra slot every one/two blocks.
 // The grouping changes each block, with at least ten days between repeats.
 const steps=[day,day+Math.floor(day/11),day+Math.floor(day/22)]
 return wheels.map((wheel,i)=>wheel[(steps[i]*[1,3,7][i]+offset)%11])
}
export function rotate(edition:number,seed:number,en:boolean,hard:boolean,original:Puzzle[]){
 const {mix}=randomSource(seed^0x5a3f)
 const ids=schedule(edition,hard)
 const chosen=ids.map(id=>{
 if(id>=24)return original[id-24]
 const p=puzzle(id,hard?9:2,en,seed)
 const ids=p.keys.map(i=>i+1)
 if(p.unordered)ids.sort((a,b)=>a-b)
 const answer=ids.map(i=>String(i).padStart(p.cols?2:1,'0')).join('')
 return {name:titles[id].split('|')[+en],data:p.data,task:p.task,hint:p.hint,options:p.options,cols:p.cols,unordered:p.unordered,take:answer.length,answer}
 })
 return mix([textCase((edition+(hard?251:0))%500,en,hard,seed),...chosen])
}

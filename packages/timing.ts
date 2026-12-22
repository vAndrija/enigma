import type {Level} from './levels.ts'
const scale={easy:1,medium:1.5,hard:2,nightmare:3}
export const bands=(level:Level)=>[1,2,3,5,10,15].map((minutes,i)=>({limit:minutes*60000*scale[level],points:[500,400,300,200,100,50][i]}))
export function bonus(level:Level,ms:number){
 return ms>=0?bands(level).find(b=>ms<=b.limit)?.points??0:0
}

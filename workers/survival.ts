import {stages} from '../packages/engine.ts'
import type {Level} from '../packages/levels.ts'

export type Fighter={hp?:number,at?:number,correct?:boolean,loss?:number,eliminated?:number,out?:boolean,id:string,name:string}
export type Race={round:number,until:number,first?:number,break?:boolean,done?:boolean,answer?:string}
type Room={race?:Race,seats:Fighter[],seed:number,edition?:number,level?:Level,phase?:string}
const active=(s:Fighter)=>!s.out&&!!s.hp
function startRound(room:Room,round:number,now:number){
 room.race={round,until:now+(room.level==='hard'?60000:45000)}
 for(const s of room.seats){
 if(round===1)s.hp=1000
 delete s.at;delete s.correct;delete s.loss
 }
}
export function launch(room:Room){startRound(room,1,Date.now())}
function puzzle(room:Room,en=false){
 const i=room.race!.round-1,batch=Math.floor(i/4)
 return stages((room.seed+batch*7919)>>>0,en,room.level!,true,(room.edition!+batch*101)%60500)[i%4]
}
function settle(room:Room,now:number){
 const r=room.race!,players=room.seats.filter(active)
 r.answer=puzzle(room).answer
 for(const s of players){
 const delay=s.correct?Math.max(0,s.at!-r.first!):0
 const base=s.correct?(delay?40+Math.ceil(delay/100):0):s.at?240:200
 s.loss=Math.min(s.hp!,Math.round(base*(1+(r.round-1)*.25)))
 s.hp=s.hp!-s.loss
 if(!s.hp)s.eliminated=r.round
 }
 r.done=players.filter(active).length<=1
 r.break=true;r.until=now+4500
}
export function play(room:Room,me:Fighter,action:string,rev:number,value:string){
 const now=Date.now(),r=room.race!
 if(r.done)return {write:false}
 if(action==='leave'&&active(me)){
 me.out=true;me.hp=0;me.eliminated=r.round
 if(room.seats.filter(active).length<=1){r.done=true;r.break=true}
 else if(!r.break&&room.seats.filter(active).every(s=>s.at))settle(room,now)
 return {write:true,notify:true,left:true}
 }
 if(now>=r.until){
 if(r.break)startRound(room,r.round+1,now)
 else settle(room,now)
 return {write:true,notify:true}
 }
 if(action!=='answer'||r.break||r.round!==rev||me.at||!active(me))return {write:false}
 if(typeof value!=='string'||!/^\d{1,24}$/.test(value))return {invalid:true}
 me.at=now;me.correct=puzzle(room).answer===value
 const first=me.correct&&r.first===undefined
 if(first){r.first=now;r.until=Math.min(r.until,now+10000)}
 const pending=room.seats.filter(s=>active(s)&&!s.at).length
 if(!pending)settle(room,now)
 return {write:true,notify:first||!pending}
}
export function screen(room:Room,me:Fighter,en:boolean){
 const r=room.race!,serverNow=Date.now()
 const show=!r.break&&!me.at&&active(me)
 const task=show?puzzle(room,en):undefined
 const p=task&&{name:task.name,task:task.task,options:task.options,take:task.take,cols:task.cols,unordered:task.unordered,board:task.board,data:task.data}
 return {serverNow,race:r,run:p?{p,rev:r.round,step:r.round,started:r.round,serverNow,past:[]}:null,
 seats:room.seats.map(s=>({name:s.name,me:s===me,hp:s.hp,out:s.out,loss:s.loss,eliminated:s.eliminated,
 answered:!!s.at,correct:r.break||s===me?s.correct:undefined,first:r.first!==undefined&&s.at===r.first&&s.correct}))}
}

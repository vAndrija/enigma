export type Activity={game:string,score:number|null,finished:number,clean:number}
export function career(rows:Activity[],date:string){
 const xp=rows.reduce((n,r)=>n+(r.score??100),0)
 const dates=new Set(rows.map(r=>r.game.replace(/^(expert|medium|nightmare)-/,'')))
 const days=Array.from({length:366},(_,i)=>new Date(Date.parse(date)-86400000*i).toISOString().slice(0,10))
 let streak=0
 for (const d of days.slice(dates.has(date)?0:1)){if(!dates.has(d))break;streak++}
 const daily=rows.filter(r=>r.score!==null)
 const clues=rows.filter(r=>r.game.startsWith('case-')).length
 const perfect=daily.filter(r=>r.score===1000).length
 const badges=[!!rows.length,perfect>0,streak>=3,clues>=7,daily.filter(r=>r.clean).length>=10,rows.some(r=>r.game.endsWith(':0')),rows.some(r=>r.game.startsWith('file-')),rows.some(r=>r.game.startsWith('duo-'))]
 return {xp,level:Math.floor(xp/1000)+1,streak,clues,perfect,badges,days:days.slice(0,28).reverse().map(d=>({date:d,played:dates.has(d)})),completed:daily.length,history:rows.slice(0,8).map(r=>({game:r.game,score:r.score??100}))}
}

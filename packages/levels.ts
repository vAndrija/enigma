export const levels=['easy','hard'] as const
export type Level=typeof levels[number]|'medium'|'nightmare'
export function levelOf(level:unknown,hard:boolean):Level{
 if(level==='easy'||level==='medium')return 'easy'
 if(level==='hard'||level==='nightmare')return 'hard'
 return hard?'hard':'easy'
}
export const prefix=(l:Level)=>l==='easy'?'':l==='hard'?'expert-':l+'-'
export const label=(l:Level,en=true)=>!en?({easy:'Lako',medium:'Srednje',hard:'Teško',nightmare:'Košmar'})[l]:l[0].toUpperCase()+l.slice(1)

export const levels=['easy','medium','hard','nightmare'] as const
export type Level=typeof levels[number]
export function levelOf(level:unknown,hard:boolean):Level{
 return levels.includes(level as Level)?level as Level:hard?'hard':'easy'
}
export const prefix=(l:Level)=>l==='easy'?'':l==='hard'?'expert-':l+'-'
export const label=(l:Level,en=true)=>!en?({easy:'Lako',medium:'Srednje',hard:'Teško',nightmare:'Košmar'})[l]:l[0].toUpperCase()+l.slice(1)

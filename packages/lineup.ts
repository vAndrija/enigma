export const modes:Record<string,string>={train:'Noćni voz',studio:'ENIGMA OS',duo:'Most kroz vreme',month:'Šesti vagon',night:'Noćna linija',sprint:'Lažna karta',party:'Saboter',relay:'Protokol 17',lab:'Poligon',cup:'Nedeljni turnir',news:'Kratke istrage',duel:'Sa društvom'}
export function dates(today:string){
 return Array.from({length:30},(_,i)=>new Date(Date.parse(today)+(i+1)*86400000).toISOString().slice(0,10))
}
export function modeFor(date:string){
 const list=Object.keys(modes)
 return list[Math.floor(Date.parse(date)/86400000)%list.length]
}

import React,{memo} from 'react'
export const Lake=memo(function Lake({signal}:{signal:boolean}){
 const rows=Array.from({length:76},(_,i)=>i)
 return <svg className="lake" aria-hidden="true" viewBox="0 0 900 690" preserveAspectRatio="xMidYMid slice">
 <defs>
 <linearGradient id="skyLake" x2="0" y2="1">
 <stop stopColor="#0a112e"/><stop offset=".21" stopColor={signal?'#694896':'#235079'}/><stop offset=".31" stopColor={signal?'#ea949c':'#80cdd1'}/><stop offset=".32" stopColor="#25627e"/><stop offset=".68" stopColor="#113759"/><stop offset="1" stopColor="#061c36"/>
 </linearGradient>
 <radialGradient id="moonLake"><stop stopColor="#fff4b7" stopOpacity=".75"/><stop offset=".4" stopColor="#fff7cf" stopOpacity=".32"/><stop offset="1" stopColor="#fff9cc" stopOpacity="0"/></radialGradient>
 <path id="reedLake" d="M0 0Q-8-66-34-92Q-15-82-6-45Q-9-100 8-123Q-1-61 1-30Q14-92 33-91Q12-58 0 0"/>
 <path id="firLake" d="M0 0L-9 29L-4 27L-16 46L-8 42L-20 63L-10 60L-24 80L-2 77V94H2V77L25 80L10 59L21 63L8 42L16 46L4 27L10 29Z"/>
 </defs>
 <rect width="900" height="690" fill="url(#skyLake)"/>
 {rows.map(i=><circle key={i} fill="#eefcff" r={i%5===0?1.4:.7} opacity={.38+i%4*.15} cx={i*179%900} cy={i*i*7%180}/>)}
 <circle cx="630" cy="103" r="118" fill="url(#moonLake)"/><circle cx="630" cy="103" r="47" fill="#fff1c3"/>
 <path d="M0 162L174 81 255 167 336 133 403 182 528 126 554 151 685 86 747 120 900 52V220H0Z" fill="#394c75"/>
 <path d="M0 86L176 167 267 148 439 201 680 144 724 156 900 90V221H0Z" fill="#1c385a"/>
 <path d="M0 202Q116 180 271 205T635 202T900 190V224H0Z" fill="#0f2947"/>
 {rows.map(i=><use key={i} href="#firLake" fill="#0f2947" transform={'translate('+i*12+' '+(205-(.5+.4*Math.cos(i/7)+i%3*.1)*67)+') scale('+(.5+.4*Math.cos(i/7)+i%3*.1)+')'}/>)}
 <path d="M0 225H900" stroke="#b9ffff" strokeWidth="2" opacity=".42"/>
 <g className="moonWake">{rows.map(i=><path key={i} stroke="#fff3bc" opacity={.48-i*.006} strokeWidth={1+i%4} strokeLinecap="round" d={'M'+(615+Math.sin(i*29)*(12+i))+' '+(229+i*5)+'h'+(12+i*19%48)}/>)}</g>
 {rows.map(i=><path key={i} stroke="#a7efff" opacity=".12" strokeWidth="2" d={'M'+(i*137%900)+' '+(236+i*57%440)+'h'+(10+i*7%89)}/>)}
 {[0,1].map(side=><g key={side} transform={side?'translate(900 0) scale(-1 1)':''} fill="#07172c">
 {rows.slice(0,8).map(i=><use key={i} href="#firLake" transform={'translate('+i*29+' '+(i*27-94)+') scale('+(4.8-i*.39)+')'}/>)}
 <path d="M0 151Q80 203 252 241Q111 265 0 292ZM0 520Q118 598 272 640L400 690H0Z"/>
 {rows.slice(0,16).map(i=><use key={i} href="#reedLake" transform={'translate('+i*19+' '+(594+i*8)+') scale('+(1.35-i*.045)+')'}/>)}</g>)}
 {rows.slice(0,32).map(i=><circle key={i} className="wildLight" cx={i*173%900} cy={245+i*71%400} r={1+i%3} fill="#dbff95" style={{animationDelay:-i*.61+'s'}}/>)}
 </svg>
})
export function Pad({i}:{i:number}){
 return <svg viewBox="0 0 90 90" className="padLeaf" aria-hidden="true">
 <ellipse cx="45" cy="54" rx="42" ry="33" fill="#041729" opacity=".66"/>
 <g transform={'rotate('+(i*127%360)+' 45 45)'}>
 <path d="M46 46L61 10A39 39 0 1 1 44 6Z" fill="currentColor" stroke="#9ff4c2" strokeOpacity=".44" strokeWidth="1.6"/>
 {[0,1,2,3,4,5,6].map(j=><path key={j} transform={'rotate('+(j*45+33)+' 45 45)'} d="M45 45Q42 30 45 12M44 27l-7-7" stroke="#d3ffe6" strokeOpacity=".18" fill="none" strokeWidth="1.45"/>)}
 </g><ellipse cx="25" cy="33" rx="3" ry="2" fill="#d2fffe" opacity=".5"/>
 </svg>
}
export function Firefly(){
 return <svg aria-hidden="true" className="firefly" viewBox="0 0 60 60">
 <path d="M29 21Q28 10 22 9M31 21Q32 10 38 9" fill="none" stroke="#fffbc0" strokeWidth="2"/>
 <ellipse cx="30" cy="35" rx="9" ry="15" fill="#5d481f"/><ellipse cx="30" cy="41" rx="8" ry="10" fill="#fffb87"/>
 <g fill="#fcfff5" stroke="#bee6cf" opacity=".92"><g className="wingL"><ellipse cx="18" cy="32" rx="8" ry="14" transform="rotate(40 18 32)"/></g><g className="wingR"><ellipse cx="42" cy="32" rx="8" ry="14" transform="rotate(-40 42 32)"/></g></g>
 <circle cx="30" cy="21" r="8" fill="#263143"/><path d="M27 20v1m6-1v1" stroke="white" strokeWidth="2" strokeLinecap="round"/>
 </svg>
}

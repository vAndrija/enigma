import React,{useMemo,useState} from 'react'
import {games,workshop,move,cleared,wet} from '../packages/workshop'
import {feedback} from './feedback'
export function Workshop({kind,level,en,finish,next,back}:{kind:number,level:number,en:boolean,finish:()=>void,next:()=>void,back:()=>void}){
 const t=(a:string,b:string)=>en?b:a
 const game=useMemo(()=>workshop(kind,level),[kind,level])
 const {n,initial,solution}=game
 const [past,P]=useState<{board:number[],key:number}[]>([]),[from,F]=useState(-1),[notice,M]=useState(''),[hint,H]=useState(-1)
 const board=past.at(-1)?.board??initial,won=cleared(game,board),water=kind===0?wet(board,n):new Set<number>()
 const gap=board.indexOf(board.length-1)
 function clear(){F(-1);M('');H(-1)}
 function act(k:number){
 if(won)return
 let key=k
 if(kind===5){
 if(board[k]){F(from===k?-1:k);M('');return}
 if(from<0){M(t('Prvo izaberi kuglicu.','Select a marble first.'));return}
 key=from*board.length+k
 }
 const b=move(game,board,key)
 if(board===b){M(t('Taj potez nije moguć.','That move is not possible.'));feedback('bad');return}
 clear();P([...past,{board:b,key}])
 if(cleared(game,b)){finish();feedback('win')}
 }
 function advice(){
 clear()
 const route=[initial]
 for(const key of solution)route.push(move(game,route.at(-1)!,key))
 const at=route.findIndex(b=>b.every((v,i)=>v===board[i]))
 if(at<0){
 const steps=[...past.map(p=>p.board).reverse(),initial].findIndex(b=>route.some(r=>r.every((v,i)=>v===b[i])))
 M(t('Za povratak na poznato rješenje poništi poteza: ','To return to the suggested route, undo this many moves: ')+steps);return
 }
 H(solution[at]);M(t('Prati zlatnu oznaku.','Follow the gold marker.'))
 }
 function arrow(k:number){return <button type="button" key={k} className={hint===k?'tip':''} disabled={won} aria-label={(k<n?t('Kolona ','Column '):t('Red ','Row '))+(k%n+1)} onClick={()=>act(k)}>{k<n?'↓':'→'}</button>}
 const cells=board.map((v,i)=>{
 const selected=kind===5&&from===i
 const tip=kind===5?hint>=0&&(from<0?Math.floor(hint/board.length)===i:hint%board.length===i):kind!==3&&hint===i
 const fixed=kind===3||kind===2&&(i%n===n-1||i>=board.length-n)||kind===1&&gap===i
 const pos='ABCDEF'[i%n]+(1+Math.floor(i/n))
 const label=kind===0?[1,2,4,8].map((bit,j)=>bit&v?t(['gore','desno','dolje','lijevo'][j],['up','right','down','left'][j]):'').join(' '):kind===4?v?t('sunce','sun'):t('mjesec','moon'):kind===5?v?t('kuglica','marble'):t('prazno','empty'):String(v+1)
 return <button key={'cell'+i} className={[water.has(i)?'flow':'',selected?'selected':'',tip?'tip':'',kind===1&&gap===i?'gap':'',kind===4&&v?'sun':''].join(' ')} disabled={fixed||won} aria-label={pos+' '+label} onClick={()=>act(i)}>
 {kind===0?<svg viewBox="0 0 60 60" aria-hidden="true">
 {[1,2,4,8].map((bit,d)=>v&bit?<path key={bit} d="M30 30V0" stroke="currentColor" strokeWidth="9" transform={'rotate('+d*90+' 30 30)'}/>:null)}
 <circle cx="30" cy="30" r={i?7:13} fill={i?'currentColor':'#ffcd79'}/><circle cx="30" cy="30" r="3" fill="#15213c"/></svg>
 :kind===5?<i className={v?'marble':'socket'}/>:kind===4?(v?'☀':'☾'):kind===1&&gap===i?'':<>{v+1}{kind===2&&!fixed&&<sub>↻</sub>}</>}
 </button>
 })
 return <div className="machine">
 <p>{games[kind][1].split('|')[+en]}</p>
 <div className="moveCount">{t('Potezi','Moves')} · {past.length}{kind===0?'　'+water.size+'/'+board.length:kind===5?'　● '+board.filter(Boolean).length:''}</div>
 <div className={'mechanism kind'+kind} style={{gridTemplateColumns:'repeat('+(n+Number(kind===3))+',minmax(0,1fr))'}}>
 {kind===3?<><span/>{Array.from({length:n},(_,i)=>arrow(i))}{Array.from({length:n},(_,i)=><React.Fragment key={'row'+i}>{arrow(n+i)}{cells.slice(i*n,(i+1)*n)}</React.Fragment>)}</>:cells}
 </div>
 <output role="status">{won?t('✓ Riješeno!','✓ Solved!'):notice}</output>
 {won?<>{level===10&&<p>🔒 {t('Nivo 11','Level 11')} · ENIGMA+</p>}<button className="verifySignal" onClick={level===10?back:next}>{level===10?t('Izaberi igru','Choose game'):t('Sljedeći nivo','Next level')} →</button></>:
 <div className="helpers"><button disabled={!past.length} onClick={()=>{clear();P(past.slice(0,-1))}}>↶ {t('Nazad','Undo')}</button><button onClick={()=>{clear();P([])}}>{t('Ispočetka','Reset')}</button><button onClick={advice}>{t('Trag','Hint')}</button></div>}
 </div>
}

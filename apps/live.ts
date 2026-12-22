import {useState,useRef,useEffect} from 'react'
export function useLive(key:string|undefined,busy:boolean,refresh:()=>Promise<void>){
 const [online,status]=useState(false)
 const latest=useRef({busy,refresh})
 latest.current={busy,refresh}
 useEffect(()=>{
 status(false)
 if(!key)return
 let stopped=false,ws:WebSocket,retry=0,delay=800,queued=0,reading=false
 function sync(){
 clearTimeout(queued)
 if(stopped||document.hidden)return
 if(latest.current.busy||reading){queued=window.setTimeout(sync,200);return}
 reading=true
 latest.current.refresh().finally(()=>{reading=false})
 }
 function connect(){
 if(stopped||document.hidden)return
 const socket=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/live/'+key)
 ws=socket
 socket.onopen=()=>{if(!stopped&&socket===ws){status(true);delay=800;sync()}}
 socket.onmessage=()=>{clearTimeout(queued);queued=window.setTimeout(sync,75)}
 socket.onclose=()=>{
 if(stopped||ws!==socket)return
 status(false)
 if(!document.hidden){retry=window.setTimeout(connect,delay);delay=Math.min(60000,delay*2)}
 }
 }
 function visible(){
 clearTimeout(retry)
 if(document.hidden){ws?.close();status(false)}
 else if(!ws||ws.readyState>=2)connect()
 else sync()
 }
 connect()
 document.addEventListener('visibilitychange',visible)
 return ()=>{stopped=true;clearTimeout(queued);clearTimeout(retry);ws?.close();document.removeEventListener('visibilitychange',visible)}
 },[key])
 return online
}

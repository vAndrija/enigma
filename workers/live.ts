import {Hono} from 'hono'
import {identity} from './auth.ts'
export class LiveRoom{
 ctx:DurableObjectState
 constructor(ctx:DurableObjectState){this.ctx=ctx}
 async fetch(req:Request){
 if(req.method==='POST'){
 for(const ws of this.ctx.getWebSockets())try{ws.send('refresh')}catch{}
 return new Response(null,{status:204})
 }
 const [client,server]=Object.values(new WebSocketPair())
 this.ctx.acceptWebSocket(server)
 return new Response(null,{status:101,webSocket:client})
 }
 webSocketMessage(ws:WebSocket){ws.close(1008,'Read only')}
 webSocketClose(ws:WebSocket,code:number){ws.close(code===1000?1000:1001)}
 webSocketError(ws:WebSocket){ws.close(1011)}
}
type Env={DB:D1Database,LIVE?:DurableObjectNamespace}
export const live=new Hono<{Bindings:Env}>()
live.get('/:key',async c=>{
 const key=c.req.param('key'),ns=c.env.LIVE
 if(!ns||! /^(d:)?[a-f0-9-]{36}$/.test(key)||c.req.header('origin')!==new URL(c.req.url).origin||c.req.header('Upgrade')?.toLowerCase()!=='websocket')return c.text('',403)
 const u=await identity(c)
 if(!u)return c.text('',401)
 const doc=await c.env.DB.prepare('SELECT doc FROM salons WHERE id=? AND expires>?').bind(key,Date.now()).first<string>('doc')
 if(!doc||!JSON.parse(doc).seats.some((s:{id:string})=>s.id===u.id))return c.text('',403)
 return ns.get(ns.idFromName(key)).fetch(c.req.raw)
})
export async function notify(env:Env,key:string){
 const ns=env.LIVE
 if(ns)try{await ns.get(ns.idFromName(key)).fetch('https://room/notify',{method:'POST'})}catch{console.warn('room update unavailable')}
}

#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// Permit a single opt-in Bluetooth sender on this machine. Two numbers
// travel to the local player. It cannot send commands back to the bike.
import {createServer} from 'node:http'
import {readFileSync,realpathSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {WebSocketServer,WebSocket} from 'ws'
import {openBrowser} from '../serve.js'

const files=new Map([['/','meter.html'],['/meter.js','meter.js'],['/meter.css','meter.css'],
  ...['trainer.js','ftms.js','route.js'].map(name=>['/'+name,'../../src/'+name])])
const media={html:'text/html',js:'text/javascript',css:'text/css'}
const deny=socket=>socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n')
export function relay(port=4896){
  const host='127.0.0.1'
  let sender
  const receivers=new Set()
  const bus=new WebSocketServer({noServer:true,maxPayload:192,perMessageDeflate:false})
  const server=createServer((req,res)=>{
    const authority=host+':'+server.address().port
    const file=files.get(req.url)
    if(req.headers.host!==authority||!file||!['GET','HEAD'].includes(req.method)){
      res.writeHead(404);res.end();return
    }
    const csp="default-src 'self'; connect-src ws://"+authority+"; object-src 'none'; frame-ancestors 'none'; base-uri 'none'"
    res.writeHead(200,{'Content-Type':media[file.split('.').at(-1)]+'; charset=utf-8','Cache-Control':'no-store',
      'Permissions-Policy':'bluetooth=(self), microphone=(), camera=()','Content-Security-Policy':csp,
      'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'})
    res.end(req.method==='HEAD'?undefined:readFileSync(new URL(file,import.meta.url)))
  })
  function broadcast(text){
    for(const player of receivers){
      if(player.readyState!==WebSocket.OPEN)continue
      if(player.bufferedAmount>1024)player.terminate()
      else player.send(text)
    }
  }
  const silent='{"watts":null}'
  server.on('upgrade',(req,socket,head)=>{
    const authority=host+':'+server.address().port
    const origin=req.headers.origin
    const source=req.url==='/meter'&&origin==='http://'+authority
    // The native ThreeRT runtime uses http://localhost as its game origin.
    const destination=req.url==='/power'&&origin==='http://localhost'
    socket.on('error',()=>socket.destroy())
    if(req.headers.host!==authority||!(source||destination)||source&&sender||
      destination&&receivers.size>=4)return deny(socket)
    bus.handleUpgrade(req,socket,head,ws=>{
      ws.on('error',()=>ws.terminate())
      if(destination){
        receivers.add(ws)
        ws.on('message',()=>ws.close(1008))
        ws.on('close',()=>receivers.delete(ws))
        return
      }
      sender=ws
      let last=-Infinity
      ws.on('message',(raw,binary)=>{
        if(binary||sender!==ws)return ws.close(1008)
        const now=performance.now()
        if(now-last<50)return
        last=now
        let values
        try{values=JSON.parse(String(raw))}catch{return ws.close(1008)}
        if(values===null){broadcast(silent);return}
        const {watts,cadence}=values
        if(!Number.isFinite(watts)||watts<0||watts>4000||
          (cadence!=null&&(!Number.isFinite(cadence)||cadence<0||cadence>250)))return ws.close(1008)
        broadcast(JSON.stringify({watts,cadence:cadence??null}))
      })
      ws.on('close',()=>{
        if(sender===ws){sender=null;broadcast(silent)}
      })
    })
  })
  function close(){
    for(const ws of bus.clients)ws.terminate()
    bus.close()
    return new Promise(done=>server.close(done))
  }
  return new Promise((ok,fail)=>{
    server.once('error',fail)
    server.listen(port,host,()=>{
      server.off('error',fail)
      ok({url:'http://'+host+':'+server.address().port+'/',close})
    })
  })
}
if(process.argv[1]&&process.argv[1]!=='-'&&realpathSync(process.argv[1])===fileURLToPath(import.meta.url)){
  const {url,close}=await relay()
  console.log('Pelagic Tokyo · Read-only power and cadence\n'+url+'\nPress M in the Mac app. Ctrl+C closes the bridge.')
  if(!process.argv.includes('--no-open'))openBrowser(url)
  process.once('SIGINT',close);process.once('SIGTERM',close)
}

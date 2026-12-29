// Exercise an actual TLS terminator without exposing a port to the LAN,
// changing system trust, or storing a test certificate in the repository.
import {execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {createServer} from 'node:tls'
import {get} from 'node:https'
import {connect} from 'node:net'
import {setTimeout as wait} from 'node:timers/promises'
import assert from 'node:assert/strict'
import WebSocket from 'ws'
import {hostRooms} from './rooms.mjs'
import {RoomClient} from '../src/roomClient.js'
import {Ride} from '../src/ride.js'

const folder=await mkdtemp(join(tmpdir(),'pelagic-tls-'))
let relay,game
const clients=[],sockets=new Set()
async function until(condition){
  const start=performance.now()
  while(!condition()){
    if(performance.now()-start>5000)throw Error('Timed out in private TLS verification')
    await wait(10)
  }
}
try{
  const local=join(folder,'host.pem'),secret=join(folder,'server.key')
  execFileSync('openssl',['req','-newkey','ec','-pkeyopt','ec_paramgen_curve:P-256','-x509','-nodes',
    '-days','1','-keyout',secret,'-out',local,'-subj','/CN=127.0.0.1','-addext','subjectAltName=IP:127.0.0.1'],{stdio:'ignore'})
  const cert=await readFile(local),key=await readFile(secret)
  relay=createServer({key,cert},down=>{
    if(!game){down.destroy();return}
    const up=connect(game.server.address().port,'127.0.0.1')
    for(const s of [down,up]){
      sockets.add(s)
      s.on('close',()=>{sockets.delete(s);up.destroy();down.destroy()})
      s.on('error',()=>s.destroy())
    }
    down.pipe(up);up.pipe(down)
  })
  relay.listen(0,'127.0.0.1')
  await once(relay,'listening')
  const origin='https://127.0.0.1:'+relay.address().port
  game=await hostRooms(0,{origin})
  const status=await new Promise((resolve,reject)=>{
    get(origin,{ca:cert},response=>{response.resume();resolve(response)}).on('error',reject)
  })
  assert.equal(status.statusCode,200)
  assert.ok(status.headers['content-security-policy'].includes(origin.replace('https:','wss:')))
  const make=source=>{
    const c=new RoomClient(origin,()=>{},(url,protocol)=>new WebSocket(url,protocol,{origin:source,ca:cert}))
    clients.push(c)
    return c
  }
  const a=make(origin),b=make('pelagic://game')
  a.connect({op:'create',rider:'san',kit:'eclipse',course:'coast',together:true})
  await until(()=>a.connected)
  b.connect({op:'join',rider:'yuna',code:a.data.code})
  await until(()=>b.connected&&a.peers.length===2)
  const r=new Ride({mode:'coast',start:471})
  a.publish(r,performance.now())
  b.publish(r,performance.now())
  await until(()=>a.samples().length&&b.samples().length)
  assert.equal(a.samples()[0].rider,'yuna')
  assert.equal(b.samples()[0].rider,'san')
  const unknown=make('https://not-the-game.invalid')
  unknown.connect({op:'join',rider:'nora',code:a.data.code})
  await until(()=>unknown.state==='error')
  assert.equal(a.peers.length,2)
  b.pause()
  await until(()=>!a.samples().length)
  for(const c of clients)c.end()
  await until(()=>game.hub.size===0)
  console.log('HTTPS, WSS, browser and app origins, foreign-origin rejection, pause, empty-room deletion passed on loopback.')
}finally{
  for(const c of clients)c.end()
  for(const s of sockets)s.destroy()
  if(game)await game.stop()
  relay?.close()
  await rm(folder,{recursive:true,force:true})
}

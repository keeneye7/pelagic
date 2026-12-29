import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,writeFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {once} from 'node:events'
import WebSocket from 'ws'
import {hostRooms} from '../tools/rooms.mjs'
import {allowedOrigin,allowedRequest} from '../tools/roomHub.mjs'
import {pilots,protocol,tracks,socketPath,validCode,validPose,staleMs,
  encodePose,parseInvite,invite,originOf} from '../src/roomWire.js'
import {modes} from '../src/places.js'
import {Ride} from '../src/ride.js'

const creation={op:'create',rider:'san',kit:'tide',course:'coast',together:true}
const pose=encodePose(new Ride({mode:'coast',start:173}))
const movement={op:'pose',p:pose}
async function host(t,options={}){
  const folder=await mkdtemp(join(tmpdir(),'pelagic-live-'))
  await writeFile(join(folder,'index.html'),'<title>Private test</title>')
  const game=await hostRooms(0,{folder,...options})
  t.after(async()=>{await game.stop();await rm(folder,{force:true,recursive:true})})
  const origin=new URL(game.url).origin
  const url='ws://127.0.0.1:'+game.server.address().port+socketPath
  function dial(source=origin,sub=protocol,path=url,headers={}){
    return new WebSocket(path,sub,{origin:source,headers})
  }
  async function connect(msg){
    const ws=dial()
    const inbox=[]
    const messages=[]
    ws.on('message',raw=>{
      const m=JSON.parse(raw.toString())
      messages.push(m);inbox.push(m)
    })
    await once(ws,'open')
    const send=m=>ws.send(JSON.stringify(m))
    async function wait(op,filter=()=>true,ms=2400){
      const end=Date.now()+ms
      while(Date.now()<end){
        const i=inbox.findIndex(m=>m.op===op&&filter(m))
        if(i>=0)return inbox.splice(i,1)[0]
        await new Promise(r=>setTimeout(r,6))
      }
      throw Error('Missing '+op+' after '+messages.map(m=>m.op).join(' '))
    }
    if(msg)send(msg)
    return {ws,inbox,messages,send,wait}
  }
  return {...game,origin,url,dial,connect}
}
test('The wire course order matches all 16 routes. An invitation only proposes a code for the chosen origin',()=>{
  assert.deepEqual(tracks,modes)
  const origin='https://ride.example',code='22characters-invitatio'
  assert.equal(code.length,22)
  assert.equal(parseInvite(invite(origin,code,'surf'),origin),code)
  assert.equal(parseInvite(code,origin),code)
  assert.equal(parseInvite('https://other.example/#room='+code,origin),'')
  assert.equal(parseInvite('https://ride.example/?room='+code,origin),'')
  assert.equal(originOf('file:///private/play.html'),'')
  assert.equal(originOf('http://ride.example/'),'')
  assert.equal(originOf('https://anyone@ride.example/'),'')
  for(const value of ['http://ride.example','https://ride.example/','*','null'])assert.throws(()=>allowedOrigin(value))
  assert.equal(allowedRequest({headers:{host:'ride.example',origin}},123,origin),true)
  assert.equal(allowedRequest({headers:{host:'any',origin}},123,origin),false)
  assert.equal(allowedRequest({headers:{host:'ride.example',origin:'https://other.example'}},123,origin),false)
  assert.equal(allowedRequest({headers:{host:'localhost:123',origin:'http://localhost:123'}},123),true)
  for(const [i,value] of [[0,-1],[1,Infinity],[2,'4'],[3,9],[4,NaN],[5,null],[6,-300],[7,88],[8,3],[9,1]]){
    const p=[...pose]
    p[i]=value
    assert.equal(validPose(p,'coast'),false)
  }
})
test('Static game and WebSocket agree on the local origin and exact v1 path',async t=>{
  const game=await host(t)
  const r=await fetch(game.origin)
  assert.equal(r.status,200)
  assert.match(r.headers.get('Content-Security-Policy'),/connect-src 'self' ws:\/\/127\.0\.0\.1:\d+/)
  for(const [origin,sub,url,status] of [
    ['https://other.example',protocol,game.url,403],
    ['null',protocol,game.url,403],
    [game.origin,'other',game.url,403],
    [game.origin,protocol,game.url+'?code=external',404]]){
    const ws=game.dial(origin,sub,url)
    ws.on('error',()=>{})
    const [,response]=await once(ws,'unexpected-response')
    assert.equal(response.statusCode,status)
    response.resume()
  }
  assert.equal(game.hub.players,0)
})
test('Six humans get distinct characters in one room. No cross-room traffic, and the last exit deletes it',async t=>{
  const g=await host(t)
  const owner=await g.connect(creation)
  const {code}=await owner.wait('room')
  assert.ok(validCode(code))
  const join={op:'join',code,rider:'san'}
  const group=[owner]
  for(const rider of pilots.slice(1)){
    const other=await g.connect(join)
    const room=await other.wait('room')
    assert.equal(room.rider,rider)
    assert.equal(room.kit,'tide')
    assert.equal(room.course,'coast')
    assert.equal(room.together,true)
    group.push(other)
  }
  const full=await g.connect(join)
  assert.equal((await full.wait('error')).reason,'full')
  const stranger=await g.connect({...creation,course:'sky',kit:'coral'})
  const sky=await stranger.wait('room')
  assert.notEqual(sky.code,code)
  assert.equal(g.hub.size,2)
  for(const [i,p] of group.entries())p.send({op:'pose',p:[i*3,...pose.slice(1)]})
  for(const p of group){
    await p.wait('members',m=>m.peers.filter(q=>q[1]==='riding').length===6)
    await p.wait('states')
  }
  await new Promise(r=>setTimeout(r,125))
  for(const [i,peer] of group.entries()){
    const states=peer.messages.filter(m=>m.op==='states').flatMap(m=>m.states)
    const ids=new Set(states.map(([id])=>id))
    assert.equal(ids.size,5)
    assert.ok(!ids.has(pilots[i]))
    for(const [id,p] of states)assert.equal(p[0],3*pilots.indexOf(id))
  }
  assert.equal(stranger.messages.length,1)
  group[2].send({op:'pause'})
  await owner.wait('members',m=>m.peers.some(([id,state])=>id===pilots[2]&&state==='paused'))
  for(const p of group)p.ws.close()
  for(let i=0;g.hub.size!==1&&i<60;i++)await new Promise(r=>setTimeout(r,8))
  assert.equal(g.hub.size,1)
  const late=await g.connect(join)
  assert.equal((await late.wait('error')).reason,'missing')
})
test('Unknown fields, binary, impossible states, floods and oversized payloads never reach a peer',async t=>{
  const g=await host(t,{maxRooms:1})
  const owner=await g.connect(creation)
  const {code}=await owner.wait('room')
  const busy=await g.connect(creation)
  assert.equal((await busy.wait('error')).reason,'busy')
  for(const invalid of [{...movement,watts:120},{op:'control',grade:8},{op:'pose',p:[...pose,'extra']},
    {op:'pause',file:'x'},{op:'pose',p:[null,...pose.slice(1)]},null]){
    const p=await g.connect({op:'join',code,rider:'yuna'})
    await p.wait('room')
    p.send(invalid)
    assert.equal((await p.wait('error')).reason,'invalid')
  }
  const binary=await g.connect()
  binary.ws.send(Buffer.from([1,2]))
  assert.equal((await binary.wait('error')).reason,'invalid')
  const large=await g.connect()
  large.ws.send('a'.repeat(999))
  const [status]=await once(large.ws,'close')
  assert.equal(status,1009)
  const flood=await g.connect({op:'join',code,rider:'yuna'})
  await flood.wait('room')
  for(let i=0;i<50;i++)flood.send({op:'pause'})
  assert.equal((await flood.wait('error')).reason,'rate')
  assert.ok(owner.messages.every(m=>['members','room'].includes(m.op)))
})
test('A late join receives the current pose. A silent browser stops drafting before a transport timeout',async t=>{
  const g=await host(t)
  const a=await g.connect(creation)
  const {code}=await a.wait('room')
  a.send(movement)
  await a.wait('members')
  const b=await g.connect({op:'join',code,rider:'yuna'})
  await b.wait('room')
  assert.deepEqual((await b.wait('states')).states,[['san',pose]])
  await b.wait('members',m=>m.peers[0][1]==='paused',staleMs+1000)
  a.send(movement)
  await b.wait('members',m=>m.peers[0][1]==='riding')
  a.ws.close()
  await b.wait('members',m=>m.peers.length===1)
})

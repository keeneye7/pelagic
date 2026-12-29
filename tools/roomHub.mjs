import {instructors,LiveClass,newKey} from './classHub.mjs'
import {blocks} from '../src/lesson.js'
import {WebSocketServer,WebSocket} from 'ws'
import {socketPath,protocol,pilots,kitsForTwo,tracks,validCode,record,validPose,interval,staleMs,originOf} from '../src/roomWire.js'

// Optional TLS terminator must preserve Host, Origin, Upgrade and Connection.
// Forwarded headers are deliberately ignored. Do not put codes in the path.
export function allowedOrigin(value=''){
  if(!value)return ''
  if(value!==originOf(value)||!value.startsWith('https://'))
    throw Error('PELAGIC_ORIGIN must be a single HTTPS origin without path, credentials or trailing slash')
  return value
}
export function allowedRequest(req,port,origin=''){
  const {host,origin:source}=req.headers
  if(!host||!source)return false
  const native=source==='pelagic://game'
  if(origin)return new URL(origin).host===host&&(source===origin||native)
  return (host==='127.0.0.1:'+port||host==='localhost:'+port)&&(native||source==='http://'+host)
}
const reject=(socket,status)=>socket.end('HTTP/1.1 '+status+' Rejected\r\nConnection: close\r\nContent-Length: 0\r\n\r\n')
const send=(ws,packet)=>{
  if(ws.readyState!==WebSocket.OPEN)return
  if(ws.bufferedAmount>32768){ws.terminate();return}
  ws.send(JSON.stringify(packet))
}
const peers=room=>[...room.members.values()]
const roster=room=>peers(room).map(({rider,state})=>[rider,state])
function broadcast(room,packet,except=null){
  for(const p of room.members.values())if(p!==except)send(p.ws,packet)
}
function announce(room,except){
  broadcast(room,{op:'members',peers:roster(room)},except)
}
function halt(ws,reason){
  send(ws,{op:'error',reason})
  ws.close(1008,reason)
}
export function attachRooms(server,{origin='',maxRooms=64,delegate=false,coaches=[]}={}){
  const lookup=instructors(coaches)
  origin=allowedOrigin(origin)
  const rooms=new Map(),connections=new Set()
  const wss=new WebSocketServer({noServer:true,clientTracking:false,maxPayload:512,perMessageDeflate:false})
  const maxClients=maxRooms*pilots.length+32
  function enter(p,msg,now){
    const guided=msg?.op==='teach',returning=msg?.op==='rejoin'
    const create=msg?.op==='create'||guided
    const valid=create?
      record(msg,'op','rider','course','kit','together',...guided?['programme','access']:[])&&
      typeof msg.together==='boolean'&&tracks.includes(msg.course)&&kitsForTwo.includes(msg.kit)&&
      (!guided||blocks.includes(msg.programme)&&(msg.access===''||validCode(msg.access))):
      (msg?.op==='join'||returning)&&record(msg,'op','rider','code',...returning?['grant']:[])&&validCode(msg.code)
    if(!valid||!pilots.includes(msg.rider))return halt(p.ws,'invalid')
    const identity=guided&&lookup(msg.access)
    if(guided&&!identity)return halt(p.ws,'instructor')
    let room
    if(create){
      if(rooms.size>=maxRooms)return halt(p.ws,'busy')
      let code
      do{code=newKey()}while(rooms.has(code))
      room={code,course:msg.course,kit:msg.kit,together:msg.together,members:new Map()}
      rooms.set(code,room)
    }else{
      room=rooms.get(msg.code)
      if(!room)return halt(p.ws,'missing')
      if(returning&&(!room.lesson?.accepts(msg.grant)||msg.rider!==room.lesson.leader))
        return halt(p.ws,'seat')
      const reserved=room.lesson&&!room.lesson.host&&!returning?1:0
      if(room.members.size+reserved>=pilots.length)return halt(p.ws,'full')
    }
    const unused=k=>!room.members.has(k)&&(!room.lesson||room.lesson.leader!==k)
    p.rider=returning?room.lesson.leader:unused(msg.rider)?msg.rider:pilots.find(unused)
    p.room=room
    room.members.set(p.rider,p)
    send(p.ws,{op:'room',course:room.course,kit:room.kit,together:room.together,code:room.code,rider:p.rider,peers:roster(room)})
    announce(room,p)
    if(guided){
      room.lesson=new LiveClass(p,identity,msg.programme,send)
      room.lesson.sendGrant()
    }
    if(returning)room.lesson.rejoin(p)
    room.lesson?.tick(now,true)
    const states=peers(room).filter(x=>x.pose&&now-x.lastPose<staleMs).map(x=>[x.rider,x.pose])
    if(states.length)send(p.ws,{op:'states',states})
  }
  function receive(p,raw,binary){
    if(p.ws.readyState!==WebSocket.OPEN)return
    const now=performance.now()
    p.tokens=Math.min(30,p.tokens+(now-p.last)*.021)-1
    p.last=now
    if(p.tokens<0)return halt(p.ws,'rate')
    if(binary)return halt(p.ws,'invalid')
    let msg
    try{msg=JSON.parse(raw.toString())}catch{return halt(p.ws,'invalid')}
    if(!p.room)return enter(p,msg,now)
    if(msg?.op==='classAction'&&p.room.lesson?.receive(p,msg,now))return
    if(msg?.op==='pose'&&record(msg,'op','p')&&validPose(msg.p,p.room.course)){
      p.pose=msg.p;p.lastPose=now;p.dirty=true
      if(p.state!=='riding'){p.state='riding';announce(p.room)}
    }else if(msg?.op==='pause'&&record(msg,'op')){
      p.pose=null;p.dirty=false
      if(p.state!=='paused'){p.state='paused';announce(p.room)}
    }else halt(p.ws,'invalid')
  }
  function connected(ws){
    const now=performance.now()
    const p={ws,tokens:30,last:now,lastPose:0,opened:now,alive:true,room:null,state:'lobby'}
    connections.add(p)
    ws.on('pong',()=>{p.alive=true})
    ws.on('error',()=>ws.terminate())
    ws.on('message',(data,binary)=>receive(p,data,binary))
    ws.once('close',()=>{
      connections.delete(p)
      const {room}=p
      if(!room)return
      room.members.delete(p.rider)
      if(!room.members.size)rooms.delete(room.code)
      else{announce(room);room.lesson?.left(p,performance.now())}
      p.room=null;p.pose=null
    })
  }
  function upgrade(req,socket,head){
    if(req.url!==socketPath)return delegate?undefined:reject(socket,404)
    if(!allowedRequest(req,server.address()?.port,origin)||req.headers['sec-websocket-protocol']!==protocol)
      return reject(socket,403)
    if(connections.size>=maxClients)return reject(socket,503)
    wss.handleUpgrade(req,socket,head,connected)
  }
  server.on('upgrade',upgrade)
  // One fresh update per rider per batch. A silent peer cannot become
  // a permanent drafting target and old frames aren't retransmitted.
  const timer=setInterval(()=>{
    const now=performance.now()
    for(const p of connections){
      if(!p.room&&now-p.opened>6000)p.ws.terminate()
      if(p.room&&p.pose&&now-p.lastPose>=staleMs){
        p.pose=null;p.dirty=false;p.state='paused'
        announce(p.room)
      }
    }
    for(const room of rooms.values()){
      room.lesson?.tick(now)
      const states=[]
      for(const p of room.members.values()){
        if(p.dirty&&p.pose)states.push([p.rider,p.pose])
        p.dirty=false
      }
      if(!states.length)continue
      for(const p of room.members.values()){
        const others=states.filter(([id])=>id!==p.rider)
        if(others.length)send(p.ws,{op:'states',states:others})
      }
    }
  },interval)
  const heartbeat=setInterval(()=>{
    for(const p of connections){
      if(!p.alive||performance.now()-p.last>30*60*1000){p.ws.terminate();continue}
      if(p.ws.readyState===WebSocket.OPEN){p.alive=false;p.ws.ping()}
    }
  },15000)
  timer.unref();heartbeat.unref()
  let stopped=false
  function close(){
    if(stopped)return
    stopped=true
    clearInterval(timer);clearInterval(heartbeat)
    server.off('upgrade',upgrade);server.off('close',close)
    for(const p of connections)p.ws.terminate()
    rooms.clear();wss.close()
  }
  server.once('close',close)
  return {close,get size(){return rooms.size},get players(){return connections.size}}
}

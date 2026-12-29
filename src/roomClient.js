import {pilots,tracks,kitsForTwo,protocol,socketPath,interval,staleMs,statuses,encodePose,
  validPose,decodePose,record,validCode,originOf,invite} from './roomWire.js'

import {validLesson,actions,calls,replies} from './lesson.js'

const tau=2*Math.PI
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))
const mix=(a,b,f)=>a+(b-a)*f
const turn=(a,b,expected=0)=>b-a+tau*Math.round((expected+a-b)/tau)
const leadMs=135
// Smooth the stream in local monotonic time, never in the trainer clock.
// Course cuts reset interpolation. Stop extrapolating during a dropout.
export class PoseHistory{
  constructor(){this.frames=[]}
  push(p,now){
    const last=this.frames.at(-1),x=decodePose(p)
    const elapsed=last?now-last.time:0
    if(last&&(elapsed<0||elapsed>600||x.leg!==last.leg||x.lap!==last.lap||
      x.s<last.s-.12||x.s-last.s>Math.max(10,elapsed*.106)))this.frames.length=0
    const previous=this.frames.at(-1)
    // Coalesce a burst instead of playing each packet as a separate jump.
    if(previous&&now-previous.time<27)this.frames.pop()
    this.frames.push({...x,time:now})
    if(this.frames.length>9)this.frames.shift()
  }
  read(now){
    const frames=this.frames,last=frames.at(-1)
    if(!last||now-last.time>=staleMs)return null
    const target=now-leadMs
    let j=1
    while(j<frames.length-1&&frames[j].time<target)j++
    const a=frames[j-1],b=frames[j]||a
    const ms=b.time-a.time
    const f=ms?clamp((target-a.time)/ms,0,1):0
    const ahead=clamp(now-mix(a.time,b.time,f),0,245)/1000
    const speed=mix(a.speed,b.speed,f)
    const ds=ms?(b.s-a.s)*1000/ms:speed
    const v=ms?mix(speed,clamp(ds,0,speed*1.3+.2),.4):speed
    const arc=ms?turn(a.crank,b.crank):0
    const spin=ms?clamp(arc*1000/ms,0,23):0
    const rotation=turn(a.wheel,b.wheel,(a.speed+b.speed)*.5*ms/356)
    return {s:mix(a.s,b.s,f)+v*ahead,lane:mix(a.lane,b.lane,f),speed,
      crank:a.crank+arc*f+spin*ahead,lean:mix(a.lean,b.lean,f),
      flying:mix(a.flying,b.flying,f),flyV:mix(a.flyV,b.flyV,f),
      wheel:a.wheel+rotation*f+speed*ahead/.356,leg:b.leg,lap:b.lap,
      steer:ms?clamp((b.lane-a.lane)*1000/ms,-5,5):0,airTime:0,landing:0,
      // Cosmetic drive from crank phase only. No power reading is sent.
      power:spin>1?140:0,stalled:now-last.time>550}
  }
}
function roster(entries,self){
  const set=new Set()
  if(!Array.isArray(entries)||!entries.length||entries.length>pilots.length)return false
  for(const row of entries){
    if(!Array.isArray(row)||row.length!==2||!pilots.includes(row[0])||!statuses.includes(row[1])||set.has(row[0]))return false
    set.add(row[0])
  }
  return set.has(self)
}
export class RoomClient{
  #grant=''
  lesson=null
  get directing(){return !!(this.connected&&this.#grant&&this.lesson?.online&&this.lesson.leader===this.data.rider)}
  command(value){
    if(!this.connected||!this.lesson?.online)return
    if(this.directing?actions.includes(value)||calls.includes(value):replies.includes(value)){
      this.send({op:'classAction',value})
    }
  }
  reconnect(){
    if(!this.data||this.connected)return
    const {code,rider}=this.data
    this.connect(this.#grant?{op:'rejoin',code,rider,grant:this.#grant}:{op:'join',code,rider})
  }
  constructor(url,changed=()=>{},dial=(url,p)=>new WebSocket(url,p)){
    this.origin=originOf(url)
    this.changed=changed
    this.dial=dial
    this.history=new Map()
    this.peers=[]
    this.state='idle';this.error='';this.data=null;this.socket=null
    this.lastSent=-Infinity
  }
  get link(){return this.data?invite(this.origin,this.data.code,this.data.course):''}
  get connected(){return this.state==='joined'}
  connect(request){
    if(this.socket)return
    this.error=''
    this.state='connecting'
    this.lastSent=-Infinity
    this.changed('connecting')
    if(!this.origin){this.end('unsupported');return}
    let ws
    try{ws=this.dial(this.origin.replace(/^http/,'ws')+socketPath,protocol)}
    catch{this.end('offline');return}
    this.socket=ws
    const active=()=>ws===this.socket
    const fail=()=>{if(active())this.end('offline')}
    this.handshake=setTimeout(fail,8500)
    ws.onopen=()=>{
      if(active()){
        this.send(request)
        // No presenter secret is needed to validate later state packets.
        if(request.op==='teach'||request.op==='rejoin'){
          const {op,rider,course,kit,together,code}=request
          request={op,rider,course,kit,together,code}
        }
      }
    }
    ws.onmessage=event=>{
      if(!active())return
      if(typeof event.data!=='string'||event.data.length>4096){this.end('invalid');return}
      let msg
      try{msg=JSON.parse(event.data)}catch{this.end('invalid');return}
      if(!this.accept(msg,request,performance.now()))this.end('invalid')
    }
    ws.onerror=fail
    ws.onclose=fail
  }
  accept(msg,request,now){
    if(msg?.op==='error'){
      const valid=['busy','rate','full','missing','invalid','instructor','seat']
      if(msg.reason==='seat')this.#grant=''
      this.end(valid.includes(msg.reason)?msg.reason:'offline')
      return true
    }
    if(!this.connected){
      if(msg?.op!=='room'||!record(msg,'op','code','course','kit','rider','peers','together')||typeof msg.together!=='boolean'||
        !tracks.includes(msg.course)||!validCode(msg.code)||!kitsForTwo.includes(msg.kit)||
        !pilots.includes(msg.rider)||!roster(msg.peers,msg.rider)||
        (request.op==='join'||request.op==='rejoin'?request.code!==msg.code:request.course!==msg.course||request.kit!==msg.kit||request.together!==msg.together)||
        (this.data&&(this.data.code!==msg.code||this.data.course!==msg.course||this.data.kit!==msg.kit||this.data.together!==msg.together)))return false
      clearTimeout(this.handshake)
      if(request.op!=='rejoin')this.#grant=''
      this.lesson=null
      this.data={code:msg.code,course:msg.course,kit:msg.kit,together:msg.together,rider:msg.rider}
      this.peers=msg.peers
      this.state='joined'
      this.changed('room')
      return true
    }
    const {rider,course}=this.data
    if(msg?.op==='chair'&&record(msg,'op','grant')&&validCode(msg.grant)&&
        (request.op==='teach'||request.op==='rejoin')&&!this.lesson){
      this.#grant=msg.grant
      return true
    }
    if(msg?.op==='lesson'&&validLesson(msg)){
      if(msg.online!==this.peers.some(([peer])=>peer===msg.leader)||
          (msg.leader===rider)!==!!this.#grant)return false
      const prior=this.lesson
      this.lesson={...msg,at:now}
      const changed=!prior||['state','online','index','cue','reply'].some(k=>prior[k]!==msg[k])||
        msg.counts.some((v,i)=>v!==prior.counts[i])
      if(changed)this.changed('lesson')
      return true
    }
    if(msg?.op==='dismissed'&&record(msg,'op')&&this.lesson){
      this.lesson=null
      this.#grant=''
      this.changed('lesson')
      return true
    }
    if(msg?.op==='members'&&record(msg,'op','peers')&&roster(msg.peers,rider)){
      this.peers=msg.peers
      for(const id of this.history.keys()){
        if(!this.peers.some(([name,status])=>name===id&&status==='riding'))this.history.delete(id)
      }
      this.changed('members')
      return true
    }
    if(msg?.op==='states'&&record(msg,'op','states')&&Array.isArray(msg.states)&&msg.states.length<pilots.length){
      for(const pair of msg.states){
        if(!Array.isArray(pair)||pair.length!==2)return false
        const [id,p]=pair
        if(id===rider||!this.peers.some(([peer,state])=>id===peer&&state==='riding')||!validPose(p,course))return false
        if(!this.history.has(id))this.history.set(id,new PoseHistory())
        this.history.get(id).push(p,now)
      }
      return true
    }
    return false
  }
  send(packet){
    const ws=this.socket
    if(ws?.readyState!==1)return
    if(ws.bufferedAmount>16384){this.end('offline');return}
    try{ws.send(JSON.stringify(packet))}catch{this.end('offline')}
  }
  publish(ride,now){
    if(!this.connected||now-this.lastSent<interval-2)return
    this.lastSent=now
    const p=encodePose(ride)
    if(validPose(p,this.data.course))this.send({op:'pose',p})
  }
  pause(){
    if(this.connected)this.send({op:'pause'})
    this.lastSent=-Infinity
  }
  samples(now=performance.now()){
    if(!this.connected)return []
    const result=[]
    for(const [id,status] of this.peers){
      if(status!=='riding'||id===this.data.rider)continue
      const frame=this.history.get(id)?.read(now)
      if(frame)result.push({...frame,rider:id})
    }
    return result
  }
  end(reason=''){
    clearTimeout(this.handshake)
    const ws=this.socket
    if(!reason&&this.directing&&ws?.readyState===1){
      try{ws.send(JSON.stringify({op:'classAction',value:'dismiss'}))}catch{}
    }
    this.socket=null
    if(ws&&ws.readyState<2)ws.close(1000)
    this.history.clear()
    this.peers=[]
    this.error=reason
    this.state=reason?'error':'idle'
    this.lesson=null
    if(!reason){this.data=null;this.#grant=''}
    if(reason)this.changed('error')
  }
}

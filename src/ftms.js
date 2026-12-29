// Bluetooth Fitness Machine Service, section 4.16, table 4.20.
// Control is opt-in per paired device and per ride. No persistent permission.
import {clamp} from './route.js'

export const FEATURE=0x2acc, CONTROL=0x2ad9, STATUS=0x2ada
const REQUEST=0,RESET=1,START=7,SET_SIM=0x11,REPLY=0x80
const event='characteristicvaluechanged'
export const caps={down:-1.5,up:3,rate:.34,interval:1000}
const bounded=(n,a,b,d)=>Number.isFinite(n)?clamp(n,a,b):d

export function supportsSimulation(view){
  return !!(view?.byteLength>=8&&(view.getUint32(4,true)&(1<<13)))
}
export function simulation(grade=0,crr=40,cw=32){
  const buffer=new ArrayBuffer(7),v=new DataView(buffer)
  v.setUint8(0,SET_SIM)
  v.setInt16(1,0,true) // no virtual headwind
  v.setInt16(3,Math.round(bounded(grade,caps.down,caps.up,0)*100),true)
  v.setUint8(5,Math.round(bounded(crr,40,84,40))) // units 0.0001
  v.setUint8(6,Math.round(bounded(cw,23,36,32)))  // units 0.01 kg/m
  return new Uint8Array(buffer)
}

// The displayed gradient always belongs to the route. The trainer gets a
// compressed slope, never the extreme height changes of a fantasy takeoff.
export function loadingFor(ride,strength){
  const {r,route}=ride
  let road=r.grade??100*Math.tan(r.pitch)
  road=bounded(road,-14,10,0)
  const fraction=bounded(strength,0,1,0)
  const slope=road*fraction*(road<0?.43:1)
  const grade=slope<0?caps.down*Math.tanh(slope/caps.down):caps.up*Math.tanh(slope/caps.up)
  const terrain=route.snow&&!r.gallery?42:32*r.trail+16*r.surf
  const crr=40+Math.round(terrain*Math.sqrt(fraction))
  // Only the original solo pacer has a physical wind preset. A teammate
  // arriving, pausing or dropping off must never change a trainer command.
  const legacyWind=ride.draft&&!ride.formation&&!ride.networkRide
  const cw=legacyWind?24:r.air>.5?28:32
  return {grade,crr,cw}
}

export async function probe(service,options){
  try{
    const info=await service.getCharacteristic(FEATURE)
    if(!supportsSimulation(await info.readValue()))return null
    const point=await service.getCharacteristic(CONTROL)
    if(!point.properties.indicate||!point.properties.write||!point.writeValueWithResponse)return null
    let status
    try{status=await service.getCharacteristic(STATUS)}catch{}
    return new Simulation(point,{...options,status})
  }catch{return null}
}

const neutral=()=>({grade:0,crr:40,cw:32})
export class Simulation{
  constructor(point,{status,clock=()=>performance.now(),valid=()=>false,change=()=>{},deadline=1600}={}){
    this.point=point;this.status=status
    this.valid=valid;this.clock=clock;this.change=change;this.deadline=deadline
    this.state='off';this.enabled=false;this.strength=.3;this.rearm=0
    this.owned=false;this.subscribed=false;this.closed=false
    this.sent=neutral();this.last=this.clock();this.watch=null
    this.onReply=e=>{
      const v=e.target.value,ready=this.pending
      if(!ready||v.byteLength<3||v.getUint8(0)!==REPLY||v.getUint8(1)!==ready.op)return
      const result=v.getUint8(2)
      if(result===5){this.revoked=true;this.owned=false;this.enabled=false}
      if(result===1)ready.accept()
      else ready.reject(Error('FTMS status '+result))
    }
    this.onStatus=e=>{
      const v=e.target.value
      if(!v.byteLength||this.closed)return
      const op=v.getUint8(0)
      if(![1,2,3,0xff].includes(op))return
      // A Reset status is expected during our own release. A local stop or
      // loss of permission preempts even a pending neutral or terrain write.
      if(!this.engaged&&(op===1||!this.busy&&!this.enabled))return
      this.revoked=true;this.owned=false;this.enabled=false
      if(this.pending?.op!==RESET)this.pending?.reject(Error('Trainer stopped'))
      if(this.engaged)this.stop('rejected')
      else{this.rearm++;this.change()}
    }
  }
  get engaged(){return this.state==='live'||this.state==='starting'}
  get busy(){return this.engaged||this.state==='stopping'}
  set(state,reason=''){
    this.state=state;this.reason=reason;this.change()
  }
  async subscribe(){
    if(this.subscribed)return
    const p=this.point
    p.addEventListener(event,this.onReply)
    try{
      await p.startNotifications()
      if(this.closed)return
      if(this.status?.properties.notify){
        this.status.addEventListener(event,this.onStatus)
        await this.status.startNotifications()
      }
      this.subscribed=true
    }catch(e){
      p.removeEventListener(event,this.onReply)
      this.status?.removeEventListener(event,this.onStatus)
      throw e
    }
  }
  send(data){
    if(this.closed||this.pending)return Promise.reject(Error('FTMS point unavailable'))
    const packet=Uint8Array.from(data)
    // A successful ATT write alone is insufficient. Wait for both the BLE
    // write response and a matching FTMS indication, in either order.
    return new Promise((resolve,reject)=>{
      let wrote=false,confirmed=false,done=false
      const finish=err=>{
        if(done)return
        done=true;clearTimeout(timer);this.pending=null
        if(err)reject(err)
        else resolve()
      }
      const timer=setTimeout(()=>{
        if(packet[0]===REQUEST)this.claimUnconfirmed=true
        finish(Error('FTMS timeout'))
      },this.deadline)
      this.pending={op:packet[0],reject:finish,accept:()=>{confirmed=true;if(wrote)finish()}}
      try{
        this.point.writeValueWithResponse(packet).then(()=>{wrote=true;if(confirmed)finish()},finish)
      }catch(e){finish(e)}
    })
  }
  async acquire(){
    // A device may never resolve startNotifications. Do not let that
    // prevent a pause, explicit release or device change from completing.
    let timer
    try{
      await Promise.race([this.subscribe(),new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(Error('FTMS subscription timeout')),2*this.deadline)
      })])
    }finally{clearTimeout(timer)}
    if(!this.engaged||!this.valid())throw Error('Not ready')
    await this.send([REQUEST])
    if(this.closed||this.revoked)return
    this.owned=true
    if(!this.engaged||!this.valid())return
    await this.send([START])
    if(!this.engaged||!this.valid())return
    await this.send(simulation())
    this.sent=neutral();this.last=this.clock()
  }
  start(){
    if(this.closed||!this.enabled||this.reason==='release'||!this.valid())return Promise.resolve(false)
    if(this.state==='stopping'){
      const token=++this.rearm
      return this.releasing.then(()=>this.enabled&&this.rearm===token&&this.start())
    }
    if(this.engaged)return this.work
    this.revoked=false;this.claimUnconfirmed=false
    this.set('starting')
    clearInterval(this.watch)
    this.watch=setInterval(()=>{
      if(this.engaged&&(!this.valid()||this.clock()-this.heartbeat>3000))this.stop('stale')
    },400)
    this.heartbeat=this.clock()
    this.work=this.acquire().then(()=>{
      if(!this.engaged)return false
      if(!this.valid()){this.stop('stale');return false}
      this.set('live')
      return true
    }).catch(()=>{
      if(this.engaged)this.stop('rejected')
      return false
    })
    return this.work
  }
  update(ride){
    if(!this.engaged)return
    const now=this.clock()
    this.heartbeat=now
    if(!this.valid()){this.stop('stale');return}
    if(this.state!=='live'||this.pending||now-this.last<caps.interval)return
    const target=loadingFor(ride,this.strength)
    // A flat stretch without writes does not accumulate permission to send
    // a larger step when a new descent starts. Bound every terrain packet.
    const slide=(k,rate)=>this.sent[k]+clamp(target[k]-this.sent[k],-rate,rate)
    const next={grade:Math.round(slide('grade',caps.rate)*100)/100,crr:Math.round(slide('crr',7)),cw:Math.round(slide('cw',4))}
    if(Math.abs(next.grade-this.sent.grade)<.04&&next.crr===this.sent.crr&&next.cw===this.sent.cw)return
    this.last=now
    this.work=this.send(simulation(next.grade,next.crr,next.cw)).then(()=>{this.sent=next}).catch(()=>{
      if(this.engaged)this.stop('rejected')
    })
  }
  disable(){
    // This is distinct from pause. A prior resume may still be waiting for
    // a Reset indication. Cancel it even when we are no longer engaged.
    this.enabled=false
    return this.stop()
  }
  stop(reason=''){
    this.rearm++
    if(reason)this.enabled=false
    if(this.state==='stopping')return this.releasing
    if(!this.engaged)return Promise.resolve()
    clearInterval(this.watch)
    this.state='stopping'
    const clear=async()=>{
      // Stop issuing terrain targets immediately. Resolve the one pending
      // operation before the zero-slope and Reset requests. Reset releases
      // ownership and clears the trainer's session timer (our log is local).
      // A stop received while relinquishing control can interrupt a Reset
      // required by an earlier timeout or failed terrain update.
      const releasing=!reason||!this.revoked
      await this.work
      let result=reason,reset=false
      if(this.owned&&!this.closed){
        try{await this.send(simulation())}catch{}
        if(this.owned&&!this.closed){
          try{await this.send([RESET]);reset=true}catch{result='release'}
        }
      }
      if(this.claimUnconfirmed||(releasing&&this.revoked&&!reset))result='release'
      this.owned=false;this.sent=neutral()
      if(result)this.enabled=false
      if(!this.closed)this.set(result?'failed':'off',result)
    }
    this.releasing=clear()
    this.change()
    return this.releasing
  }
  close(){
    this.closed=true;this.enabled=false
    clearInterval(this.watch)
    this.point.removeEventListener(event,this.onReply)
    this.status?.removeEventListener(event,this.onStatus)
    this.pending?.reject(Error('Disconnected'))
    this.owned=false;this.state='off'
  }
}

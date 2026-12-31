// Read power first. A separate session handles optional FTMS control.
import {probe} from './ftms.js'
export const CPS=0x1818, POWER=0x2a63, FTMS=0x1826, BIKE=0x2ad2
export const powerLifetime=2500
const ids=[[CPS,POWER,'CPS'],[FTMS,BIKE,'FTMS']]
export const deviceOptions={
  filters:[{services:[CPS]},{services:[FTMS]},{namePrefix:'KICKR'},{namePrefix:'Wahoo'}],
  optionalServices:[CPS,FTMS]
}
function preferred(primary,alternate,now){
  if(primary&&now-primary.at<1800)return primary
  return !primary||alternate?.at>primary.at?alternate:primary
}
function power(v){return v<0?0:v<=4000?v:null}
function view(packet){
  if(packet instanceof DataView)return packet
  if(ArrayBuffer.isView(packet))return new DataView(packet.buffer,packet.byteOffset,packet.byteLength)
  return new DataView(packet)
}
// Preserve the public power/cadence-only decoder used by existing clients.
export function indoorBike(packet){
  const data=bikeData(packet)
  return data&&{watts:data.watts,cadence:data.cadence}
}
function bikeData(packet){
  const v=view(packet)
  if(v.byteLength<2)return null
  const flags=v.getUint16(0,true)
  let p=2
  // More Data inverts the usual flag logic for instantaneous speed.
  // FTMS 2AD2, unsigned hundredths of km/h -> m/s. An omitted field
  // (continuation packet) does not renew or erase the previous sample.
  let speed
  if(!(flags&1)){
    if(p+2>v.byteLength)return null
    const raw=v.getUint16(p,true)
    speed=raw<=10000?raw/360:null
    p+=2
  }
  if(flags&2)p+=2
  let cadence=null,watts=null
  if(flags&4){
    if(p+2>v.byteLength)return null
    const rpm=v.getUint16(p,true)*.5
    cadence=rpm<=250?rpm:null
    p+=2
  }
  if(flags&8)p+=2
  if(flags&16)p+=3
  if(flags&32)p+=2
  if(flags&64){
    if(p+2>v.byteLength)return null
    watts=power(v.getInt16(p,true))
    p+=2
  }
  if(flags&128)p+=2
  if(flags&256)p+=5
  if(flags&512)p++
  if(flags&1024)p++
  if(flags&2048)p+=2
  if(flags&4096)p+=2
  if(p>v.byteLength)return null
  return {watts,cadence,speed}
}
export function cyclingPower(packet,prev,now){
  const v=view(packet)
  if(v.byteLength<4)return null
  const flags=v.getUint16(0,true),watts=power(v.getInt16(2,true))
  let p=4
  if(flags&1)p++
  if(flags&4)p+=2
  if(flags&16)p+=6
  if(p>v.byteLength)return null
  let crank=null,cadence=null
  if(flags&32){
    if(p+4>v.byteLength)return null
    const count=v.getUint16(p,true),stamp=v.getUint16(p+2,true)
    p+=4
    crank={count,stamp,at:now,cadence:null}
    if(prev){
      const n=(count-prev.count)&65535,dt=(stamp-prev.stamp)&65535
      if(!n||!dt){
        crank=prev;cadence=now-prev.at<2400?prev.cadence:0
      }else if(now-prev.at<64000){
        const result=n*61440/dt
        if(result<=250)cadence=crank.cadence=result
      }
    }
  }
  if(flags&64)p+=4
  if(flags&128)p+=4
  if(flags&256)p+=3
  if(flags&512)p+=2
  if(flags&1024)p+=2
  if(flags&2048)p+=2
  if(p>v.byteLength)return null
  return {watts,cadence,crank}
}
export class Trainer {
  constructor(change,bt=globalThis.navigator?.bluetooth,clock=()=>performance.now(),{readOnly=false,onSample=null}={}){
    this.readOnly=readOnly;this.onSample=onSample
    this.change=change;this.bt=bt;this.clock=clock
    this.control=null;this.releaseIssue=false;this.version=0;this.state='idle';this.device=null
    this.handlers=[];this.reset()
  }
  reset(){
    this.cps=null;this.ftms=null;this.cad=null;this.directCad=null
    this.crank=null;this.when=this.clock();this.received=0;this.wheel=null
  }
  set(state,reason=''){
    this.state=state;this.reason=reason;this.change?.(this)
  }
  get connected(){return this.state==='waiting'||this.state==='ready'}
  // A native bridge can deliver the original capture time on this clock.
  // Web Bluetooth still timestamps the notification at receipt.
  feed(type,data,now=this.clock()){
    const parsed=type==='CPS'?cyclingPower(data,this.crank,now):bikeData(data)
    if(!parsed)return
    if(parsed.speed!==undefined&&(!this.wheel||now>=this.wheel.at))
      this.wheel={value:parsed.speed,at:now}
    // Power-only packets do not invalidate the preceding crank event.
    if(type==='CPS'&&parsed.crank)this.crank=parsed.crank
    if(parsed.cadence!==null)this[type==='CPS'?'cad':'directCad']={value:parsed.cadence,at:now}
    if(parsed.watts===null)return
    this[type==='CPS'?'cps':'ftms']={at:now,value:parsed.watts,type}
    this.received++
    if(this.state==='waiting')this.set('ready')
    if(this.state==='ready')this.onSample?.()
  }
  // Speed has its own expiry. A speed-only FTMS packet must never arm
  // the trainer or keep the power/terrain watchdog alive.
  wheelSpeed(now=this.clock()){
    const sample=this.wheel
    return this.connected&&sample&&now>=sample.at&&now-sample.at<2000?sample.value:null
  }
  read(now=this.clock()){
    const source=preferred(this.cps,this.ftms,now)
    const rpm=preferred(this.directCad,this.cad,now)
    const age=now-(source?.at??this.when)
    const valid=!!source&&this.connected&&age<powerLifetime
    const cadence=rpm&&now-rpm.at<powerLifetime?rpm.value:null
    return {watts:valid?source.value:0,cadence:valid?cadence:null,valid,age,
      source:source?.type??'',lost:!this.connected||age>5200}
  }
  clear(physical=true){
    this.version++
    if(this.control?.busy||this.control?.reason==='release')this.releaseIssue=true
    this.control?.close();this.control=null
    for(const [c,fn] of this.handlers)c.removeEventListener('characteristicvaluechanged',fn)
    this.handlers=[]
    if(this.device){
      this.device.removeEventListener('gattserverdisconnected',this.onDrop)
      if(physical&&this.device.gatt?.connected)this.device.gatt.disconnect()
    }
    this.reset()
  }
  async disconnect(){
    const version=this.version
    if(this.control?.busy)await this.control.disable()
    if(this.version!==version)return
    this.clear();this.device=null;this.set('idle')
  }
  async connect(retry=false) {
    if(!this.bt){this.set('error','unsupported');return false}
    if(this.state==='scanning'||this.state==='connecting')return false
    if(this.control?.busy)return false
    this.clear()
    const token=this.version
    let device=retry?this.device:null
    let timeout,detachPending
    const active=()=>token===this.version&&this.state==='connecting'
    const finish=()=>{
      this.when=this.clock()
      this.releaseIssue=false
      this.set(this.received?'ready':'waiting')
      return true
    }
    try{
      if(!device){
        this.set('scanning')
        device=await this.bt.requestDevice(deviceOptions)
      }
      if(token!==this.version)return false
      this.device=device
      this.onDrop=()=>{
        if(token!==this.version)return
        this.clear(false);this.set('lost','disconnected')
      }
      device.addEventListener('gattserverdisconnected',this.onDrop)
      this.set('connecting')
      const deadline=new Promise((resolve,reject)=>{
        timeout=setTimeout(()=>reject(new Error('timeout')),16000)
      })
      const work=async()=>{
        const server=await device.gatt.connect()
        if(token!==this.version){
          if(device!==this.device||!this.connected&&this.state!=='connecting')server.disconnect()
          return false
        }
        // Serialize GATT operations. Some KICKRs expose both profiles.
        let ftmsService
        for(const [serviceId,charId,type] of ids){
          if(!active())return false
          try{
            const service=await server.getPrimaryService(serviceId)
            if(!active())return false
            if(serviceId===FTMS)ftmsService=service
            const c=await service.getCharacteristic(charId)
            if(!active())return false
            const fn=e=>{if(token===this.version)this.feed(type,e.target.value)}
            c.addEventListener('characteristicvaluechanged',fn)
            const detach=()=>c.removeEventListener('characteristicvaluechanged',fn)
            detachPending=detach
            try{await c.startNotifications()}catch(e){detach();throw e}
            finally{detachPending=null}
            if(!active()){detach();return false}
            this.handlers.push([c,fn])
          }catch(e){
            if(!server.connected)throw e
          }
        }
        if(!active())return false
        if(!this.handlers.length)throw new Error('profile')
        if(ftmsService&&!this.readOnly){
          // Optional control discovery must not take down valid telemetry.
          let probeTimer
          const discovery=probe(ftmsService,{
            valid:()=>token===this.version&&this.read().valid&&!!device.gatt?.connected,
            clock:this.clock,
            change:()=>{if(token===this.version)this.change?.(this)}
          })
          const control=await Promise.race([discovery,new Promise(resolve=>{
            probeTimer=setTimeout(()=>resolve(null),2500)
          })]).finally(()=>clearTimeout(probeTimer))
          if(!active()){control?.close();return false}
          this.control=control
        }
        return finish()
      }
      return await Promise.race([work(),deadline])
    }catch(e){
      if(token!==this.version)return false
      // A stalled second profile must not disconnect a working power stream.
      // Returning from 'connecting' invalidates the rest of the discovery.
      if(e.message==='timeout'&&device?.gatt?.connected&&this.handlers.length&&
        this.cps&&this.clock()-this.cps.at<powerLifetime)return finish()
      this.clear()
      if(e.name==='NotFoundError')this.set('idle','cancel')
      else this.set('error',['profile','timeout'].includes(e.message)?e.message:
        e.name==='SecurityError'?'permission':'connection')
      return false
    }finally{clearTimeout(timeout);detachPending?.()}
  }
}

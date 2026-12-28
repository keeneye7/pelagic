import {Trainer} from '../../src/trainer.js'
import {loadingFor} from '../../src/ftms.js'

// CoreBluetooth owns the link and the control-point state machine. The game
// consumes the same raw measurements, terrain model and user actions as web.
class Terrain {
  constructor(link){
    this.link=link;this.state='off';this.reason=''
    this.strength=.3;this.sent={grade:0};this.armed=false
  }
  get busy(){return this.state==='starting'||this.state==='live'||this.state==='stopping'}
  get enabled(){return this.armed}
  set enabled(value){
    if(this.busy||this.reason==='release'||this.link.control!==this)return
    this.armed=!!value
    this.link.post(this.armed?'arm':'disarm')
  }
  start(){
    if(this.state==='stopping'){this.afterStop=this.armed;return}
    if(!this.armed||this.busy||!this.link.read().valid||this.link.control!==this)return
    this.state='starting';this.last=-Infinity
    this.link.post('start')
  }
  update(ride){
    if(!this.armed||this.link.control!==this||!['starting','live'].includes(this.state))return
    const now=this.link.clock()
    if(!this.link.read(now).valid){this.disable();return}
    if(now-this.last<250)return
    this.last=now
    const {grade,crr,cw}=loadingFor(ride,this.strength)
    this.link.post('terrain',{grade:Math.round(grade*100),rolling:crr,wind:cw})
  }
  notice(event){
    if(this.state==='stopping'&&(event.state==='live'||event.state==='starting'))return
    this.state=event.state
    this.reason=event.reason||''
    if(event.state==='failed'||event.disarmed)this.armed=false
    if(this.reason==='release')this.link.releaseIssue=true
    this.sent.grade=event.grade/100||0
    if(!this.busy){
      this.resolve?.();this.pending=null;this.resolve=null
      const again=this.afterStop&&this.armed
      this.afterStop=false
      if(again)this.start()
    }
    this.link.change?.(this.link)
  }
  stop(){
    this.afterStop=false
    if(!this.busy)return Promise.resolve()
    if(!this.pending){
      this.state='stopping'
      this.pending=new Promise(resolve=>{this.resolve=resolve})
      this.link.post('stop')
    }
    return this.pending
  }
  disable(){
    this.armed=false
    this.link.post('disarm')
    return this.stop()
  }
  close(){
    this.armed=false;this.afterStop=false;this.resolve?.()
  }
}
export class PadTrainer extends Trainer {
  constructor(change,sender,clock,wall=Date.now){
    super(change,sender,clock)
    this.wall=wall
  }
  post(op,body={}){
    this.bt.postMessage({op,session:this.version,...body})
  }
  connect(retry=false){
    if(this.control?.busy||this.state==='scanning'||this.state==='connecting')return
    this.closeLink()
    if(!retry)this.device=null
    const again=!!(retry&&this.device)
    this.set(again?'connecting':'scanning')
    this.post(again?'reconnect':'pick',{ko:globalThis.document?.documentElement.lang==='ko'})
  }
  closeLink(){
    if(this.control?.busy||this.control?.reason==='release')this.releaseIssue=true
    this.control?.close();this.control=null;this.version++;this.reset()
  }
  async disconnect(){
    const version=this.version
    if(this.control?.busy)await this.control.disable()
    if(this.version!==version)return
    this.post('disconnect')
    this.closeLink();this.device=null;this.set('idle')
  }
  receive(event){
    if(event?.session!==this.version)return
    switch(event.type){
      case 'selected':
        this.releaseIssue=false
        this.device={name:event.name}
        this.set('connecting')
        break
      case 'ready':
        this.set('waiting')
        break
      case 'simulation':
        if(this.connected&&!this.control){
          this.control=new Terrain(this)
          this.change?.(this)
        }
        break
      case 'measurement':{
        const age=this.wall()-event.at
        if(this.connected&&age>=-250&&age<500&&['CPS','FTMS'].includes(event.source))
          this.feed(event.source,new Uint8Array(event.bytes))
        break
      }
      case 'control':this.control?.notice(event);break
      case 'failed':
        this.releaseIssue||=!!event.uncertain
        this.closeLink()
        this.set(event.reason==='disconnected'?'lost':'error',event.reason)
        break
    }
  }
}

export function padTrainer(change){
  const link=new PadTrainer(change,webkit.messageHandlers.power)
  globalThis.pelagicPower=event=>link.receive(event)
  return link
}

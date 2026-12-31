import {Trainer,powerLifetime} from '../../src/trainer.js'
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
  reset(){
    super.reset()
    this.capture={CPS:-Infinity,FTMS:-Infinity}
    this.lastPower=-Infinity
    this.signalGap=false
    this.since=-Infinity
  }
  measurement({source,bytes,at}){
    if(!this.connected||!(source==='CPS'||source==='FTMS')||!Number.isFinite(at))return
    // CoreBluetooth and WebKit run on different queues. Age the reading
    // from capture, never from delivery. A late CPS packet must not undo a
    // newer crank reading, nor suppress a separate FTMS cadence packet.
    const age=this.wall()-at
    if(age< -250||age>=powerLifetime)return
    const stamp=this.clock()-Math.max(0,age)
    if(stamp<this.capture[source])return
    this.capture[source]=stamp
    const before=this.received
    this.feed(source,new Uint8Array(bytes),stamp)
    if(this.received===before)return
    if(Number.isFinite(this.lastPower)&&stamp-this.lastPower>=powerLifetime){
      this.signalGap=true
      this.since=stamp
    }
    this.lastPower=Math.max(this.lastPower,stamp)
  }
  // After an outage, one isolated notification (including a CPS/FTMS pair)
  // should not make the resume button flash back on. A new link and a
  // manual pause with uninterrupted power need no additional confirmation.
  get recovering(){
    return this.signalGap&&this.lastPower-this.since<150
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
      case 'measurement':this.measurement(event);break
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

// Keep the two tap targets in place across signal and FTMS transitions.
// A finger already on the device button must never land on Resume.
export function updatePowerPanel(host,trainer,t,ko,sourceError,locked=false){
  const row=host.querySelector('[data-power-panel]')
  if(!row)return false
  const {valid}=trainer.read()
  const blocked=!valid||trainer.recovering
  const status=!trainer.connected?'disconnected':!valid?'stale':blocked?'waiting':
    sourceError==='stale'||trainer.signalGap?'recovered':'ready'
  const key=status+':'+locked+':'+ko
  if(row.dataset.state===key)return true
  row.dataset.state=key
  const play=row.querySelector('[data-action="resume"]')
  const device=row.querySelector('[data-action="device"]')
  const label=(button,text)=>{
    button.title=text
    button.setAttribute('aria-label',text)
    button.lastChild.textContent=text
  }
  label(play,blocked?(ko?'신호 대기':'Waiting'):t.play)
  label(device,blocked?t.again:t.source)
  play.disabled=!!(blocked||locked)
  play.className=blocked?'secondary':'primary'
  device.className=blocked?'primary':'secondary'
  row.querySelector('[role="status"]').textContent=status==='recovered'?
    (ko?'파워 신호가 돌아왔습니다. 출력을 확인한 뒤 직접 재개하세요.':
      'Power readings have returned. Check the power before resuming.'):
    status==='ready'?(ko?'파워 신호 정상':'Power signal ready'):t[status]
  return true
}

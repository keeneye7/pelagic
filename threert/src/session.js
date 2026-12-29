// SPDX-License-Identifier: MIT
import {Ride} from '../../src/ride.js'
import {Formation,teamKits} from '../../src/formation.js'
import {stepForDisplay} from '../../src/displayPose.js'
import {palettes,palette} from '../../src/themes.js'
import {clamp} from '../../src/route.js'
import {places} from '../../src/atlas/route.js'

export const keys={
  KeyC:'view',KeyP:'pause',KeyQ:'order',KeyR:'rider',KeyV:'light',KeyN:'next',KeyL:'lang',
  KeyT:'theme',KeyH:'hide',KeyK:'kit',KeyF:'reduced',KeyM:'sensor',KeyG:'guide',KeyI:'menu',Escape:'escape',
  Space:'pause',ArrowUp:'more',KeyW:'more',ArrowDown:'less',KeyS:'less',KeyX:'coast',
  Digit1:'cam0',Digit2:'cam1',Digit3:'cam2',Digit4:'cam3',Digit5:'cam4',Digit6:'cam5'
}
export const holds={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',KeyB:'brake'}
const stored='pelagic.sumida.v1'
function preferences(){
  try{return JSON.parse(localStorage.getItem(stored))||{}}catch{return {}}
}
export const sensorURL='ws://127.0.0.1:4896/power'
export function sample(message,now){
  let p
  try{p=JSON.parse(message)}catch{return}
  if(!p||!Number.isFinite(p.watts)||p.watts<0||p.watts>4000||
    p.cadence!=null&&(!Number.isFinite(p.cadence)||p.cadence<0||p.cadence>250))return
  return {at:now,watts:p.watts,cadence:p.cadence??null,source:'meter'}
}

// The desktop side of the optional read-only meter bridge. Missing power
// means coasting, never a fallback to the last power or the keyboard demo.
export class Meter {
  open(){
    if(this.socket)return
    this.retryAt=performance.now()+2700
    try{
      const link=this.socket=new WebSocket(sensorURL)
      link.onmessage=e=>{
        if(this.socket===link)this.latest=sample(e.data,performance.now())
      }
      link.onerror=()=>{}
      link.onclose=()=>{
        if(this.socket===link){this.socket=null;this.latest=null}
      }
    }catch{this.socket=null}
  }
  read(now){
    if(!this.socket&&now>=(this.retryAt||0))this.open()
    const current=this.latest
    if(current&&now-current.at>=0&&now-current.at<=1800)return current
    return {source:'meter',watts:0,cadence:null}
  }
  close(){
    this.socket?.close()
    this.socket=this.latest=null
    this.retryAt=0
  }
}

export class Session{
  constructor(route,proof=null,saved=proof?{}:preferences()){
    this.proof=proof
    this.ko=saved.lang==='ko'
    this.theme=palette(saved.theme)
    this.kit=teamKits.includes(saved.kit)?saved.kit:teamKits[0]
    this.reduced=saved.reduced===true
    this.view=proof?.view??(Number.isInteger(saved.view)&&saved.view>=0&&saved.view<6?saved.view:0)
    this.guide=saved.guide!==false
    this.watts=200
    this.hold=new Set()
    this.pause=false;this.menu=false;this.dirty=true
    this.hidden=false;this.sensor=false;this.meter=new Meter()
    const start=proof?.station??places.tokyo.entry
    this.ride=new Ride({mode:'tokyo',route,start})
    this.front=!!(proof?.front??(saved.order==='lead'))
    this.who=(proof?.swap??(saved.who==='yuna'))?'yuna':'san'
    this.arrange()
  }
  arrange(){
    const ride=this.ride
    ride.resetGuide()
    ride.formation=new Formation({kind:'pair',who:this.who,kit:this.kit,order:this.front?'lead':'follow'})
    ride.formation.reset(ride)
  }
  save(){
    if(this.proof)return
    const {theme,view,ko,front,who,kit,guide,reduced}=this
    try{localStorage.setItem(stored,JSON.stringify({theme,view,kit,reduced,lang:ko?'ko':'en',order:front?'lead':'follow',who,guide}))}catch{}
  }
  action(action){
    const {ride}=this
    switch(action){
      case 'escape':
        if(this.menu){this.menu=false;break}
        if(this.hidden){this.hidden=false;break}
        this.pause=!this.pause
        break
      case 'menu':this.menu=!this.menu;this.hidden=false;break
      case 'pause':this.pause=!this.pause;this.hidden=false;break
      case 'guide':this.guide=!this.guide;break
      case 'hide':this.hidden=!this.hidden;this.menu=false;break
      case 'rider':
        this.who=this.who==='yuna'?'san':'yuna'
        ride.formation.config.who=this.who
        break
      case 'reduced':this.reduced=!this.reduced;break
      case 'kit':
        this.kit=teamKits[(teamKits.indexOf(this.kit)+1)%teamKits.length]
        ride.formation.config.kit=this.kit
        break
      case 'order':this.front=!this.front;ride.formation.swap(ride);break
      case 'next':ride.skip();break
      case 'view':this.view=(this.view+1)%6;break
      case 'lang':this.ko=!this.ko;break
      case 'theme':this.theme=palettes[(palettes.indexOf(this.theme)+1)%palettes.length];break
      case 'light':ride.skyMode=(ride.skyMode+1)%4;break
      case 'sensor':
        this.sensor=!this.sensor
        this.live=false
        if(this.sensor){this.watts=0;this.meter.open()}
        else this.meter.close()
        break
      case 'less':case 'more':case 'coast':
        if(!this.sensor)this.watts=action==='coast'?0:clamp(this.watts+(action==='less'?-20:20),0,1200)
        break
      default:
        if(/^cam[0-5]$/.test(action))this.view=Number(action[3])
        else return
    }
    this.dirty=true
    if(this.pause)this.hold.clear()
    if(['lang','theme','rider','order','view','guide','kit','reduced'].includes(action)||action.startsWith('cam'))this.save()
  }
  step(dt){
    const {ride,hold}=this
    if(this.pause)return ride
    const power=this.sensor?this.meter.read(performance.now()):{watts:this.watts}
    this.live=power.at!=null
    const state=stepForDisplay(ride,dt,{...power,steer:+hold.has('right')-Number(hold.has('left')),brake:hold.has('brake')})
    // There is no external event sink in a single-course tour.
    ride.events.length=0
    return state
  }
}

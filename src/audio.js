import {abs,clamp,cos,mix,max,min,mod,noise,sin,smooth} from './route.js'
import {swellAt,contact} from './breaker.js'
import {Foley} from './rideFoley.js'
import {ambience} from './atlas/ambience.js'

const number=(v,otherwise=0)=>Number.isFinite(v)?v:otherwise

// Use the same moving lip and board contact as the surface and the rider.
// A crash first appears ahead, passes overhead and decays into the wake.
function ocean(f,t,clock,s,lane,wet,shore,velocity,turn,jump){
  if(!wet&&!shore){
    for(const key of ['swell','lip','spray','wash'])f.set(key,t,0)
    return
  }
  const face=swellAt(s,clock),ahead=swellAt(s+12,clock),behind=swellAt(s-10,clock)
  const point=contact(face,lane)
  const x=face.front+face.width*sin(face.span)+face.shift*(1-cos(face.span))-lane
  const h=face.tide+face.radius*(1-cos(face.span))-point.y-1.51
  const z=(behind.crash-ahead.crash)*4.2-1.16
  const proximity=1-smooth(1.7,9.5,Math.hypot(x,h,z))
  const crest=face.curl*.27+face.fall*.38+face.crash*.35
  const hit=face.crash*(.59+.41*proximity)
  const side=clamp(x*.157,-.82,.82)
  const lapping=.51+.48*noise(clock*.42+s*.019,578)
  const whip=sin(s*.253-clock*2.34)
  f.set('swell',t,wet*(.112+.178*crest+.091*hit)+shore*.041*lapping,
    118+98*crest+69*hit,wet*(side*.29-.12)+shore*.47,.91+.127*lapping,.167)
  f.set('lip',t,wet*(.039+.087*crest+.093*hit)*(.63+.57*proximity),
    466+638*face.curl+646*hit,x,1+.071*whip,.087,z,h)
  f.set('spray',t,wet*(1-jump)*(.055+.142*hit+.052*turn)*velocity,
    2470+987*hit+411*whip,side*.44+.32*sin(clock*2.39+s*.116),.82+.29*velocity,.052)
  f.set('wash',t,wet*(.023+.041*behind.crash+.033*ahead.crash)+shore*.026*lapping,
    405+350*lapping+314*ahead.crash,wet*(-.38-.25*behind.crash)+shore*.69,.87+.17*lapping,.205)
  return {hit,side}
}

export class RideSound {
  // A supplied context can be an OfflineAudioContext. Only live sessions
  // own the browser's audio device, and only unlock() may acquire it.
  constructor(context=null){
    this.ctx=context;this.owned=!context;this.enabled=true
    this.paused=true;this.events=new Set();this.last=-1
  }
  get active(){return this.enabled}
  set active(value){
    this.enabled=!!value
    if(!this.enabled)this.stop()
  }
  unlock(){
    if(!this.enabled)return
    clearTimeout(this.release)
    try{
      if(!this.ctx||this.ctx.state==='closed'){
        const Audio=globalThis.AudioContext||globalThis.webkitAudioContext
        if(!Audio||!this.owned)return
        this.ctx=new Audio();this.fx=null
      }
      const c=this.ctx
      // A suspend() from the previous pause may still be in flight.
      // Queue the resume on every user gesture, including a rapid restart.
      if(this.owned)c.resume()?.catch(()=>{})
      this.fx??=new Foley(c)
      this.paused=false
    }catch{
      // An unavailable audio device or a denied context must not stop a ride.
      const c=this.ctx
      this.paused=true
      if(this.owned){
        this.ctx=null;this.fx=null
        try{c?.close?.()?.catch(()=>{})}catch{}
      }
    }
  }
  stop(){
    if(this.paused)return
    this.paused=true;this.last=-1;this.events.clear()
    const c=this.ctx
    if(!c||c.state==='closed')return
    this.fx.quiet(c.currentTime)
    // Leave enough time for the final gate to close, then stop rendering
    // the silent graph. A rapid resume cancels this delayed suspension.
    if(this.owned)this.release=setTimeout(()=>{
      if(this.paused&&this.ctx===c&&c.state==='running'){
        try{c.suspend()?.catch(()=>{})}catch{}
      }
    },115)
  }
  accent(type){
    if(!this.paused&&this.enabled&&['jump','land','surge','gate','world'].includes(type)){
      this.events.add(type)
    }
  }
  update(ride,worldTime=ride.time,schedule=0,precipitation=0){
    const c=this.ctx
    if(!c||!this.enabled||this.paused||!this.fx||(this.owned&&c.state!=='running'))return
    // The optional offline recorder can schedule ahead of the audio thread.
    const t=this.owned?c.currentTime:max(c.currentTime,number(schedule)),dt=t-this.last,f=this.fx,events=this.events
    const v=clamp(number(ride.speed),0,44)
    if(v<.051){
      f.quiet(t);events.clear();this.last=-1;return
    }
    if(dt>=0&&dt<.029&&!events.size)return
    const r=ride.r,route=ride.route,s=number(ride.s),lane=number(ride.lane)
    const clock=number(worldTime,t)
    const seam=Math.floor(s/36)!==Math.floor(this.station/36)
    const switched=this.last<0||dt>.41||dt<0||events.has('world')||
      route!==this.route||r.line!==this.line||abs(s-this.station)>max(2.3,dt*v*1.9+1)
    // Station deltas are never a measure of speed. Coordinates can jump by
    // kilometres at a tour handover, lift, course change or chapter skip.
    this.last=t;this.station=s;this.route=route;this.line=r.line
    const wet=clamp(number(r.surf)),sky=clamp(number(r.air))
    const ground=clamp(1-wet-sky)
    const gallery=number(r.gallery),tunnel=gallery>1,covered=gallery>0
    const snow=+!!((route?.snow||r.snow)&&!covered)
    const powder=+!!ride.powder
    const rock=clamp(number(r.trail))*(1-snow)
    const jump=smooth(.002,.142,number(ride.flying))
    const contact=ground*(1-jump)
    const velocity=clamp(v/18,0,1.59)
    const roll=velocity**.78
    const steer=clamp(number(ride.steer)/4.35,-1,1)
    const lean=clamp(number(ride.lean)*1.92,-1,1)
    const bend=clamp(-lean*.85+steer*.24,-1,1)
    const slip=clamp(abs(lean)*.76+.26*abs(steer)+.31*abs(number(r.bank)))
    const brake=ride.braking?1:0
    const cadence=clamp(number(ride.rpm),0,220)
    const power=smooth(3,67,number(ride.watts))
    const shade=clamp(max(number(ride.lift),number(ride.fade)))
    f.level(t,.79*smooth(0,1.22,v)*(1-.83*shade))

    // Wind is a pair of decorrelated earpieces with pressure on the outside
    // of a turn. Quieter in the pacer's slipstream and in the wave's lee.
    const gust=.68+.43*noise(clock*.77+s*.028,1384)+.28*noise(clock*3.5+s*.067,573)
    const cross=clamp((noise(clock*.43+s*.0091,37)-.5)*1.01+bend*.59,-.9,.9)
    const exposure=(tunnel?.26:covered?.43:1)*(ride.draft?.83:1)*(1-.31*wet)
    const wind=.179*velocity*gust*exposure*(1+.19*sky+.073*jump)
    const tone=111+251*velocity+94*sky+51*jump
    const pillar=covered&&!tunnel?1-smooth(.19,1.44,abs(mod(s+3,6)-3)):0
    f.set('left',t,wind*(1-.32*cross)*(1-.34*pillar),tone*(1-.2*cross),-.83,.89+.12*gust,.071)
    f.set('right',t,wind*(1+.32*cross),tone*(1+.2*cross),.83,1.13-.135*gust,.071)
    f.set('collar',t,wind*(.093+.038*slip+.044*sky),940+1120*velocity,-cross*.68,.88+.19*gust,.084)

    // Dry tyre, drive and brake. Rotor speed and the remaining freewheel
    // speed are different, especially when pedalling into a descent.
    const rough=.56+.58*noise(s*.146,7)+.22*noise(s*.51,167)
    const rolling=contact*(1-snow)*roll
    const wheels=ground*(snow?(ride.alpine?.51:.083):1)
    const freeVelocity=max(0,v-cadence*.16)
    const coasting=smooth(.54,4.2,freeVelocity)*(1-.93*power)
    const ratchet=wheels*coasting*roll
    const chain=wheels*power*smooth(2,38,cadence)
    f.set('hub',t,ratchet*.153,1090+202*velocity,.17,.15+.106*freeVelocity,.049)
    f.set('chain',t,chain*(.067+.018*cos(2*number(ride.crank))),1450+cadence*8,.32,cadence*.0071,.069)
    f.set('roll',t,rolling*rough*(.107+.052*rock),237+244*velocity,bend*.21,.57+.46*velocity)
    f.set('tread',t,rolling*(.019+.021*slip+.009*brake),1275+986*velocity,bend*.42,.69+.38*velocity,.056)
    f.set('gravel',t,rolling*rough*(.018+.127*rock),912+709*velocity,-bend*.34,.37+.65*velocity,.045)
    f.set('brake',t,contact*roll*brake*(snow?.024:.131),812+681*velocity+153*rough,bend*.17,.81+.27*velocity,.045)
    // Arcade roofs have one hard wall on the right, an open left side and
    // posts every six metres. Tunnels have continuous walls on both sides.
    const space=route?.atlas?ambience(f,t,clock,route,r,lane):0
    if(precipitation>.002){
      const water=clamp(precipitation)
      f.field('rain',t,'white',water*(.062+.021*gust),1680+640*velocity,-.29,.86,.11,.59)
      f.field('splash',t,'spray',water*rolling*(.04+.048*velocity),2760+830*rough,.38,1.09,.085)
    }
    f.endFields(t)
    f.reflect(t,tunnel?1.09:covered?.728:space)
    f.set('wall',t,roll*(tunnel?.089:covered?.033+.071*pillar:0),
      199+103*velocity+185*pillar,tunnel?.04:.43-1.15*pillar,.98,.035)

    // Compress, shear, then release: the edge disappears off the kicker
    // while air and hub motion continue. A nearby guide carves independently.
    const carve=clamp(slip+.39*brake+.061*abs(sin(s*.122)))
    const ski=snow*contact*roll
    f.set('pack',t,ski*(.117+.14*carve)*rough,205+182*velocity+137*carve,bend*.32,.82+.35*velocity,.067)
    f.set('edge',t,ski*(.041+.131*carve+.017*powder),1040+864*carve+272*velocity,
      -bend*.68,.63+.417*velocity,.047)
    const g=ride.guide,gap=number(g?.s)-s
    const nearby=ride.companion!==false&&g&&gap>1.64&&gap<16?(1-smooth(3,16,gap)):0
    const guide=nearby*roll*(1-smooth(0,.17,number(g?.flying)))*(1-sky)
    const lateral=number(g?.lane)-lane
    f.set('companion',t,guide*(.019+.016*wet+snow*(.038+.087*abs(number(g?.lean)))),
      snow?1703:wet?1260:864,lateral/Math.hypot(lateral,gap*.56,1),.86+.22*velocity,.096)

    const shore=ride.mountain?0:ground*(1-smooth(3,128,number(r.y)))
    const wave=ocean(f,t,clock,s,lane,wet,shore,roll,slip,jump)
    if(!switched){
      const side=bend*.38
      if(covered&&seam&&v>3){
        // Front and rear tyres traverse the joint one wheelbase apart.
        f.hit(t,'white',.163*roll,474,109,.195,.09,.003)
        f.hit(t+1.095/v,'white',.118*roll,359,84,.192,-.08,.004)
      }
      if(events.has('jump'))f.hit(t,'grains',.152,1063,194,.255,side)
      if(events.has('land')||this.inAir&&!ride.flying){
        const force=clamp(.51+this.descent*.051,.5,1.47)
        f.hit(t,'white',.47*force,450,97,.255,side,.004)
        f.hit(t+.038,'white',.24*force,213,68,.32,-side,.009)
        f.hit(t,'grains',(.253+snow*.096+wet*.14)*force,2620,417,.56,-side,.019)
      }
      if(events.has('gate'))f.hit(t,'white',.083,2750,572,.31,side,.061)
      if(events.has('surge'))f.hit(t,'white',.19,475,1183,.87,-side,.176)
      if(wave&&wet>.8&&wave.hit>.43&&this.hit<=.43){
        f.hit(t,'white',.26,525,118,.82,wave.side,.042)
        f.hit(t+.083,'spray',.27,2390,619,.97,wave.side,.058)
      }
      if(ratchet>.16&&this.free<=.16&&velocity>.27)f.hit(t,'pawls',.19,2715,918,.146,.23,.004)
    }
    this.hit=wave?.hit||0;this.free=ratchet
    this.inAir=!!ride.flying;this.descent=max(0,-number(ride.flyV))
    events.clear()
  }
}

import {abs,clamp,cos,exp,floor,max,min,rng,sin,TAU} from './route.js'

// Generate all the exciters at the device rate during the first user gesture.
// No worklet, microphone, media loading or per-sample JS on the render path.
function textures(c,random){
  const hz=c.sampleRate
  const mono=seconds=>c.createBuffer(1,Math.ceil(hz*seconds),hz)
  const white=mono(5.71),w=white.getChannelData(0)
  for(let i=0;i<w.length;i++)w[i]=2*random()-1

  // Fracturing snow and small stones. Clusters of grains leave gaps between
  // louder scuffs. Wrap a grain's decay over the seam of the noise table.
  const grains=mono(4.67),g=grains.getChannelData(0)
  for(let i=0;i<2570;i++){
    const base=floor(random()*g.length)
    const d=hz*(.0006+.0045*random()**2),power=.14+.84*random()**3
    for(let j=0;j<d*3;j++){
      const a=j/d
      g[(base+j)%g.length]+=power*min(1,a*9)*exp(-a)*(random()*2-1)
    }
  }
  // A steel pawl briefly excites the hub shell and the spokes. Tiny variations
  // in timing and damping keep an accelerating freewheel from whistling.
  const pawls=mono(2),p=pawls.getChannelData(0)
  for(let i=0;i<236;i++){
    const base=floor((i+.093*random())*p.length/236)
    const energy=(.58+.41*random())*(i%3===0?1.1:.83)
    const k=TAU*(1+.09*random())/hz
    for(let j=0;j<hz*.0058;j++){
      const a=j/hz,impact=(random()*2-1)*exp(-a*1020)
      const ring=.42*sin(k*j*1720)+.29*cos(k*j*3130)+.16*sin(k*j*4670)
      p[base+j]=energy*(impact+exp(-a*774)*ring)
    }
  }
  // Ear buffeting is coloured by the helmet shell. Spray has both a
  // continuous sheet and individual droplets, unlike the harder road grit.
  const wind=mono(5.71),air=wind.getChannelData(0)
  const spray=mono(4.67),mist=spray.getChannelData(0)
  let low=0,env=0,target=0
  const k=1-exp(-TAU*104/hz),step=floor(.036*hz)
  for(let i=0;i<w.length;i++){
    if(i%step===0)target=random()**2
    env+=(target-env)*k*.119
    low+=(w[i]-low)*k
    air[i]=w[i]*.71+low*(.78+1.46*env)
    if(i<g.length)mist[i]=.57*g[i]+.217*w[i]
  }
  return {white,grains,pawls,wind,spray}
}

// One synthetic stereo impulse. Strong early returns at the concrete wall
// on the right, a softer open side on the left and a diffuse, damped tail.
function concrete(c,random){
  const hz=c.sampleRate,ir=c.createBuffer(2,floor(hz*.79),hz)
  for(let k=0;k<2;k++){
    const a=ir.getChannelData(k)
    for(const [t,power] of [[.018,.73],[.029,-.44],[.044,.38],[.066,.29],[.094,-.2]]){
      const offset=k===0?.0054+.003*random():.0014*random()
      a[floor(hz*(t+offset))]=power*(k===0?.81:1)
    }
    let scatter=0
    for(let i=floor(.024*hz);i<a.length;i++){
      scatter+=.57*(random()*2-1-scatter)
      a[i]+=scatter*exp(-i/hz*6.9)*.046*Math.sqrt(48000/hz)
    }
  }
  return ir
}

function spatial(c,target,directional){
  // Listener space uses x right, y up and -z forward. Reserve a single
  // binaural panner for the crest which can pass both above and behind.
  if(directional&&c.createPanner){
    const p=c.createPanner()
    if(p.positionX){
      p.panningModel='HRTF';p.rolloffFactor=0;p.positionZ.value=-1
      p.connect(target)
      return p
    }
  }
  if(!c.createStereoPanner)return target
  const p=c.createStereoPanner()
  p.connect(target);return p
}

// Avoid adding identical events to native automation queues every frame.
function approach(v,key,param,t,value,tau,threshold){
  if(abs(v[key]-value)<threshold)return
  v[key]=value
  param.setTargetAtTime(value,t,tau)
}

export class Foley {
  constructor(c){
    this.ctx=c;this.random=rng(714936)
    this.table=textures(c,this.random)
    const direct=this.direct=c.createGain(),solid=this.solid=c.createGain()
    const master=this.master=c.createGain(),cut=c.createBiquadFilter()
    direct.gain.value=1.93;master.gain.value=0
    cut.type='highpass';cut.frequency.value=34;cut.Q.value=.61
    solid.connect(direct);direct.connect(cut)
    // Linear through the working range with a bounded knee for coincident
    // impacts. The master follows *all* returns, so muted tails stay silent.
    const safety=c.createWaveShaper(),knee=new Float32Array(2049)
    for(let i=0;i<knee.length;i++){
      const v=i/1024-1
      knee[i]=abs(v)<.46?v:Math.sign(v)*(.46+.243*Math.tanh((abs(v)-.46)/.243))
    }
    safety.curve=knee
    cut.connect(safety);safety.connect(master);master.connect(c.destination)
    const echo=c.createConvolver(),returnGain=c.createGain()
    echo.normalize=false;echo.buffer=concrete(c,this.random)
    returnGain.gain.value=0;this.echo=returnGain.gain
    solid.connect(echo);echo.connect(returnGain);returnGain.connect(direct)
    const voice=(where,kind='white',type='bandpass',q=.62,local=false,random=this.random)=>{
      const filter=c.createBiquadFilter(),pos=spatial(c,where,local)
      filter.type=type;filter.Q.value=q;filter.frequency.value=800
      if(kind==='pawls'&&type==='highpass'){
        // The rear hub is shadowed by the rider's torso. Leave the chain
        // in front of this shelf so load and overrun remain distinguishable.
        const shadow=c.createBiquadFilter()
        shadow.type='highshelf';shadow.frequency.value=3570;shadow.gain.value=-5.8
        filter.connect(shadow);shadow.connect(pos)
      }else filter.connect(pos)
      const buffer=this.table[kind],offset=random()*buffer.duration
      return {buffer,offset,filter,frequency:filter.frequency,pos,local,level:0}
    }
    this.channels={
      left:voice(direct,'wind','lowpass',-.92),
      right:voice(direct,'wind','lowpass',-.92),
      collar:voice(direct),
      roll:voice(solid,'white','bandpass',.83),
      tread:voice(solid),
      gravel:voice(solid,'grains','bandpass',.68),
      chain:voice(solid,'pawls','bandpass',.68),
      hub:voice(solid,'pawls','highpass',-.64),
      brake:voice(solid,'grains','bandpass',1.73),
      wall:voice(solid,'white','bandpass',.94),
      pack:voice(solid,'white','bandpass',.58),
      edge:voice(solid,'grains','bandpass',.56),
      companion:voice(direct,'spray','bandpass',.54),
      swell:voice(direct,'white','lowpass',-1.21),
      lip:voice(direct,'white','bandpass',.59,true),
      spray:voice(direct,'spray','bandpass',.72),
      wash:voice(direct)
    }
    // Keep scenery independent of the random offsets of the rider's impacts.
    const fieldRandom=rng(441972)
    this.fieldVoice=(kind,q)=>voice(direct,kind,'bandpass',q,false,fieldRandom)
    this.shots=new Set();this.reverb=0
    this.on=false
  }
  // Only audible scenery owns a filter and a stereo panner. If the sound
  // returns during the release, it gets a separate pair and its own ramp.
  field(name,t,kind,gain,hz,x,rate=1,tau=.114,q=.72){
    let v=this.fields?.get(name)
    if(!v){
      if(!(gain>.00028))return
      v=this.fieldVoice(kind,q)
      v.name=name
      v.frequency.value=clamp(hz,45,this.ctx.sampleRate*.43)
      if(v.pos.pan)v.pos.pan.value=clamp(x,-1,1)
      this.fields??=new Map()
      this.fields.set(name,v)
    }
    v.live=true
    this.tune(v,t,gain,hz,x,rate,tau)
  }
  endFields(t,quiet=false){
    if(!this.fields?.size)return
    for(const v of this.fields.values()){
      if(quiet||!v.live)this.release(v,t,quiet?.013:.044)
      v.live=false
    }
  }
  release(v,t,tau){
    if(!v.source)return
    if(v.name)this.fields.delete(v.name)
    v.gain.setTargetAtTime(0,t,tau)
    v.source.stop(t+tau*8)
    v.level=0;v.source=null
  }
  set(name,t,gain,hz,x=0,rate=1,tau=.079,z=-1,y=0){
    this.tune(this.channels[name],t,gain,hz,x,rate,tau,z,y)
  }
  tune(v,t,gain,hz,x,rate,tau,z=-1,y=0){
    const p=v.pos
    if(!(gain>(v.source ? .00013 : .00028))){
      this.release(v,t,tau);return
    }
    const speed=v.source?tau:.012
    // Start a loop only while its surface is in earshot. An outgoing layer
    // keeps its own short release, even if a new one starts immediately.
    if(!v.source){
      const source=v.source=this.ctx.createBufferSource(),amp=this.ctx.createGain()
      source.buffer=v.buffer;source.loop=true
      v.rate=source.playbackRate;v.rate.value=v.speed=clamp(rate,.16,3.1)
      amp.gain.value=0;v.gain=amp.gain
      source.connect(amp);amp.connect(v.filter)
      if(v.name)source.onended=()=>{
        source.disconnect?.();amp.disconnect?.();v.filter.disconnect?.()
        if(p!==this.direct)p.disconnect?.()
        source.onended=null
      }
      source.start(t,v.offset)
    }
    approach(v,'level',v.gain,t,gain,tau,.000093)
    approach(v,'hz',v.frequency,t,clamp(hz,45,this.ctx.sampleRate*.43),speed,1.5)
    approach(v,'speed',v.rate,t,clamp(rate,.16,3.1),speed,.0028)
    if(p.pan){
      const pan=v.local?x/Math.hypot(x,max(1,abs(z)),y):clamp(x,-1,1)
      approach(v,'x',p.pan,t,pan,speed,.0102)
    }else if(p.positionX){
      approach(v,'x',p.positionX,t,x,speed,.091)
      approach(v,'z',p.positionZ,t,z,speed,.091)
      approach(v,'y',p.positionY,t,y,speed,.091)
    }
  }
  reflect(t,gain){
    approach(this,'reverb',this.echo,t,gain,gain?.073:.154,.005)
  }
  // Single short cloth, mechanical or snow impacts. Sweep only a noise
  // filter. Each finite source releases itself on completion.
  hit(t,kind,peak,high,low,length,pan=0,attack=.006){
    if(!this.on||peak<=0||this.shots.size>=24)return
    const c=this.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),amp=c.createGain()
    s.buffer=this.table[kind];f.type='bandpass';f.Q.value=.83
    f.frequency.setValueAtTime(high,t)
    f.frequency.exponentialRampToValueAtTime(low,t+length)
    amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(peak,t+attack)
    amp.gain.exponentialRampToValueAtTime(.00001,t+length)
    amp.gain.setValueAtTime(0,t+length+.005)
    const pos=spatial(c,this.solid,false)
    if(pos.pan)pos.pan.value=clamp(pan,-1,1)
    s.connect(f);f.connect(amp);amp.connect(pos)
    this.shots.add(s)
    s.onended=()=>this.shots.delete(s)
    s.start(t,this.random()*(s.buffer.duration-length-.01),length+.006)
  }
  level(t,value){
    if(this.on&&this.volume===value)return
    if(!this.on||this.volume===0)this.master.gain.cancelScheduledValues(t)
    this.on=true;this.volume=value
    this.master.gain.setTargetAtTime(value,t,value===0?.024:.067)
    if(value===0)this.master.gain.setValueAtTime(0,t+.23)
  }
  quiet(t){
    if(!this.on)return
    this.on=false
    const a=this.master.gain
    a.cancelScheduledValues(t);a.setTargetAtTime(0,t,.006);a.setValueAtTime(0,t+.067)
    this.echo.setTargetAtTime(0,t,.015);this.reverb=0
    this.endFields(t,true)
    for(const v of Object.values(this.channels))this.release(v,t,.013)
    for(const node of this.shots)node.stop(t+.069)
    this.shots.clear()
  }
}

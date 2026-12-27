import { Route, LENGTH, chapters, clamp, sin, cos, smooth, mix, hash, damp, min, max, mod, TAU } from './route.js'

// A fixed 120 Hz clock keeps power integration, leaning and airtime independent
// of display Hz. "Distance" is along the road, not a raw trainer odometer.
import {realAcceleration} from './descent.js'
export class Ride {
  constructor({mode='voyage',seed=0,reference=165,start=0,assist=true,route=null}={}){
    this.route=route||new Route(mode,seed)
    this.alpine=!!this.route.alpine;this.launched=false;this.braking=false
    this.reference=reference
    this.assist=assist
    this.mode=mode
    this.time=0;this.distance=0;this.joules=0;this.maxPower=0;this.topSpeed=0;this.drop=0;this.turns=0
    this.samples=[];this.acc=0;this.watts=0;this.rpm=0;this.speed=0
    this.gates=0;this.combo=0;this.best=0;this.energy=0;this.bursts=0
    this.points=0;this.crank=0;this.wheel=0;this.spent=0
    this.startedAt=Date.now()
    this.events=[]
    this.seek(start)
  }
  seek(s){
    this.s=s;this.r=this.route.sample(s)
    this.nextGate=Math.floor((s-52)/66)+1
    this.gate=this.route.gate(this.nextGate)
    this.lane=this.alpine?.85:0;this.lean=0;this.steer=0;this.flying=0;this.flyV=0
    this.jumpTimer=0;this.manual=0;this.boost=0;this.pulse=0
    this.guide={s:s+12,lane:.85,speed:this.speed,crank:0,wheel:0,power:0,lean:0}
  }
  skip(index){
    if(this.alpine){
      const start=[40,2900,6570,11750][index]
      this.seek(this.s-this.r.p+start+(start<=this.r.p?this.route.length:0))
      this.events.push(['chapter',index]);return
    }
    const dest=chapters[index].view
    this.seek(this.s-mod(this.s,LENGTH)+dest+(dest<=mod(this.s,LENGTH)?LENGTH:0))
    this.combo=0
    this.events.push(['chapter',index])
  }
  jump(){
    if(!this.alpine&&this.jumpTimer<=0&&this.flying<=0&&this.speed>3){
      this.flyV=5+this.speed*.17;this.jumpTimer=2.45
      this.events.push(['jump'])
    }
  }
  step(dt,input) {
    this.acc+=clamp(dt,0,.35)
    while(this.acc>=1/120-1e-10){this.tick(input,1/120);this.acc-=1/120}
  }
  tick(input,dt) {
    const r=this.r, w=clamp(input.watts||0,0,4000)
    const rpm=input.cadence===null||input.cadence===undefined
      ? (w?clamp(42+Math.sqrt(w)*3.05,25,144):0):clamp(input.cadence,0,250)
    const u=w/this.reference, s=this.s
    this.watts=damp(this.watts,w,3.4,dt);this.rpm=damp(this.rpm,rpm,5,dt)
    this.crank+=TAU*this.rpm/60*dt
    this.wheel+=this.speed/.356*dt
    this.time+=dt;this.maxPower=max(this.maxPower,w);this.joules+=w*dt
    this.pulse=max(0,this.pulse-dt*1.8)
    this.boost=max(0,this.boost-dt)
    // Riding harder charges a hands-free launch. A freewheel bleeds charge.
    if(!this.boost&&!this.alpine){
      this.energy=clamp(this.energy+dt*(u===0?-.16:(u<.42?u*.018:.032+max(0,u-.73)*.29)))
      if(this.energy>=1){
        this.energy=0;this.boost=3.25;this.bursts++;this.pulse=1;this.jump()
        this.events.push(['surge'])
      }
    }
    const g=this.guide, gap=g.s-s
    this.draft=this.companion!==false&&gap>0&&gap<9&&Math.abs(g.lane-this.lane)<1.1
    const downhill=clamp(-r.pitch*7,-1.4,2.5)
    const drive=10.9*Math.cbrt(u)*(1+.18*r.surf+.25*r.air+.06*r.trail)
      +downhill*min(1,2*u)+smooth(0,.55,this.boost)*8+(this.draft&&w?1.1:0)
    const accel=this.alpine?realAcceleration(this,w,input):clamp((max(0,drive)-this.speed)*(w===0?.6:1.03),-6,5.7)
    this.speed=max(0,this.speed+accel*dt)
    if(this.speed<.06&&!w)this.speed=0
    const step=dt*this.speed
    this.s+=step/r.metric;this.distance+=step
    this.r=this.route.sample(this.s)
    this.topSpeed=max(this.topSpeed,this.speed*3.6)
    if(this.alpine)this.drop+=max(0,r.y-this.r.y)
    if(this.r.ch!==r.ch)this.events.push(['chapter',this.r.ch,+(this.r.grade??100*Math.tan(this.r.pitch)).toFixed(2)])
    this.jumpTimer-=dt
    this.flyV-=dt*11
    this.flying=max(0,this.flying+this.flyV*dt)
    if(!this.flying)this.flyV=0
    const axis=input.steer||0
    this.manual=axis?2.0:max(0,this.manual-dt)
    const bound=r.width*.81
    const target=this.alpine?.86+clamp(this.route.sample(this.r.p+6,true,true).curvature*9,-.72,.78):this.collect===false?0:this.gate.lane
    const lateral=this.manual||!this.assist?axis*4.35:clamp((target-this.lane)*1.45,-2.4,2.4)
    this.steer=damp(this.steer,lateral*min(1,this.speed*.2),7,dt)
    this.lane=clamp(this.lane+dt*this.steer,-bound,bound)
    this.lean=damp(this.lean,clamp(-this.steer*.086-r.curvature*this.speed*this.speed*.076,-.53,.53),5,dt)
    if(this.s>=this.gate.s){
      const hit=Math.abs(this.lane-this.gate.lane)<1.12
      if(hit&&this.collect!==false&&!this.alpine){
        this.combo++;this.gates++;this.points+=100*min(5,this.combo)
        this.best=max(this.combo,this.best)
        this.energy=min(1,this.energy+.081);this.pulse=1
        this.events.push(['gate',this.combo])
      }else if(this.collect!==false&&!this.alpine){this.combo=0;this.events.push(['miss'])}
      this.gate=this.route.gate(++this.nextGate)
    }
    // The pacer decides whether to pull, attack a rise, or wait for the rider.
    const cruise=1+.11*sin(.18*this.time)+.09*cos(this.time*.43)
    const attack=hash(Math.floor(this.time/7)+888)>.74||r.pitch>.13
    g.power=this.reference*(cruise+(attack?.23:0))*min(1,this.speed*.2)
    const pacing=clamp((11-gap)*.41,-6,8)
    g.speed=damp(g.speed,clamp(.52*this.speed+5.5*Math.cbrt(g.power/this.reference)+pacing+(attack?.9:0),0,max(0,this.speed*1.55)),1.25,dt)
    if(this.alpine){
      const gr=this.route.sample(g.s)
      g.speed=damp(g.speed,clamp(this.speed+(8-gap)*.61,0,gr.limit*1.016),4,dt)
      g.lean=damp(g.lean,clamp(-gr.curvature*g.speed*g.speed*.082,-.54,.54),6,dt)
    }
    g.s+=g.speed*dt/this.route.sample(g.s).metric
    g.lane=damp(g.lane,(this.alpine?.28:.72)*sin(g.s*.043)+.87*(1-.47*r.trail),1.5,dt)
    g.crank+=dt*(g.speed&&(!this.alpine||g.speed<14)?8.1+(attack?1.7:0):0);g.wheel+=dt*g.speed/.356
    if(Math.floor(this.time)>this.samples.length){
      this.samples.push([Math.round(this.time),Math.round(this.distance*10)/10,Math.round(w),Math.round(rpm),+(this.speed*3.6).toFixed(1),this.r.ch,+(this.r.grade??100*Math.tan(this.r.pitch)).toFixed(2)])
    }
  }
  get stats(){
    return {time:this.time,distance:this.distance,avgPower:this.time?Math.round(this.joules/this.time):0,maxPower:this.maxPower,
      drop:this.drop,topSpeed:this.topSpeed,kj:this.joules/1000,points:this.points,gates:this.gates,best:this.best,bursts:this.bursts}
  }
  csv(){
    return ['elapsed_s,distance_m,power_w,cadence_rpm,virtual_speed_kmh,chapter,grade_pct',
      ...this.samples.map(row=>row.slice(0,5).concat(this.alpine?'ALPINE':chapters[row[5]].kind,row[6]).join(','))].join('\r\n')+'\r\n'
  }
}

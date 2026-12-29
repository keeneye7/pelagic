import { Route, LENGTH, chapters, clamp, sin, cos, smooth, mix, hash, damp, min, max, mod, TAU } from './route.js'

// A fixed 120 Hz clock keeps power integration, leaning and airtime independent
// of display Hz. "Distance" is along the road, not a raw trainer odometer.
import {freerideAcceleration,advanceFreeride} from './trailLine.js'
import {glide,carve} from './powderLine.js'
import {realAcceleration} from './descent.js'
import {forwardStep} from './wheelPath.js'
import {surfLine} from './surfFlow.js'
import {cadenceForPower} from './pedalMotion.js'
import {Pacing,racingLine,descendTogether,corridorLean} from './pacing.js'
// Start alongside the centre lines even on the first frame of a jump
// into a coastal segment. The turn offset follows the lane through the
// apex and fades before a launch or the start of a wooden trail.
export function coastLine(r,leader=false){
  const road=(1-smooth(.002,.325,r.water))*(1-r.trail)
  const apex=clamp(r.curvature*8,-.266,.266)
  const onRoad=r.width*(leader?.426:.49)+apex+(leader?.26:.12)*sin(r.s*(leader?.043:.025))
  return mix(leader?.72*sin(r.s*.043)+.87*(1-.47*r.trail):.22*sin(.025*r.s),onRoad,road)
}

export class Ride {
  constructor({mode='voyage',seed=0,reference=165,start=0,assist=true,route=null}={}){
    this.route=route||new Route(mode,seed)
    this.alpine=!!this.route.alpine;this.extreme=!!this.route.extreme
    this.powder=!!this.route.powder;this.mountain=this.alpine||this.extreme;this.launched=false;this.braking=false
    this.reference=reference
    this.assist=assist
    this.mode=mode;this.skyMode=0
    this.time=0;this.distance=0;this.joules=0;this.maxPower=0;this.topSpeed=0;this.drop=0;this.turns=0
    this.sampledGrade=0;this.sampledSpeed=0;this.sampledChapter=''
    this.samples=[];this.ticks=0;this.wattSum=0;this.rpmSum=0;this.rpmCount=0;this.acc=0;this.watts=0;this.rpm=0;this.speed=0
    this.gates=0;this.combo=0;this.best=0;this.energy=0;this.bursts=0
    this.points=0;this.crank=0;this.wheel=0;this.spent=0
    this.startedAt=Date.now()
    this.events=[];this.pace=new Pacing()
    this.seek(start)
  }
  continueFrom(previous){
    // A deliberate course change while paused starts at the new trailhead.
    // All sensor samples and workout totals are part of the same ride.
    for(const key of ['time','ticks','distance','spent','joules','maxPower','topSpeed','drop','turns',
      'sampledGrade','sampledSpeed','sampledChapter','samples','wattSum','rpmSum','rpmCount','acc','gates','best','points','bursts','startedAt','skyMode']){
      this[key]=previous[key]
    }
    this.pace=previous.pace;this.pace.breakSequence()
    this.mixed=true
    this.crank=previous.crank;this.wheel=previous.wheel
    this.watts=previous.watts;this.rpm=previous.rpm
    this.speed=this.guide.speed=Math.min(previous.speed,this.r.limit??30)
    this.launched=previous.launched
    return this
  }
  seek(s){
    // Shared by display snapshots. Even a short seek starts a fresh trail.
    this.trailStart={s}
    if(this.networkRide){this.draft=false;this.liveDraft=false;this.paceGroup=null;this.paceForce=0}
    this.s=s;this.r=this.route.sample(s)
    this.pace.breakSequence()
    this.lift=0;this.lifting=false;this.fromHere=0
    this.nextGate=Math.floor((s-52)/66)+1
    this.gate=this.route.gate(this.nextGate)
    this.lane=this.route.atlas&&!this.route.park?.647:this.alpine?.85:this.extreme?0:coastLine(this.r)*(1-this.r.water)*(1-this.r.trail);this.lean=0;this.steer=0;this.flying=0;this.flyV=0
    this.splash=null
    this.landing=0;this.airTime=0;this.jumpTimer=0;this.manual=0;this.boost=0;this.pulse=0
    this.resetGuide()
    this.formation?.reset(this)
  }
  resetGuide(){
    const s=this.s
    this.guide={s:s+(this.powder?7.8:this.alpine?Math.max(this.r.spacing,4.69):10),lane:this.route.atlas&&!this.route.park?.763:.85,speed:this.speed,crank:0,wheel:0,power:0,lean:0}
    if(!this.mountain&&this.r.water<.001&&this.r.trail<.001)this.guide.lane=coastLine(this.route.sample(this.guide.s),true)
  }
  skip(index=(this.r.ch+1)%(this.route.starts?.length??chapters.length)){
    if(this.mountain){
      const start=this.route.starts[index]
      this.seek(this.s-this.r.p+start+(start<=this.r.p?this.route.length:0))
      this.events.push(['chapter',index]);return
    }
    const dest=chapters[index].view
    this.seek(this.s-mod(this.s,LENGTH)+dest+(dest<=mod(this.s,LENGTH)?LENGTH:0))
    this.combo=0
    this.events.push(['chapter',index])
  }
  jump(){
    if(!this.mountain&&this.jumpTimer<=0&&this.flying<=0&&this.speed>3){
      // A foil exits the wave with a shallower pitch than a dirt ramp.
      this.flyV=mix(5+this.speed*.17,4.33+min(this.speed,27)*.045,smooth(.21,.69,this.r.surf))
      this.jumpTimer=2.45
      this.events.push(['jump'])
    }
  }
  step(dt,input,display=null) {
    this.acc+=Number.isFinite(dt)?clamp(dt,0,1):0
    while(this.acc>=1/120-1e-10){
      if(display&&this.acc<2/120-1e-10)display.capture(this)
      this.tick(input,1/120)
      this.acc-=1/120
    }
  }
  tick(input,dt) {
    const r=this.r, w=clamp(input.watts||0,0,4000)
    const rpm=input.cadence===null||input.cadence===undefined
      ? cadenceForPower(w):clamp(input.cadence,0,250)
    const u=w/this.reference, s=this.s
    this.watts=damp(this.watts,w,3.4,dt);this.rpm=damp(this.rpm,rpm,5,dt)
    this.crank+=TAU*this.rpm/60*dt
    this.wheel+=this.speed/.356*dt
    this.time=(++this.ticks)/120
    this.wattSum+=w
    if(!input.source||input.cadence!=null){this.rpmSum+=rpm;this.rpmCount++}
    this.maxPower=max(this.maxPower,w);this.joules+=w*dt
    this.pulse=max(0,this.pulse-dt*1.8)
    this.boost=max(0,this.boost-dt)
    // Riding harder charges a hands-free launch. A freewheel bleeds charge.
    if(!this.boost&&!this.mountain){
      this.energy=clamp(this.energy+dt*(u===0?-.16:(u<.42?u*.018:.032+max(0,u-.73)*.29)))
      if(this.energy>=1){
        this.energy=0;this.boost=3.25;this.bursts++;this.pulse=1;if(r.surf>.5||r.trail>.5)this.jump()
        this.events.push(['surge'])
      }
    }
    const g=this.guide, gap=g.s-s
    this.draft=this.networkRide?this.liveDraft===true:this.companion!==false&&
      (!this.formation?.line||this.formation.line.visible!==false)&&gap>(this.formation?1.8:0)&&gap<9&&Math.abs(g.lane-this.lane)<1.1
    if(w>0)this.launched=true
    const slope=sin(r.pitch)
    const water=r.surf,sky=r.air,ground=1-r.water
    const assisted=10.94*Math.cbrt(u)*(1+.44*water+.78*sky+.186*r.trail)
    const gradeDrive=max(0,-slope)*ground
    const climb=ground*.26*smooth(.017,.372,slope)
    const cruiseSpeed=assisted*(1-climb)+smooth(0,.55,this.boost)*7.25+(this.draft&&w?.8:0)
    const rim=Math.min(31,cruiseSpeed+gradeDrive*31.7)
    // Hold momentum on a descent. Coasting on level ground gradually
    // comes to a stop. Flight and water use their own drive curves.
    const hold=w?1:(this.launched?smooth(.035,.23,gradeDrive):0)
    const limit=mix(30,14,smooth(.027,.062,Math.abs(r.curvature)))
    const goal=hold*Math.min(rim,limit+4*r.water)
    const change=clamp((goal-this.speed)*(w?.61:.237),-5.45,4.89+gradeDrive*4.6)
    const accel=this.powder?glide(this,w,input):this.extreme?freerideAcceleration(this,w,input):this.alpine?realAcceleration(this,w,input):input.brake?-6.2:change
    // Optional online pace assistance. This is a bounded virtual force,
    // applied after the ordinary terrain model and before distance advances.
    // The trainer bridge and power integrator never receive this value.
    let group=0
    if(this.networkRide&&this.paceGroup&&w>0&&!input.brake&&!this.braking&&!this.flying){
      const {offset,speed}=this.paceGroup
      const urge=.49*clamp(offset,-12,12)+.73*clamp(speed-this.speed,-5,5)
      const top=this.mountain?r.limit*(this.route.snow?.90:.96):Math.min(31,limit+4*r.water)
      const effort=smooth(0,35,w)*smooth(.05,1.8,this.speed)
      if(Number.isFinite(urge)&&Number.isFinite(top)){
        const room=urge>0?smooth(0,1.85,top-this.speed):smooth(1,4,this.speed)
        group=clamp(urge,-2.4,2.4)*effort*room
      }
    }
    this.paceForce=group
    this.speed=max(0,this.speed+(accel+group)*dt)
    if(this.speed<.06&&!w)this.speed=0
    const step=dt*this.speed
    this.s+=step/r.metric;this.distance+=step;this.fromHere+=step
    this.r=this.route.sample(this.s)
    const prevLane=this.lane
    const axis=input.steer||0
    this.manual=axis?2.0:max(0,this.manual-dt)
    const urban=this.route.atlas&&!this.route.park
    const bound=urban?r.width-.636:r.width*.81
    let target=this.gate.lane
    if(this.powder)target=-.55*sin(s*.064)-.46*cos(s*.03)
    else if(this.extreme)target=clamp(this.route.sample(this.s+6).curvature*5,-.56,.56)
    else if(this.alpine)target=racingLine(this.route,this.r.p,this.speed)
    else if(this.collect===false){
      target=coastLine(r)
      if(r.surf)target+=r.surf*surfLine(s,this.time,this.watts/this.reference)
    }
    const command=urban?clamp(axis*4.35,4.38*(-bound-this.lane),4.38*(bound-this.lane)):axis*4.35
    const lateral=this.manual||!this.assist?command:clamp((target-this.lane)*(this.alpine?3.76:1.45),-2.4,2.4)
    this.steer=damp(this.steer,lateral*min(1,this.speed*.2),7,dt)
    const possible=clamp(clamp(this.lane+dt*this.steer,-bound,bound)-this.lane,-step*.90,step*.90)
    this.lane+=possible
    if(urban)this.steer=possible/dt
    if(step>0&&(this.alpine||(!this.mountain&&r.water===0&&r.trail===0))){
      const advance=forwardStep(this.route,r,this.r,prevLane,this.lane,step)
      this.s=s+advance;this.r=this.route.sample(this.s)
    }
    this.topSpeed=max(this.topSpeed,this.speed*3.6)
    if(this.mountain&&(!this.route.atlas||this.route.loop||r.p<=this.r.p))this.drop+=max(0,r.y-this.r.y)
    if((this.powder||this.alpine)&&!this.route.loop){
      const remaining=this.r.remaining??this.route.length-this.r.p
      if(this.r.p<r.p||this.r.line!==r.line){
        this.lifting=true;this.lift=1
        this.guide.s=this.s+(this.powder?7.4:9.5)
      }
      if(this.lifting){
        this.lift=max(0,this.lift-dt*1.39)
        if(!this.lift)this.lifting=false
      }else this.lift=(1-smooth(.25,1.,remaining/max(this.speed,1.36)))*smooth(.06,2.54,this.speed)
    }
    if(this.r.ch!==r.ch)this.events.push(['chapter',this.r.ch,+(this.r.grade??100*Math.tan(this.r.pitch)).toFixed(2)])
    this.jumpTimer-=dt
    if(this.splash&&this.time-this.splash.time>1.22)this.splash=null
    if(!this.extreme){
      const airborne=this.flying>0
      this.flyV-=dt*11
      this.flying=max(0,this.flying+this.flyV*dt)
      if(!this.flying){
        if(airborne&&this.r.surf>.64){
          this.splash={s:this.s,time:this.time,speed:this.speed,lane:this.lane,load:clamp(-this.flyV/5.35)}
          this.events.push(['land'])
        }
        this.flyV=0
      }
    }
    const lateralG=r.curvature*this.speed*this.speed
    const tilt=this.alpine?clamp(-Math.atan(lateralG/9.80665)-this.steer*.074,-.673,.673):
      clamp(-this.steer*.086-lateralG*.076,-.53,.53)
    this.lean=damp(this.lean,tilt,this.alpine?6.92:5,dt)
    if(urban)this.lean=corridorLean(this.r,this.lane,this.lean)
    if(this.s>=this.gate.s){
      const hit=Math.abs(this.lane-this.gate.lane)<1.12
      if(hit&&this.collect!==false&&!this.mountain){
        this.combo++;this.gates++;this.points+=100*min(5,this.combo)
        this.best=max(this.combo,this.best)
        this.energy=min(1,this.energy+.081);this.pulse=1
        this.events.push(['gate',this.combo])
      }else if(this.collect!==false&&!this.mountain){this.combo=0;this.events.push(['miss'])}
      this.gate=this.route.gate(++this.nextGate)
    }
    // The pacer decides whether to pull, attack a rise, or wait for the rider.
    if(!this.formation||this.extreme&&!this.formation.line){
      if(this.alpine)descendTogether(this,g,dt,!this.route.loop&&this.r.p<r.p?6.25:gap)
      else this.paceTogether(g,r,gap,dt)
    }
    if(this.powder){
      if(!this.formation?.line)carve(this,dt)
    }else if(this.extreme)advanceFreeride(this,r,dt)
    this.formation?.step(this,dt)
    // Stop time here. A pause, jump or course switch can change the
    // speed cap, road and season without adding another sensor interval.
    this.sampledSpeed=this.speed
    this.sampledGrade=this.r.grade??100*Math.tan(this.r.pitch)
    this.sampledChapter=this.route.atlas?this.route.mode.toUpperCase():
      this.powder?'POWDER':this.extreme?(this.route.snow?'SNOWPARK':'FREERIDE'):
      this.alpine?(this.route.snow?'WINTER':'ALPINE'):chapters[this.r.ch].kind
    if(this.ticks%120===0)this.record()
  }
  paceTogether(g,r,gap,dt){
    const cruise=1+.11*sin(.18*this.time)+.09*cos(this.time*.43)
    const attack=hash(Math.floor(this.time/7)+888)>.74||r.pitch>.13
    g.power=this.reference*(cruise+(attack?.23:0))*mix(.60,1.31,clamp(this.pace.forecast/1.78))*min(1,this.speed*.2)
    const pacing=clamp((10+3.27*sin(this.time*.22)-gap)*.67,-5,10)
    g.speed=damp(g.speed,clamp(.74*this.speed+3.19*Math.cbrt(g.power/this.reference)+pacing+(attack?.9:0),0,max(0,this.speed*1.55)),1.25,dt)
    const gr=this.route.sample(g.s)
    if(this.mountain){
      g.speed=damp(g.speed,clamp(this.speed+(8-gap)*.61,0,gr.limit*1.016),4,dt)
      g.lean=damp(g.lean,clamp(-gr.curvature*g.speed*g.speed*.082,-.54,.54),6,dt)
    }
    g.s+=g.speed*dt/gr.metric
    const lane=this.mountain?.72*sin(g.s*.043)+.87*(1-.47*r.trail):coastLine(gr,true)
    const prev=g.lane
    g.lane=damp(prev,lane,1.5*min(1,g.speed*.3),dt)
    if(!this.mountain){
      g.steer=(g.lane-prev)/dt
      const angle=Math.atan(gr.curvature*g.speed*g.speed/9.80665)
      g.lean=damp(g.lean,clamp(-angle-.074*g.steer,-.56,.56)*(1-.77*gr.water),6.2,dt)
    }
    if(!this.mountain){
      const separation=g.s-this.s
      // The adaptive companion matches a surge or eases off when the
      // rider freewheels. Handle a steep incline without crossing bikes.
      const lead=5.25+1.16*sin(this.time*.263)
      const pull=this.speed+min(2.5,1.8*(lead-separation))
      if(g.speed<pull){
        g.s+=dt*(pull-g.speed)/max(1,r.metric)
        g.speed=pull
      }
      g.s=max(g.s,this.s+3.53)
    }
    g.crank+=dt*(g.speed&&(!this.mountain||g.speed<14)?8.1+(attack?1.7:0):0);g.wheel+=dt*g.speed/.356
  }
  sampleRow(ticks){
    const rpmSec=this.rpmCount?+(this.rpmSum/this.rpmCount).toFixed(1):''
    return [+this.time.toFixed(6),Math.round(this.distance*10)/10,+(this.wattSum/ticks).toFixed(2),rpmSec,+(this.sampledSpeed*3.6).toFixed(1),this.sampledChapter,+this.sampledGrade.toFixed(2)]
  }
  record(){
    const row=this.sampleRow(120)
    this.pace.observe(this.wattSum/120,this.reference,row[3],this.r,this.braking)
    this.samples.push(row)
    this.rpmCount=0;this.rpmSum=0;this.wattSum=0
  }
  get stats(){
    return {time:this.time,distance:this.distance,avgPower:this.time?Math.round(this.joules/this.time):0,maxPower:this.maxPower,
      drop:this.drop,topSpeed:this.topSpeed,kj:this.joules/1000,points:this.points,gates:this.gates,best:this.best,bursts:this.bursts}
  }
  csv(){
    const rows=this.samples.map(row=>row.join(','))
    const tail=this.ticks%120
    if(tail)rows.push(this.sampleRow(tail).join(','))
    return ['elapsed_s,distance_m,power_w,cadence_rpm,virtual_speed_kmh,chapter,grade_pct',
      ...rows].join('\r\n')+'\r\n'
  }
}

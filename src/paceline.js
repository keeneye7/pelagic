import {clamp,damp,mix,sin,smooth,TAU} from './route.js'
import {airborne} from './trailLine.js'
import {corridorLean} from './pacing.js'

// Sample by distance, not time. A long stop must leave the whole bend in
// memory. At .08 m per sample the ring spans at least 15 m. Lanes belong to
// the local route coordinate system and never leave the current ride.
const count=192
export class WheelLine{
  track=new Float64Array(count)
  lanes=new Float32Array(count)
  reset(s,lane){
    this.n=1;this.last=0
    this.track[0]=s;this.lanes[0]=lane
  }
  observe(s,lane){
    const d=s-this.track[this.last]
    if(!this.n||d<0||d>1)return this.reset(s,lane)
    if(d<.08)return
    this.last=(this.last+1)%count
    this.n=Math.min(this.n+1,count)
    this.track[this.last]=s;this.lanes[this.last]=lane
  }
  at(s){
    const i=(this.last+count+1-this.n)%count
    if(s<=this.track[i])return this.lanes[i]
    if(s>=this.track[this.last])return this.lanes[this.last]
    let a=i,b=i+this.n-1
    while(b-a>1){
      const mid=(a+b)>>1
      if(this.track[mid%count]<=s)a=mid
      else b=mid
    }
    a%=count;b%=count
    return mix(this.lanes[a],this.lanes[b],(s-this.track[a])/(this.track[b]-this.track[a]))
  }
}

function spacing(ride,pace){
  const {r,speed,time}=ride
  const pulse=sin(time*.28+.15)
  const base=pace==='social'?3.02+.12*pulse:pace==='surge'?4.18+1.73*smooth(-.33,.92,pulse):3.65+.18*pulse
  const open=1.4*smooth(9,23,speed)+.58*smooth(.013,.081,Math.abs(r.curvature||0))
  if(ride.powder)return 6.14+.33*base+open*.52
  if(ride.extreme)return 4.33+.42*base+open*.53
  return clamp(base+open+1.27*(r.surf||0)+1.84*(r.air||0)+.71*(r.trail||0),2.87,8.76)
}
export function clearLane(route,r){
  return Math.max(.1,Math.min(r.width*.79,r.width-(route.atlas&&!route.park?.71:.48)))
}
function bound(ride,r){
  return ride.extreme&&!ride.powder?.49:clearLane(ride.route,r)
}

// A pair has a fixed order. Only the virtual rider is adjusted. The
// peloton still has independent attacks, passing lanes and role biases.
export class Paceline {
  constructor({order,pace}){
    this.direction=order==='lead'?-1:1
    this.pace=pace
    if(this.direction<0)this.history=new WheelLine()
  }
  reset(ride){
    const {guide:g,s,lane,speed}=ride
    this.history?.reset(s,lane)
    this.gap=spacing(ride,this.pace)
    this.previous=s
    g.s=s+this.direction*this.gap
    const r=ride.route.sample(g.s),width=bound(ride,r)
    g.lane=clamp(lane,-width,width)
    g.speed=speed;g.steer=0;g.rpm=ride.rpm||0
    g.lastTrail=r;g.flying=g.flyV=g.airTime=g.landing=0
    g.crank=ride.crank+1.17
  }
  step(ride,dt){
    const {route,s,guide:g,speed,lane,time,alpine,extreme,powder}=ride
    const stride=s-this.previous
    if(stride<0||stride>1){this.reset(ride);return}
    this.previous=s
    this.history?.observe(s,lane)
    const lastGap=this.gap,motion=smooth(.04,2.45,speed)
    const change=damp(this.gap,spacing(ride,this.pace),1.21,dt)-this.gap
    // Neither bike can reverse during braking, a stop or a tight bend.
    const rate=Math.min(1.52*dt*motion,.56*stride)
    this.gap+=clamp(change,-rate,rate)
    const advance=stride+this.direction*(this.gap-lastGap)
    g.s=s+this.direction*this.gap
    const r=route.sample(g.s),width=bound(ride,r)
    const aim=this.history?this.history.at(g.s):lane+clamp(ride.steer*.135,-.19,.19)
    const want=clamp(aim,-width,width)
    const old=g.lane
    const roll=Math.min(4.36*dt,1.2*stride)
    g.lane=clamp(old+clamp(damp(old,want,this.history?22:12,dt)-old,-roll,roll),-width,width)
    g.steer=(g.lane-old)/dt
    g.speed=Math.max(0,speed+this.direction*(this.gap-lastGap)*(r.metric||1)/dt)
    const curve=r.curvature||0
    const turn=clamp(-Math.atan(curve*g.speed*g.speed/9.81)-.075*g.steer,-.6,.6)
    g.lean=damp(g.lean,turn*(1-.76*(r.water||0)),6.7,dt)
    if(route.atlas&&!route.park)g.lean=corridorLean(r,g.lane,g.lean)
    const cadence=alpine||extreme?smooth(0,4,g.speed)*(1-smooth(12,17,g.speed))*(1-smooth(.026,.06,Math.abs(curve))):motion
    const effort=clamp(ride.pace.forecast,.49,1.85)
    const response=clamp((g.speed-speed)*.57,-.32,.45)
    g.power=ride.reference*effort*cadence*(.93+response)
    const rhythm=clamp(ride.rpm*.62+32+3.2*sin(.8*time)+18*response,48,114)
    g.rpm=damp(g.rpm||0,cadence*rhythm,4,dt)
    g.crank+=dt*g.rpm*TAU/60
    g.wheel+=advance*(r.metric||1)/(alpine?.343:.356)
    if(extreme&&!powder)airborne(g,g.lastTrail,r,dt)
    g.lastTrail=r
  }
}

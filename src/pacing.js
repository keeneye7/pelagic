import {clamp,cos,damp,mix,sin,smooth} from './route.js'

// A session-local, one-second-ahead effort predictor. Normalised LMS learns
// from completed seconds only, with the previous context as the input and
// freshly observed watts as its label. This only advises the virtual rider.
const prior=[0,.59,.06,.06,.03,-.095,.04]
const dot=(x,y)=>{let v=0;for(let i=0;i<x.length;i++)v+=x[i]*y[i];return v}
export class Pacing{
  constructor(){
    this.weights=Float64Array.from(prior)
    this.breakSequence()
  }
  breakSequence(){
    this.context=null
    this.forecast=1
    this.effort=1
    this.trend=1
  }
  observe(power,reference,cadence,r,braking){
    const target=clamp(power/reference,0,2.55)
    const last=this.context
    if(last){
      const error=clamp(target-this.forecast,-.91,.91)
      const k=.241*error/(.26+dot(last,last))
      for(let i=0;i<this.weights.length;i++){
        const w=this.weights[i]
        this.weights[i]=clamp(w+k*last[i]+.002*(prior[i]-w),-1.3,1.3)
      }
    }
    this.trend=mix(this.trend,target,.188)
    const grade=clamp(Math.tan(r.pitch)*6,-1,1)
    const turn=smooth(.009,.069,Math.abs(r.curvature))
    const spin=cadence===''?0:clamp((cadence-81)/46,-1,1)
    this.context=[1,target-1,target-this.effort,this.trend-1,grade,Math.max(turn,Number(!!braking)),spin]
    this.effort=target
    this.forecast=clamp(1+dot(this.context,this.weights),0,2.2)
    return this.forecast
  }
}

// Look through the apex before committing to the inside. Sample on either
// side of the bend, staying on the right of the centre marking. A near lane
// target reacts to the turn while an earlier, wider setup leaves room for it.
export function racingLine(route,station,speed,leader=false){
  const offset=leader?.247:.164
  const ahead=clamp(speed*offset,1.6,4.)
  const turns=route.bends,n=turns.length-1
  const bend=d=>{
    const f=route.loop?route.station(station+ahead+d):clamp(station+ahead+d,0,n-.001),i=Math.floor(f)
    return mix(turns[i],turns[i+1],f-i)
  }
  const look=clamp(11+speed*.62,13,26)
  const inner=Math.tanh((bend(-3)+bend(3)+bend(0))*7.34)
  const setup=Math.tanh(21*bend(look))
  const exit=Math.tanh(14*bend(-look))
  const drift=leader?.242*sin(station*.041+.79)+.128*sin(station*.093):
    .158*sin(station*.041+.22)
  const apex=(leader?.87:.71)*inner
  const out=(.568*setup+.275*exit)*(1-.89*Math.abs(inner))
  const margin=.525*smooth(.094,.18,bend(0))
  const line=clamp(1.204+apex-out+drift*(1-Math.abs(inner)*.74)-margin,.36,2.27)
  if(route.atlas&&!route.park){
    // A narrow two-way path needs room for the bars and shoulders. Ease
    // both bikes in before the turn, including the Manhattan exit ramp.
    const width=route.widthAt(station)
    const edge=width-.66-.48*smooth(.016,.096,Math.max(Math.abs(bend(0)),Math.abs(bend(8))))
    const goal=(line-1.208)*.407+Math.min(width*.397,.788)+(leader?.057:-.039)
    return Math.min(goal,edge)
  }
  return line
}

// The contact patch can be within the lane while the helmet leans into
// a rail. Reserve shoulder, yaw and curve clearance independently on both
// sides. Clamp the actual bank in world space, then return to the road frame.
export function corridorLean(road,lane,lean){
  const side=lean+road.bank<0?1:-1
  const room=road.width-.475-side*lane
  if(room>=1.03)return lean
  const cap=Math.asin(clamp(room/1.354,0,1))
  return -side*Math.min(Math.abs(lean+road.bank),cap)-road.bank
}

// The lead bike brakes before the viewer reaches a hairpin and pulls out
// of it earlier. Gap is a state with a velocity, never a camera offset.
export function descendTogether(ride,g,dt,priorGap){
  const {route,r,s,speed,pace}=ride
  const gap=clamp(priorGap,2.96,10.2)
  const front=route.sample(r.p+gap,true,true)
  const tight=smooth(.008,.075,Math.abs(front.curvature))
  const fast=smooth(3,19,speed)
  const pull=smooth(.18,1.36,pace.forecast)
  const drive=clamp(ride.watts/ride.reference,0,1.92)
  const sweep=sin(s*.0217+.34)+.55*cos(s*.042-.46)
  const openGap=clamp(4.13+fast*(1.21+1.08*sweep+1.47*(pull-.51))-
    tight*1.19-1.13*(drive-1.),r.spacing+.15,8.51)
  const closeGap=Math.max(r.spacing+.07,3.28+.154*sweep+.19*(1.-pull))
  const target=mix(openGap,closeGap,r.cover||0)
  const speedDelta=clamp((target-gap)*1.32+.49*clamp(front.limit-r.limit,-3.7,1.55),-2.57,2.6)
  const separation=damp(g.relativeSpeed||0,speedDelta,3.37,dt)*smooth(.12,1.6,speed)
  g.relativeSpeed=separation
  const updated=clamp(gap+Math.max(-speed,separation)*dt,r.spacing,9.5)
  g.s=s+updated
  g.speed=Math.max(0,speed+(updated-gap)/dt)
  const track=racingLine(route,front.p,g.speed,true)
  const prev=g.lane
  const step=dt*Math.min(speed*.22,2.08)
  g.lane=clamp(damp(prev,track,3.9,dt),prev-step,prev+step)
  g.steer=(g.lane-prev)/dt
  g.braking=front.limit<g.speed+.16||ride.braking&&gap<3.5
  const lean=-Math.atan(front.curvature*g.speed*g.speed/9.80665)
  g.lean=damp(g.lean,clamp(lean-.069*g.steer,-.692,.692),7.4,dt)
  if(route.atlas&&!route.park)g.lean=corridorLean(front,g.lane,g.lean)
  const pedal=smooth(0,4,speed)*(1-smooth(10.8+2.6*pull,14.4+2.74*pull,speed))*(1-smooth(.016,.038,Math.abs(front.curvature)))
  g.power=ride.reference*pace.forecast*pedal
  g.spin=damp(g.spin||0,g.braking?0:pedal*(5.92+3.59*pull),4.,dt)
  g.crank+=dt*g.spin
  // Unweight the inside pedal before the deepest part of the turn.
  if(Math.abs(g.lean)>.15&&g.spin<1.8&&speed>2){
    const delta=Math.sign(g.lean)*Math.PI*.5-g.crank
    const phase=Math.atan2(sin(delta),cos(delta))
    g.crank+=dt*clamp(phase*5.8,-3.9,5.2)
  }
  g.wheel+=dt*g.speed/.343
}

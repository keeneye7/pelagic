// SPDX-License-Identifier: MIT
import {Ride} from '../ride.js'
import {clamp} from '../route.js'
import {castRoles,peopleChoices,peopleRanges,validId} from './people/identity.js'
import {placeCast,excludePilot,selectFive} from './people/layout.js'

export const views=['chase','side','high','front','rider','drone','bird']
export const bikes=castRoles.slice(0,3)
export const isPilot=id=>id===-1||validId(id)
const int=(n,a,b,fallback)=>Number.isInteger(n)&&n>=a&&n<=b?n:fallback
export function preferences(raw){
  const out={}
  for(const [key,choices] of Object.entries(peopleChoices)){
    if(choices.includes(raw?.[key]))out[key]=raw[key]
  }
  for(const [key,[lo,hi]] of Object.entries(peopleRanges)){
    const v=raw?.[key]
    if(Number.isFinite(v)){
      const m=key==='walkSpeed'?100:1
      out[key]=Math.round(clamp(v,lo,hi)*m)/m
    }
  }
  return out
}
export function expedition(raw={}){
  const profiles={}
  for(let id=-1;id<24;id++){
    const profile=preferences(raw?.profiles?.[id])
    if(Object.keys(profile).length)profiles[id]=profile
  }
  const pilot={role:bikes.includes(raw?.pilot?.role)?raw.pilot.role:'road',id:int(raw?.pilot?.id,-1,23,-1)}
  const seed=int(raw?.seed,0,99999,7)
  let cast=null,guest=null
  const ids=raw?.cast?.ids
  if(Array.isArray(ids)&&ids.length===5&&new Set(ids).size===5&&ids.every(validId))
    cast=excludePilot({ids:[...ids],only:raw.cast.only===true},pilot.id)
  else if(validId(raw?.guest?.id)&&pilot.id!==raw.guest.id&&['walk','fan'].includes(raw.guest.role))
    guest={id:raw.guest.id,role:raw.guest.role}
  return {pilot,cast,guest,profiles,seed,density:int(raw?.density,0,3,2),
    view:int(raw?.view,0,views.length-1,0),film:raw?.film!==false}
}
export function anchorPeople(plan,s,clock){
  placeCast(plan.cast,s,clock)
  if(plan.guest){plan.guest.anchor=s+8;plan.guest.clock=clock}
}
export function setPilot(plan,id,role){
  if(!isPilot(id)||!bikes.includes(role))throw RangeError('Unknown rider or cycle')
  plan.pilot={id,role}
  excludePilot(plan.cast,id)
  if(plan.guest?.id===id)plan.guest=null
}
// Resolve the cast shown in the editor without editing the current
// ride or a bookmark. The same projection is used for actual departure.
export function lineup(plan,id,role){
  const next={...plan,cast:plan.cast?{...plan.cast,ids:[...plan.cast.ids]}:null}
  if(bikes.includes(role))setPilot(next,id,role)
  else if(validId(id)&&(role==='walk'||role==='fan')){
    if(next.pilot.id===id)setPilot(next,-1,'road')
    next.cast=null
    next.guest={id,role}
    next.density=Math.max(next.density,1)
  }else throw RangeError('Unknown guest')
  return next
}
export function setParty(plan,ids=selectFive(plan.seed,plan.pilot.id),only=false){
  plan.cast=excludePilot({ids:[...ids],only},plan.pilot.id)
  plan.guest=null
  plan.density=Math.max(1,plan.density)
}

// A single Ride owns the sensor clock, CSV samples and effort integrals.
// Only the local map axes change at a boundary. Never restart a trainer.
export class KoreaRide extends Ride{
  constructor(route,{start=0,config={},reference=165,assist=true}={}){
    super({mode:route.mode,route,start:clamp(start,0,route.length-.01),reference,assist})
    this.alone=true
    this.companion=false
    this.korea=expedition(config)
    this.origin=this.s
    anchorPeople(this.korea,this.s,0)
    this.crank=1.21
    this.finished=false
    this.waiting=false
    this.incoming=null
  }
  queue(route){
    const a=this.route.info,b=route?.info
    if(this.finished||!a||!b||this.route.next!==route.mode||a.group!==b.group||
       b.n!==a.n+1||a.last!==b.first||Math.abs(a.end-b.start)>.02||
       Math.abs(this.route.y(this.route.length)-route.y(0))>.3)
      throw Error('Disconnected Korea stages')
    this.incoming=route
    if(this.waiting)this.cross()
  }
  cross(){
    const next=this.incoming
    this.overshoot??=Math.max(0,this.s-this.route.length)
    if(!next){
      this.s=this.route.length
      this.r=this.route.sample(this.s)
      this.waiting=!!this.route.next
      this.finished=!this.waiting
      return
    }
    const {lane,lean,steer,manual}=this
    this.route=next
    this.mode=next.mode
    this.seek(this.overshoot)
    Object.assign(this,{lane,lean,steer,manual})
    this.origin=0
    this.guide.speed=this.speed
    this.focus=null
    this.crossedAt=this.time
    anchorPeople(this.korea,0,this.time)
    this.waiting=false
    this.incoming=null
    this.overshoot=null
    this.events.push(['world',next.info.n])
  }
  tick(input,dt){
    if(this.waiting||this.finished)return
    super.tick(input,dt)
    // Open Pelagic descents use a lift at their end. Here the next road
    // continues at the wheel without a return to the start or a fade-out.
    this.lift=0
    if(this.s>=this.route.length)this.cross()
  }
  get fraction(){return this.s/this.route.length}
  get courseFraction(){return 1-this.route.remaining(this.s)/this.route.group.gameLength}
  arriveFrom(previous){
    this.continueFrom(previous)
    this.companion=false
    anchorPeople(this.korea,this.origin,this.time)
    return this
  }
  changeCast(config){
    this.korea=expedition(config)
    this.origin=this.s
    anchorPeople(this.korea,this.s,this.time)
  }
}

import {clamp,smooth,mix,sin,cos} from './route.js'

// Work in route coordinates. Samples are independent of the render origin,
// camera, previous frame and simulation tick. A shorter chord guides the
// head while the eyes can pick up the next turn a little earlier.
function sight(route,r,s,metres,limit,rotation,height,out){
  const d=Math.min(limit,metres/Math.max(.25,r.metric||1))
  if(d<.2)return
  const pt=route.sample(s+d)
  if(pt.line!==r.line)return
  const dx=pt.x-r.x,forward=r.z===undefined?d:r.z-pt.z
  const length=Math.hypot(dx,forward)
  if(!(length>.12))return
  const azimuth=Math.atan2(-dx,forward)
  const a=azimuth-rotation.y
  out.road=Math.atan2(sin(azimuth-r.yaw),cos(azimuth-r.yaw))
  const pitch=Math.atan2(pt.y-r.y-height,length)-rotation.x
  // Local horizontal and vertical axes turn with the bike. Do the
  // conversion before sharing the turn between neck and eyes.
  const yaw=Math.atan2(sin(a),cos(a))
  const bank=rotation.z
  out.yaw=cos(bank)*yaw-sin(bank)*pitch
  out.pitch=sin(bank)*yaw+cos(bank)*pitch
}

export function gazeState(){
  return {near:{},far:{},corner:0,turn:0,rise:0,level:0,eyeX:0,eyeY:0,weight:0}
}

export function readAhead(out,ride,rotation,reduced=false,route=ride.route,r=ride.r){
  const {s,speed}=ride
  out.corner=out.turn=out.rise=out.level=out.eyeX=out.eyeY=out.weight=0
  const {near,far}=out
  near.road=far.road=near.yaw=near.pitch=far.yaw=far.pitch=0
  if(!route||!r||!(speed>.15)||!Number.isFinite(s))return out
  // A lift is a cut. Never join the foot of one run to the next ridge.
  const left=r.remaining??(r.alpine&&!route.loop?route.length-r.p:Infinity)
  const limit=Math.max(0,left-.01)
  const motion=smooth(.15,3.1,speed)*smooth(.2,3.75,limit)
  if(!motion)return out
  const reach=clamp(3.2+speed*1.19,4.3,26)
  const height=Math.max(0,ride.flying||0)
  sight(route,r,s,.51*reach,limit,rotation,height,near)
  sight(route,r,s,reach,limit,rotation,height,far)
  const strength=motion*(reduced?.27:1)
  // Saturate gently instead of locking the neck at the apex. Counter
  // some of the bike roll and keep an airborne rider looking at landing.
  const bearing=mix(near.yaw,far.yaw,.39)
  const pitch=mix(near.pitch,far.pitch,.46)
  // Camera guidance follows the road alone, independent of head roll,
  // the rider's weight shift and steering corrections.
  out.corner=.426*Math.tanh(2.14*mix(near.road,far.road,.39))*motion
  out.turn=.426*Math.tanh(bearing*2.14)*strength
  out.rise=.132*Math.tanh(pitch*3.6)*strength
  out.level=-.124*Math.tanh(rotation.z*1.74)*strength
  out.eyeX=-.34*Math.tanh(4.3*(far.yaw-.79*bearing))*strength
  out.eyeY=.183*Math.tanh(4.9*(far.pitch-.55*pitch))*strength
  out.weight=motion
  return out
}

// A nonverbal exchange between fictional local partners. Only the
// display rigs retain these cues. Do not write to a workout or predict
// gestures for a person connected through a private room.
export function response(){
  return {route:null,turn:0,eyes:0,nod:0,smile:0}
}
function beat(t,a,b,c,d){
  return smooth(a,b,t)*(1-smooth(c,d,t))
}
function respond(out,time,direction,strength,reply){
  const t=time-(reply?.29:0)
  const neck=beat(t,.076,.452,.83,1.31)
  // Eyes arrive first, then compensate as the head catches up.
  const fix=beat(t,0,.106,.76,.914)
  out.turn=-direction*strength*neck*(reply?.583:.633)
  out.eyes=direction*strength*(.725*fix-.207*neck)
  out.nod=strength*(.042*neck-(reply?.129:.044)*beat(t,.433,.645,.674,.935))
  out.smile=strength*(reply?.541:.436)*beat(t,.231,.634,1.17,1.953)
}
export function exchange(hero,partner,ride,active){
  for(const out of [hero,partner]){
    out.turn=out.eyes=out.nod=out.smile=0
    out.route=null
  }
  const {r,s,time,formation,guide,route}=ride
  if(!active||!formation||ride.networkRide||!guide||!Number.isFinite(time)||
    !r||r.powder||ride.extreme||ride.lifting||ride.flying||r.water||r.trail)return
  partner.route=route
  const cycle=Math.floor(time/22)
  const phase=time-cycle*22-3.62-1.816*sin(4.76*cycle)
  if(phase<=0||phase>=2.271)return
  const dx=guide.lane-ride.lane
  const gap=Math.abs(s-guide.s)*(r.metric||1)
  const speed=ride.speed
  const line=formation.line
  const position=line?(line.visible?smooth(2.45,2.89,gap)*(1-smooth(5.36,6.22,gap))*(1-smooth(.2,.73,Math.abs(dx))):0):
    smooth(.96,1.29,Math.abs(dx))*(1-smooth(.73,1.36,gap))
  const strength=position*smooth(1.5,4.5,speed)*(1-smooth(10.8,15.1,speed))
    *(1-smooth(.052,.209,Math.abs(ride.lean||0)))
    *(1-smooth(.14,.83,Math.abs(ride.steer||0)))
  if(!(strength>0))return
  const limit=r.remaining??(r.alpine&&!route.loop?route.length-r.p:Infinity)
  const ahead=clamp(speed*1.75,6,26)/(r.metric||1)
  if(limit<ahead+.01)return
  const exit=route.sample(s+ahead)
  if(exit.line!==r.line||exit.water||exit.trail)return
  const turn=Math.max(Math.abs(r.curvature||0),Math.abs(exit.curvature||0))
  const grade=Math.max(Math.abs(r.pitch||0),Math.abs(exit.pitch||0))
  const attention=strength*(1-smooth(.005,.019,turn))*(1-smooth(.081,.18,grade))
  if(line){
    // The front rider checks a shoulder and the following rider nods.
    // They no longer turn toward an empty space beside the handlebars.
    const lead=guide.s>s?partner:hero,back=lead===hero?partner:hero
    const inside=(ride.lane||guide.lane)>=0?-1:1
    respond(lead,phase,inside,attention*.81,false)
    respond(back,phase,-inside,attention*.79,true)
    back.eyes=back.turn=0
    back.nod*=.84
    return
  }
  const side=Math.sign(dx),reply=cycle%2===1
  respond(hero,phase,side,attention,reply)
  respond(partner,phase,-side,attention,!reply)
}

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

export function readAhead(out,ride,rotation,reduced=false){
  const {route,r,s,speed}=ride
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

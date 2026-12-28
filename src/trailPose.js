import {clamp,mix,sin,smooth} from './route.js'

// Estimate touchdown from height and vertical speed relative to the
// passing ground. Clearance can keep increasing after the apex. Maintain
// the takeoff pitch while the wheels leave the lip.
export function airBlend(rider,pitch){
  const h=rider.flying||0
  if(h<=0)return 0
  const v=(rider.flyV||0)-rider.speed*sin(pitch)
  const g=9.80665
  const seconds=(v+Math.sqrt(v*v+2*g*h))/g
  const free=smooth(0,.49,seconds)
  return mix(1,free,smooth(0,.18,rider.airTime??.18))
}

export function trailPitch(rider,pitch){
  const compress=.063*sin((rider.landing||0)*Math.PI)
  if(!(rider.flying>0))return pitch-compress
  const angle=Math.atan2(rider.flyV||0,Math.max(3,rider.speed))
  const glide=mix(rider.launchPitch??pitch,clamp(angle*.79+.048,-.416,.327),
    smooth(0,.27,rider.airTime||0))
  return mix(pitch,glide,airBlend(rider,pitch))-compress
}

// Join the camera's terrain offset to the arc over the first part of
// the jump. Match the runout on approach, without a cut at the apex.
export function trailCameraOffset(rider,frame,roadOffset,trail){
  if(!(rider.flying>0))return roadOffset
  const t=rider.airTime||0
  const entry=-sin(rider.launchPitch||0)*trail
  const arc=mix(entry,2.12-.72*clamp(rider.flyV/8,-1,1),smooth(.014,1.06,t))
  return mix(roadOffset,arc,smooth(0,.219,t)*airBlend(rider,frame.pitch))
}

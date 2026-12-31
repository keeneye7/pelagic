// SPDX-License-Identifier: MIT
import {Euler,Quaternion,Vector3} from 'three'

const {atan2,abs,hypot,sin,tanh,min,max}=Math
const fade=(a,b,x)=>{
  const t=min(1,max(0,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
const up=new Vector3(0,1,0)
const angles=new Euler(0,0,0,'YXZ')
const rotation=new Quaternion(),focus=new Vector3()

// Use a stable point on the bicycle, not the lens. The camera can be
// following, above the road, or looking backwards at the rider. Pedal
// roll and the small cockpit spring must not oscillate a spectator's aim.
export function riderCentre(out,r,lane,g,person){
  out.copy(g.collar).applyEuler(angles.set(g.back,0,0)).add(g.hip)
  if(person.low)out.add(focus.copy(g.neck).applyEuler(angles.set(g.neckPitch,0,0)))
  out.y-=.056
  out.z-=.056
  out.applyEuler(angles.set(r.pitch||0,r.yaw||0,r.bank||0,'YXZ'))
  out.x+=r.x+lane*(r.dn??1)
  out.y+=r.y+lane*(r.bank||0)
  out.z+=r.z+lane*r.dx
  return out
}

// Residual eye motion is in iris radii. Drive a recorded walk or a full
// bicycle pose only after IK. Keep wrists on the bars and feet planted.
// The only full upper-body turn is for a stationary person filming.
export function notice(a,p,local,seed=0){
  if(!local)return p
  const target=focus.copy(local).sub(p.head)
  const {x,y,z}=target
  const d=hypot(x,z)
  if(d>24||d<.2||abs(y)>3)return p
  const filming=a.fan&&(p.gesture==='photo'||p.gesture==='video')
  // Don't distract a pedestrian taking a picture, a running commuter or
  // every passing cyclist. A return to the same station repeats the cue.
  const action=a.motion.behavior
  const social=action==='social'?1:action==='spirited'?.83:.51
  const eager=seed*.74+social*.18
  const street=a.walk?(a.motion.walkStyle==='run'?.23:a.motion.walkStyle==='commute'?.37:.85):.48
  const interested=a.fan?1:street*fade(.28,.73,eager)*(1-p.raise)
  if(!interested)return p
  const reach=a.fan?16+5*social+2*seed:a.foot?10+seed*3:6+seed*2
  // Fade before the target moves behind the observer or onto an overpass.
  const cone=a.fan?fade(-.14,.26,-z/d):a.walk?fade(-.1,.52,-z/d):fade(.02,.58,-z/d)
  const proximity=1-fade(reach*.48,reach,d)
  const strength=interested*cone*proximity*(1-fade(1.45,2.85,abs(y)))
  if(strength<.0001)return p
  const yaw=atan2(-x,-z),pitch=atan2(y,d)
  const pan=filming?.51*tanh(yaw/.62)*strength:0
  // Rotate the spine, shoulders, wrists and both elbows about the same
  // pivot. This preserves all four arm lengths and the distance between
  // the two grips on a phone even for extreme height settings.
  if(filming)turnTorso(p,pan)
  const cap=a.fan?.91:a.walk?.57:.41
  const want=cap*tanh(.87*yaw/cap)
  const nod=a.fan&&!filming?.027*sin(p.phase+seed):0
  const tilt=.295*tanh(.81*pitch/.295)+nod
  const head=rotation.setFromEuler(angles.set(tilt,want,.019*sin(p.phase+seed),'YXZ'))
  p.look.slerp(head,strength)
  target.copy(local).sub(p.head).applyQuaternion(rotation.copy(p.look).invert()).normalize()
  const smile=a.fan?(filming?.12:.32+.36*social):.167*social
  p.attention={strength,pan,
    irisX:strength*.41*tanh(3.5*target.x),irisY:strength*.239*tanh(4.67*target.y),
    tilt:filming?strength*.24*tanh(pitch/.32):0,smile}
  return p
}

function turnTorso(p,pan){
  rotation.setFromAxisAngle(up,pan)
  p.torso.premultiply(rotation)
  const move=v=>v.sub(p.hip).applyQuaternion(rotation).add(p.hip)
  move(p.sh);move(p.head)
  for(const limb of p.legs){
    move(limb.shoulder);move(limb.elbow);move(limb.hand)
  }
}

// The phone, both hands and both forearms tilt together about the line
// through the shoulder sockets. The two contacts don't slide as the
// subject moves down the hill or settles into the recumbent seat.
export function framePhone(p){
  const k=p.attention?.strength??0
  const drift=(p.gesture==='video'?.073:.014)*sin(p.phase)*(1-.85*k)
  const pan=(p.attention?.pan??0)+drift
  const tilt=(p.attention?.tilt??0)-.05*(1-k)+.006*sin(p.phase*2)
  turnTorso(p,drift)
  const hinge=focus.set(Math.cos(pan),0,-sin(pan))
  rotation.setFromAxisAngle(hinge,tilt)
  for(const {shoulder,elbow,hand} of p.legs){
    elbow.sub(shoulder).applyQuaternion(rotation).add(shoulder)
    hand.sub(shoulder).applyQuaternion(rotation).add(shoulder)
  }
  p.phone={pan,tilt}
  return p
}

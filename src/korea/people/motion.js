// Pelagic coordinates in metres: right +X, up +Y, forward −Z.
// The same joint solution feeds the studio, the pack and the portable clips.
import {Vector3,Quaternion,Euler} from 'three'
import {dimensions,limitHip,reachBar} from '../../fit.js'
import {notice,framePhone} from './attention.js'
import {gripCentre} from '../../roadPose.js'
import {stride as walkStride,gait,contact} from './stride.js'

export const TAU=2*Math.PI
// Phase offset for a lifted arm and for fitting the bag above its shoulder.
export const signalPhase=.39
const {sin,cos,sqrt,PI,floor,abs,min,max}=Math
const V=(...v)=>new Vector3(...v)
const rot=(x=0,y=0,z=0)=>new Quaternion().setFromEuler(new Euler(x,y,z,'XZY'))
const sat=v=>max(0,min(v,1))
const smooth=t=>sat(t)**2*(3-2*sat(t))
const unitX=V(1,0,0)
const rigs=new WeakMap()

// The ankle offset is expressed in the shoe, not in the crank. The original
// Pelagic shoe has a cleat at local (0, −75, −69) mm from the ankle.
export function heel(roll,shoe){
  return V(0,.075*shoe,.069*shoe).applyAxisAngle(unitX,roll)
}
export function rig(a){
  if(rigs.has(a))return rigs.get(a)
  const f=dimensions(a.fit)
  const H=a.fit.height/100,L=f.shin+f.thigh,arm=(a.low?.164:.17)*Math.sqrt(L/.879)
  const {posture,walkStyle}=a.motion
  const racing=posture==='race',relaxed=posture==='relaxed',running=walkStyle==='run'
  const back=a.foot?(running?-.159:walkStyle==='tour'?-.04:-.078):
    a.low?(relaxed?.824:racing?.565:.697):
    a.city?(relaxed?-.16:racing?-.43:-.265):(relaxed?-.69:racing?-1.018:-.864)
  const restRoll=a.low?1.104:-.063
  const offset=heel(restRoll,f.shoe)
  const bb=V(0,a.city?.319:.321,a.city?.046:.094)
  const hip=V(0,0,(a.city?.238:.215)+f.setback)
  if(a.low){
    // Fit the entire crank envelope inside the two-link reach sphere.
    hip.set(0,.459+.04*(L-.879),.209+.07*(L-.879))
    bb.z=hip.z-sqrt((.951*L-arm)**2-(.202*L)**2)-offset.z
    bb.y=hip.y+.202*L-offset.y
  }else if(a.foot){
    hip.set(0,contact(0,f.shoe).height+.973*L,0)
  }else{
    const reach=(a.city?.918:.951)*L-arm
    hip.y=bb.y+offset.y+sqrt(reach*reach-(hip.z-bb.z-offset.z)**2)
  }
  const saddle=hip.clone().add(V(0,-.099*f.girth,.01))
  const wheelBase=(H-1.78)*.14
  const rear=a.role==='road'?V(0,.355,.538):V(0,a.low?.3:.343,(a.low?.831:.593)+wheelBase)
  const front=a.role==='road'?V(0,.355,-.557):V(0,a.low?.225:.343,(a.low?-.689:-.63)-wheelBase)
  const grip=a.low?V(.269,hip.y-.018,hip.z-.073):
    a.city?V(.256,hip.y+.072,hip.z-.311*H):gripCentre(relaxed,1)
  const walk=a.walk?walkStride(a,L):null
  // The seat tilts the spine. The cervical segment straightens independently
  // above the collar to look ahead, even on a long or short reclined frame.
  const collar=a.low?V(0,.539*f.chest,-.013*f.girth):V(0,(a.foot?.711:a.city?.702:.658)*f.chest,0)
  const neck=a.low?V(0,(f.female?.164:.171)*f.head,-.017*f.head):V()
  const neckPitch=a.low?-.063:a.foot?-.043:-.121
  const g={f,H,L,arm,bb,hip,saddle,restRoll,rear,front,grip,back,collar,neck,neckPitch,running,walk,stride:walk?.length,
    shoulderHeight:.454*f.chest,axle:.116}
  rigs.set(a,g)
  return g
}

// A stable, explicit pole keeps the knee away from the parallel solution.
// No shortening/stretching of bones is permitted, even for a dancing rider.
export function joint(a,b,upper,lower,pole){
  const d=b.clone().sub(a),span=d.length()
  if(!(span>1e-8&&span<=upper+lower+1e-7&&span>=abs(upper-lower)-1e-7))throw RangeError('Pelagic joint outside reach')
  d.multiplyScalar(1/span)
  const u=(upper*upper-lower*lower+span*span)/(2*span)
  pole.addScaledVector(d,-d.dot(pole))
  if(pole.lengthSq()<1e-10)pole.copy(abs(d.x)<.9?unitX:V(0,1,0)).addScaledVector(d,-pole.dot(d))
  return pole.normalize().multiplyScalar(sqrt(max(0,upper*upper-u*u))).add(a).addScaledVector(d,u)
}
export function pedalContact(g,side,phase,rise=0,low=false){
  const t=phase+(side>0?PI:0)
  const pin=V(side*g.axle,g.arm*sin(t),g.arm*cos(t)).add(g.bb)
  const pitch=g.restRoll+(low?.086:.11)*cos(t)-rise*(.139-.097*sin(t-.32))
  return {side,pin,pitch,ankle:heel(pitch,g.f.shoe).add(pin),phase:t}
}

function stand(g,side,phase){
  const ankle=V(side*.121*g.f.girth,contact(0,g.f.shoe).height,side*.034)
  return {side,pin:null,ankle,pitch:0,phase:phase+(side>0?PI:0),grounded:true}
}

function armTargets(a,g,limb,shoulder,phase,gesture){
  const {side,phase:t}=limb
  if(!a.foot){
    const hand=g.grip.clone()
    hand.x*=side
    return {hand,pole:a.low?V(side*.49,-.57,1):V(side*.44,-.87,.79)}
  }
  const {H,f}=g
  if(a.walk&&!gesture){
    const bend=limb.upper.clone().multiplyScalar(f.humerus).add(shoulder)
    const hand=limb.fore.clone().multiplyScalar(f.radius).add(bend)
    return {hand,bend}
  }
  const target=(x,y,z,width=.68)=>({hand:V(side*x*H,y*H,z*H).add(V(0,shoulder.y,shoulder.z)),
    pole:V(side*width,-1,.2)})
  const motion=a.motion.behavior==='spirited'?1.09:a.motion.behavior==='calm'?.84:1
  if(gesture==='clap'){
    const open=(1+sin(2*phase))*.5
    const hands=target((.048+.168*open)/H,.011+.012*open,-.214-.012*open,.11)
    hands.hand.x+=shoulder.x-side*f.shoulder
    return hands
  }
  if(gesture==='photo'||gesture==='video'){
    const aim=a.fan?target(.112/H,.052,-.221,.16):
      target(f.female?.064:.075,.084+.005*sin(phase),-.232,.16)
    aim.hand.x+=a.fan?shoulder.x-side*f.shoulder:.002*cos(phase*2)*H
    return aim
  }
  if((gesture==='wave'||gesture==='flag')&&side===1||gesture==='both'){
    const signal=gesture==='flag',both=gesture==='both'
    const sweep=motion*sin(phase*2+side*signalPhase)
    return target((both?.213:.185)+(signal?.049:.079)*sweep,
      (signal?.137:both?.248:.209)+.024*cos(phase),-.091+.027*sin(phase+side))
  }
  const swing=-.056*cos(t-.29)*motion-.108,curl=.31
  const bend=V(side*.194,-cos(swing),-sin(swing)).normalize().multiplyScalar(f.humerus).add(shoulder)
  const hand=V(side*.046,-cos(swing+curl),-sin(swing+curl)).normalize().multiplyScalar(f.radius).add(bend)
  return {hand,bend}
}

// A photographer stops with both soles planted. Whole strides per loop
// keep distance, speed and the action phase continuous across bookmarks.
export function photoLoop(a,seed=0){
  const {stride}=rig(a),v=a.motion.walkSpeed
  const first=a.motion.phase/TAU+seed
  const distance=Math.max(2,Math.round(7*v/stride))*stride
  const support=.064
  const halfSteps=Math.floor(2*((distance-.5*v)/stride+first-support))
  const brake=(support+halfSteps*.5-first)*stride/v-.5
  return {duration:distance/v+3,distance,brake}
}
export function pedestrianMotion(a,time,seed=0){
  const v=a.motion.walkSpeed
  if(a.motion.walkStyle!=='photo')return {travel:time*v,speed:v,camera:false,raise:0}
  const {duration,distance,brake}=photoLoop(a,seed)
  const cycle=floor(time/duration),q=time-duration*cycle
  const t=q-brake
  const elapsed=t<0?q:t<1?q-.5*t*t:t<3?brake+.5:t<4?brake+.5+.5*(t-3)**2:q-3
  const raise=smooth((t+.08)/1.08)-smooth((t-2.86)/1.09)
  return {travel:distance*cycle+elapsed*v,speed:v*(t<0?1:t<1?1-t:t<3?0:t<4?t-3:1),
    camera:raise>0,raise}
}
export function solve(a,input={}){
  const {state}=input
  const g=rig(a),{f}=g
  const time=input.time??state?.time??0
  const walk=a.walk?pedestrianMotion(a,time,input.seed):null
  const watts=input.watts??state?.watts??(a.city?88:167)
  const speed=input.speed??state?.speed??(a.fan?0:a.walk?walk.speed:a.city?4.05:a.low?6.11:8.33)
  const travel=input.travel??state?.distance??walk?.travel??speed*time
  // A free commuter uses one gear through the crossing. Scale the
  // cadence with speed and integrate from the distance, while looking
  // at the rider and blinking on the unmodified wall clock.
  const drive=a.city&&input.crowd&&input.cruise>0
  const cadence=input.rpm??state?.rpm??a.motion.cadence
  const rpm=drive?cadence*speed/input.cruise:cadence
  const initial=a.motion.phase+(input.seed??0)*TAU
  const tempo=a.motion.behavior==='calm'?2.55:a.motion.behavior==='spirited'?3.82:3.13
  const phase=input.phase??(!a.foot?(input.crank??state?.crank):undefined)??
    initial+(a.walk?TAU*travel/g.stride:a.fan?time*tempo:drive?TAU*travel*cadence/(60*input.cruise):TAU*time*rpm/60)
  const gesture=input.gesture??(a.fan?a.motion.cheer:a.walk&&walk.camera?'photo':null)
  const rise=a.foot||a.city||a.low?0:a.motion.posture==='dance'?1:smooth((watts-285)/170)*smooth(rpm/50)
  const capture=a.walk?gait(a,g,phase):null
  const legs=capture?.legs??[-1,1].map(side=>a.fan?stand(g,side,phase):pedalContact(g,side,phase,rise,a.low))
  const hip=capture?.hip??g.hip.clone()
  const alive=a.motion.behavior==='calm'?.75:a.motion.behavior==='spirited'?1.15:1
  const sway=sin(phase)*alive,breath=cos(phase*2)
  if(a.fan){
    hip.x=.009*sway
    hip.y-=.001*breath
  }else if(!a.foot&&!a.low){
    hip.x=(a.city?.012:.02+.028*rise)*sway
    hip.z-=rise*.113*f.girth
    hip.y+=.006*breath+rise*.058*f.long
  }else if(a.low){
    hip.x=.004*sway
    hip.y+=.002*breath
  }
  if(!a.low&&!capture)hip.y=limitHip(hip,legs.map(l=>l.ankle),f)
  const lean=state?.lean??input.lean??0
  const tilt=g.back+(a.foot?.007:a.low?.005:.014)*breath+.08*rise
  const filming=a.fan&&(gesture==='photo'||gesture==='video')
  const torso=filming||gesture==='clap'?rot(g.back):capture?.torso??rot(tilt,.037*sway+.068*rise*sin(phase+.28),.021*sway-.09*lean)
  const pelvis=capture?.pelvis??rot(a.fan?-.026:a.low?.457:a.city?-.093:-.31+.15*rise,.029*sway,.046*sway)
  const sh=V(0,g.shoulderHeight,0).applyQuaternion(torso).add(hip)
  const gaze=a.fan?.168*cos(phase):.052*sway+.27*lean
  const look=capture?.look??rot(g.neckPitch+.019*breath,gaze,.022*sway)
  const head=g.collar.clone().applyQuaternion(torso).add(hip)
  if(a.low)head.add(g.neck.clone().applyQuaternion(look))
  for(const limb of legs){
    const {side,ankle}=limb
    const socket=(limb.offset??V(side*f.socket,0,0)).add(hip)
    const knee=joint(socket,ankle,f.thigh,f.shin,a.low?V(side*.119,1,-.23):V(side*.118,0,-1))
    const shoulder=V(side*f.shoulder,g.shoulderHeight,0).applyQuaternion(torso).add(hip)
    const {hand,pole,bend}=armTargets(a,g,limb,shoulder,phase,gesture)
    if(!bend)reachBar(shoulder,hand,f)
    const elbow=bend??joint(shoulder,hand,f.humerus,f.radius,pole)
    if(walk?.raise>0&&walk.raise<1){
      const fore=hand.clone().sub(elbow).normalize()
      const arm=elbow.clone().sub(shoulder).normalize()
      elbow.copy(limb.upper).lerp(arm,walk.raise).normalize().multiplyScalar(f.humerus).add(shoulder)
      hand.copy(limb.fore).lerp(fore,walk.raise).normalize().multiplyScalar(f.radius).add(elbow)
    }
    Object.assign(limb,{socket,knee,shoulder,hand,elbow})
  }
  const p=notice(a,{time,travel,speed,rpm,watts,phase,gesture,raise:walk?.raise??0,rise,hip,sh,torso,pelvis,head,look,lean,
    crowd:!!input.crowd,
    crank:phase,braking:!!(state?.braking??input.braking),grade:state?.r?.grade??input.grade??0,
    bank:state?.r?.bank??0,pitch:state?.r?.pitch??0,curvature:state?.r?.curvature??0,
    legs,frontAngle:-travel/g.front.y,rearAngle:-travel/g.rear.y},input.rider,input.seed)
  if(filming&&!input.bindPhone)framePhone(p)
  return p
}

import {Vector3,Quaternion,Euler} from 'three'
import {sumidaShoulder} from './atlas/sumidaRide.js'
import {sin,cos,clamp,mix,smooth} from './route.js'

// Keep the optical axis ahead of the rider. Work in the same local metre
// frame as the bike so map rebases, water and jumps cancel exactly. A
// controlled amount of roll lets the rider lean through the frame.
export const cameraCount=8,frontView=3,followView=4,driveView=5,droneView=6,birdView=7,rideNear=.085
const focus=new Vector3(),lens=new Vector3(),attitude=new Quaternion(),euler=new Euler()
export function riderCamera(camera,rider,time,reduced){
  const {root,head,fit}=rider
  const {x:pitch,y:yaw,z:bank}=root.rotation
  const movement=reduced?0:1
  const portrait=clamp((1.24-camera.aspect)*1.32)
  const bearing=-.358+.322*movement*sin(.27*time-.43)
  const distance=1.63+.197*portrait+.12*movement*sin(.327*time+.7)
  const height=.116+.049*movement*sin(.37*time)
  const scale=fit.girth
  const aimY=head.position.y-scale*(.216+.089*portrait)
  const targetZ=head.position.z+.053
  focus.set(.23*head.position.x,aimY,targetZ)
  lens.set(distance*scale*sin(bearing),aimY+height,targetZ-distance*scale*cos(bearing))
  attitude.setFromEuler(euler.set(pitch,yaw,bank*(.73-.13*movement),'YXZ'))
  camera.position.copy(lens).applyQuaternion(attitude).add(root.position)
  focus.applyQuaternion(root.quaternion).add(root.position)
  camera.lookAt(focus)
  camera.rotateZ(-.135*movement*bank)
  camera.fov=mix(34.8,49,portrait)+movement*.87*cos(.43*time)
}

// A low three-quarter view of the whole bicycle. The cyclist and the
// approach to a turn occupy different parts of the frame. Use road axes
// for the base shot so a hard pedal stroke doesn't shake the horizon.
// All offsets are local metres, including on rebased and alpine routes.
export function followCamera(camera,rider,ride,reduced){
  const {root,fit}=rider,{r,speed,lane}=ride
  const {x:pitch,y:yaw,z:bank}=root.rotation
  const portrait=clamp((1.27-camera.aspect)*1.45)
  const rush=reduced?0:smooth(2,23,speed)
  const trail=!!r.powder||!!r.extreme||ride.extreme
  const motion=clamp(r.air||0)
  const water=clamp(r.surf||0)
  const rise=rider.effort?.rise??0
  const turn=clamp((r.curvature||0)*8.8,-1,1)
  // Pull the camera in near the outside rail. Avoid a lateral sign flip
  // as the rider passes the middle of the lane.
  const edge=Math.max(.15,(r.width??3.8)-(lane||0)-.28-Math.abs(turn)*.21)
  const drift=(1-.62*portrait)*(trail?.63:1)*(.93-.157*turn)
  const shoulder=Math.min(drift,.28+.79*edge)
  const high=fit.lift+.031*rise
  const roll=bank-(rider.effort?.rock||0)*(reduced?0:1)
  const tight=smooth(.84,.41,camera.aspect)
  const crowd=ride.networkRide&&ride.guests?.length?1:0
  const banking=smooth(.21,.71,Math.abs(roll))
  const distance=2.832+crowd*(3.23+.34*portrait)+1.12*high+.12*rush+.09*portrait+motion*.87+
    banking*(.107+.61*tight)+water*.197
  const y=.792+.32*crowd+.457*high+.011*rush+.034*portrait
  // A narrow phone cannot show the whole corner. Lead the helmet
  // into the bank while leaving the back wheel inside the opposite edge.
  const catchLean=.49*roll*portrait*(1+high)
  // Keep the shoulder framing on straights. As the road bends, orbit
  // partway towards its exit and look over the rider's inside shoulder.
  const guide=!reduced&&r.alpine?(rider.gaze?.corner??0):0
  const hook=smooth(.063,.375,Math.abs(guide))
  const lead=guide*(.13+.87*hook)
  const pan=lead*(.405+.477*tight)
  const available=Math.max(0,edge+.13-shoulder)
  const orbit=pan>0?Math.min(pan*distance,available):pan*distance
  const lift=(.47+.334*tight)*smooth(.035,.32,Math.abs(guide))
  focus.set(.316*shoulder*(1-tight*.46)-.041*turn-catchLean-lead*(.91+.391*tight),y,-.097)
  lens.set(shoulder+orbit-.75*crowd,1.301+1.71*crowd+high+.23*rush+.175*water+(trail?.213:0)+lift,distance+.239*hook)
  const roadYaw=Number.isFinite(r.yaw)?r.yaw:yaw
  const heading=yaw+.77*Math.atan2(sin(roadYaw-yaw),cos(roadYaw-yaw))
  attitude.setFromEuler(euler.set(pitch,heading,.236*roll,'YXZ'))
  camera.position.copy(lens).applyQuaternion(attitude).add(root.position)
  focus.applyQuaternion(attitude).add(root.position)
  camera.lookAt(focus)
  if(!reduced)camera.rotateZ(.127*roll)
  camera.fov=mix(42.5+1.8*rush,50.5,portrait)+crowd*5.67+5.6*hook*tight+(trail?3.1:0)+2.1*water+3.4*motion
}

// Centre the lens on two actual frames after placement in their route's
// local coordinate system. Clear both front tyres as the lead changes.
const other=new Vector3(),span=new Vector3(),localFocus=new Vector3(),bound=new Vector3()
const framing=[[-.13,0,-.586],[.13,0,-.586],[0,.365,-.975],[0,0,.546],
  [0,.35,.932],[-.31,1.23,-.575],[.31,1.23,-.575],[0,1.72,-.32]]
const swings=new WeakMap(),twin=new Vector3(),twinAngle=new Quaternion()
export function pairCamera(cam,rider,partner,time,reduced,ride=null,behind=false){
  const a=rider.root,b=partner.root
  const portrait=clamp((1.34-cam.aspect)*1.1)
  attitude.setFromEuler(euler.set(a.rotation.x,a.rotation.y,.115*a.rotation.z,'YXZ'))
  span.subVectors(b.position,a.position).applyQuaternion(attitude.clone().invert())
  const motion=reduced?0:1
  const depth=Math.abs(span.z)*.5
  const yaw=.214+.094*motion*sin(time*.29)
  // Look diagonally across a line of riders instead of putting the
  // rear helmet directly behind the front helmet. Retain the shoulder
  // while the two frames share a wheel track, then ease to the next one.
  const inline=smooth(.5,1.5,depth)
  const previous=swings.get(cam)
  const now=previous&&time>=previous.time&&time-previous.time<.34
  const centre=(ride?.lane??0)+span.x*.5
  const road=ride?.r?.width??5
  const direction=Math.abs(span.x)>.42&&depth>.47?Math.sign(span.x*span.z)||1:
    now?previous.side:centre>.24?-1:1
  const amplitude=.45+inline*(1.87+.22*portrait)
  const side=inline>.1&&direction*centre+amplitude>road+.12?-Math.sign(centre)||direction:direction
  const river=behind&&ride?.route?.mode==='tokyo'&&!reduced&&ride.formation?.line
  const across=river?sumidaShoulder(ride.r.p):side
  const aim=river?clamp(across*amplitude,-road-.29-centre,road+.29-centre):
    (1-inline)*.45+side*amplitude*inline
  const xSide=now?mix(previous.x,aim,1-Math.exp(-4.3*(time-previous.time))):aim
  swings.set(cam,{time,side,x:xSide})
  const vert=44.7+portrait*13.6
  const width=.56+.5*Math.abs(span.x)+.25*depth
  const distance=depth+Math.max(2.08,width/(Math.tan(vert*Math.PI/360)*cam.aspect))+.09
  localFocus.set(0,.918,0).applyQuaternion(a.quaternion).add(a.position)
  other.set(0,.918,0).applyQuaternion(b.quaternion).add(b.position)
  focus.lerpVectors(localFocus,other,.5)
  const overhead=inline*(1-smooth(.33,1.81,Math.abs(xSide)))
  lens.set(xSide+Math.sin(yaw)*.55,.23+.065*motion*sin(.337*time)+.11*depth+.25*inline+(river?1.41:.84)*overhead+(behind?.53:0),behind?distance:-distance)
  cam.position.copy(lens).applyQuaternion(attitude).add(focus)
  cam.lookAt(focus)
  cam.fov=vert
  const tan=Math.tan(vert*Math.PI/360)
  const inverse=attitude.copy(cam.quaternion).invert()
  let back=0
  for(const bike of [a,b])for(const [x,y,z] of framing){
    bound.set(x,y,z).applyQuaternion(bike.quaternion).add(bike.position).sub(cam.position).applyQuaternion(inverse)
    back=Math.max(back,bound.z+Math.max(Math.abs(bound.x)/cam.aspect,Math.abs(bound.y))/(tan*(behind?.835:.9)))
  }
  cam.translateZ(back)
  // Move smoothly to the rider portrait as the partner exits the shot.
  const cut=smooth(7,11,a.position.distanceTo(b.position))
  if(cut>0){
    twin.copy(cam.position);twinAngle.copy(cam.quaternion)
    riderCamera(cam,rider,time,reduced)
    cam.position.lerp(twin,1-cut)
    cam.quaternion.slerp(twinAngle,1-cut)
    cam.fov=mix(vert,cam.fov,cut)
  }
}

// A drive-side dolly, level through the pedal stroke. Place the
// foreground cutoff just outside the rider's envelope. The lens can
// then travel beyond a guardrail without painting it across the rider.
const inverseLens=new Quaternion(),relative=new Quaternion(),centre=new Vector3(),sample=new Vector3()
export function driveCamera(camera,rider,ride,time,reduced){
  const {root,fit}=rider,{r,lane=0}=ride
  const {x:pitch,y:yaw,z:bank}=root.rotation
  const portrait=smooth(1.3,.51,camera.aspect)
  const narrow=clamp(1/camera.aspect-1,0,2.5)
  const motion=reduced?0:1
  const air=clamp(r.air||0),water=clamp(r.surf||0)
  const coast=Math.max(air,water)
  const edge=(r.width??3.32)-lane-.21*clamp(Math.abs(r.curvature||0)*8.)
  const open=mix(smooth(.67,2.48,edge),1,coast)
  const normal=1.528-open*(.48+.173*portrait+.179*motion*sin(.179*time+.41))
  // Face the open side of the barrel. Pull above the wing spar as it
  // deploys. Cover both transitions continuously on an endless voyage.
  const surfing=smooth(.18,.84,water)
  const angle=mix(mix(normal,-1.129+.154*motion*sin(.291*time),surfing),.565+.404*portrait,air)
  const reach=3.265+2.318*air+.79*surfing+1.16*portrait+narrow*(1.53+4.73*air+.953*surfing)
  const x=reach*sin(angle)
  const z=-reach*cos(angle)
  const y=.839+.68*fit.lift+.057*water+.238*air
  const h=.669+.26*fit.lift+.114*motion*sin(.31*time+.8)+.89*surfing+1.572*air
  const roll=clamp(r.bank||0,-.31,.31)
  const lean=bank-motion*(rider.effort?.rock||0)
  attitude.setFromEuler(euler.set(pitch,yaw,roll,'YXZ'))
  focus.set(-.68*(lean-roll),y,-.098-.086*portrait+.289*air).applyQuaternion(attitude).add(root.position)
  lens.set(x,h,z).applyQuaternion(attitude)
  camera.position.copy(lens).add(root.position)
  camera.lookAt(focus)
  // Fit both tires and the helmet in the *actual* output aspect. A sphere
  // of radius R at (a,d) subtends atan(a/d) + asin(R/hypot(a,d)).
  inverseLens.copy(camera.quaternion).invert()
  attitude.setFromEuler(euler.set(pitch,yaw,lean,'YXZ'))
  relative.multiplyQuaternions(inverseLens,attitude)
  centre.copy(lens).negate().applyQuaternion(inverseLens)
  let required=.217,nearest=Infinity
  const fitBall=(x,y,z,radius)=>{
    sample.set(x,y,z).applyQuaternion(relative).add(centre)
    const d=-sample.z,r=radius
    nearest=Math.min(nearest,d-r)
    const w=Math.abs(sample.x),h=Math.abs(sample.y)
    const denominator=Math.max(.2,d*d-r*r)
    const horizontal=(w*d+r*Math.sqrt(denominator+w*w))/(denominator*camera.aspect)
    const vertical=(h*d+r*Math.sqrt(denominator+h*h))/denominator
    required=Math.max(required,horizontal*1.157,vertical*1.224)
  }
  fitBall(0,.355,.541,.381)
  fitBall(0,.355,-.573,.381)
  fitBall(0,1.475+1.42*fit.lift,-.381,.204)
  for(let side=-1;side<=1;side+=2){
    fitBall(.275*side,1.17+fit.lift,-.26,.148)
    fitBall(.387*side,.998,-.67,.16)
    fitBall(.18*side,.73,.11,.184)
  }
  if(r.powder||water>.001){
    const length=r.powder?1:smooth(.17,.85,water)
    fitBall(0,.181,-.863-.571*length,.178)
    if(water>.01)fitBall(0,.112,.757+.459*length,.164)
  }
  if(air>.001)for(let side=-1;side<=1;side+=2){
    fitBall(side*(.187+2.82*air),.67+.69*air,.21+.94*air,.29)
    fitBall(side*(.194+1.24*air),.66+.22*air,-.382,.268)
  }
  camera.near=Math.max(rideNear,nearest-.144-1.23*coast)
  camera.fov=Math.atan(required)*360/Math.PI
}

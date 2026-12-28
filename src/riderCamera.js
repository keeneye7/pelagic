import {Vector3,Quaternion,Euler} from 'three'
import {sin,cos,clamp,mix,smooth} from './route.js'

// Keep the optical axis ahead of the rider. Work in the same local metre
// frame as the bike so map rebases, water and jumps cancel exactly. A
// controlled amount of roll lets the rider lean through the frame.
export const cameraCount=5,frontView=3,followView=4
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
  const banking=smooth(.21,.71,Math.abs(roll))
  const distance=2.832+1.12*high+.12*rush+.09*portrait+motion*.87+
    banking*(.107+.61*tight)+water*.197
  const y=.792+.457*high+.011*rush+.034*portrait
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
  lens.set(shoulder+orbit,1.301+high+.23*rush+.175*water+(trail?.213:0)+lift,distance+.239*hook)
  const roadYaw=Number.isFinite(r.yaw)?r.yaw:yaw
  const heading=yaw+.77*Math.atan2(sin(roadYaw-yaw),cos(roadYaw-yaw))
  attitude.setFromEuler(euler.set(pitch,heading,.236*roll,'YXZ'))
  camera.position.copy(lens).applyQuaternion(attitude).add(root.position)
  focus.applyQuaternion(attitude).add(root.position)
  camera.lookAt(focus)
  if(!reduced)camera.rotateZ(.127*roll)
  camera.fov=mix(42.5+1.8*rush,50.5,portrait)+5.6*hook*tight+(trail?3.1:0)+2.1*water+3.4*motion
}

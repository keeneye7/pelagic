// SPDX-License-Identifier: MIT
// An isolated review window. Stations are in KoreaRoute game metres, not
// an alternative route or a KICKR control mode.
import {KoreaRide} from '../journey.js'

export const stage='kr-cross-14'
export const start=1375, finish=1495, speed=10, hz=120
export const duration=(finish-start)/speed
export const checkpoints=[0,3,6,9,12]
export const kit=Object.freeze({outfit:'raceKit',jersey:'glacier',shorts:'graphite',
  helmetHair:'tie',paint:'carbon'})

const input=Object.freeze({watts:180,cadence:84})
export const station=t=>start+Math.max(0,Math.min(duration,t))*speed
// Record the stock rider's steering, lean filter and crank phases once.
// Longitudinal station is the independent variable in this controlled
// comparison. A free-running descent would accelerate on the 8% grade.
export function makeTake(route){
  if(route.mode!==stage||route.length<finish)throw Error('Expected Ihwaryeong stage 14')
  const lead=2
  const ride=new KoreaRide(route,{start:station(0)-lead*speed,config:{
    profiles:{'-1':{...kit}},density:0,view:0,film:true}})
  const stride=5,count=duration*hz
  const track=new Float64Array((count+1)*stride)
  ride.speed=speed
  ride.rpm=input.cadence
  ride.watts=input.watts
  ride.launched=true
  for(let i=-lead*hz;i<=count;i++){
    ride.s=start+i*speed/hz
    ride.r=route.sample(ride.s)
    ride.speed=speed
    if(i>=0)track.set([ride.lane,ride.steer,ride.lean,ride.crank,ride.wheel],i*stride)
    if(i<count)ride.tick(input,1/hz)
  }
  ride.origin=start
  ride.samples.length=0
  // Arbitrary seeking and switching variants never touch real ride data.
  function seek(sec,view=0){
    const t=Math.min(duration,Math.max(0,Number.isFinite(sec)?sec:0))
    const u=t*hz,a=Math.min(count-1,Math.floor(u)),f=u-a
    const at=k=>track[a*stride+k]*(1-f)+track[(a+1)*stride+k]*f
    ride.time=t+lead
    ride.ticks=Math.round(ride.time*hz)
    ride.speed=speed
    ride.s=station(t)
    ride.r=route.sample(ride.s)
    ride.sampledSpeed=ride.speed
    ride.sampledGrade=ride.r.grade
    ride.distance=ride.fromHere=t*speed
    ride.lane=at(0)
    ride.steer=at(1)
    ride.lean=at(2)
    ride.crank=at(3)
    ride.wheel=at(4)
    ride.korea.view=view
    return ride
  }
  seek(0)
  return {seek,ride}
}

// A second, matched boom for the reference composition. The original
// cycling and handlebar cameras remain independently selectable.
export function frameBend(camera,ride){
  const {lean,route,s,lane,r}=ride
  const vertical=Math.min(.86,Math.max(0,1.21-camera.aspect))
  const short=Math.min(1,Math.max(0,(camera.aspect-1.81)*2.81))
  const eye=route.sample(s-4.42*(1+.52*vertical+.146*short)),ahead=route.sample(s+2.02)
  const d=lane-.385+Math.max(-.12,Math.min(.12,r.curvature*2.9))
  camera.position.set(eye.x+d*eye.dn,eye.y+d*eye.bank+1.79,eye.z+d*eye.dx)
  const q=lane*.882
  camera.lookAt(ahead.x+q*ahead.dn,ahead.y+q*ahead.bank+1.092-.119*short,ahead.z+q*ahead.dx)
  camera.rotateZ(lean*.087)
  camera.fov=50.3+vertical*8
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
}

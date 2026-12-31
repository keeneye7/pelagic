// SPDX-License-Identifier: MIT
import {overheads} from './places/cross-section.js'
import {seongsuOffset,seongsuWeight} from './places/seongsu.js'
import {Vector3} from 'three'
import {aerialCamera} from '../aerial.js'
import {clamp,mix,smooth} from '../route.js'
import {framePlace} from './places/guide.js'
import {at,extend} from './places/station.js'

const vector=(...p)=>new Vector3(...p)
const on=(r,lane,h)=>vector(...at(r,lane,h))

// A long boom is still inside the tunnel when the bike clears the portal.
// Measure both margins on station, so the shot is stable while coasting or
// stopped. Narrow underpasses can share this envelope without changing DEM.
export function ceilingWeight(route,s,speed,crossings=[]){
  let rise=1
  const approach=21+clamp(speed,0,23)*1.42
  for(const [kind,a,b] of route.spans??[]){
    if(kind!=='tunnel')continue
    if(a-s>approach+12||s-b>approach+18)continue
    rise=Math.min(rise,Math.max(smooth(6,approach+12,a-s),smooth(14,approach+18,s-b)))
  }
  if(route.info?.group==='cross'){
    if(route.info.n===1)rise=Math.min(rise,smooth(25,approach+30,s))
    if(route.info.n===27)rise=Math.min(rise,smooth(20,approach+26,route.length-s))
  }
  for(const [a,b] of overheads(route))
    rise=Math.min(rise,Math.max(smooth(7,approach+13,a-s),smooth(16,approach+21,s-b)))
  for(const {start,finish} of crossings)
    rise=Math.min(rise,Math.max(smooth(8,approach+10,start-s),smooth(17,approach+20,s-finish)))
  return rise
}

// Cache the nineteen candidate view evaluations. Once the scene starts,
// orbit around the moving bicycle instead of cutting a straight chord
// through the head when a landmark lies across or behind the road.
const openings=new WeakMap()
const turnBetween=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
const yaw=v=>Math.atan2(v.x,v.z)
function opening(route,focus,aspect){
  let frame=openings.get(focus)
  if(!frame||frame.route!==route||frame.aspect!==aspect){
    const shot=framePlace(route,focus,{aspect})
    const q=route.sample(shot.s)
    const eye=vector(...shot.eye)
    const boom=eye.clone().sub(on(q,.647,0))
    const heading=vector(...shot.target).sub(eye)
    const forward=Math.atan2(q.dx,-q.dn)
    frame={route,aspect,shot,boom,
      azimuth:turnBetween(forward+Math.PI,yaw(boom)),pan:turnBetween(forward,yaw(heading)),
      pitch:Math.atan2(heading.y,Math.hypot(heading.x,heading.z))}
    openings.set(focus,frame)
  }
  return frame
}
function reveal(eye,aim,r,lane,f,frame){
  const here=on(r,lane,0)
  const behind=eye.clone().sub(here)
  const look=aim.clone().sub(eye)
  const travel=Math.atan2(r.dx,-r.dn)
  const a=turnBetween(travel+Math.PI,yaw(behind))
  const b=turnBetween(travel,yaw(look))
  const orbit=travel+Math.PI+mix(a,frame.azimuth,f)
  const pan=travel+mix(b,frame.pan,f)
  const radius=mix(Math.hypot(behind.x,behind.z),Math.hypot(frame.boom.x,frame.boom.z),f)
  const pitch=mix(Math.atan2(look.y,Math.hypot(look.x,look.z)),frame.pitch,f)
  eye.set(here.x+radius*Math.sin(orbit),here.y+mix(behind.y,frame.boom.y,f),here.z+radius*Math.cos(orbit))
  aim.set(Math.sin(pan),Math.tan(pitch),Math.cos(pan)).multiplyScalar(6).add(eye)
}

// A shot is a view of the same wheel station. A camera change never seeks
// the bike or adds virtual speed. The side camera stays inside the footway.
export function positionCamera(camera,ride,{menu=false,reduced=false,focus=null,crossings=[],view=ride.korea.view}={}){
  const {route,s,r,lane,speed,korea}=ride
  const portrait=clamp(1.21-camera.aspect,0,.84)
  const low=korea.pilot.role==='low'
  const height=low?.72:1.01
  const v=reduced?0:smooth(3,17,speed)
  const stretch=1+.5*portrait
  // Move the eye closer to passing road detail at ordinary cycling
  // speeds. Derive the camera only from physical speed, never from watts,
  // elapsed frames or a second distance clock.
  const travel=menu||reduced?0:smooth(.45,6.55,speed)
  const rolling=ride.lean*(reduced?0:.098)
  const tunnel=r.cover>.01||route.canopy[Math.floor(clamp(s+9,0,route.length))]>0
  let eye,aim,roll=0,lens=50
  if(view===5||view===6){
    const free=ceilingWeight(route,s,speed,crossings)
    aim=aerialCamera(camera,ride,on(r,lane,0),view===6,reduced,free,travel).clone()
    eye=camera.position
    lens=camera.fov
  }else if(view===1){
    // Look across the river from its south bank on both overlapping
    // stages. Keep the boom on the same side through local bends.
    const bank=route.mode==='kr-river-01'||route.mode==='kr-cross-03'
    const side=bank||lane<=.1?1:-1
    const d=side*(tunnel?2.88:3.27)+lane*(bank?.73:.28)
    eye=on(r,d,height+.11)
    eye.x-=r.dx*.81
    eye.z+=r.dn*.81
    aim=on(r,lane,height-.14)
    lens=42+portrait*31
  }else if(view===2){
    const range=(menu?14:20)+v*8
    const behind=extend(route,s-range*.58)
    eye=on(behind,range*-.29,range*.96)
    eye.y=Math.max(eye.y,r.y+13)
    aim=on(extend(route,s+range*.34),0,.48)
    lens=50+12*portrait
    const free=ceilingWeight(route,s,speed,crossings)
    if(free<1){
      const trailing=on(extend(route,s-4.1*stretch),lane-.21,height+1.15)
      const below=on(extend(route,s+1.9),lane,height+.16)
      eye.lerp(trailing,1-free)
      aim.lerp(below,1-free)
      lens=mix(57+8*portrait,lens,free)
    }
  }else if(view===3){
    const front=extend(route,s+3.3*stretch)
    eye=on(front,lane-(low?1.06:.56),height+(low?.44:.27))
    aim=on(r,lane,height-.12)
    roll=-rolling*.31
    lens=41+8*portrait
  }else{
    // Leave enough room to see past the leading shoulder in a bend.
    // The recumbent starts lower, so it needs less vertical travel.
    const back=((menu?4.82:3.79)+v*.47-.45*travel)*stretch
    const behind=extend(route,s-back)
    const turn=clamp(r.curvature*12,-.42,.42)
    eye=on(behind,lane-.37+.2*turn-.19*travel,height+(menu?1.3:.94)+v*.25-(low?.41:.58)*travel)
    // Blend a look through the bend with the rider's current forward axis.
    const far=extend(route,s+Math.min(8,1.75+speed*.26))
    aim=on(r,lane,height+.09).lerp(on(far,lane*.83,height+.18),.46)
    aim.y-=.172*travel
    roll=rolling
    lens=(menu?48:52)+v*6+portrait*8+travel*4.1
  }
  if(focus){
    const frame=opening(route,focus,camera.aspect)
    const f=menu?1:1-smooth(.5,19,s-ride.origin)
    if(f>0){
      reveal(eye,aim,r,lane,f,frame)
      lens=mix(lens,frame.shot.fov,f)
    }
  }
  camera.position.copy(eye)
  camera.lookAt(aim)
  camera.rotateZ(roll)
  camera.fov=lens
  camera.near=.075
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  return {eye,aim,lens}
}

// A timed cut masks the change of tangent at a stamp station, especially
// the turn back out of Tangeumdae. The workout clock never pauses here.
export function timingLine(ride,menu){
  if(menu||!ride.launched||ride.speed<.05)return 0
  const before=ride.route.next?1-smooth(.01,.39,(ride.route.length-ride.s)/Math.max(ride.speed,1)):0
  const after=ride.crossedAt==null?0:1-smooth(0,.36,ride.time-ride.crossedAt)
  return Math.max(before,after)
}

// The same spring used on the main Pelagic drop bars. The urban and
// recumbent bars live at different heights. Offset the mount in bike space
// from the animated neck and leave both wrists attached to their grips.
export function cockpit(g,ride,actor=null){
  const {cam,chest,reduced,clock}=g
  const root=actor?.root??g.hero.root
  chest.position(cam,root,ride,clock,reduced)
  if(actor){
    const eyes=actor.eyes(),low=actor.person.low
    const city=actor.person.city
    const follow=vector(eyes.x*.5,eyes.y+(low?.103:city?-.26:-.166),eyes.z-(low?.214:city?.028:.076))
    const mount=cam.position.clone().sub(root.position).applyQuaternion(root.quaternion.clone().invert())
    follow.addScaledVector(mount.sub(vector(0,1.283,-.148)),.57)
    cam.position.copy(follow.applyQuaternion(root.quaternion)).add(root.position)
    cam.rotateX(low?-.022:city?-.194:-.123)
    cam.fov+=low?3:6
  }else{
    // Lift the gaze towards the river. Keep the same damped mount and
    // enough of the controls for the rider to see the head unit.
    const crossing=seongsuWeight(ride.route,ride.s)
    cam.rotateX(-.074+.119*crossing)
    // The river opens on the left. Keep the head unit in peripheral view
    // during a very small look into the bend, including in portrait mode.
    if(crossing>0){
      const u=seongsuOffset(ride.route,ride.s)
      const turn=smooth(15,39,u)*(1-smooth(57,86,u))
      const lift=smooth(-54,-13,u)*(1-smooth(2,24,u))
      cam.rotateX(.142*lift)
      cam.fov+=7.14*lift
      cam.rotateY(.061*turn*Math.min(1,cam.aspect))
      cam.fov+=1.83*turn
    }
    cam.fov-=11.45*crossing
    cam.position.y+=.004*crossing
  }
  cam.near=.046
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
}

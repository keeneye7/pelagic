import {sin,cos,smooth,clamp} from './route.js'

// Dimensions are local to the art rig. Limits bound a visual response,
// never trainer resistance, wheel speed, scoring, or collisions.
export const axleHeight=.358,rearZ=.557,frontZ=-.609
export const rigs={
  hardtail:{crank:.170,fork:.101,rear:0},
  linkage:{crank:.165,fork:.128,rear:.102,hinge:[.422,.109],lug:[.634,.066],socket:[.642,-.126]},
  coil:{crank:.155,fork:.158,rear:.133,hinge:[.46,.148],lug:[.688,.005],socket:[.499,-.007]}
}
export function suspension(rig,front,rear,out={}){
  const travel=clamp(front,0,rig.fork)
  out.frontY=axleHeight+.952*travel;out.frontZ=frontZ+.305*travel
  out.rearY=axleHeight+clamp(rear,0,rig.rear)
  out.rearZ=rearZ;out.angle=0
  out.length=out.tilt=out.lugY=out.lugZ=0
  if(rig.hinge){
    // The dropout and the free shock eyelet are points on the *same*
    // rigid arm. Invert its arc for the requested vertical axle travel.
    const [y,z]=rig.hinge,dy=axleHeight-y,dz=rearZ-z
    const r=Math.sqrt(dy*dy+dz*dz)
    const a=out.angle=Math.atan2(dy,dz)-Math.asin((out.rearY-y)/r)
    out.rearZ=z+dy*sin(a)+dz*cos(a)
    const u=rig.lug[0]-y,v=rig.lug[1]-z
    out.lugY=y+u*cos(a)-v*sin(a)
    out.lugZ=z+u*sin(a)+v*cos(a)
    const h=out.lugY-rig.socket[0],d=out.lugZ-rig.socket[1]
    out.length=Math.sqrt(h*h+d*d)
    out.tilt=Math.atan2(d,h)
  }
  // Rotate the chassis, contact rig, cranks and rider together. Solve
  // both tyre heights exactly in the unsteered, local ground plane.
  const pitch=out.pitch=Math.atan2(out.rearY-out.frontY,out.rearZ-out.frontZ)
  out.drop=axleHeight-out.rearY*cos(pitch)+out.rearZ*sin(pitch)
  return out
}
export function compress(rig,state,r,pressure,locked,out,road=!!r.alpine){
  if(locked||road||r.powder)return suspension(rig,0,0,out)
  const speed=smooth(.21,2.64,state.speed)
  const weight=speed*(1.-smooth(.0,.117,state.flying||0))*(1.-smooth(.02,.35,Math.max(r.surf||0,r.air||0)))
  const impulse=clamp(state.landing||0)
  const roll=state.wheel||0
  const pedal=smooth(.12,2.36,state.effort??(state.watts||0)/Math.max(110,state.reference||185))
  const load=pedal*(.063-.054*cos(2*(state.crank||0)))
  const bank=.071*clamp(3*Math.abs(state.lean||0))
  const ripple=.045*sin(roll*.661)+.028*sin(roll*.317)
  const dive=weight*(.109+bank+load+.323*(pressure||0)+.53*impulse+ripple)
  const sag=weight*(.157+bank+load-.068*pressure+.582*impulse+.047*sin(roll*.661-2.16))
  return suspension(rig,rig.fork*dive,rig.rear*sag,out)
}

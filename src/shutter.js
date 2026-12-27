import {Vector3,Quaternion} from 'three'

// Camera displacement during the virtual exposure. World offsets belong
// here and never enter the float32 GPU matrices. The immediate foreground
// (rider and bars) is attached to the camera, so its apparent motion is
// suppressed in the composite pass.
export class CameraFlow {
  constructor(){
    this.position=new Vector3()
    this.orientation=new Quaternion()
    this.delta=new Quaternion()
    this.where=new Vector3()
    this.move=new Vector3()
    this.rotation=new Vector3()
    this.angle=new Vector3()
    this.travel=new Vector3()
    this.valid=false
  }
  sample(cam,now,speed,pov,origin=0){
    const dt=now-this.last
    const position=this.where.copy(cam.position)
    if(typeof origin==='number')position.z+=origin
    else position.add(origin)
    // qPrev^-1 * qNow rotates a ray from the current camera back to
    // the previous view. Choose the shortest arc across the pi wrap.
    const turn=this.delta.copy(this.orientation).invert().multiply(cam.quaternion)
    const velocity=this.move.subVectors(position,this.position)
    const ok=dt>0&&dt<.15&&pov===this.pov&&speed>.35&&Math.abs(turn.w)>.99&&
      velocity.lengthSq()<(.08+dt*(speed*1.82+5))**2
    if(ok){
      // Rotation and translation have different limits to emulate head
      // stabilisation without losing parallax in the shoulders of the road.
      const weight=this.valid?1-Math.exp(-dt*32):1
      const omega=this.rotation.set(turn.x,turn.y,turn.z)
        .multiplyScalar(Math.sign(turn.w)*2/dt).clampLength(0,1.75)
      const travel=velocity.applyQuaternion(this.orientation.invert()).multiplyScalar(1/dt)
      travel.clampLength(0,Math.max(1.27*speed,speed+2.1))
      this.angle.lerp(omega,weight)
      this.travel.lerp(travel,weight)
    }else{
      this.angle.setScalar(0);this.travel.setScalar(0)
    }
    this.valid=ok
    this.last=now;this.pov=pov
    this.orientation.copy(cam.quaternion)
    this.position.copy(position)
    return ok
  }
}

export const projection=`
uniform vec3 angularRate;
uniform vec3 travelRate;
uniform float measured;
vec2 opticalFlow(vec2 p,float depth,float boost){
  vec3 r=vec3(2.*p*lens,-1.);
  // Linearised reprojection of the current ray into the preceding
  // camera. No history buffer or ghost of an occluded rider is needed.
  float distant=smoothstep(12.,170.,depth);
  vec3 derivative=cross(angularRate,r)*mix(.0068,.00158,distant)
    +travelRate*((.0142+.004*boost)/max(1.92,depth));
  return -(derivative.xy+derivative.z*r.xy)*.5/lens;
}
`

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

// The Tokyo camera shares the usual depth buffer and tyre contacts. Track
// the two riders in world space, leaving the road visible through the spokes.
export const riderShutter=`
uniform vec2 riderSpeed;
uniform vec3 riderUp[2];
// Pivot in the wheel plane. The road rim rotates about the hub 355 mm
// above each contact. A short exposure keeps the fork, tyre and crank
// resolved while retaining motion in thin rotating wires.
vec3 wireVelocity(vec3 p,vec3 rear,vec3 front,vec3 up,float speed,out float wires){
  vec3 tangent=normalize(front-rear);
  vec3 local=p-(dot(p-.5*(rear+front),tangent)>.0?front:rear)-.355*up;
  vec2 arm=vec2(dot(local,tangent),dot(local,up));
  float plane=abs(dot(local,cross(up,tangent)));
  float radius2=dot(arm,arm);
  wires=(1.-smoothstep(.012,.034,plane))*smoothstep(.005,.012,radius2)*
        (1.-smoothstep(.051,.072,radius2));
  return (arm.y*tangent-arm.x*up)*(speed/.355);
}
vec4 trackedPoint(vec3 p,vec3 rear,vec3 front,float speed){
  vec3 delta=p-.5*(rear+front);
  // Hidden or airborne riders receive two contacts at y=-32000.
  if(dot(delta,delta)>4.84)return vec4(0.);
  vec3 axis=front-rear;
  float axis2=dot(axis,axis);
  if(axis2<.25)return vec4(0.);
  axis*=inversesqrt(axis2);
  float along=dot(delta,axis);
  vec3 offset=delta-axis*along;
  float height=offset.y;
  float radius=.11+.26*smoothstep(.07,.52,height)+.14*smoothstep(.6,1.47,height);
  float side2=dot(offset.xz,offset.xz);
  float extent=1.-smoothstep(.91,1.04,abs(along));
  extent*=smoothstep(.018,.074,height)*(1.-smoothstep(1.69,1.99,height));
  extent*=1.-smoothstep(radius*radius,1.53*radius*radius,side2);
  return vec4(axis*speed,extent);
}

vec2 riderFlow(vec2 stepUV,vec2 uv,float depth,float boost,vec2 zoom,float scale,float vignette,
               out float rotaryCoverage){
  rotaryCoverage=0.;
  if(depth<23.&&vignette>.001){
    vec3 here=eye+sight(uv)*depth;
    vec4 aTrack=trackedPoint(here,tread[0],tread[1],riderSpeed.x);
    vec4 bTrack=trackedPoint(here,tread[2],tread[3],riderSpeed.y);
    vec4 track=aTrack.w>=bTrack.w?aTrack:bTrack;
    if(track.w>0.){
      // Undo just the rider's projected translation in CameraFlow's units.
      // Preserve yaw, steering and the camera's orbit. Cut frames use the
      // same zoom fallback as the original, attenuated over the rider.
      vec3 rideRate=track.xyz*viewToWorld;
      vec2 rayXY=2.*(uv-.5)*lens;
      vec2 correction=(rideRate.xy+rideRate.z*rayXY)*(.0071+.002*boost)*scale/lens;
      vec2 relative=(stepUV+correction-zoom*(.144+.64*boost))*measured;
      // Reject a bad velocity estimate instead of manufacturing a streak.
      float ratio=dot(stepUV,stepUV)/max(1.e-12,dot(relative,relative));
      relative*=min(1.,sqrt(ratio));
      stepUV=mix(stepUV,relative,.93*track.w);
      float wires;
      vec3 spin=aTrack.w>=bTrack.w?
        wireVelocity(here,tread[0],tread[1],riderUp[0],riderSpeed.x,wires):
        wireVelocity(here,tread[2],tread[3],riderUp[1],riderSpeed.y,wires);
      vec3 spinView=spin*viewToWorld;
      // Keep the angular contribution local. It cannot smear the stationary
      // tyre or introduce new colour into the road seen between two spokes.
      rotaryCoverage=wires*track.w;
      stepUV+=rotaryCoverage*(spinView.xy+spinView.z*rayXY)*.00225*scale/lens;
    }
  }
  return stepUV;
}

// Adjacent parts of a sloped road vary smoothly in depth. Downweight taps
// across an occlusion instead, including a railing seen between spokes.
float shutterWeight(float depth,float tapDepth,float rotaryCoverage){
  float frontDepth=min(depth,tapDepth);
  float separation=abs(depth-tapDepth)/(frontDepth+.67);
  float local=1.-smoothstep(15.,32.,frontDepth);
  return 1.-(.97-.42*rotaryCoverage*step(depth,tapDepth))*local*smoothstep(.08,.20,separation);
}
`

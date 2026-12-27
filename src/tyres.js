import {Vector3} from 'three'

// The world-space footprint is computed before the perspective divide.
// It is tiny compared with a 4 cm sun-shadow texel, and sits on the actual
// road surface even when the camera, grade or floating origin changes.
export class TyreContact{
  constructor(){
    this.rear=new Vector3()
    this.front=new Vector3()
  }
  set(bike){
    const {root}=bike
    if(!root.visible||!bike.grounded){
      this.front.set(0,-32000,0)
      this.rear.copy(this.front)
      return
    }
    const road=bike.road.body.visible
    this.rear.set(0,0,road?.538:.557).applyQuaternion(root.quaternion).add(root.position)
    this.front.set(0,0,road?-.557:-.609).applyQuaternion(root.quaternion).add(root.position)
  }
}

export const tyreShader=`
uniform vec3 tread[4];
float contactShadow(vec3 point,vec3 rear,vec3 front){
  vec3 centre=point-.5*(rear+front);
  if(dot(centre,centre)>1.12)return 0.;
  vec3 axle=front-rear;
  float halfWheelbase=length(axle)*.5;
  float d=dot(centre,axle)*(.5/halfWheelbase);
  vec3 offset=centre-axle*(.5*d/halfWheelbase);
  float side=dot(offset,offset);
  float distance=abs(d)-halfWheelbase;
  float rim=distance*distance;
  float contact=.577*exp2(-519.*side-45.*rim);
  float underside=.167*exp2(-33.*side-9.*rim);
  float body=.117*exp2(-8.*side-2.79*d*d);
  return contact+underside+body;
}
`

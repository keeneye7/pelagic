// SPDX-License-Identifier: MIT
import {Quaternion,Vector3,Vector4} from 'three'
import {rig} from './people/motion.js'

// World-space contacts, radii and vertical axes for just two bicycles.
// Leave the baseline rider uniforms alone. The recumbent hubs do not lie
// at the same height, so neither hub can serve as the forward axis.
export function bikeUniforms(){
  const pair=()=>({value:[new Vector4(),new Vector4()]})
  return {krRear:pair(),krFront:pair(),krUpright:pair()}
}
const q=new Quaternion(),v=new Vector3()
const road={rear:{z:.538,y:.355},front:{z:-.557,y:.355}}
function wheel(out,axle,position){
  v.set(0,0,axle.z).applyQuaternion(q).add(position)
  out.set(v.x,v.y,v.z,axle.y)
}
function bicycle(u,i,bike,speed){
  const rear=u.krRear.value[i],front=u.krFront.value[i],up=u.krUpright.value[i]
  if(!bike?.root.visible||bike.grounded===false||bike.person?.foot){
    rear.set(0,0,0,0)
    front.copy(rear)
    up.set(0,1,0,0)
    return
  }
  const {position,quaternion}=bike.root
  q.copy(quaternion)
  if(bike.layer)q.multiply(bike.layer.quaternion)
  const shape=bike.person?rig(bike.person):road
  wheel(rear,shape.rear,position)
  wheel(front,shape.front,position)
  v.set(0,1,0).applyQuaternion(q)
  up.set(v.x,v.y,v.z,Math.abs(speed))
}
export function trackWheels(uniforms,world,ride){
  bicycle(uniforms,0,world.standard?world.g.hero:world.actor,ride.speed)
  let closest=20,second=null,speed=0
  const {near,visible}=world.traffic
  for(const slot of near){
    const bike=slot.rig
    if(!bike.root.visible||bike.person.foot||slot.lastAlpha<.48)continue
    const subject=visible.find(o=>o.uid===slot.uid)
    if(!subject||subject.distance>=closest)continue
    second=bike
    closest=subject.distance
    speed=subject.v
  }
  // The root already includes the half-turn of an oncoming cyclist.
  bicycle(uniforms,1,second,speed)
}

// Relative motion during the shutter interval. Reject occluded samples
// using the existing depth buffer. Do not sample more history or colour.
// Front and rear spokes use omega = speed / radius around their own hub.
export const bicycleShutter=`
uniform vec4 krRear[2],krFront[2],krUpright[2];

vec4 krSubject(vec3 p,vec4 rear,vec4 front,vec3 up){
  vec3 d=p-.5*(rear.xyz+front.xyz);
  if(rear.w<.1||dot(d,d)>5.)return vec4(0.);
  vec3 track=front.xyz-rear.xyz;
  float span=length(track);
  track/=span;
  float z=abs(dot(track,d)),x=abs(dot(cross(up,track),d)),y=dot(up,d);
  float extent=.5*span+max(rear.w,front.w);
  float width=.104+.292*smoothstep(.06,.51,y)+.076*smoothstep(.66,1.21,y);
  float amount=(1.-smoothstep(extent-.015,extent+.098,z))*(1.-smoothstep(width,width+.081,x));
  amount*=smoothstep(.014,.07,y)*(1.-smoothstep(1.79,2.07,y));
  return vec4(track,amount);
}

vec2 riderFlow(vec2 stepUV,vec2 uv,float depth,float boost,vec2 zoom,float scale,float vignette,
               out float rotaryCoverage){
  rotaryCoverage=0.;
  if(depth>=22.||vignette<.001||velo<=.0||measured<.5)return stepUV;
  vec3 p=eye+sight(uv)*depth;
  vec4 a=krSubject(p,krRear[0],krFront[0],krUpright[0].xyz);
  vec4 b=krSubject(p,krRear[1],krFront[1],krUpright[1].xyz);
  vec4 matchBike=a.w>=b.w?a:b;
  if(matchBike.w<=.0)return stepUV;
  vec4 rear=a.w>=b.w?krRear[0]:krRear[1];
  vec4 front=a.w>=b.w?krFront[0]:krFront[1];
  vec4 vertical=a.w>=b.w?krUpright[0]:krUpright[1];
  vec3 up=vertical.xyz,forward=matchBike.xyz;
  vec2 xy=2.*(uv-.5)*lens;
  vec3 travel=(forward*vertical.w)*viewToWorld;
  vec2 linear=(travel.xy+travel.z*xy)*(.0071+.002*boost)*scale/lens;
  vec2 relative=stepUV+linear-zoom*(.144+.64*boost);
  float budget=max(1.e-11,dot(stepUV,stepUV));
  relative*=min(1.,sqrt(budget/max(dot(relative,relative),1.e-11)));
  vec2 result=mix(stepUV,relative,.938*matchBike.w);
  vec4 axle=dot(p-.5*(front.xyz+rear.xyz),forward)>.0?front:rear;
  vec3 offset=p-axle.xyz-up*axle.w;
  vec2 lever=vec2(dot(offset,forward),dot(offset,up))/axle.w;
  float r2=dot(lever,lever),plane=abs(dot(offset,cross(up,forward)));
  rotaryCoverage=matchBike.w*(1.-smoothstep(.009,.029,plane))*smoothstep(.032,.12,r2)
    *(1.-smoothstep(.47,.69,r2));
  vec3 spin=((lever.y*forward-lever.x*up)*vertical.w)*viewToWorld;
  return result+rotaryCoverage*(spin.xy+spin.z*xy)*.0024*scale/lens;
}
float shutterWeight(float d,float other,float spokes){
  float nearZ=min(d,other);
  float seam=smoothstep(.068,.182,abs(d-other)/(nearZ+.61));
  float guard=(1.-smoothstep(14.,32.,nearZ))*seam;
  return 1.-guard*(.982-.37*spokes*step(d,other));
}
`

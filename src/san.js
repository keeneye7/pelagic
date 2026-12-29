import {smooth} from './route.js'

// Face 06. Coordinates are millimetres in head space. Use one continuous
// field for skin, eyelid loops and the separate eye interiors. Keep the
// collar and skull boundary fixed, including on a change of body type.
const bell=(v,c,r)=>Math.exp(-(((v-c)/r)**2))
export function refineSan(points,female){
  const uv=female?null:new Float32Array(points.length/3*2)
  for(let i=0,j=0;i<points.length;i+=3,j+=2){
    const x=points[i]*1000,y=points[i+1]*1000,z=-points[i+2]*1000
    const a=Math.abs(x),side=Math.sign(x),front=smooth(15,77,z)
    const eye=bell(y,1,21)*bell(a,32,25)*smooth(4,17,a)*smooth(58,80,z)
    const arch=bell(y,17,11)*bell(a,36,25)*front
    const cheek=bell(y,-20,19)*bell(a,43,21)*front
    const hollow=bell(y,-48,24)*bell(a,39,19)*front
    const hinge=bell(y,-76,23)*smooth(12,50,a)*smooth(2,51,z)
    const chin=bell(y,-94,19)*bell(a,0,26)*front
    const nose=bell(a,0,16)*bell(y,-35,23)*front
    const mouth=bell(y,-69,12)*bell(a,0,27)*front
    const scale=female?.72:1
    const dx=eye*(a-31)*.139+.98*cheek-.88*hollow+(female?-1.1:2.05)*hinge-.094*a*nose+.038*a*chin
    const dy=eye*((a-31)*.092+(y-1)*.043)+.81*arch+1.22*cheek+1.8*nose+1.72*mouth-1.5*chin
    const dz=1.13*arch+1.98*cheek-1.22*hollow+1.12*hinge+3.18*chin-2.44*mouth-2.21*nose
    points[i]+=side*dx*scale*.001
    points[i+1]+=dy*scale*.001
    points[i+2]-=dz*scale*.001
    if(!uv)continue
    // Pin the pigment to the bind pose, before face controls or blinks.
    // The eyes and mouth have different widths in the generated pigment reference.
    const lower=smooth(43,65,-y)
    const mid=634+10*smooth(9,58,-y)-10*smooth(76,100,-y)
    const u=mid-x*(4.94-.29*lower)
    const v=521-5.08*y+4.1*smooth(54,70,-y)
    uv[j]=u/1254;uv[j+1]=1-v/1254
  }
  return uv
}

// The map is a colour ratio, never a billboard. The iris, catchlights,
// occlusion, lash line and pore relief come from the animated surfaces.
export const sanPigment=`
  vec2 atlas=camelliaUV;
  vec2 px=vec2(atlas.x,1.-atlas.y)*1254.;
  float cx=abs(px.x-634.);
  float py=px.y;
  vec3 ink=texture2D(makeupMap,atlas).rgb;
  float cap=1.-smoothstep(245.,352.,cx);
  float weight=(1.-eye)*smoothstep(54.,86.,-cheek.z*1000.)*cap;
  weight*=smoothstep(193.,298.,py)*(1.-smoothstep(977.,1094.,py));
  float sockets=smoothstep(55.,86.,cx)*(1.-smoothstep(226.,259.,cx));
  float lids=1.-smoothstep(29.,53.,abs(py-516.));
  weight*=1.-sockets*lids;
  float brows=sockets*(1.-smoothstep(22.,53.,abs(py-441.)));
  float mouth=(1.-smoothstep(85.,141.,cx))*(1.-smoothstep(31.,67.,abs(py-875.)));
  vec3 ratio=clamp(ink/vec3(.591,.338,.216),vec3(.028),vec3(1.49));
  float amount=.56+.435*brows+.15*mouth;
  diffuseColor.rgb*=mix(vec3(1.),ratio,amount*weight);
`

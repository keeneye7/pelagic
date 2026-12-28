import {smooth, mix} from './route.js'

// Sculpt in the rest frame of the fourth head. Both the lids and the
// independent eye interiors travel through the same continuous transform.
// Coordinates below are millimetres around the centre of the pupils.
const gaussian=(x,c,w)=>Math.exp(-(((x-c)/w)**2))
const S=Math.sign
export function refineHead(points,female){
  const uv=new Float32Array(points.length/3*2)
  for(let i=0,k=0;i<points.length;i+=3,k+=2){
    const x=points[i]*1e3,y=points[i+1]*1e3,z=-points[i+2]*1e3
    const a=Math.abs(x),side=S(x),face=smooth(10,81,z)
    const socket=gaussian(y,-1.3,21)*gaussian(a,32,26)*smooth(3,19,a)*smooth(57,81,z)
    const apple=gaussian(y,-25,25)*gaussian(a,36,23)*face
    const jaw=gaussian(y,-72,32)*smooth(8,54,a)*smooth(-5,57,z)
    const mouth=gaussian(y,-65,15)*gaussian(a,0,28)*face
    const column=gaussian(a,0,16)*gaussian(y,-34,22)*face
    const chin=gaussian(y,-94,20)*gaussian(a,0,22)*face
    if(!female){
      points[i]+=side*(2.1*jaw+.098*(a-32)*socket-.046*a*column)*.001
      points[i+1]+=(.093*y*socket+1.7*mouth-1.9*chin)*.001
      points[i+2]-=(2.93*chin+.83*apple+1.41*column-1.42*mouth)*.001
      continue
    }
    // Rest UV anchors. The upper and lower lid boundaries get slightly
    // more room than the eye opening. This prevents double irises when
    // the eyelids close. The eye interiors use their own optical shader.
    const nearEye=smooth(9,18,a)*(1-smooth(49,60,a))*gaussian(y,0,18)
    const lip=gaussian(y,-65,14)*gaussian(a,0,41)
    const centre=mix(627,633,smooth(-16,-62,y))
    let u=centre+x*5.71+side*(.39*a*lip+(a-33.5)*1.12*nearEye)
    let v=524-y*6.09
    const edgeY=-1.69+.148*(a-32)
    const eyeV=538-(y-edgeY)*5.47-.78*(a-32)
    v=mix(v,eyeV,nearEye)
    v+=gaussian(y,-46,9)*5+lip*(19.5-1.43*(y+65)+18.*gaussian(a,15,9))-.86*gaussian(y,-96,32)
    uv[k]=u/1254;uv[k+1]=1-v/1254

    const change=smooth(-9,-105,y)*smooth(0,57,z)
    const brow=gaussian(y,12,21)*face
    const nose=gaussian(y,-43,13)*gaussian(a,10,8)*face
    const philtrum=gaussian(y,-52,9)*gaussian(a,0,11)*face
    const corner=gaussian(y,-63,7)*gaussian(a,20,6)*face
    const lower=gaussian(y,-70,6.2)*gaussian(a,0,17)*face
    const round=gaussian(y,-60,5.7)*gaussian(a,0,17)*face
    const ow=(a-32)*socket
    // A softer jaw, fuller centre of the lips, slightly lifted outer
    // canthus and lower nasal bridge. Keep the boundary of the neck.
    const lipCorner=gaussian(y,-63,12)*gaussian(a,17,9)*face
    const cupid=gaussian(y,-66,6)*gaussian(a,0,6)*face
    const cheek=gaussian(y,-8,53)*smooth(39,65,a)*smooth(-13,48,z)
    const dx=.16*ow-3.74*jaw-1.42*nose+.103*a*mouth-.4*chin*smooth(1,22,a)-3.13*cheek
    const dy=-.097*ow-(.103*(y+1.7))*socket+1.36*column-.24*nose+
      .57*round-.65*lower-2.48*lipCorner+1.07*cupid+2.3*change*face
    const dz=1.63*apple-3.29*column-1.46*philtrum-.21*lower-.71*round+
      .08*chin-1.1*brow+.69*socket+.81*corner+.74*lipCorner
    points[i]+=side*dx*.001
    points[i+1]+=dy*.001
    points[i+2]-=dz*.001
  }
  return uv
}

// Pigment is sampled on the deforming surface, with a neutral reference
// for each channel. Fade it out at grazing angles of the original face,
// behind the cheekbones and through the customisable skin of the neck.
export const pigment=`
  vec2 atlas=camelliaUV;
  vec2 pixel=(vec2(atlas.x,1.-atlas.y))*1254.;
  float cx=abs(pixel.x-627.);
  float py=pixel.y;
  vec3 source=texture2D(makeupMap,atlas).rgb;
  float temple=smoothstep(48.,83.,-cheek.z*1000.);
  float weight=(1.-eye)*temple*(1.-smoothstep(308.,408.,cx));
  weight*=smoothstep(126.,271.,py)*(1.-smoothstep(1032.,1150.,py));
  float noseArea=exp(-pow(abs(cx/96.),2.)-pow(abs((py-778.)/81.),2.));
  float smile=exp(-pow(abs(cx/147.),4.)-pow(abs((py-947.)/71.),2.));
  float cheekArea=exp(-pow(abs((cx-211.)/133.),2.)-pow(abs((py-723.)/124.),2.));
  float eyeshadow=smoothstep(73.,135.,cx)*(1.-smoothstep(275.,353.,cx))
    *smoothstep(374.,417.,py)*(1.-smoothstep(552.,632.,py));
  vec3 ratio=clamp(source/vec3(.721,.469,.392),vec3(.008),vec3(1.53));
  vec3 shade=mix(vec3(1.),ratio,.66+.42*eyeshadow+.33*smile+.07*noseArea);
  shade*=1.-cheekArea*vec3(.014,.116,.074);
  shade*=1.-vec3(.071,.154,.096)*smile;
  // Keep the lower nose and corners of the lips in local occlusion
  // when a fill light is aimed upwards at the face.
  vec2 ala=vec2((cx-46.)/24.,(py-802.)/17.);
  shade*=1.-vec3(.17,.21,.24)*exp(-dot(ala,ala));
  shade*=1.-vec3(.05,.08,.11)*smile*exp(-pow(abs((cx-126.)/17.),2.));
  diffuseColor.rgb*=mix(vec3(1.),shade,weight);
`

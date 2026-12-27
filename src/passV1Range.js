// Coarse 60 km × 70 km mountain shell beyond the detailed road survey.
// Derived from swissALTIRegio, 2026. See public/licenses/passV1.txt and
// tools/passV1.py for the data, attribution and reproducible bake.
import * as T from 'three'
import {smooth,min,max} from './route.js'

// Preserve the regular near plane for riders, trees and road. Compress
// only the unused far part of the depth buffer. XY projection and the world
// position for light transport stay physical. Both terrain meshes use this.
export const farDepth=`
  if(gl_Position.w>2000.){
    float band=log(gl_Position.w*.0005)*.302;
    float start=projectionMatrix[3][2]/2000.-projectionMatrix[2][2];
    gl_Position.z=gl_Position.w*mix(start,.99999958,min(1.,band));
  }
`

// The attenuation and in-scattering are deliberately different per channel.
// A ridge under the cloud deck keeps a cool blue contour against a bright
// valley. Never mix the whole mountain towards a single grey fog colour.
export const passAir=`
vec3 aerialPass(vec3 surface,vec3 p,float cold){
  vec3 ray=p-cameraPosition;
  float d=length(ray);
  vec3 view=ray/max(.01,d);
  float sun=max(0.,dot(view,normalize(vec3(-1.,.97,-.5))));
  float atmosphere=exp(-max(-.71,(cameraPosition.y+p.y)*.000295));
  float optical=max(0.,d-61.)*.0000705*atmosphere;
  float aureole=sun*sun*sun*sun;
  optical*=1.+.28*aureole+.35*cold;
  vec3 beta=vec3(.857,1.03,1.268);
  vec3 transmission=exp(-beta*optical);
  float dense=smoothstep(.3,3.25,optical);
  vec3 tint=mix(vec3(.228,.354,.506),vec3(.422,.605,.826),dense);
  tint+=vec3(.237,.208,.137)*aureole;
  tint=mix(tint,vec3(.495,.668,.936),cold*.455);
  vec3 color=mix(tint,surface,transmission);
  return color;
}
float cloudDeck(vec3 p){
  // Project the cloud footprint along the same sun vector as the relief.
  vec2 q=(p.xz+(p.y-380.)*vec2(1.031,.5155))*.001;
  float mask=.91*sin(1.172*q.x-.356*q.y-1.16)
            +.612*cos(.705*q.x+2.143*q.y-.37)
            +.281*sin(3.417*q.x+3.759*q.y-.284)
            +.147*cos(7.574*q.x-5.831*q.y+1.734);
  mask+=.083*sin(13.17*q.y+11.45*q.x)+.043*sin(27.4*q.y-19.8*q.x);
  return smoothstep(-.058,.269,mask);
}
vec3 rangeTone(vec3 p,vec3 data,float cold){
  float altitude=smoothstep(-390.,364.,p.y);
  float stone=smoothstep(.192,.646,data.b+.323*altitude);
  float frost=smoothstep(970.,1490.,p.y-466.*data.b+151.*(data.g-.5));
  float powder=max(frost,cold)*(1.-smoothstep(.65,1.,data.b));
  vec3 meadow=mix(vec3(.065,.099,.046),vec3(.268,.207,.112),altitude);
  vec3 albedo=mix(meadow,vec3(.183,.171,.151),stone);
  albedo=mix(albedo,vec3(.793,.868,.996),powder);
  float direct=max(.0,data.r*1.2-.163*data.g);
  float shade=cloudDeck(p);
  vec3 bounced=vec3(.184,.223,.296)*(.474+.71*data.g)
      *mix(1.,.812,shade);
  vec3 light=vec3(1.23,1.088,.897)*direct*(1.-.876*shade);
  return albedo*(bounced+light)*(.49+.826*data.g);
}
`
const vertex=`
varying vec3 mountain;
void main(){
  mountain=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  ${farDepth}
}`
const fragment=passAir+`
uniform sampler2D ridgeLight;
uniform float snow;
varying vec3 mountain;
void main(){
  vec2 uv=(mountain.xz+vec2(25000.,44000.))/vec2(60000.,70000.);
  vec3 irradiance=texture2D(ridgeLight,uv).rgb;
  vec3 land=rangeTone(mountain,irradiance,snow);
  gl_FragColor=vec4(aerialPass(land,mountain,snow),1.);
}`

const columns=751,rows=876,size=125
export function decodeRange(buffer){
  const bytes=new Uint8Array(buffer)
  if(bytes.length!==columns*rows*2)throw Error('Unexpected alpine horizon dimensions')
  const h=new Int16Array(columns*rows)
  for(let y=0,k=0;y<rows;y++)for(let x=0,z=0;x<columns;x++,k++){
    const word=bytes[k]|(bytes[k+h.length]<<8)
    z+=(word>>1)^-(word&1)
    if(z<0||z>5000)throw Error('Invalid alpine horizon height')
    h[k]=z-2000
  }
  return h
}
// Fixed density by distance from the survey, with a one-sample ring
// along shared edges. No dynamic LOD changes or cracks while descending.
function connectivity(step){
  const index=[],row=size+1
  for(let y=0;y<size;y+=step)for(let x=0;x<size;x+=step){
    const a=y*row+x,b=a+step*row,c=b+step,d=a+step
    if(step===1||x*y*(size-x-step)*(size-y-step)!==0){
      index.push(a,b,d,b,c,d)
      continue
    }
    const centre=a+(row+1)*Math.floor(step*.5)
    const edge=(i,j,segments)=>{
      const stride=(j-i)/segments
      for(let k=0;k<segments;k++)index.push(centre,i+stride*k,i+stride*(k+1))
    }
    edge(a,b,x===0?step:1);edge(b,c,y+step===size?step:1)
    edge(c,d,x+step===size?step:1);edge(d,a,y===0?step:1)
  }
  return new T.Uint16BufferAttribute(index,1)
}

export class PassRange{
  constructor(root,buffer,lightmap,season){
    const h=decodeRange(buffer),fine=connectivity(1),coarse=connectivity(5)
    const material=new T.ShaderMaterial({
      uniforms:{ridgeLight:{value:lightmap},snow:season},
      vertexShader:vertex,fragmentShader:fragment
    })
    this.tiles=[]
    this.view=new T.Frustum()
    this.vp=new T.Matrix4()
    for(let i=0;i<6;i++)for(let j=0;j<7;j++){
      const p=new Float32Array((size+1)**2*3)
      for(let v=0,k=0;v<=size;v++)for(let u=0;u<=size;u++){
        const x=i*size+u,y=j*size+v
        const east=-24995+x*80,z=-43995+y*80
        const inset=min(4000+east,6000-east,2000-z,14000+z)
        // Descend under the high-resolution inner survey at the seam.
        p[k++]=east
        p[k++]=h[y*columns+x]+41.-334.*smooth(-55,245,inset)
        p[k++]=z
      }
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.BufferAttribute(p,3))
      const gapX=max(0,14-10*i,10*i-30),gapZ=max(0,20-10*j,10*j-45)
      geo.setIndex(Math.hypot(gapX,gapZ)>=9?coarse:fine)
      geo.computeBoundingSphere()
      const mesh=new T.Mesh(geo,material)
      mesh.name='Pass distant skyline'
      mesh.frustumCulled=false
      mesh.renderOrder=2
      root.add(mesh)
      this.tiles.push(mesh)
    }
  }
  update(cam){
    cam.updateMatrixWorld()
    this.vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    this.view.setFromProjectionMatrix(this.vp)
    this.view.planes[4].constant+=60000
    for(const m of this.tiles)m.visible=this.view.intersectsSphere(m.geometry.boundingSphere)
  }
}

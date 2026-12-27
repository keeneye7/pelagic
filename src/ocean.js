import * as T from 'three'
import {asset} from './assets.js'
import {Breaker} from './breaker.js'
import {skyGLSL} from './atmosphere.js'
import {smooth} from './route.js'
import {Seabed} from './seabed.js'
import {seaLight} from './seaLight.js'
import {surfLight,waterOrigin,waterTime} from './surfLight.js'

const ripples=`
uniform vec4 waterClock;
uniform float zTravel,coastal;
uniform vec3 waterPhase;
vec3 swell(vec2 p){
  vec3 o=vec3(0.);
  for(int i=0;i<5;i++){
    float f=float(i);
    float a=f*1.73-.6;
    vec2 d=vec2(cos(a),sin(a));
    float k=.29*pow(1.79,f), w=sqrt(9.8*k);
    // Anchor wave angle to whole milliradians per metre and per second.
    float phase=k*p.x*d.x+.001*dot(round(vec2(k*d.y,w)*1000.),vec2(p.y,waterClock.x));
    float amp=.175*pow(.57,f);
    o+=amp*vec3(cos(phase)*d.x*.56,sin(phase),cos(phase)*d.y*.56);
  }
  return o;
}
`
const seaFrag=skyGLSL+`
varying vec3 at;
varying vec3 mapped;
uniform vec3 horizon;
uniform float tube;
varying vec3 detail;
varying vec3 oceanNormal;
uniform sampler2D waterMap;
${surfLight}
${seaLight}
void main(){
  float d=length(cameraPosition-at);
  vec3 V=normalize(cameraPosition-at);
  vec3 water=vec3(0.);
  if(coastal<1.)water=surfWater(mapped.xy,V,d,oceanNormal,at.y);
  if(coastal>0.)water=mix(water,islandWater(mapped.xz,V,d),coastal);
  gl_FragColor=vec4(water,1.);
}`

// Cached, tileable slopes generated offline by tools/spectrum.cpp.
let map
export async function prepareOcean(){
  if(map)return map
  const resp=await fetch(asset('art/swell.bin'))
  if(!resp.ok)throw Error('Missing ocean texture')
  const data=new Uint8Array(await resp.arrayBuffer())
  if(data.length!==1024*1024*4)throw Error('Invalid ocean texture')
  map=new T.DataTexture(data,1024,1024,T.RGBAFormat)
  map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true
  map.minFilter=T.LinearMipMapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
  map.anisotropy=4
  return map
}
export class Ocean {
  constructor(scene,light) {
    this.phase=new T.Vector3()
    this.clock=new T.Vector4()
    const U={...light,waterPhase:{value:this.phase},waterClock:{value:this.clock},
      waterMap:{value:map},horizon:{value:scene.fog.color},tube:{value:0}}
    this.bed=new Seabed()
    this.coastal={value:0}
    const mat=new T.ShaderMaterial({uniforms:{...U,bed:{value:this.bed.texture},coastal:this.coastal},side:T.DoubleSide,
      vertexShader:ripples+`varying vec3 at,mapped,detail,oceanNormal;
        void main(){
          vec3 pos=(modelMatrix*vec4(position,1.)).xyz;
          vec2 uvw=pos.xz+vec2(0.,waterPhase.x);
          vec3 m=swell(uvw);
          mapped=vec3(uvw.x,pos.z+waterPhase.y,pos.z+zTravel);
          float stepSize=.18;
          vec3 tx=vec3(stepSize,0,0)+swell(uvw+vec2(stepSize,0.))-m;
          vec3 tz=vec3(0,0,stepSize)+swell(uvw+vec2(0.,stepSize))-m;
          oceanNormal=normalize(cross(tz,tx));detail=vec3(0.);
          // The distant grid is too sparse for metre-scale waves. Keeping
          // it level avoids a shimmer each time it recentres under a rider.
          float flatSea=coastal*smoothstep(91.,310.,length(cameraPosition-pos));
          at=pos+m*(1.-flatSea);
          gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
        }`,fragmentShader:seaFrag})
    const geo=new T.PlaneGeometry(2,2,232,268)
    const p=geo.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getY(i), u=Math.abs(z)
      p.setXYZ(i,x*(18+14400*x**6),-.23,-z*(24+14400*u**6))
    }
    this.water=new T.Mesh(geo,mat);this.water.frustumCulled=false
    scene.add(this.water)

    this.train=new Breaker(scene,U,skyGLSL)
  }
  prepare(cam,s,route,base,time,ride){
    waterOrigin(this.phase,base)
    waterTime(this.clock,time)
    this.train.update(cam,s,route,base,time,ride)
    this.water.position.set(Math.round(cam.position.x/6)*6,-1.32*ride.r.surf,Math.round(cam.position.z/6)*6)
  }
  update(cam,s,route,base,time,ride){
    // Hand the entire surface to the original breaker before take-off.
    const r=ride.r
    this.coastal.value=smooth(1.33,3.2,r.y)*(1-smooth(0,.78,r.water))
  }
  breaker(){return null}
}

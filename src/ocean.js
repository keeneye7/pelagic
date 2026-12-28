import {OceanWindow} from './visibility.js'
import * as T from 'three'
import {binaryAsset} from './binary.js'
import {Breaker} from './breaker.js'
import {skyGLSL,cloudShadow} from './atmosphere.js'
import {smooth} from './route.js'
import {Seabed} from './seabed.js'
import {seaLight} from './seaLight.js'
import {surfLight,longSea,waterOrigin,waterTime} from './surfLight.js'

const ripples=longSea+`
uniform vec4 waterClock;
uniform float zTravel;
attribute float stepMetres;
uniform vec3 waterPhase;
// Project only waves the stretched ocean grid can resolve. Analytic
// derivatives keep their normals synchronised as the grid recentres.
vec3 swell(vec2 p,out vec3 normal){
  vec3 o=vec3(0.),tx=vec3(1.,0.,0.),tz=vec3(0.,0.,1.);
  for(int i=0;i<5;i++){
    float f=float(i);
    float a=f*1.73-.6;
    vec2 d=vec2(cos(a),sin(a));
    float k=.29*pow(1.79,f), w=sqrt(9.8*k);
    // Anchor wave angle to whole milliradians per metre and per second.
    vec2 wave=vec2(k*d.x,.001*round(1000.*k*d.y));
    float phase=dot(p,wave)+.001*round(w*1000.)*waterClock.x;
    float amp=.175*pow(.57,f)*(1.-smoothstep(.69,2.08,k*stepMetres));
    float c=cos(phase),s=sin(phase);
    o+=amp*vec3(c*d.x*.56,s,c*d.y*.56);
    vec3 slope=amp*vec3(-s*d.x*.56,c,-s*d.y*.56);
    tx+=slope*wave.x;
    tz+=slope*wave.y;
  }
  // Where the camera is low keep the board and shoreline contact on
  // the high-resolution strip. Long swells reappear beyond that strip.
  float range=distance(cameraPosition.xz,p-vec2(0.,waterPhase.x));
  if(stepMetres<21.){
    vec3 swell=crossSwell(p,waterClock.x,stepMetres)*smoothstep(27.,91.,range);
    o.y+=swell.x;
    tx.y+=swell.y;
    tz.y+=swell.z;
  }
  normal=normalize(cross(tz,tx));
  return o;
}
`
const seaFrag=skyGLSL+`
varying vec3 at;
varying vec3 mapped;
uniform vec3 horizon;
varying vec3 oceanNormal;
uniform sampler2D waterMap;
${surfLight}
${seaLight}
void main(){
  float d=length(cameraPosition-at);
  vec3 V=normalize(cameraPosition-at);
  vec3 water=vec3(0.);
  // Keep the distant reef and its shore break in the water chapter too.
  float chart=max(coastal,smoothstep(282.,537.,d));
  if(chart<1.)water=surfWater(mapped.xy,V,d,oceanNormal,at.y);
  if(chart>0.)water=mix(water,islandWater(mapped.xz,V,d),chart);
  gl_FragColor=vec4(water,1.);
}`

// Cached, tileable slopes generated offline by tools/spectrum.cpp.
let map,polar
async function waterTile(name){
  const data=new Uint8Array(await binaryAsset('art/'+name+'.bin'))
  if(data.length!==1024*1024*4)throw Error('Invalid ocean tile '+name)
  const tile=new T.DataTexture(data,1024,1024,T.RGBAFormat)
  tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.generateMipmaps=true
  tile.minFilter=T.LinearMipmapLinearFilter;tile.magFilter=T.LinearFilter
  tile.anisotropy=4;tile.needsUpdate=true
  return tile
}
export async function prepareOcean(){
  if(!map)[map,polar]=await Promise.all([waterTile('swell'),waterTile('polarSea')])
  return map
}
export class Ocean {
  constructor(scene,light) {
    this.phase=new T.Vector3()
    this.clock=new T.Vector4()
    this.detail={value:1}
    const U={...light,waterPhase:{value:this.phase},waterClock:{value:this.clock},
      polarMap:{value:polar},seaDetail:this.detail,waterMap:{value:map},horizon:{value:scene.fog.color}}
    this.bed=new Seabed()
    this.coastal={value:0}
    const mat=new T.ShaderMaterial({uniforms:{...U,bed:{value:this.bed.texture},coastal:this.coastal},side:T.DoubleSide,
      vertexShader:ripples+`varying vec3 at,mapped,oceanNormal;
        void main(){
          vec3 pos=(modelMatrix*vec4(position,1.)).xyz;
          vec2 uvw=pos.xz+vec2(0.,waterPhase.x);
          mapped=vec3(uvw.x,pos.z+waterPhase.y,pos.z+zTravel);
          at=pos+swell(uvw,oceanNormal);
          gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
        }`,fragmentShader:seaFrag})
    const geo=new T.PlaneGeometry(2,2,232,268)
    const p=geo.attributes.position,steps=new Float32Array(p.count)
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getY(i), u=Math.abs(z)
      p.setXYZ(i,x*(18+14400*x**6),-.23,-z*(24+14400*u**6))
      steps[i]=Math.max((18+100800*x**6)/116,(24+100800*u**6)/134)
    }
    geo.setAttribute('stepMetres',new T.BufferAttribute(steps,1))
    this.window=new OceanWindow(geo,232,268)
    this.water=new T.Mesh(geo,mat);this.water.frustumCulled=false
    scene.add(this.water)

    this.train=new Breaker(scene,U,skyGLSL+cloudShadow)
  }
  prepare(cam,s,route,base,time,ride){
    this.detail.value=cam.userData.seaDetail??(cam.userData.low?0:1)
    waterOrigin(this.phase,base)
    waterTime(this.clock,time)
    this.train.update(cam,s,route,base,time,ride)
    this.water.position.set(Math.round(cam.position.x/6)*6,-1.32*ride.r.surf,Math.round(cam.position.z/6)*6)
    this.window.clip(cam,this.water.position)
  }
  update(cam,s,route,base,time,ride){
    // Leave the inner water to the moving breaker as the road submerges.
    const r=ride.r
    this.coastal.value=smooth(1.33,3.2,r.y)*(1-smooth(0,.78,r.water))
  }
  breaker(){return null}
}

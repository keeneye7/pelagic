// SPDX-License-Identifier: MIT
import * as T from 'three'
import {asset} from '../../assets.js'

export const layers={
  gravel:'asphalt_02.jpg',pebbles:'asphalt_02_nor_gl.jpg',lichen:'concrete_moss.jpg',
  litter:'forest_leaves_03.jpg',bark:'jolcham_oak_bark_01.jpg',
  stone:'wet_mossy_concrete_wall.jpg',leaves:'oak.png'
}

export async function textures(loader=new T.TextureLoader()){
  const values=await Promise.all(Object.entries(layers).map(async ([id,file])=>{
    const tex=await loader.loadAsync(asset('tools/korea/ihwa/texture/'+file))
    if(id!=='pebbles')tex.colorSpace=T.SRGBColorSpace
    if(id!=='leaves')tex.wrapT=tex.wrapS=T.RepeatWrapping
    tex.anisotropy=id==='gravel'||id==='pebbles'?8:4
    if(id==='pebbles')tex.repeat.set(.38,.38)
    return [id,tex]
  }))
  return Object.fromEntries(values)
}

// Keep the game's direct, indirect, fog and colour pipelines. Only replace
// the surface term, in linear light. All pattern coordinates are world
// metres in the road frame, independent of the camera and display size.
export function coat(mat,key,uniforms,globals,fragment){
  mat.customProgramCacheKey=()=>key
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms)
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>','#include <common>\n'+globals)
      .replace('#include <map_fragment>',fragment)
  }
  return mat
}
const noise=`
float hillHash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float hillVar(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hillHash(i),hillHash(i+vec2(1,0)),f.x),
    mix(hillHash(i+vec2(0,1)),hillHash(i+vec2(1,1)),f.x),f.y);
}
`

export function makeRoad(tex,art){
  const mat=new T.MeshStandardMaterial({map:tex.gravel,roughness:.865,
    normalMap:tex.pebbles,normalScale:new T.Vector2(.48,.48)})
  return coat(mat,'i-paving',{bed:{value:art.pavement},leafFall:{value:tex.litter}},
    noise+`
uniform sampler2D bed,leafFall;
float stripAt(float x,float y,float halfWidth,float w){
  float v=abs(x-y);
  return clamp((halfWidth-v)/w+.5,0.,1.)*min(1.,halfWidth*2./w);
}`,`
  vec2 m=vMapUv;
  float d=m.x;
  float w=max(.0025,fwidth(d));
  float tide=hillVar(m*vec2(.78,.26));
  float pebble=hillVar(m*22.);
  float rift=hillVar(m*vec2(1.4,.44));
  float curve=hillVar(vec2(m.y*.124,2.51));
  vec2 uv=m*vec2(.29,.24)+vec2(tide*.042+.158*curve,0.);
  vec3 base=texture2D(bed,m*.31).rgb;
  vec3 seal=texture2D(map,uv).rgb;
  seal=mix(texture2D(map,uv.yx*.873).rgb,seal,smoothstep(.134,.52,curve));
  vec3 bits=texture2D(map,vec2(m.y,-m.x)*.646).rgb;
  // Tar repairs, pale exposed aggregate and slightly polished wheel paths.
  float worn=clamp((bits.g-.095)*6.,-.38,.6);
  vec3 asphalt=mix(base*.99,seal*vec3(.996,.96,1.005),.5+rift*.39);
  float aggregate=texture2D(map,m.yx*1.16).g-.083;
  asphalt*=clamp(.78+.224*tide+.93*worn+.073*(pebble-.5)+2.26*aggregate,.34,1.92);
  asphalt*=1.-.058*(1.-smoothstep(.05,.53,abs(abs(abs(d)-1.43)-.68)));
  asphalt*=mix(.73,1.,smoothstep(.017,.074,seal.r));
  float rag=(pebble-.5)*.008+(rift-.5)*.009;
  float x=d+rag;
  float side=smoothstep(2.82-w,2.82+w,x);
  vec3 rust=asphalt*vec3(1.68,.68,.55);
  asphalt=mix(asphalt,rust,(.57+.32*tide)*side);
  // Worn thermoplastic paint. Filter to a fractional line in the distance.
  float yellow=stripAt(x,.0,.048,w);
  float white=stripAt(x,2.82,.048,w)+stripAt(x,-2.83,.048,w)+stripAt(x,3.47,.029,w);
  float gaps=smoothstep(.022,.095,seal.r)*smoothstep(.026,.105,bits.r);
  gaps*=mix(.48,1.,smoothstep(.036,.092,aggregate+.088));
  float paint=clamp(gaps*(.562+tide*.21+.25*worn)+.115,.07,.98);
  asphalt=mix(asphalt,vec3(.719,.441,.157)*(1.+worn),yellow*paint);
  asphalt=mix(asphalt,vec3(.658,.633,.552)*(1.+worn*.9),white*paint);
  float edge=min(d+3.21,3.64-d);
  float dirt=1.-smoothstep(.0,.26,edge+.32*(pebble-.51)+.42*(tide-.55));
  vec3 leaves=texture2D(leafFall,m*.75).rgb;
  asphalt=mix(asphalt,leaves*.96,dirt);
  asphalt*=mix(.42,1.,smoothstep(-.015,.36,edge));
  diffuseColor.rgb=asphalt;
`)
}

export function makeWall(tex){
  const mat=new T.MeshStandardMaterial({map:tex.stone,roughness:.96,vertexColors:true})
  return coat(mat,'i-masonry',{moss:{value:tex.lichen}},noise+`
uniform sampler2D moss;`,`
  vec2 m=vMapUv;
  float t=hillVar(m*vec2(.83,1.53));
  float bleached=hillVar(m*vec2(4.9,.78));
  vec3 stain=texture2D(map,m*vec2(.32,.47)+vec2(.12*t,.32*bleached)).rgb;
  vec3 drip=texture2D(map,m*vec2(-.82,.6)+vec2(.3,.23)).rgb;
  vec3 olive=texture2D(moss,m*.59).rgb;
  float colony=smoothstep(.55,.84,.47*t+.28*(1.-bleached)+.24*(1.-drip.r)+
      .33*(1.-smoothstep(.0,.39,m.y))+.29*smoothstep(.52,.67,m.y));
  vec3 flecks=texture2D(map,m*vec2(1.72,.61)).rgb;
  vec3 concrete=mix(stain,drip,.51)*vec3(.82,.881,.89)*(.52+flecks*2.12);
  concrete=mix(concrete,olive*.622*(.48+flecks*2.84),colony*.81);
  float seam=abs(fract(m.x/2.75+.5)-.5);
  concrete*=mix(.29,1.,smoothstep(.0008,.004,seam));
  diffuseColor.rgb=concrete;
`)
}

// Diamond steel wire. Pixel coverage tends to the physical area of the
// two wire families rather than a flashing binary test on subpixel cells.
export function makeFence(){
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,
    forceSinglePass:true,color:0xc5c9cc})
  return coat(mat,'i-mesh',{},`
varying vec2 fallUV;
vec2 wire(vec2 p){
  vec2 width=max(fwidth(p),vec2(.001));
  vec2 delta=abs(fract(p+.5)-.5);
  float radius=.0195;
  vec2 a=clamp((radius-delta)/width+.5,0.,1.)-clamp((-radius-delta)/width+.5,0.,1.);
  return mix(a,vec2(radius*2.),smoothstep(.22,.80,width));
}`,`
  vec2 c=fallUV*vec2(11.9,7.35);
  vec2 f=wire(vec2(c.x+c.y,c.x-c.y));
  diffuseColor.rgb*=mix(vec3(.59,.603,.61),vec3(1.18,1.22,1.27),f.x);
  diffuseColor.a=.92*(f.x+f.y-f.x*f.y);
`)
}
// The fence has UVs, but no texture sampler.
export function withFenceUV(mat){
  const compile=mat.onBeforeCompile
  mat.onBeforeCompile=shader=>{
    compile(shader)
    shader.vertexShader='varying vec2 fallUV;\n'+shader.vertexShader
      .replace('#include <uv_vertex>','#include <uv_vertex>\nfallUV=uv;')
  }
  return mat
}

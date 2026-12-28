// Imported from a local Vite tab by light-samples.mjs. This file is absent
// from the production module graph. No screenshots or user data are read.
import * as T from 'three'
import {basis} from '../src/atmosphere.js'
import {gatherLight} from '../src/irradiance.js'

const shape=`
uniform int selector;
void main(){
  vec2 px=clamp(vUv*screen,vec2(1.),screen-2.);
  vec3 p=atPixel(px);
  if(-p.z>106.||-p.z<.125){
    gl_FragColor=vec4(0.);
    return;
  }
  Surface s=atSurface(px,p);
  LocalLight f=measureLight(s,px);
  if(selector==0)gl_FragColor=f.a;
  else if(selector==1)gl_FragColor=f.b;
  else if(selector==2)gl_FragColor=f.c;
  else if(selector==3)gl_FragColor=f.d;
  else gl_FragColor=integrateLight(f);
}`

export function prepare(lab,width){
  lab.fixed=true
  const {g,ride}=lab,{ren,optics:o}=g
  g.level=3;g.cam.aspect=16/9
  o.resize(width/devicePixelRatio,width*9/16/devicePixelRatio,g.level)
  const {width:w,height:h}=o.ambient
  const target=new T.WebGLRenderTarget(w,h,{depthBuffer:false})
  const pass=count=>new T.Mesh(o.contact.geometry,new T.ShaderMaterial({
    defines:{PROBES:count},depthTest:false,depthWrite:false,
    uniforms:{...o.U,sceneTex:{value:o.main.texture},selector:{value:0},sampleSpin:{value:0}},
    vertexShader:o.contact.material.vertexShader,fragmentShader:basis+gatherLight+shape
  }))
  const cheap=pass(8),teacher=pass(112)
  const data=Array.from({length:6},()=>new Uint8Array(w*h*4))
  return (clip,index,limit)=>{
    lab.setupTake(ride,g,clip)
    g.render(ride,0,false)
    for(let i=0;i<2;i++){
      ride.step(1/60,{watts:clip.watts})
      g.render(ride,1/60,false)
      ride.events.length=0
    }
    for(let j=0;j<data.length;j++){
      const plane=j<5?cheap:teacher
      const {uniforms:u}=plane.material
      u.selector.value=j
      u.sampleSpin.value=(index*.381966+(j===5?.331:0))%1
      ren.setRenderTarget(target);ren.render(plane,o.camera)
      ren.readRenderTargetPixels(target,0,0,w,h,data[j])
    }
    ren.setRenderTarget(null)
    if(lab.shaderError)throw Error(lab.shaderError.slice(0,1200))
    const err=ren.getContext().getError()
    if(err!==0)throw Error('Training sample readback '+err)
    let seed=(29401+index*1103)>>>0
    const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
    // Reservoir sample the whole frame, excluding only sky and invalid depth.
    const chosen=new Uint32Array(limit)
    let count=0
    for(let p=0;p<data[0].length;p+=4){
      if(!data[0][p+2])continue
      const slot=count<limit?count:Math.floor(rand()*(count+1))
      if(slot<limit)chosen[slot]=p
      count++
    }
    const dst=new Uint8Array(Math.min(limit,count)*24)
    for(let i=0;i<dst.length/24;i++){
      const p=chosen[i]
      for(let j=0;j<data.length;j++)dst.set(data[j].subarray(p,p+4),24*i+4*j)
    }
    let packed=''
    for(let i=0;i<dst.length;i+=8192)packed+=String.fromCharCode(...dst.subarray(i,i+8192))
    return btoa(packed)
  }
}

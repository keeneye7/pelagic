#!/usr/bin/env node
// Probe an isolated part of the frame graph. Hold the camera, exposure,
// ambient light, motion blur, wet-surface reflections and depth fixed.
// Render raw, reconstructed and a 2x2 HDR area reference through the same
// final composite. Retain lossless screen captures for external analysis.
import {run,scene,sample} from './local-lab.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'

// Keep the second set out of model selection. The last column selects
// a different light or weather preset on routes where it is available.
const holdout=process.env.PELAGIC_HOLDOUT==='1'
const poses=holdout?[
  ['nyc',848,0,14.2,14,3],['nyc',2531,1,5.7,9,1],['nyc',4893,2,19.2,12,2],
  ['seoul',1197,1,4.4,10,0],['seoul',1475,0,17.6,14,2],['seoul',6568,2,5.1,12,1],
  ['tokyo',549,0,18.6,14,2],['tokyo',2082,1,60.6,10,0],['tokyo',2984,2,8.9,12,1],
  ['zion',3092,0,3.1,11,3],['zion',8377,1,13.7,14,1],
  ['yosemite',6272,1,6.3,17,2],['yosemite',15539,2,15.7,11,0],
  ['bernard',5757,0,3.2,16],['winter',3112,1,3.7,15],
  ['powder',7214,0,3.2,18],['surf',1087,1,9.2,15,2],['voyage',3230,1,5.1,13,3]
]:[
  ['nyc',1466,2,3.73,11],['nyc',3314,0,6.1,10],['nyc',4760,1,29.2,12],
  ['seoul',1358,2,8.42,10],['seoul',5210,0,11.3,13],['seoul',7958,1,6.3,13],
  ['tokyo',1211,1,4.5,13],['tokyo',2208,2,72,12],['tokyo',3287,0,3.1,12],
  ['zion',2381,1,5.12,16],['zion',7405,2,4.1,18],
  ['yosemite',4686,2,6.2,14],['yosemite',13804,0,3.2,13],
  ['bernard',3299,1,2.5,16],['winter',2414,0,6.8,18],
  ['powder',2623,1,4.1,19],['surf',894,2,6.9,16],['voyage',5346,0,6.2,12]
]
const out=process.env.PELAGIC_SAMPLES
if(!out)throw Error('Set PELAGIC_SAMPLES to a new directory')
const width=1920
const root=resolve(out)
mkdirSync(root)
function capture(lab,[route,s,pov,t,speed,light=0],w){
  const {g,ride}=lab,{optics:o,ren}=g
  lab.fixed=true
  g.cam.aspect=16/9;g.level=3;g.reduced=false
  const h=w*9/16
  o.resize(w/devicePixelRatio,h/devicePixelRatio,3)
  lab.setupTake(ride,g,{route,s,pov,t,speed,light,companion:true,watts:182})
  g.render(ride,0)
  for(let i=0;i<18;i++){ride.step(1/60,{watts:182});g.render(ride,1/60);ride.events.length=0}
  if(!o.U.useRelight.value||!o.surfaces.enabled||o.main.width!==w||g.canvas.width!==w)
    throw Error('Need native resolution and half float')
  const original=o.U.sceneTex.value
  const large=o.main.clone()
  large.setSize(w*2,h*2)
  const assembled=o.surfaces.buffers[0].clone()
  const mesh=o.surfaces.mesh.clone()
  const reference={value:0}
  // screen texels in the high-res target cover the same frustum.
  mesh.material=new mesh.material.constructor({
    depthTest:false,depthWrite:false,vertexShader:mesh.material.vertexShader,
    uniforms:{nativeImage:{value:o.main.texture},processed:{value:original},
      target:{value:large.texture},reference},
    fragmentShader:`
      uniform sampler2D nativeImage,processed,target;
      uniform float reference;
      void main(){
        ivec2 p=ivec2(gl_FragCoord.xy),q=p*2;
        vec4 old=texelFetch(nativeImage,p,0);
        vec4 cur=texelFetch(processed,p,0);
        float z=abs(cur.a);
        vec3 c=old.rgb;
        if(old.a<-.025||z>3000.||z<.17)c=cur.rgb;
        else if(reference>.5)c=.25*(texelFetch(target,q,0).rgb
          +texelFetch(target,q+ivec2(1,0),0).rgb+texelFetch(target,q+ivec2(0,1),0).rgb
          +texelFetch(target,q+ivec2(1),0).rgb);
        gl_FragColor=vec4(c,cur.a);
      }`
  })
  const images=[]
  function screen(tex){
    o.U.sceneTex.value=tex
    ren.setRenderTarget(null);ren.render(o.finish,o.camera)
    images.push(g.canvas.toDataURL('image/png').split(',')[1])
  }
  try{
    ren.setRenderTarget(large);ren.render(o.world,g.cam)
    for(const mode of [0,1]){
      reference.value=mode
      ren.setRenderTarget(assembled);ren.render(mesh,o.camera)
      screen(assembled.texture)
    }
    screen(original)
    if(lab.shaderError||ren.getContext().getError())throw Error('Invalid render')
    window.pelagicFrames=images
    return JSON.stringify(images.map(s=>s.length))
  }finally{
    o.U.sceneTex.value=original
    mesh.material.dispose()
    large.dispose();assembled.dispose()
    ren.setRenderTarget(null)
  }
}
const page=1550000
const entries=[]
let last
try{
  run('task','start','화면 복원 전후와 같은 구도의 4K 기준을 무손실로 대조')
  for(const [i,pose] of poses.entries()){
    const [route,s,pov,t,speed,light=0]=pose
    if(route!==last){scene(route);last=route}
    const sizes=sample(capture,pose,width)
    const id=String(i).padStart(2,'0')+'-'+route
    for(const [slot,key] of ['raw','target','resolved'].entries()){
      let text=''
      for(let start=0;start<sizes[slot];start+=page){
        text+=run('eval',`window.pelagicFrames[${slot}].slice(${start},${start+page})`)
      }
      if(text.length!==sizes[slot])throw Error('Incomplete '+id+' '+key)
      const image=Buffer.from(text,'base64')
      if(image.readUInt32BE(0)!==0x89504e47||image.readUInt32BE(16)!==width||image.readUInt32BE(20)!==width*9/16)
        throw Error('Invalid capture')
      writeFileSync(resolve(root,id+'-'+key+'.png'),image,{flag:'wx'})
    }
    run('eval','delete window.pelagicFrames')
    entries.push({id,route,s,pov,t,speed,light})
    console.log(id)
  }
  writeFileSync(resolve(root,'poses.json'),JSON.stringify({holdout,width,height:width*9/16,entries},null,2)+'\n')
}finally{
  try{run('task','done','기준 화면 비교를 종료했습니다.')}finally{run('release')}
}

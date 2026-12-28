#!/usr/bin/env node
// Isolate the river's shader clock from bike, wind, mirror camera, ferry,
// trains, foliage, lamps and the rest of the exposure / lens pipeline.
// Read only fully visible river pixels from the multisampled HDR target.
import {run,scene,sample} from './local-lab.mjs'

function test(lab,clip){
  const {ride,g}=lab,{optics:o,ren:r,cam}=g
  lab.fixed=true;g.level=3;g.reduced=false;cam.aspect=16/9
  const w=848,h=477
  o.resize(w/devicePixelRatio,h/devicePixelRatio,3)
  lab.setupTake(ride,g,{...clip,pov:2,seconds:1,speed:0,watts:0,companion:false,hold:true})
  g.render(ride,0)
  const s=ride.s,lens=cam.clone()
  let plane=null
  o.world.traverse(obj=>{
    if(obj.material?.uniforms?.capillary&&obj.material.uniforms.mirrorVP)plane=obj
  })
  if(!plane||!o.indirect.enabled||o.main.width!==w)throw Error('Missing plane or unsupported half float')
  const old=plane.material
  const mask=old.clone(),frozen=old.uniforms.now
  mask.fragmentShader=mask.fragmentShader.replace(/void main\(\)\{[\s\S]+$/,'void main(){gl_FragColor=vec4(0.,0.,8.,8.);}')
  const mark=new Uint16Array(w*h*4),col=new Uint16Array(mark.length)
  const lookup=Float32Array.from({length:65536},(_,i)=>{
    const e=(i>>>10)&31,m=i&1023
    return (i>32767?-1:1)*(e===0?m*2**-24:e===31?65504:2**(e-15)*(1+m/1024))
  })
  function render(data){
    r.setRenderTarget(o.main);r.render(o.world,cam);r.setRenderTarget(null)
    r.readRenderTargetPixels(o.main,0,0,w,h,data)
  }
  const points=[]
  const deltas=[]
  const frames=48,hz=24
  let drift=0,maxRepeat=0,changed=0
  try{
    plane.material=mask
    render(mark)
    for(let i=0;i<mark.length;i+=4)if(lookup[mark[i+3]]>7.99&&lookup[mark[i+2]]>7.99)points.push(i)
    plane.material=old
    const prev=new Float32Array(points.length),first=new Float32Array(points.length)
    old.uniforms.now={value:frozen.value}
    for(let f=-1;f<=frames;f++){
      old.uniforms.now.value=frozen.value+Math.max(0,f)/hz
      render(col)
      if(!cam.position.equals(lens.position)||!cam.quaternion.equals(lens.quaternion)||ride.s!==s||ride.speed!==0)drift++
      let sum=0
      for(let j=0;j<points.length;j++){
        const i=points[j]
        const y=Math.max(0,.2126*lookup[col[i]]+.7152*lookup[col[i+1]]+.0722*lookup[col[i+2]])
        const luma=Math.fround(255*Math.sqrt(y/(1+y)))
        if(f===-1)first[j]=luma
        if(f===0)maxRepeat=Math.max(maxRepeat,Math.abs(luma-first[j]))
        if(f===frames&&Math.abs(luma-first[j])>.25)changed++
        sum+=Math.abs(prev[j]-luma)
        prev[j]=luma
      }
      if(f>0)deltas.push(sum/points.length)
    }
  }finally{
    plane.material=old;old.uniforms.now=frozen;mask.dispose()
  }
  deltas.sort((a,b)=>a-b)
  const median=.5*(deltas[23]+deltas[24]),p95=deltas[45]
  const gl=r.getContext().getError(),shader=lab.shaderError
  return JSON.stringify({...clip,width:w,height:h,pixels:points.length,frames,hz,drift,maxRepeat,
    changed,median,p95,gl,shader})
}
let passed=false
try{
  run('task','start','뉴욕·서울·도쿄의 수면만 움직이는지 고정 카메라로 검사')
  const checks=[]
  for(const clip of [{route:'nyc',s:4817,t:4.2},{route:'seoul',s:8041,t:2.6},{route:'tokyo',s:2174,t:70.3}]){
    scene(clip.route)
    const record=sample(test,clip)
    console.error(JSON.stringify(record))
    checks.push(record)
  }
  passed=checks.every(x=>x.pixels>300&&!x.drift&&!x.gl&&!x.shader&&x.maxRepeat<.001&&
    x.median>.07&&x.changed>x.pixels*.16)
  console.log(JSON.stringify({passed,checks},null,2))
  if(!passed)process.exitCode=1
}finally{
  try{run('task','done',passed?'세 도시의 물결 운동을 확인했습니다.':'수면 움직임 측정 조건을 점검합니다.')}finally{run('release')}
}

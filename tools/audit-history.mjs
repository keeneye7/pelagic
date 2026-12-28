#!/usr/bin/env node
// Compare pre-tone-map scene radiance with the exact same camera, actor
// states and clock re-rendered at twice the width and height. Exclude the
// sky and reflective road, whose history pass adds new reflected light.
// No asynchronous readback timings are used as a performance benchmark.
import {scene,sample,run} from './local-lab.mjs'

const extra=process.env.PELAGIC_MOVING==='1'
const inspect=process.env.PELAGIC_FULL==='1'
const width=inspect?1920:704
// 1080p probes use distinct locations, including afternoon glare, trees,
// water, and a second high-albedo winter descent.
const shots=inspect?[
  ['nyc',4851,1,23.7,12],['tokyo',3153,0,4.5,9],['seoul',7258,2,8.1,14],
  ['zion',8108,2,3.5,16],['yosemite',12381,1,7.1,14],
  ['bernard',4051,1,3.1,16],['winter',544,1,1.9,18],['surf',754,2,3.3,17]
]:extra?[
  ['nyc',2338,0,4.6,13],['tokyo',2498,1,6.8,10],['seoul',5410,2,21.1,12],
  ['zion',7308,2,2.3,15],['yosemite',4588,1,5.1,15],
  ['bernard',735,1,5.2,17],['winter',1782,1,3.3,17],['surf',764,2,8.1,16]
]:[
  ['nyc',4705,1,25.41,10],['tokyo',2164,2,69.21,10],['seoul',1245,1,5.1,12],
  ['zion',2556,1,4.1,15],['yosemite',5355,2,1.3,15],
  ['bernard',2593,1,1.94,18],['winter',752,0,2.3,16],['surf',834,1,5.4,16]
]
function pair(lab,[route,s,pov,t,speed],frames,w){
  lab.fixed=true
  const {g,ride}=lab,o=g.optics,r=g.ren,gl=r.getContext()
  g.cam.aspect=16/9;g.level=3;g.reduced=false
  const h=w*9/16
  o.resize(w/devicePixelRatio,h/devicePixelRatio,3)
  if(!o.indirect.enabled)throw Error('Half float unavailable')
  const raw=new Uint16Array(4*w*h),out=new Uint16Array(raw.length),ref=new Uint16Array(raw.length*4)
  const lookup=Float32Array.from({length:65536},(_,i)=>{
    const e=(i>>>10)&31,m=i&1023
    return (i>32767?-1:1)*(e===0?m*2**-24:e===31?65504:2**(e-15)*(1+m/1024))
  })
  const Y=(arr,i)=>.2126*lookup[arr[i]]+.7152*lookup[arr[i+1]]+.0722*lookup[arr[i+2]]
  const tone=x=>Math.sqrt(Math.max(0,x)/(1+Math.max(0,x)))
  const prev=new Float32Array(2*w*h)
  prev.fill(NaN)
  const large=o.main.clone()
  large.setSize(2*w,2*h)
  const acc={samples:0,pairs:0,msaaError:0,resolvedError:0,msaaChangeError:0,resolvedChangeError:0,
    worseByFive:0,betterByFive:0,edges:0,refEnergy:0,msaaEnergy:0,resolvedEnergy:0,
    msaaEdgeError:0,resolvedEdgeError:0,marked:0,markedRawError:0,markedFinalError:0}
  const hist=[new Uint32Array(2048),new Uint32Array(2048)]
  const p95=bins=>{
    let count=0
    for(let k=0;k<bins.length;k++){
      count+=bins[k]
      if(count>=.95*acc.samples)return (k+.5)/2048
    }
    throw Error('Empty histogram')
  }
  const reset=[]
  try{
    lab.setupTake(ride,g,{route,s,pov,t,speed,companion:true,watts:180})
    g.render(ride,0)
    reset.push(o.U.reuse.value)
    let coherent=0
    for(let frame=-4;frame<frames;frame++){
      ride.step(1/60,{watts:180});g.render(ride,1/60)
      if(frame<0)continue
      if(o.U.reuse.value>0)coherent++
      r.readRenderTargetPixels(o.main,0,0,w,h,raw)
      r.readRenderTargetPixels(o.surfaces.buffers[0],0,0,w,h,out)
      r.setRenderTarget(large);r.render(o.world,g.cam);r.setRenderTarget(null)
      r.readRenderTargetPixels(large,0,0,2*w,2*h,ref)
      let lastTarget=NaN,lastRaw,lastFinal
      for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){
        if(x===2)lastTarget=NaN
        const i=y*w+x,k=4*i,j=8*(2*y*w+x),a=2*i
        const depth=Math.abs(lookup[out[k+3]])
        if(lookup[raw[k+3]]<-.025||depth>3000||depth<.17){
          lastTarget=prev[a]=NaN;continue
        }
        const z=tone((Y(ref,j)+Y(ref,j+4)+Y(ref,j+8*w)+Y(ref,j+8*w+4))*.25)
        const original=tone(Y(raw,k)),final=tone(Y(out,k))
        const before=original-z,after=final-z
        hist[0][Math.min(2047,Math.floor(Math.abs(before)*2048))]++
        hist[1][Math.min(2047,Math.floor(Math.abs(after)*2048))]++
        if(Number.isFinite(lastTarget)){
          const target=z-lastTarget
          // Reference edges are selected from the teacher alone.
          if(Math.abs(target)>.085){
            const p=original-lastRaw,q=final-lastFinal
            acc.edges++;acc.refEnergy+=target*target
            acc.msaaEnergy+=p*p;acc.resolvedEnergy+=q*q
            acc.msaaEdgeError+=(p-target)**2
            acc.resolvedEdgeError+=(q-target)**2
          }
        }
        lastTarget=z;lastRaw=original;lastFinal=final
        if(lookup[raw[k+3]]>1.01){
          acc.marked++;acc.markedRawError+=before*before;acc.markedFinalError+=after*after
        }
        acc.samples++
        acc.msaaError+=before*before;acc.resolvedError+=after*after
        if(Math.abs(after)-Math.abs(before)>.05)acc.worseByFive++
        if(Math.abs(before)-Math.abs(after)>.05)acc.betterByFive++
        if(Number.isFinite(prev[a])){
          acc.pairs++
          acc.msaaChangeError+=(before-prev[a])**2
          acc.resolvedChangeError+=(after-prev[a+1])**2
        }
        prev[a]=before;prev[a+1]=after
      }
    }
    // A viewpoint change followed by an explicit jump must reject history.
    g.pov=(pov+1)%3;g.render(ride,1/60);reset.push(o.U.reuse.value)
    ride.seek(ride.s+251);g.render(ride,0);reset.push(o.U.reuse.value)
    if(!acc.pairs||reset.some(Boolean)||gl.getError()||lab.shaderError)
      throw Error('Reprojection failure '+JSON.stringify([acc.samples,reset,lab.shaderError]))
    return JSON.stringify({route,s,pov,t,speed,frames,coherent,reset,p95Raw:p95(hist[0]),p95Resolved:p95(hist[1]),...acc})
  }finally{large.dispose()}
}
function scores(rows){
  const keys=['samples','pairs','msaaError','resolvedError','msaaChangeError','resolvedChangeError','betterByFive','worseByFive',
    'edges','refEnergy','msaaEnergy','resolvedEnergy','msaaEdgeError','resolvedEdgeError',
    'marked','markedRawError','markedFinalError']
  const sum=Object.fromEntries(keys.map(k=>[k,rows.reduce((a,r)=>a+r[k],0)]))
  const {samples,pairs}=sum
  return {samples,pairs,msaa:Math.sqrt(sum.msaaError/samples),resolved:Math.sqrt(sum.resolvedError/samples),
    msaaChange:Math.sqrt(sum.msaaChangeError/pairs),resolvedChange:Math.sqrt(sum.resolvedChangeError/pairs),
    betterByFive:sum.betterByFive,worseByFive:sum.worseByFive,
    edgePixels:sum.edges,edgeRaw:Math.sqrt(sum.msaaEdgeError/sum.edges),edgeFinal:Math.sqrt(sum.resolvedEdgeError/sum.edges),
    rawContrastRatio:Math.sqrt(sum.msaaEnergy/sum.refEnergy),finalContrastRatio:Math.sqrt(sum.resolvedEnergy/sum.refEnergy),
    markedPixels:sum.marked,rawMoving:sum.marked?Math.sqrt(sum.markedRawError/sum.marked):null,
    finalMoving:sum.marked?Math.sqrt(sum.markedFinalError/sum.marked):null}
}
let passed=false
try{
  run('task','start','동일한 카메라에서 4배 픽셀 기준 영상과 움직임 비교')
  const checks=[]
  for(const take of shots){
    scene(take[0])
    const row=sample(pair,take,process.env.PELAGIC_FAST==='1'?4:inspect?8:extra?60:12,width)
    checks.push(row)
    console.error(row.route,JSON.stringify(scores([row])))
  }
  const score=scores(checks)
  passed=score.resolved<score.msaa&&score.resolvedChange<score.msaaChange&&
    score.edgeFinal<score.edgeRaw&&checks.every(c=>c.coherent===c.frames)
  if(!passed)process.exitCode=1
  console.error('Combined',JSON.stringify(score))
  console.log(JSON.stringify({passed,size:[width,width*9/16],reference:[2*width,width*9/8],interval:1/60,score,checks},null,2))
}finally{
  try{run('task','done',passed?'동일 시각의 공간 오차와 연속 프레임 차이를 확인했습니다.':'시간축 비교 실행 점검이 필요합니다.')}catch{}
  try{run('release')}catch{}
}

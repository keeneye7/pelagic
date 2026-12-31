// SPDX-License-Identifier: MIT
// Fixed-time moving slices through the live KoreaRide and KoreaWorld. A
// slice receives two 120 Hz physics samples per draw. This is deliberately
// *not* a wall-clock or hardware benchmark. Never attach to a user's GPU,
// Chrome profile, power meter or trainer. All files stay in the chosen dir.
import {strict as a} from 'node:assert'
import {createHash} from 'node:crypto'
import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {parseArgs} from 'node:util'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {localPage} from './local-page.mjs'
import {draw,init,loadPage} from '../gpu/cases.mjs'
import {errors} from '../gpu/detail-review.mjs'
import {lagSamples,lagSummary} from '../gpu/motion-review.mjs'
import {getApproach} from '../../src/korea/approach.js'

const slices=[
  {name:'entry',d:-23.34,view:4},
  {name:'under',d:-.485,view:1},
  {name:'exit',d:12.783,view:3},
  {name:'ramp',d:44.44,view:4},
  {name:'bright',d:57.097,view:0},
  {name:'junction',d:102.883,view:1}
]
const modes={
  gl:{renderer:'webgl2',scale:1},
  native:{renderer:'webgpu',scale:1},
  fine:{renderer:'webgpu',scale:1,detail:'enhanced'},
  double:{renderer:'webgl2',scale:2}
}
const digest=buf=>createHash('sha256').update(buf).digest('hex')
const fix=x=>+x.toFixed(6)
const average=data=>fix(data.reduce((a,b)=>a+b,0)/data.length)
const store=(p,obj)=>writeFile(p,JSON.stringify(obj,null,2)+'\n')

// Executed inside the isolated, fixed offline test page.
export async function advance(watts,cadence){
  const {g,trainer}=lab
  const {ride}=window.parity
  const input={watts,cadence}
  for(let j=0;j<2;j++)ride.tick(input,1/120)
  await g.render(ride,1/60,false)
  const gl=g.ren.getContext()
  if(gl.pelagicGPU)await gl.device.queue.onSubmittedWorkDone()
  else if(gl.getError()!==gl.NO_ERROR||gl.isContextLost())throw Error('WebGL lost')
  await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
  if(!lab.fixed||lab.shaderError||trainer.connected||trainer.device||gl.lost)
    throw Error(lab.shaderError||'Software-only guard failed')
  const {korea,hero,cam,optics}=g
  const {district}=korea.stages.get(ride.route)
  const {r,lane,s}=ride
  const {material}=optics.koreaFinish
  const u=material.uniforms
  const gap=p=>{
    // Height relative to the smoothed centreline plus the local crossfall.
    // This is an analytic hub-plane check, not a mesh collision solver.
    const along=(p.x-r.x)*r.dx-(p.z-r.z)*r.dn
    const anchor=ride.route.sample(s+along,true)
    const x=(p.x-anchor.x)*anchor.dn+(p.z-anchor.z)*anchor.dx
    return p.y-(anchor.y+x*anchor.bank)
  }
  const rear=u.krRear.value[0],front=u.krFront.value[0]
  const contact=optics.tyres[0]
  const {calls,triangles}=g.ren.info.render
  // Track the first free city rider separately from the hero. A
  // disappearing silhouette in a side or rear view can be frustum
  // culling. Only inspect a live rig while its own LOD actually draws.
  const city=korea.traffic.actors.find(o=>o.uid==='river:1:0')
  const current=city&&korea.traffic.visible.find(o=>o.uid===city.uid)
  const actual=current?.lod===2?korea.traffic.near.find(o=>o.uid===city.uid&&o.seen===korea.traffic.frame)?.rig:null
  const commute=city?{p:city.p,travel:city.travel,speed:city.v,lane:city.lane,person:city.actor,
    lod:current?.lod??-1,blend:current?.blend??0,pose:actual?{
      crank:actual.pose.crank,rpm:actual.pose.rpm,front:actual.pose.frontAngle,rear:actual.pose.rearAngle,
      cadence:actual.person.motion.cadence,sling:!!actual.root.getObjectByName('Sling'),
      attire:actual.person.gear.clothes}:null}:null
  const state={
    s,lane,clock:g.clock,ticks:ride.ticks,time:ride.time,crank:ride.crank,wheel:ride.wheel,
    speed:ride.speed,watts:ride.watts,cadence:ride.rpm,joules:ride.joules,
    pose:hero.root.matrixWorld.toArray(),cam:cam.matrixWorld.toArray(),fov:cam.fov,
    road:district.shade(s),direct:district.shadeAtStation(s,lane),response:korea.ambient,
    sun:g.light.sun.value.toArray(),tread:[rear.toArray(),front.toArray()],gap:[gap(rear),gap(front)],
    match:[contact.rear.distanceTo(rear),contact.front.distanceTo(front)],
    actors:korea.traffic.visible.map(c=>[c.uid,c.p,c.lane,c.lod]),view:ride.korea.view
  }
  return {state,commute,calls,triangles,shutter:material.defines.TRACK_RIDERS===1,
    output:[g.canvas.width,g.canvas.height],buffer:[optics.main.width,optics.main.height],
    renderer:gl.pelagicGPU?'webgpu':'webgl2',standard:korea.standard,cut:optics.cut,
    measured:u.measured.value,velocity:optics.cameraFlow.travel.length(),
    angular:optics.cameraFlow.angle.length()}
}
async function capture(folder,mode,{through=false,count=7,width=960,only}={}){
  const {renderer,scale,detail='native'}=modes[mode]
  const route=through?'kr-cross-03':'kr-river-01'
  const station=getApproach(route,'seongsu').station
  const settings={width:width*scale,height:Math.round(width*scale*9/16),
    quality:2,seed:7219321,draws:2,detail,keepRide:true}
  const out=join(folder,mode)
  await mkdir(out,{recursive:true})
  a.equal((await readdir(out)).length,0,'Use an empty output location')
  const report={version:1,mode,settings,route,station,renderer,slices:[],count}
  const selected=only?only.split(',').map(id=>slices.find(x=>x.name===id)):slices
  a.ok(selected.length&&selected.every(Boolean))
  await localPage(async page=>{
    await page.resize(settings.width,settings.height)
    await page.call('Page.addScriptToEvaluateOnNewDocument',{source:
      '('+init.toString()+')('+JSON.stringify(page.base)+','+JSON.stringify(settings)+')'})
    report.browser=await loadPage(page,renderer,settings)
    for(const {name,d,view} of selected){
      const t=Math.round((111+d)*12)/120
      const spec={id:name,route,s:station+d,view,t,watts:180,rpm:84,speed:10,sky:0,seed:7,density:2,
        pilot:{id:-1,role:'road'},cast:null,moving:true}
      const start=await page.run(draw,spec,settings)
      const rows=[]
      // Establish previous pose, velocity and the two meter states for
      // the same view without mixing separate camera cuts into the score.
      for(let i=0;i<count+2;i++){
        const row=await page.run(advance,spec.watts,spec.rpm)
        page.clean()
        const {state}=row
        a.equal(state.ticks,start.ticks+2*(i+1))
        a.ok(row.standard&&!row.cut&&row.shutter)
        a.equal(row.renderer,renderer)
        a.equal(state.watts,180)
        a.equal(state.cadence,84)
        a.ok(Math.abs(state.joules-3*(i+1))<1e-6)
        a.ok(state.s>(rows.at(-1)?.state.s??spec.s))
        a.ok(state.gap.every(n=>Math.abs(n)<.02),name+' tyre gap '+state.gap)
        a.ok(state.match.every(n=>n<.0001))
        a.ok(row.calls>0&&row.triangles>0)
        const ratio=detail==='enhanced'?1.25:1
        a.deepEqual(row.buffer,[settings.width*ratio,settings.height*ratio])
        a.deepEqual(row.output,[settings.width,settings.height])
        if(i<2)continue
        a.equal(row.measured,1,name+' shutter velocity')
        const key=name+'-'+(i-2)
        await page.still(key)
        page.clean()
        row.file=key+'.png'
        row.sha256=digest(await readFile(join(out,row.file)))
        rows.push(row)
      }
      report.slices.push({name,d,view,spec,rows})
      console.log(mode,name,rows.length,rows[0].state.s,rows.at(-1).state.s)
    }
    if(renderer==='webgpu')report.compute=await page.run(()=>{
      const gl=lab.g.ren.getContext()
      return {presented:gl.stats.presented,pose:{...gl.poses.stats},cache:{...gl.compile.stats}}
    })
    report.warnings=[...new Set(page.messages)].slice(0,10)
  },{screens:out,gpu:renderer==='webgpu'})
  if(report.compute){
    a.ok(report.compute.presented>0&&report.compute.pose.dispatches>0)
    a.equal(report.compute.pose.fallbacks,0)
  }
  await store(join(out,'frames.json'),report)
}

async function readPixels(dir,row,w,h){
  const buf=await readFile(join(dir,row.file))
  a.equal(digest(buf),row.sha256)
  const image=await loadImage(buf)
  a.equal(image.width,w)
  a.equal(image.height,h)
  const ctx=createCanvas(w,h).getContext('2d')
  ctx.drawImage(image,0,0)
  return ctx.getImageData(0,0,w,h).data
}
function subtract(now,old){
  const result=new Int16Array(now.length)
  for(let i=0;i<result.length;i++)result[i]=now[i]-old[i]
  return result
}
function luminance(rgba){
  let sum=0
  for(let i=0;i<rgba.length;i+=4)sum+=.2126*rgba[i]+.7152*rgba[i+1]+.0722*rgba[i+2]
  return fix(sum*4/rgba.length)
}
function mae(left,right){
  let n=0
  for(let i=0;i<left.length;i++)if((i&3)!==3)n+=Math.abs(left[i]-right[i])
  return fix(n*4/(3*left.length))
}
function improvements(rows){
  const group=area=>{
    const all=rows.map(o=>o[area])
    return {n:all.length,wins:all.filter(o=>o.high<o.native).length,native:average(all.map(o=>o.native)),
      high:average(all.map(o=>o.high)),reductionPct:average(all.map(o=>o.reductionPct))}
  }
  return {all:group('all'),centre:group('centre')}
}
const range=values=>[fix(Math.min(...values)),fix(Math.max(...values))]
async function review(folder){
  const files=[]
  for(const [mode,{renderer,scale}] of Object.entries(modes)){
    const m=JSON.parse(await readFile(join(folder,mode,'frames.json'),'utf8'))
    a.equal(m.renderer,renderer)
    a.equal(m.mode,mode)
    a.match(m.browser.adapter,/swiftshader/i)
    a.equal(m.settings.detail,modes[mode].detail??'native')
    a.equal(m.settings.quality,2)
    a.equal(m.settings.seed,7219321)
    a.ok(m.count>1)
    if(files.length){
      const ref=files[0]
      a.equal(ref.settings.width*scale,m.settings.width)
      a.equal(ref.settings.height*scale,m.settings.height)
      for(const name of ['route','count','station'])a.equal(m[name],ref[name])
      a.deepEqual(m.slices.map(x=>x.spec),ref.slices.map(x=>x.spec))
    }
    files.push(m)
  }
  const {settings:{width:w,height:h},slices,count,route,station}=files[0]
  const report={route,station,size:[w,h],
    method:'Physics at 120 Hz with two ticks per sample. Two settling frames per cut are not scored. No hardware timing.',
    reference:'2x WebGL 2, four adjacent RGB8 values averaged. Native and high in the error rows refer to WebGPU, 1x and 1.25x per axis.',
    difference:'Temporal RMSE uses signed current minus previous frame compared to the same difference of the reference. No optical flow or human masks.',
    lag:'Display Y709, reference change >= 32. Share nearer previous than current reference and projection of error onto previous minus current. Blur and aliasing can trigger it. No ghosting or timing guarantee.',
    crop:'centre is the fixed rectangle [23,77) percent by [17,97) percent. It includes background.',
    inputs:files.map(({renderer,browser,settings,compute,warnings})=>({renderer,browser,settings,compute,warnings})),
    windows:[]}
  const states=[],deltas=[],rows=[],agreement=[],lag=[]
  const gaps=[],calls=[],triangles=[],jumps=[],motion=[]
  for(const [si,{name,d,view}] of slices.entries()){
    let previous=null,priorLight=null
    const still=[],temporal=[],light=[],positions=[],mask=[]
    for(let fi=0;fi<count;fi++){
      const group=files.map(file=>file.slices[si].rows[fi])
      for(const row of group){
        a.equal(row.measured,1)
        a.ok(row.standard&&row.shutter&&!row.cut)
        a.deepEqual(row.state,group[0].state,'Motion state '+name+' / '+fi)
      }
      const state=group[0].state
      positions.push(fix(state.s-station))
      a.equal(state.view,view)
      states.push(state.ticks)
      gaps.push(...state.gap.map(n=>Math.abs(n)))
      calls.push(group[1].calls)
      triangles.push(group[1].triangles)
      const current=await Promise.all(files.map((m,i)=>readPixels(join(folder,m.mode),group[i],m.settings.width,m.settings.height)))
      const [gl,native,fine,double]=current
      const raw=errors(native,fine,double,w,h)
      rows.push(raw);still.push(raw)
      const deviation=mae(gl,native)
      agreement.push(deviation)
      a.ok(deviation<1,'WebGL to WebGPU motion mismatch '+name+' '+deviation)
      const value=luminance(native)
      a.ok(value>12&&value<242)
      light.push(value)
      if(previous){
        const shifts=lagSamples(native,fine,previous[3],double,w,h)
        mask.push(shifts);lag.push(shifts)
        const change=current.map((data,i)=>subtract(data,previous[i]))
        const delta=errors(change[1],change[2],change[3],w,h)
        deltas.push(delta);temporal.push(delta)
        jumps.push(fix(Math.abs(value-priorLight)))
        motion.push(mae(native,previous[1]))
      }
      previous=current;priorLight=value
    }
    report.windows.push({name,d,view,positions,light,lag:lagSummary(mask),image:improvements(still),temporal:improvements(temporal)})
  }
  report.summary={scored:states.length,transitions:deltas.length,
    nativeMAE:{mean:average(agreement),max:Math.max(...agreement)},
    brightnessMaxStep:Math.max(...jumps),frameChanges:range(motion),
    draws:range(calls),triangles:range(triangles),maxAnalyticGapMM:fix(1000*Math.max(...gaps)),
    lag:lagSummary(lag),image:improvements(rows),temporal:improvements(deltas)}
  await store(join(folder,'summary.json'),report)
  console.log(report.summary)
  a.ok(report.summary.frameChanges[0]>0,'Repeated frame')
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const {values:v}=parseArgs({options:{out:{type:'string'},read:{type:'boolean'},through:{type:'boolean'},
    width:{type:'string'},count:{type:'string'},only:{type:'string'},mode:{type:'string'}}})
  a.ok(v.out,'Use --out DIR [--only entry,under,exit,ramp,bright,junction] [--mode gl|native|fine|double] [--read]')
  const dir=resolve(v.out),width=Number(v.width??960),count=Number(v.count??7)
  a.ok(Number.isInteger(width)&&width>=384&&width%64===0)
  a.ok(Number.isInteger(count)&&count>=2&&count<=60)
  if(!v.read){
    for(const mode of v.mode?[v.mode]:Object.keys(modes)){
      a.ok(Object.hasOwn(modes,mode))
      await capture(dir,mode,{count,width,through:v.through,only:v.only})
    }
  }
  if(v.read||!v.mode)await review(dir)
}

// SPDX-License-Identifier: MIT
// Follow a single rider without pausing at the bridge, seeking or cutting
// between views. No frame timers, sensors, videos or external URLs.
import {strict as a} from 'node:assert'
import {resolve,join} from 'node:path'
import {mkdir,readdir,writeFile} from 'node:fs/promises'
import {parseArgs} from 'node:util'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {localPage} from './local-page.mjs'
import {draw,init,loadPage} from '../gpu/cases.mjs'
import {advance} from './audit-seongsu-motion.mjs'
import {getApproach} from '../../src/korea/approach.js'

const {values:v}=parseArgs({options:{
  out:{type:'string'},mode:{type:'string'},through:{type:'boolean'},
  width:{type:'string'},start:{type:'string'},end:{type:'string'},view:{type:'string'}
}})
const renderer=v.mode??'webgpu',gpu=renderer==='webgpu'
const width=Number(v.width??512),height=width*9/16,view=Number(v.view??4)
const start=Number(v.start??-111),end=Number(v.end??122)
a.ok(v.out&&['webgpu','webgl2'].includes(renderer),'--out NEW_DIR [--mode webgpu|webgl2] [--through] [--start -111 --end 122]')
a.ok(width%64===0&&width>=384&&width<=1920)
a.ok(start>=-202&&end<370&&end>start)
a.ok(Number.isInteger(view)&&view>=0&&view<=4)
const directory=resolve(v.out)
await mkdir(directory,{recursive:true})
a.equal((await readdir(directory)).length,0,'Use an empty output location')
const route=v.through?'kr-cross-03':'kr-river-01'
const station=getApproach(route,'seongsu').station
const settings={width,height,quality:2,seed:7219321,draws:2,detail:'native',keepRide:true}
const spec={id:'seongsu-run',route,s:station+start,view,t:0,watts:180,rpm:84,speed:10,sky:0,seed:7,
  density:2,pilot:{id:-1,role:'road'},cast:null,moving:true}
const spots=[-104,-76,-58,-44,-31,-24,-20,-12,-6,0,8,14,19,25,37,44,49,56,60,69,87,101,120]
  .filter(p=>p>=start&&p<=end)
const fixed=n=>+n.toFixed(7)
const delta=(a,b)=>Math.abs(a-b)
const span=a=>[fixed(Math.min(...a)),fixed(Math.max(...a))]
const jump=(values,offset=1)=>values.slice(offset).map((n,i)=>delta(n,values[i]))
const peak=(rows,values)=>{const largest=Math.max(...values);return {value:fixed(largest),d:rows[values.indexOf(largest)+1]?.d}}
const report={method:'Fixed 120 Hz physics, 2 ticks per drawn sample, no seek between start and end. No hardware measurements.',
  renderer,settings,station,spec,interval:[start,end],checkpoints:[]}
async function snapshot(page,row,at){
  const key='position-'+String(at).replace('-','minus-')
  await page.still(key)
  const file=await loadImage(join(directory,key+'.png'))
  a.equal(file.width,width);a.equal(file.height,height)
  const c=createCanvas(width,height).getContext('2d')
  c.drawImage(file,0,0)
  const pixels=c.getImageData(0,0,width,height).data
  let y=0,sq=0
  for(let i=0;i<pixels.length;i+=4){
    const L=.2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2]
    y+=L;sq+=L*L
  }
  const mean=y/(width*height),sd=Math.sqrt(sq/(width*height)-mean**2)
  a.ok(mean>12&&mean<242&&sd>5)
  report.checkpoints.push({...row,at,luma:fixed(mean),deviation:fixed(sd)})
}

await localPage(async page=>{
  await page.resize(width,height)
  await page.call('Page.addScriptToEvaluateOnNewDocument',{source:
    '('+init.toString()+')('+JSON.stringify(page.base)+','+JSON.stringify(settings)+')'})
  report.browser=await loadPage(page,renderer,settings)
  a.match(report.browser.adapter,/swiftshader/i)
  const first=await page.run(draw,spec,settings)
  const records=[],passing=[]
  let previous=first.s,n=0,show=start,unmeasured=0
  const transitions=[]
  let lastSun=false
  let largestAngle=0,largestMove=0,largestCrankError=0,prev=first
  while(previous<station+end){
    const sample=await page.run(advance,spec.watts,spec.rpm)
    n++
    page.clean()
    const {state,calls,triangles,velocity,angular}=sample
    const d=state.s-station
    if(sample.commute){
      const o=sample.commute,previous=passing.at(-1)
      const u={...o,n,station:o.p-station,ahead:o.p-state.s,beside:o.lane-state.lane}
      a.ok(o.speed>2.4&&o.speed<=3.85)
      if(previous){
        a.equal(o.person,previous.person)
        a.ok(o.p>previous.p&&delta(o.p-previous.p,o.travel-previous.travel)<1e-7)
      }
      if(o.pose){
        const p=o.pose
        a.ok(p.sling&&p.attire==='windbreaker')
        a.ok(delta(p.rpm,p.cadence*o.speed/3.85)<1e-6)
        if(previous?.pose){
          const ds=o.travel-previous.travel
          a.ok(delta(p.crank-previous.pose.crank,Math.PI*2*p.cadence*ds/(60*3.85))<1e-6)
          a.ok(p.front<previous.pose.front&&p.rear<previous.pose.rear)
        }
      }
      passing.push(u)
    }
    a.equal(state.ticks,2*n)
    a.equal(state.watts,spec.watts)
    a.equal(state.cadence,spec.rpm)
    a.equal(sample.renderer,renderer)
    a.deepEqual(sample.output,[width,height])
    a.deepEqual(sample.buffer,[width,height])
    a.ok(sample.standard&&sample.shutter&&!sample.cut)
    if(n>2&&sample.measured!==1)unmeasured++
    a.equal(state.view,view)
    a.ok(delta(state.time,n/60)<1e-7&&delta(state.joules,n*3)<1e-4)
    a.ok(state.s>previous&&n<9000&&state.speed>2)
    const step=state.s-previous
    previous=state.s
    a.ok(calls>0&&triangles>0&&state.match.every(v=>v<.0001))
    a.ok(state.gap.every(v=>Math.abs(v)<.02),'Contact '+d+' '+state.gap)
    const turn=state.crank-prev.crank-Math.PI*2*spec.rpm/3600
    const err=Math.abs(Math.atan2(Math.sin(turn),Math.cos(turn)))
    largestCrankError=Math.max(largestCrankError,err)
    largestAngle=Math.max(largestAngle,angular)
    largestMove=Math.max(largestMove,velocity)
    prev=state
    const block=state.direct>.5
    if(block!==lastSun)transitions.push({blocked:block,d:fixed(d),t:fixed(state.time)})
    lastSun=block
    const row={d:fixed(d),n,step:fixed(step),crank:fixed(state.crank),speed:fixed(state.speed),
      ambient:fixed(state.response),direct:fixed(state.direct),road:fixed(state.road),
      fov:fixed(state.fov),gap:fixed(Math.max(...state.gap.map(Math.abs))*1000),
      actors:state.actors.length,calls,triangles}
    a.ok(Object.values(row).every(Number.isFinite))
    records.push(row)
    if(d>=spots[0])await snapshot(page,row,spots.shift())
    if(d>=show){
      show+=10
      console.log(renderer,n,d.toFixed(1),'m',row.gap.toFixed(2),'mm',calls,triangles)
    }
  }
  a.equal(spots.length,0)
  const pick=k=>records.map(row=>row[k])
  report.summary={drawn:n,steps:2*n,seconds:fixed(n/60),joules:3*n,transitions,
    speeds:span(pick('speed')),advanceMetres:span(pick('step')),gapMM:span(pick('gap')),
    objects:span(pick('actors')),calls:span(pick('calls')),triangles:span(pick('triangles')),
    meter:span(pick('ambient')),meterMaxStep:peak(records,jump(pick('ambient'))),
    directMaxStep:peak(records,jump(pick('direct'))),fovMaxStep:peak(records,jump(pick('fov'))),
    maxCameraFlow:[fixed(largestMove),fixed(largestAngle)],maxCrankError:fixed(largestCrankError),unmeasured}
  const checkPass=start===-111&&end===122&&view===4
  if(checkPass)a.ok(passing.length>0,'Missing crosswalk commuter')
  if(passing.length){
    const near=passing.filter(o=>o.pose),front=passing.filter(o=>o.lod>=0)
    const first=passing.find(o=>o.ahead<0)
    const crossing=passing.find(o=>o.station>=18.14)
    report.commute={samples:passing.length,visible:front.length,detailed:near.length,
      speeds:span(passing.map(o=>o.speed)),rpm:near.length?span(near.map(o=>o.pose.rpm)):null,
      crossing:crossing?{n:crossing.n,speed:fixed(crossing.speed),ahead:fixed(crossing.ahead)}:null,
      overtake:first?{n:first.n,station:fixed(first.station),lateral:fixed(first.beside)}:null}
    if(checkPass){
      a.ok(near.length&&crossing&&first&&first.beside>1.5&&first.n>crossing.n)
      a.ok(crossing.speed<2.5)
    }
  }
  report.warnings=[...new Set(page.messages)].slice(0,10)
  if(gpu)report.compute=await page.run(()=>{
    const gl=lab.g.ren.getContext()
    return {presented:gl.stats.presented,pose:{...gl.poses.stats},cache:{...gl.compile.stats}}
  })
  const write=(name,contents)=>writeFile(join(directory,name+'.json'),JSON.stringify(contents,null,2)+'\n')
  await write('stream',records)
  await write('run',report)
  console.log(JSON.stringify(report.summary))
  if(gpu){
    a.equal(report.compute.pose.fallbacks,0)
    a.ok(report.compute.presented>=n&&report.compute.pose.dispatches>0)
  }
  a.equal(unmeasured,0)
  a.ok(largestCrankError<.001)
  if(start<=-32&&end>=76){
    a.deepEqual(transitions.slice(0,4).map(v=>v.blocked),[true,false,true,false])
    a.ok(report.summary.meter[0]<.1&&report.summary.meter[1]>.98)
  }
},{screens:directory,gpu})

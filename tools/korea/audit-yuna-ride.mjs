// SPDX-License-Identifier: MIT
// Exercise the production Korean lighting, no synthetic light overrides.
// Sparse software frames only. Each ride.tick remains a 120 Hz physics step.
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {localPage,testGPU,softwareTitle} from './local-page.mjs'
import {draw,init,loadPage} from '../gpu/cases.mjs'
import {getApproach} from '../../src/korea/approach.js'

const [out,route='kr-river-01']=process.argv.slice(2)
assert.ok(out&&['kr-river-01','kr-cross-03'].includes(route))
const station=getApproach(route,'seongsu').station
const renderer=testGPU?'webgpu':'webgl2'
const settings={width:640,height:360,quality:2,detail:'native',draws:1,seed:7219321,keepRide:true}
const spec={id:'yuna-light',route,s:station-27,t:3.6,view:3,watts:180,rpm:84,speed:10,sky:0,
  seed:7,density:0,pilot:{id:-1,role:'road'},cast:null,moving:true}
const report={renderer:softwareTitle,settings,spec,station,frames:[]}
await mkdir(out,{recursive:true})
await localPage(async page=>{
  await page.resize(settings.width,settings.height)
  await page.call('Page.addScriptToEvaluateOnNewDocument',{source:
    '('+init.toString()+')('+JSON.stringify(page.base)+','+JSON.stringify(settings)+')'})
  report.browser=await loadPage(page,renderer,settings)
  const start=await page.run(draw,spec,settings)
  assert.equal(start.watts,spec.watts)
  let s=spec.s,steps=0
  const marks=[[-27,'sun'],[-1,'shade'],[17,'light'],[33,'recovery']]
  while(s<station+34){
    const count=steps===0&&report.frames.length===0?0:s>=station+12&&s<station+23?5:24
    steps+=count
    const frame=await page.run(async n=>{
      const {g,trainer}=lab,{ride}=window.parity
      if(n){
        for(let i=0;i<n;i++)ride.tick({watts:180,cadence:84},1/120)
        await g.render(ride,n/120,false)
      }
      const gl=g.ren.getContext()
      if(gl.pelagicGPU)await gl.device.queue.onSubmittedWorkDone()
      else if(gl.getError()!==gl.NO_ERROR||gl.isContextLost())throw Error('Lost WebGL')
      if(!lab.fixed||lab.shaderError||trainer.connected||trainer.device||gl.lost)throw Error('Offline guard')
      const f=g.hero.facial,{pupil,lid,level,context}=f.exposure
      const u=f.face.material.userData
      const {district}=g.korea.stages.get(ride.route)
      return {s:ride.s,lane:ride.lane,view:ride.korea.view,ticks:ride.ticks,watts:ride.watts,
        rpm:ride.rpm,joules:ride.joules,context,level,lid,pupil,squint:u.closure.value,
        heat:u.cue.w,coverage:u.lightDetail.value.toArray(),reset:f.daylight.toArray(),
        shadow:district.shadeAtStation(ride.s,ride.lane),skyOcclusion:district.shade(ride.s)}
    },count)
    page.clean()
    assert.equal(frame.view,3)
    assert.equal(frame.context,'korea')
    assert.ok(!count||frame.s>s)
    assert.equal(frame.ticks,start.ticks+steps)
    assert.equal(frame.watts,spec.watts)
    assert.equal(frame.rpm,spec.rpm)
    assert.ok(Math.abs(frame.joules-spec.watts*steps/120)<1e-6)
    assert.ok(frame.squint+1e-6>=frame.lid&&frame.squint<=1)
    assert.ok(frame.coverage[1]>.5)
    assert.deepEqual(frame.reset,[1,1,0])
    s=frame.s
    if(marks.length&&s>=station+marks[0][0]){
      frame.mark=marks.shift()[1]
      await page.still(frame.mark)
      console.log(frame.mark,'station',s.toFixed(2),'level',frame.level.toFixed(3),'lid',frame.lid.toFixed(3),'iris',frame.pupil.toFixed(3))
    }
    report.frames.push(frame)
    assert.ok(steps<1800)
  }
  await page.requireBackend()
},{screens:out})
await writeFile(join(out,'ride.json'),JSON.stringify(report,null,2)+'\n')
const {frames}=report
const under=frames.find(f=>f.mark==='shade')
const after=frames.filter(f=>f.s>=station+12&&f.s<station+25)
const peak=Math.max(...after.map(f=>f.lid))
assert.ok(under.level<.12&&under.pupil>.05&&under.lid<.02)
assert.ok(peak>.19)
assert.ok(frames.at(-1).pupil<-.10&&frames.at(-1).lid<.145)
console.log(renderer,route,frames.length,'frames of the same ride, no cut, trainer or hardware')

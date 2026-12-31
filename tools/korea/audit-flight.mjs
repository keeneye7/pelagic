// SPDX-License-Identifier: MIT
// Run in the isolated software harness. Captures come from the live riding
// camera, not the editor. No devices, media or online services.
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {localPage,testGPU,softwareTitle} from './local-page.mjs'
import {draw,init,loadPage} from '../gpu/cases.mjs'

const [out,...custom]=process.argv.slice(2)
assert.ok(out)
const settings={width:896,height:560,quality:2,detail:'native',draws:1,seed:7219321,keepRide:true}
const renderer=testGPU?'webgpu':'webgl2'
const cases=custom.length?custom:[
  'kr-river-01:7504:5:0','kr-river-01:7504:6:0','kr-river-01:7504:5:4',
  'kr-river-01:7504:6:4','kr-river-01:7614:5:4','kr-river-01:7614:6:4',
  'kr-river-01:7552:4:4','kr-river-01:7552:4:0','tokyo:169:6:4','surf:624:7:4'
]
const result={renderer:softwareTitle,settings,records:[]}
await mkdir(out,{recursive:true})
await localPage(async page=>{
  await page.resize(settings.width,settings.height)
  await page.call('Page.addScriptToEvaluateOnNewDocument',{source:
    '('+init.toString()+')('+JSON.stringify(page.base)+','+JSON.stringify(settings)+')'})
  await loadPage(page,renderer,settings)
  for(const key of cases){
    const [route,m,v,rain,t='3.6']=key.split(':')
    assert.match(key,/^[\w.:-]+$/)
    const id=key.replaceAll(':','_').replaceAll('.','p')
    const spec={id,route,s:Number(m),view:Number(v),sky:Number(rain),t:Number(t),
      watts:180,rpm:84,speed:10,seed:7,density:2,pilot:{id:-1,role:'road'},cast:null,moving:true}
    const f=await page.run(draw,spec,settings)
    assert.equal(f.view,spec.view)
    assert.equal(f.sky,spec.sky)
    const metrics=await page.run(()=>{
      const g=lab.g,{cam,hero}=g,gl=g.ren.getContext()
      const rider=hero.root.position.clone()
      const y=cam.position.y-rider.y
      rider.y+=.88
      return {y,frame:rider.project(cam).toArray(),rain:g.light.rain?.value,wet:g.light.wetRoad?.value,
        drawCalls:g.ren.info.render.calls,triangles:g.ren.info.render.triangles,
        errors:!!(lab.shaderError||gl.lost)}
    })
    const {y,frame,errors}=metrics
    assert.ok(!errors)
    const aerial=spec.view>=(route.startsWith('kr-')?5:6)
    if(aerial)assert.ok(frame.every(n=>Math.abs(n)<1)&&y>1,id+' lost the rider')
    await page.still(id)
    page.clean()
    result.records.push({id,...metrics,sky:f.sky})
    console.log(id,y.toFixed(2),metrics.rain,metrics.wet,frame.slice(0,2).map(v=>v.toFixed(2)).join(' '))
  }
  await page.requireBackend()
},{screens:out})
await writeFile(join(out,'frames.json'),JSON.stringify(result,null,2)+'\n')

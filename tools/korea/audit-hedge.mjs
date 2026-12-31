// SPDX-License-Identifier: MIT
// A single software browser. Restore the full stand inside the test tab,
// leaving the production branch, shade volumes and seed alone. Compare
// the draw cost and the appearance of the same shot in two fresh worlds.
import {strict as assert} from 'node:assert'
import {join,resolve} from 'node:path'
import {mkdir,writeFile} from 'node:fs/promises'
import {loadImage,createCanvas} from '@napi-rs/canvas'
import {draw,init,loadPage} from '../gpu/cases.mjs'
import {localPage,testGPU,softwareTitle} from './local-page.mjs'
import {seongsuStation} from '../../src/korea/places/seongsu.js'

assert.ok(process.argv[2],'Output directory required')
const out=resolve(process.argv[2]),moving=process.argv.includes('--motion')
const stills=[['forest',-182.625],['avenue',-139],['willow',-72],['lift',-47],['bridge',0],['exit',37],
  ['side',39.4,1],['chase',-56,0],['repeat',-72,4,'kr-cross-03'],['late',178,1]]
const boundaries=[7475,7553,7657]
const width=moving?544:960,height=width*9/16
const backend=testGPU?'webgpu':'webgl2'
const settings={width,height,quality:2,seed:7219321,draws:2,detail:'native',keepRide:true}
const report={software:softwareTitle,moving,settings,rows:[]}
const modes=['full','split']
await mkdir(out,{recursive:true})
function scene(id,offset,view=4,route='kr-river-01'){
  return {id,route,s:seongsuStation(route)+offset,view,t:moving?2.3:+Math.max(0,(198+offset)/6.5).toFixed(6),
    watts:180,rpm:84,speed:moving?10:6.5,sky:0,seed:7,density:2,pilot:{id:-1,role:'road'},cast:null,moving}
}
const data={}
await localPage(async page=>{
  await page.resize(width,height)
  await page.call('Page.addScriptToEvaluateOnNewDocument',{source:
    '('+init.toString()+')('+JSON.stringify(page.base)+','+JSON.stringify(settings)+')'})
  await loadPage(page,backend,settings)
  await page.run(async()=>{
    const {SouthGarden}=await import('/src/korea/places/seongsu-green.js')
    const stream=SouthGarden.prototype.stream
    SouthGarden.prototype.stream=function(...args){
      const shell=this.shell
      if(window.fullBeds)this.shell=this.hedge
      try{return stream.apply(this,args)}
      finally{this.shell=shell}
    }
  })
  for(const mode of modes){
    const rows=data[mode]=[]
    async function capture(id,state){
      page.clean()
      const record=await page.run(()=>{
        const {g}=lab,{ride}=window.parity
        const {trees}=g.korea.stages.get(ride.route).district
        const {hedge,shell}=trees.garden
        const {triangles,calls}=g.ren.info.render
        const n=hedge.mesh.count,f=shell.mesh.count
        return {page:trees.key,triangles,calls,n,f,beds:n+f,
          privet:(n*hedge.mesh.geometry.index.count+f*shell.mesh.geometry.index.count)/3}
      })
      await page.still(mode+'-'+id)
      page.clean()
      rows.push({id,state,record})
    }
    for(const spec of moving?boundaries.map(b=>scene('step-'+b,b-7614.6-.56)):stills.map(s=>scene(...s))){
      await page.run(full=>{
        window.fullBeds=full
        const {g}=lab
        if(g.korea){g.korea.reset();g.korea.dispose();g.korea=null}
      },mode==='full')
      const start=await page.run(draw,spec,settings)
      if(!moving)await capture(spec.id,start)
      else for(let j=0;j<8;j++){
        const pose=await page.run(async()=>{
          const {g,trainer,fixed}=lab,{ride}=window.parity
          if(!fixed||trainer.connected||trainer.device||lab.shaderError)throw Error('Offline inspection only')
          for(let k=0;k<2;k++)ride.tick({watts:180,cadence:84},1/120)
          await g.render(ride,1/60,false)
          const gl=g.ren.getContext()
          if(gl.pelagicGPU)await gl.device.queue.onSubmittedWorkDone()
          else if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('Frame failed')
          await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
          return {s:ride.s,clock:g.clock,camera:g.cam.matrixWorld.toArray(),proj:g.cam.projectionMatrix.toArray(),
            crank:ride.crank,sun:g.sun.intensity}
        })
        await capture(spec.id+'-'+j,pose)
      }
      console.log(mode,spec.id,rows.at(-1).record.privet)
    }
  }
  page.clean()
  report.warnings=[...new Set(page.messages)].slice(0,5)
},{screens:out,gpu:testGPU})
await writeFile(join(out,'pair.json'),JSON.stringify(data)+'\n')
const round=x=>Math.round(x*1e6)/1e6
async function luma(mode,id){
  const image=await loadImage(join(out,mode+'-'+id+'.png'))
  assert.equal(image.width,width);assert.equal(image.height,height)
  const ctx=createCanvas(width,height).getContext('2d')
  ctx.drawImage(image,0,0)
  const rgb=ctx.getImageData(0,0,width,height).data
  const lum=new Float32Array(width*height)
  for(let i=0,j=0;i<rgb.length;i+=4,j++)lum[j]=.2126*rgb[i]+.7152*rgb[i+1]+.0722*rgb[i+2]
  return lum
}
function score(a,b,prior){
  const diff=new Float32Array(a.length)
  let sum=0,large=0
  for(let i=0;i<a.length;i++){
    diff[i]=a[i]-b[i]
    const d=Math.abs(diff[i]-(prior?prior[i]:0))
    sum+=d
    if(d>16)large++
  }
  return {diff,y:{mae:round(sum/a.length),above16:large,percent:round(100*large/a.length)}}
}
let prior=null
assert.equal(data.full.length,moving?8*boundaries.length:stills.length)
assert.equal(data.full.length,data.split.length)
for(const [i,{state,id,record:full}] of data.full.entries()){
  const alt=data.split[i],split=alt.record
  assert.equal(id,alt.id)
  assert.deepEqual(state,alt.state,id)
  assert.equal(full.page,split.page)
  assert.equal(full.beds,split.beds)
  assert.equal(full.f,0)
  assert.ok(split.f>0)
  const frames=await Promise.all(modes.map(m=>luma(m,id)))
  const {diff,y}=score(...frames)
  const delta=moving&&i%8?score(...frames,prior).y:null
  const boundary=!!(delta&&full.page!==data.full[i-1].record.page)
  report.rows.push({id,s:state.s,full,split,y,delta,boundary})
  prior=diff
}
report.totals={}
for(const mode of modes){
  report.totals[mode]=Object.fromEntries(['privet','triangles','calls'].map(k=>
    [k,report.rows.reduce((s,row)=>s+row[mode][k],0)]))
}
if(moving)assert.equal(report.rows.filter(r=>r.boundary).length,boundaries.length)
const dest=join(out,'hedge.json')
await writeFile(dest,JSON.stringify(report,null,2)+'\n')
console.log(dest,JSON.stringify(report.totals))

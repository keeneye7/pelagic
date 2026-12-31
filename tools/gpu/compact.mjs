// SPDX-License-Identifier: MIT
// Compare identical output pixels under conservative WebGPU feature
// limits. No hardware device, GPU timing or mobile frame-rate claims.
import {strict as a} from 'node:assert'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {parseArgs} from 'node:util'
import {capture,compactCases} from './cases.mjs'
import {compare} from './compare.mjs'

const {values:v}=parseArgs({options:{out:{type:'string'},levels:{type:'string'},
  read:{type:'boolean'},shaders:{type:'boolean'},resume:{type:'boolean'}}})
a.ok(v.out,'Use node tools/gpu/compact.mjs --out DIR [--levels 0,1,2] [--shaders] [--read]')
const dir=resolve(v.out)
await mkdir(dir,{recursive:true})
const selected=(v.levels||'0,1,2').split(',').map(Number)
a.ok(selected.every(n=>[0,1,2,3].includes(n))&&new Set(selected).size===selected.length)
const report={method:'SwiftShader at 960x540, one pass at each level. Counts are renderer draw statistics, not timings.',
  levels:[],scenes:compactCases.map(s=>s.id)}
const round=x=>Number(x.toFixed(5))
const average=a=>round(a.reduce((s,x)=>s+x,0)/a.length)
process.env.PELAGIC_TEST_LIMITS='minimum'
for(const quality of selected){
  const take=async renderer=>{
    const out=join(dir,renderer+'-'+quality)
    const manifest=async()=>JSON.parse(await readFile(join(out,'manifest.json'),'utf8'))
    const shaders=renderer==='webgl2'&&v.shaders?join(dir,'programs-'+quality+'.json'):undefined
    let data
    if(v.read)data=await manifest()
    else{
      if(v.resume)try{data=await manifest()}catch(e){if(e.code!=='ENOENT')throw e}
      data??=await capture({out,suite:'compact',quality,renderer,repeat:1,shaders})
    }
    a.equal(data.status,'complete')
    a.equal(data.settings.quality,quality)
    a.equal(data.suite,'compact')
    a.equal(data.renderer,renderer)
    a.equal(data.repeat,1)
    a.match(data.browser.adapter,/swiftshader/i)
    a.deepEqual(data.scenes,compactCases)
    if(renderer==='webgpu')a.deepEqual(data.browser.limits,{streams:8,floatFilter:false})
    return {out,data}
  }
  const gl=await take('webgl2'),gpu=await take('webgpu')
  const diff=await compare(gl.out,gpu.out,{maxMAE:1})
  a.equal(diff.issues.length,0,JSON.stringify(diff.issues))
  const rows=diff.cases.map(({id,pairs},i)=>{
    const r=gpu.data.records[i],l=gl.data.records[i]
    a.equal(r.id,id)
    a.equal(l.id,id)
    a.equal(r.compute.pose.fallbacks,0)
    const {mae,rmse,p99,peak}=pairs[0]
    a.ok(r.draws.calls>0&&r.draws.triangles>0)
    return {id,mae,rmse,p99,peak,webgl2:l.draws,webgpu:r.draws,
      cache:{baked:r.compute.cache.baked,translated:r.compute.cache.translated}}
  })
  const last=gpu.data.records.at(-1).compute
  a.ok(last.pose.dispatches>0&&last.presented>0)
  const entry={quality,limits:gpu.data.browser.limits,browser:gpu.data.browser.version,stats:diff.summary,
    calls:average(rows.map(r=>r.webgpu.calls)),triangles:average(rows.map(r=>r.webgpu.triangles)),
    cache:last.cache,pose:last.pose,rows}
  report.levels.push(entry)
  await writeFile(join(dir,'compact.json'),JSON.stringify(report,null,2)+'\n')
  console.log('LEVEL',quality,entry.calls,entry.triangles,entry.stats.meanMAE,JSON.stringify(entry.cache))
}

// SPDX-License-Identifier: MIT
// Local software-only image review. Work through four configurations in
// sequence. No personal browser session, time measurement or trainer.
import {strict as check} from 'node:assert'
import {parseArgs} from 'node:util'
import {mkdir,readdir,readFile,writeFile} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {capture} from './cases.mjs'
import {compare} from './compare.mjs'
import {detailReport} from './detail-review.mjs'

const configurations={
  gl:{renderer:'webgl2'},native:{renderer:'webgpu'},fine:{renderer:'webgpu',detail:'enhanced'},
  double:{renderer:'webgl2',reference:true}
}
const contents=async file=>JSON.parse(await readFile(file,'utf8'))
const store=(file,obj)=>writeFile(file+'.json',JSON.stringify(obj,null,2)+'\n')
const mean=xs=>Number((xs.reduce((p,x)=>p+x,0)/xs.length).toFixed(6))
export function combine(tables){
  const raw=tables.flatMap(item=>item.diff.cases),ids=raw.map(row=>row.id)
  check.equal(ids.length,new Set(ids).size,'Duplicate comparison')
  const views=raw.map(x=>x.pairs[0])
  const against=key=>{
    const values=tables.flatMap(x=>x[key].rows)
    check.deepEqual(values.map(x=>x.id),ids)
    const pct=values.map(x=>x.all.reductionPct)
    check.ok(pct.every(Number.isFinite),'A reference and its scale-1 image must differ')
    return {wins:pct.filter(x=>x>0).length,reductionPct:mean(pct),worstPct:Math.min(...pct),bestPct:Math.max(...pct)}
  }
  const summary={shots:ids.length,unit:'Screen RGB 0..255. Each view has equal weight.',
    native:{meanMAE:mean(views.map(x=>x.mae)),maxMAE:Math.max(...views.map(x=>x.mae)),peak:Math.max(...views.map(x=>x.peak))},
    fineVsGL:against('detail'),fineVsNative:against('within'),
    caches:tables.flatMap(x=>x.caches)}
  return summary
}
async function review(dir,suite,read,shaders){
  const files={},caches=[]
  for(const [name,config] of Object.entries(configurations)){
    const out=files[name]=join(dir,suite+'-'+name)
    const m=read?await contents(join(out,'manifest.json')):await capture({out,suite,...config,repeat:1,quality:2,
      shaders:shaders&&name==='gl'?join(dir,'programs-'+suite+'.json'):undefined})
    check.equal(m.status,'complete')
    check.equal(m.suite,suite)
    check.equal(m.renderer,config.renderer)
    check.equal(m.settings.quality,2)
    check.equal(m.repeat,1)
    check.match(m.browser.adapter,/swiftshader/i)
    if(config.renderer==='webgpu'){
      const last=m.records.at(-1).compute
      check.ok(last.presented>0&&last.pose.dispatches>0,'The render and compute paths must be active')
      check.equal(last.pose.fallbacks,0)
      caches.push({suite,name,...last.cache,dispatches:last.pose.dispatches})
    }
  }
  const diff=await compare(files.gl,files.native,{maxMAE:1})
  const detail=await detailReport(files.gl,files.fine,files.double)
  const within=await detailReport(files.native,files.fine,files.double)
  const suffix=suite==='extended'?'-extra':suite==='full'?'':'-smoke'
  await store(join(dir,'native'+suffix),diff)
  await store(join(dir,'detail'+suffix),detail)
  await store(join(dir,'native-detail'+suffix),within)
  check.deepEqual(diff.issues,[],'State, image or luminance parity failed. See native'+suffix+'.json')
  return {diff,detail,within,caches}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const {values:v}=parseArgs({options:{out:{type:'string'},full:{type:'boolean'},read:{type:'boolean'},
    shaders:{type:'boolean'},help:{type:'boolean'}}})
  if(v.help)console.log('node tools/gpu/review.mjs --out EMPTY_DIR [--full] [--shaders] [--read]')
  else{
    check.ok(v.out,'Give an empty directory outside the source tree with --out')
    const dir=resolve(v.out)
    await mkdir(dir,{recursive:true})
    if(!v.read)check.equal((await readdir(dir)).length,0,'Choose an empty directory. --read only compares previously captured stills.')
    const tables=[]
    for(const suite of v.full?['full','extended']:['smoke'])tables.push(await review(dir,suite,v.read,v.shaders))
    const stats=combine(tables)
    await store(join(dir,'summary'),stats)
    console.log(JSON.stringify(stats))
  }
}

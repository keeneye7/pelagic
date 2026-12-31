// SPDX-License-Identifier: MIT
// Compare *the same* shader set in two Pelagic working trees. Local CPU
// only. No WebGPU adapter, GPU timing queries, scene or browser is involved.
import {strict as a} from 'node:assert'
import {readFile,writeFile} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'

const [before,path,out]=process.argv.slice(2)
a.ok(before&&path&&out,'node tools/gpu/check-library.mjs PREVIOUS_TREE PASSAGE_DUMP OUTPUT.json')
const current=fileURLToPath(new URL('../../',import.meta.url))
const roots=[resolve(before),current].map(x=>join(x,'src/gpu'))
const formats=await Promise.all(roots.map(r=>import(pathToFileURL(join(r,'library.js')))))
const bytes=await Promise.all(roots.map(async r=>new Uint8Array(await readFile(join(r,'rides.bin'))).buffer))
const meta=bytes.map(b=>JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,new DataView(b).getUint32(0,true)))))
const keys=Object.keys(meta[0].entries)
a.deepEqual(keys,Object.keys(meta[1].entries))
const lookup=formats.map((format,i)=>format.indexPrograms(bytes[i]))
for(const key of keys){
  const original=lookup[0](key),candidate=lookup[1](key)
  a.ok(original&&candidate)
  a.deepEqual(candidate,original)
  a.ok(candidate.samples.every(u=>candidate.uniforms.includes(u)))
}
const programs=JSON.parse(await readFile(path,'utf8')).programs
const through=programs.map(({v,f})=>formats[0].programKey(v,f))
a.equal(through.length,new Set(through).size)
a.ok(through.every(k=>keys.includes(k)))
const stats=values=>{
  const mid=data=>data.sort((a,b)=>a-b)[Math.floor(data.length/2)]
  return Object.fromEntries(['directory','decode','total'].map((k,i)=>[k,+mid(values.map(x=>x[i])).toFixed(3)]))
}
const fixed=n=>+n.toFixed(3)
const repeat=24
const report={
  node:process.version,platform:process.platform,arch:process.arch,
  description:'Time to index and decode in-memory data, in ms. Each median is independent. No download, GPU or rendering time.',
  repeat,warmup:6,order:'alternating',identical:keys.length,
  formats:meta.map((m,i)=>({revision:m.revision,bytes:bytes[i].byteLength})),sets:{}
}
for(const [name,set] of Object.entries({first32:keys.slice(0,32),seongsu:through,full:keys})){
  const times=[[],[]]
  function run(id){
    const start=performance.now()
    const from=formats[id].indexPrograms(bytes[id])
    const loaded=performance.now()
    let length=0
    for(const key of set){
      const item=from(key)
      length+=item.f.length+item.v.length+item.uniforms.length
    }
    const stop=performance.now()
    return {length,values:[loaded-start,stop-loaded,stop-start]}
  }
  for(let n=-report.warmup;n<repeat;n++){
    const first=n&1,second=1-first
    const one=run(first),two=run(second)
    a.equal(one.length,two.length)
    if(n>=0){times[first].push(one.values);times[second].push(two.values)}
  }
  const [previous,now]=times.map(stats)
  report.sets[name]={count:set.length,previous,now,changeMs:fixed(now.total-previous.total)}
}
console.log(JSON.stringify(report))
await writeFile(out,JSON.stringify(report,null,2)+'\n')

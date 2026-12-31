// SPDX-License-Identifier: MIT
// Run with Node 24. No browser or GPU. For every stage use a 96 m seam
// with enough run-in and room for the next pocket of scenery. Compare
// prefetch with a cold seek at *exactly* the same station and quality.
import {strict as assert} from 'node:assert'
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {Group,Texture} from 'three'
import {loadIndex,StageStore} from '../../src/korea/course.js'
import {District} from '../../src/korea/places/index.js'
import {terrainArt} from '../../src/landscape/pack.js'

const file=async id=>JSON.parse(await readFile(new URL('../../public/korea/db/'+id+'.json',import.meta.url)))
const index=await loadIndex(file),store=new StageStore(index,file)
const art=Object.fromEntries(['grass','dirt','pavement','normal','paving','rock','bark','canopy','groves','sand'].map(k=>[k,new Texture()]))
await terrainArt(art,{loadAsync:async()=>new Texture()},x=>x)

function fingerprint(road){
  const hash=createHash('sha256'),found=new Map()
  for(const [number,group] of [...road.chunks].sort((a,b)=>a[0]-b[0])){
    hash.update(String(number)+'\n')
    for(const mesh of group.children){
      const geo=mesh.geometry
      hash.update(mesh.name+'\n')
      for(const [name,a] of Object.entries(geo.attributes)){
        hash.update(name+' '+a.itemSize+' '+a.count+'\n')
        for(const v of a.array)if(!Number.isFinite(v))throw Error('Invalid '+name)
        hash.update(a.array)
      }
      if(geo.index){
        for(const v of geo.index.array)if(v>=geo.attributes.position.count)throw Error('Invalid index')
        hash.update(geo.index.array)
      }
      if(mesh.userData.bayStart!=null){
        assert.equal(mesh.visible,false)
        found.set(geo,number)
      }
    }
  }
  assert.ok(road.batches.blocks.size<=3)
  for(const group of road.batches.blocks.values())for(const {mesh,parts} of group.values()){
    const geo=mesh.geometry
    let start=geo.drawRange.start
    for(const {i,first,end,source} of parts){
      assert.equal(found.get(source),i)
      found.delete(source)
      assert.equal(first,start)
      assert.equal(end-first,source.index.count)
      start=end
    }
    assert.equal(start,geo.drawRange.start+geo.drawRange.count)
  }
  assert.equal(found.size,0)
  return hash.digest('hex')
}
const stages=[],settings=[false,true]
let prepared=0,verified=0,peakPages=0
for(const id of index.stages.keys()){
  const {route,doc,group,special,terrain}=await store.load(id)
  const target=id==='kr-cross-14'?1440:id==='kr-bukhan-02'?10848:Math.floor(route.length/192)*96
  assert.ok(target>=96&&target+576<route.length,id+' requires a shorter look-ahead')
  const root=new Group(),originalWalk=route.walkAt
  const d=new District(root,route,doc,group,special,terrain,route.spans,{art})
  try{
    const road=d.paving
    for(const high of settings){
      const jump=target+576<route.length/2?route.length-1:0
      road.update(jump,!high)
      road.update(target,high)
      const expected=fingerprint(road)
      road.update(jump,!high)
      for(let s=target-96;s<target;s++)road.update(s,high)
      const prefetch=road.staged
      assert.ok(prefetch?.ready,id+' late page')
      assert.equal(prefetch.page.parent,null)
      road.update(target,high)
      assert.equal(road.chunks.get(prefetch.i),prefetch.page)
      prepared++
      assert.equal(fingerprint(road),expected,id+' differs on crossing')
      peakPages=Math.max(peakPages,road.chunks.size)
      assert.ok(road.chunks.size<=(high?10:7))
      road.update(target+96,high)
      road.update(target,high)
      assert.equal(fingerprint(road),expected,id+' differs on return')
      verified+=2
    }
  }finally{d.dispose()}
  assert.equal(route.walkAt,originalWalk)
  assert.equal(root.children.length,0)
  stages.push([id,target])
}
assert.equal(stages.length,87)
console.log(JSON.stringify({unit:'m from stage origin',seams:stages.length,settings:settings.length,prepared,verified,peakPages,stages}))

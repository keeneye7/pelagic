// SPDX-License-Identifier: MIT
// A small serial, GPU-free smoke audit of the streamed buffers. Full
// corridor collision testing and landmark sightlines are separate scripts.
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {KoreaRoute,seoulFile} from '../../../src/korea/course.js'
import {District} from '../../../src/korea/places/index.js'

const directory=fileURLToPath(new URL('../../../public/korea/db/',import.meta.url))
const db=ref=>JSON.parse(readFileSync(directory+ref+'.json'))
const tally=()=>({frames:0,peakMeshes:0,peakTriangles:0})
function geometryAudit(scene,total){
  total.frames++
  let count=0,faces=0
  const sphere=new T.Sphere()
  scene.traverseVisible(o=>{
    if(!o.isMesh)return
    count++
    const g=o.geometry
    if(!g.boundingSphere)g.computeBoundingSphere()
    const n=o.isInstancedMesh?o.count:1
    if(o.isInstancedMesh&&!o.boundingSphere)o.computeBoundingSphere()
    sphere.copy(o.boundingSphere??g.boundingSphere)
    assert.ok(Number.isFinite(sphere.radius+sphere.center.length()),o.name+' sphere')
    faces+=n*(g.index?.count??g.attributes.position.count)/3
  })
  total.peakMeshes=Math.max(total.peakMeshes,count)
  total.peakTriangles=Math.max(total.peakTriangles,faces)
}

export function stageAudit(){
  const {groups}=db('index')
  const root=new T.Group(),low=tally(),high=tally()
  let stages=0,under=0,bridges=0,water=0,sights=0,signs=0
  for(const {id,stages:legs} of groups){
    const group=db('groups/'+id)
    for(const {id:key} of legs){
      const doc=db('stages/'+key),pack=db('terrain/'+key)
      const place=seoulFile(id,key),seoul=place?db('seoul/'+place):null
      const route=new KoreaRoute(doc,group,seoul)
      const d=new District(root,route,doc,group,seoul,pack)
      const spans=route.spans
      const tunnel=spans.find(([kind,a,b])=>kind==='tunnel'&&b-a>13)
      const bridge=spans.find(([kind,a,b])=>kind==='bridge'&&b-a>13)
      const start=tunnel?(tunnel[1]+tunnel[2])*.5:0
      const finish=bridge?(bridge[1]+bridge[2])*.5:route.length
      for(const [s,quality] of [[start,false],[finish,true]]){
        const r=route.sample(s,true)
        d.update(s,null,quality,stages*.071)
        const group=d.paving.chunks.get(Math.floor(s/96))
        assert.ok(group,key+' active road')
        if(!quality&&tunnel){
          assert.ok(group.children.some(o=>o.name==='Korea • tunnel lining'),key)
          under++
        }
        if(quality&&bridge){
          const axis=group.children[0].geometry.attributes.krRoad
          assert.ok(axis.array.some((v,i)=>i%4===3&&v===1),key)
          bridges++
        }
        const y=d.terrain.surface(r.x,r.z,d.terrain.shore.kind(r.x,r.z))
        assert.ok(y.h<r.y&&y.water<r.y,key+' surface')
        if(d.terrain.sheet)water++
        geometryAudit(root,quality?high:low)
      }
      sights+=pack.sights?.length??0
      signs+=d.furniture.signs.markers.filter(m=>m.kind).length
      d.dispose()
      assert.equal(root.children.length,0,key+' release')
      stages++
    }
  }
  return {groups:groups.length,stages,low,high,under,bridges,water,sights,signs}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const report=stageAudit()
  console.log(JSON.stringify(report))
  assert.equal(report.stages,87)
  assert.equal(report.groups,18)
}

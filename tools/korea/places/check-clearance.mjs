// SPDX-License-Identifier: MIT
// Static CPU checks for the mapped Seoul structures. Like the atlas tools,
// ignore foliage cards, airborne petals, optical effects and animated trains.
import * as T from 'three'
import {fileURLToPath} from 'node:url'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mapped} from './check-sightlines.mjs'
import {District} from '../../../src/korea/places/index.js'
import {Batch} from '../../../src/korea/places/batch.js'
import {at} from '../../../src/korea/places/station.js'
import {cityBlocks,landmark} from '../../../src/korea/places/landmarks.js'
import {forecourt} from '../../../src/korea/places/palace.js'
import {displayBridge} from '../../../src/korea/places/crossings.js'

const m=new T.Matrix4()
const point=new T.Vector3()
const box=new T.Box3()
const tri=new T.Triangle()
const cell=v=>Math.floor(v/6)
const key=(x,z)=>x*65536+z
const lanes=[-2.61,0,2.61,-4.25,4.25,-5.81,5.81]
export function clearances({groups=['city','river','seoulwest','namsan','bugak'],roads=true}={}){
  const failures=[],summary=[]
  for(const group of groups){
    const {route,doc,data,seoul,pack}=mapped(group)
    const root=new T.Group()
    const district=new District(root,route,doc,data,seoul,pack)
    const work=new Batch(root)
    const bins=new Map()
    const min=new T.Vector3(),max=new T.Vector3()
    const hits=new Map()
    let checked=0,samples=0
    for(let s=0;s<route.length;s+=.72){
      const r=route.sample(s,true)
      for(const d of lanes){
        const w=Math.abs(d)>3
        const [x,y,z]=at(r,d,w?r.walkHeight?.[d<0?'left':'right']??.145:0)
        const id=key(cell(x),cell(z))
        if(!bins.has(id))bins.set(id,{lo:Infinity,hi:-Infinity,points:[]})
        const bin=bins.get(id)
        const low=y+.098,high=y+(w?1.94:2.079)
        bin.lo=Math.min(bin.lo,low)
        bin.hi=Math.max(bin.hi,high)
        min.set(x-.369,low,z-.369)
        max.set(x+.369,high,z+.369)
        bin.points.push({s,d,x,z,box:new T.Box3(min.clone(),max.clone())})
        samples++
      }
    }
    function query(g,m,label){
      checked++
      if(!g.boundingBox)g.computeBoundingBox()
      box.copy(g.boundingBox).applyMatrix4(m)
      const {min,max}=box
      const buckets=[]
      for(let i=cell(min.x-.37);i<=cell(max.x+.37);i++){
        for(let j=cell(min.z-.37);j<=cell(max.z+.37);j++){
          const bucket=bins.get(key(i,j))
          if(bucket&&max.y>bucket.lo&&min.y<bucket.hi)buckets.push(bucket)
        }
      }
      if(!buckets.length)return
      const v=g.attributes.position,idx=g.index?.array
      const put=(p,i)=>p.fromBufferAttribute(v,idx?idx[i]:i).applyMatrix4(m)
      for(const bucket of buckets)for(const sample of bucket.points){
        if(!box.intersectsBox(sample.box))continue
        for(let i=0;i<(idx?.length??v.count);i+=3){
          put(tri.a,i);put(tri.b,i+1);put(tri.c,i+2)
          if(!sample.box.intersectsTriangle(tri))continue
          const {s,d}=sample
          const tag=label+' / '+d
          if(!hits.has(tag)){
            box.getCenter(point)
            hits.set(tag,[label,d,+s.toFixed(2),+s.toFixed(2),point.toArray().map(x=>+x.toFixed(1))])
          }
          const result=hits.get(tag)
          result[2]=Math.min(result[2],+s.toFixed(2))
          result[3]=Math.max(result[3],+s.toFixed(2))
          break
        }
      }
    }
    function sample(lot,label){
      for(const obj of lot.patches)query(obj.geometry,m.identity(),label+' '+obj.name)
      for(const [k,{mesh,n}] of Object.entries(lot.buckets)){
        if(k==='shadow')continue
        for(let i=0;i<n;i++){
          mesh.getMatrixAt(i,m)
          query(mesh.geometry,m,label+' '+k)
        }
      }
    }
    for(const item of seoul?.landmarks??[]){
      work.reset()
      landmark(work,displayBridge(district.ctx,item),district.ctx.index)
      if(item.type==='gwang')forecourt(work,item)
      sample(work,item.name)
    }
    work.reset()
    if(seoul)cityBlocks(work,seoul,{x:0,z:0},1e6)
    sample(work,'buildings')
    if(roads){
      if(district.trees.wells){
        const {mesh}=district.trees.wells
        // Inspect the solid tree surrounds, not the alpha cutouts above.
        for(let s=0;s<route.length+96;s+=177){
          district.trees.update(Math.min(s,route.length),true,null)
          for(let i=0;i<mesh.count;i++){
            mesh.getMatrixAt(i,m)
            query(mesh.geometry,m,'tree well')
          }
        }
      }
      for(let s=0;s<route.length;s+=402){
        district.furniture.populate(s,true,null)
        sample(district.furniture.batch,'street')
        district.village.update(route.sample(s,true),true)
        sample(district.village.batch,'village')
      }
      district.furniture.populate(route.length,true,null)
      sample(district.furniture.batch,'street')
    }
    work.dispose()
    district.dispose()
    assert.equal(root.children.length,0)
    for(const hit of hits.values())failures.push([group,...hit])
    summary.push({group,samples,checked,hits:hits.size})
  }
  return {summary,failures}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const flags=process.argv.slice(2)
  const all=JSON.parse(readFileSync(new URL('../../../public/korea/db/index.json',import.meta.url)))
  const index=all.groups.flatMap(row=>row.stages.map(p=>p.id))
  const groups=flags.includes('--all')?index:flags.length?flags.filter(k=>index.includes(k)):undefined
  if(groups)assert.ok(groups.length>0,'Expected a known stage ID or --all')
  const check=clearances({groups})
  const total=k=>check.summary.reduce((n,p)=>n+p[k],0)
  const report={stages:check.summary.length,samples:total('samples'),tested:total('checked'),hits:total('hits'),failures:check.failures}
  console.log(JSON.stringify(report))
  assert.equal(check.failures.length,0)
}

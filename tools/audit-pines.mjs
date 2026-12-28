#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// node tools/audit-pines.mjs
// Rebuild Yosemite's forest offline. Check both representations against
// the riding corridor and trunk disks against the actual water triangles.
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {decodeField} from '../src/binary.js'
import {AtlasRoute} from '../src/atlas/route.js'
import {Kit} from '../src/atlas/kit.js'
import {Heights} from '../src/atlas/relief.js'
import {woods} from '../src/atlas/trees.js'
import {crownReach,roadClearance} from '../src/atlas/verge.js'
import {streams} from '../src/atlas/cascade.js'
import {wayside} from '../src/atlas/wayside.js'

const source=suffix=>readFileSync(new URL('../public/atlas/yosemite'+suffix,import.meta.url))
const field=name=>decodeField(Uint8Array.from(source('-'+name+'.bin')).buffer)
const requireValid=(condition,message)=>{if(!condition)throw Error(message)}

async function audit(){
  const data=JSON.parse(source('.json')),route=new AtlasRoute(data)
  const heights=new Heights(data,route,await field('height'))
  const seeds=new Int16Array(await field('trees')),original=new Set()
  for(let i=0;i<seeds.length;i+=4)original.add([seeds[i]/2,-seeds[i+1]/2].join())
  const U={sun:{value:new T.Vector3(...data.sun)},now:{value:0}}
  const kit=new Kit(new T.Group(),data,route,U,new T.MeshStandardMaterial())
  kit.label=()=>{} // Preserve sign locations without rasterizing text in Node.
  const art={fir:new T.Texture(),canopy:new T.Texture(),bark:new T.Texture()}
  const update=woods(kit,art,seeds,heights)
  const byName=name=>kit.root.children.filter(m=>m.name===name)
  const local=byName('Sierra stand'),detail=byName('Sierra branches')
  const remote=byName('Sierra slopes')[0]?.geometry
  requireValid(local.length&&detail.length===2*local.length&&remote,'Incomplete conifer batches')
  const fit=roadClearance(route),reserved=wayside(kit,heights)
  const bins=new Map(),cell=x=>Math.floor(x/16),key=(x,z)=>x*65536+z
  let added=0,total=0,rootError=0,roadMargin=Infinity,seedMargin=Infinity,maxRadius=0
  // Include the full billboard, branch and trunk meshes, plus lean and wind.
  const reach=local.map((m,i)=>crownReach(m.geometry,detail[i*2].geometry,detail[i*2+1].geometry)+.025)
  function check(x,y,z,h,w,kind){
    const at=' at '+x+','+z
    requireValid(h>0&&w>0&&Number.isFinite(reach[kind]+x+y+z+h+w),'Invalid transform'+at)
    const bound=w*reach[kind],room=fit(x,z,Math.max(32,bound+1))
    const margin=room+.35-bound
    const err=Math.abs(heights.sample(x,z)-(y+.024*h))
    const radius=.03*w // includes the flared root at the foot of the bole
    requireValid(margin>=.3485,'Crown enters road clearance'+at)
    requireValid(err<.0015,'Misaligned ground height'+at)
    requireValid(!reserved(x,-z,radius),'Trunk overlaps wayside structure'+at)
    if(!original.has([x,z].join())){
      requireValid(room>=17.999,'Seedling enters protected verge'+at)
      seedMargin=Math.min(seedMargin,margin)
      added++
    }
    total++
    roadMargin=Math.min(roadMargin,margin)
    rootError=Math.max(rootError,err)
    maxRadius=Math.max(maxRadius,radius)
    const id=key(cell(x),cell(z))
    if(!bins.has(id))bins.set(id,[])
    bins.get(id).push({p:new T.Vector3(x,0,z),radius})
  }
  for(const [family,m] of local.entries()){
    const a=m.instanceMatrix.array
    for(let i=0;i<m.count*16;i+=16)
      check(a[i+12],a[i+13],a[i+14],a[i+5],Math.hypot(a[i],a[i+2]),family)
  }
  const {seedling,habit}=remote.attributes
  requireValid(remote.instanceCount===seedling.count&&seedling.count===habit.count,'Incomplete slope buffer')
  for(let i=0;i<seedling.count;i++)
    check(seedling.getX(i),seedling.getY(i),seedling.getZ(i),seedling.getW(i),habit.getX(i),habit.getZ(i))
  requireValid(added&&total>added&&seedling.count,'Missing source or infill trees')

  // Water oscillates vertically. Reject any root disk touching its full
  // horizontal footprint without relying on a centreline approximation.
  const root=new T.Group(),triangle=new T.Triangle(),nearest=new T.Vector3()
  streams({data,root,U},art,heights)
  let waterTriangles=0
  for(const m of root.children){
    const g=m.geometry
    if(!g?.attributes.current)continue
    const pos=g.attributes.position,index=g.index.array
    for(let i=0;i<index.length;i+=3){
      const {a,b,c}=triangle
      a.fromBufferAttribute(pos,index[i]).setY(0)
      b.fromBufferAttribute(pos,index[i+1]).setY(0)
      c.fromBufferAttribute(pos,index[i+2]).setY(0)
      const x0=cell(Math.min(a.x,b.x,c.x)-maxRadius),x1=cell(Math.max(a.x,b.x,c.x)+maxRadius)
      const z0=cell(Math.min(a.z,b.z,c.z)-maxRadius),z1=cell(Math.max(a.z,b.z,c.z)+maxRadius)
      for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
        for(const {p,radius} of bins.get(key(x,z))||[]){
          triangle.closestPointToPoint(p,nearest)
          requireValid(p.distanceToSquared(nearest)>radius*radius,'Root overlaps water at '+p.x+','+p.z)
        }
      }
      waterTriangles++
    }
  }
  requireValid(waterTriangles,'Missing stream geometry')
  const peaks=[]
  for(let level=0;level<=3;level++){
    let peak=0
    for(let s=0;s<route.length;s+=3){
      update({position:route.sample(s,true,true)},level)
      let count=0
      for(let i=0;i<detail.length;i+=2){
        const m=detail[i]
        requireValid(m.count===detail[i+1].count&&m.count<m.instanceMatrix.count,'Detail budget exhausted at '+s)
        count+=m.count
      }
      peak=Math.max(peak,count)
    }
    peaks.push(peak)
  }
  return {course:data.id,total,sourceTrees:total-added,infill:added,slopeBatch:seedling.count,
    minCrownMarginM:+roadMargin.toFixed(4),minInfillMarginM:+seedMargin.toFixed(4),
    maxRootErrorM:+rootError.toFixed(6),waterTriangles,waterOverlaps:0,waysideOverlaps:0,
    sampleStepM:3,peakDetailByLevel:peaks}
}

try{console.log(JSON.stringify(await audit()))}
catch(error){console.error(error.message);process.exitCode=1}

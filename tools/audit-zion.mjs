#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// node tools/audit-zion.mjs
// Offline North Fork audit. Compare the same seeds with and without the
// bank mask, then measure plant clearance against the actual water mesh.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {decodeField} from '../src/binary.js'
import {AtlasRoute} from '../src/atlas/route.js'
import {Kit} from '../src/atlas/kit.js'
import {Heights} from '../src/atlas/relief.js'
import {formation} from '../src/atlas/stone.js'
import {streams} from '../src/atlas/cascade.js'
import {wayside} from '../src/atlas/wayside.js'
import {understory} from '../src/atlas/understory.js'

const source=name=>readFileSync(new URL('../public/atlas/zion'+name,import.meta.url))
const data=JSON.parse(source('.json')),route=new AtlasRoute(data)
const heights=new Heights(data,route,await decodeField(Uint8Array.from(source('-height.bin')).buffer))
const U={sun:{value:new T.Vector3(...data.sun)},now:{value:0}}
const kit=new Kit(new T.Group(),data,route,U,new T.MeshStandardMaterial())
kit.label=()=>{} // Keep sign locations, skip canvas text in Node.
const texture=()=>new T.Texture()
const art={canopy:texture(),rock:texture(),dirt:texture(),normal:texture(),
  basalt:{normal:texture(),diffuse:texture(),stones:[]}}
const reserved=wayside(kit,heights)
function place(){
  const field=understory(kit,art,heights,reserved)
  const rocks=[],plants=[]
  for(const cell of field.cells.values())for(const p of cell){
    assert(p.every(Number.isFinite),'Invalid placement')
    if(p[0]===4||p[0]===5)rocks.push(p)
    else plants.push(p)
  }
  return {rocks,plants}
}
const before=place()
const ground=formation(kit,heights.texture(),texture(),texture(),art)
assert.equal(typeof kit.onGravelBar,'function')
const shader={uniforms:{},vertexShader:'',fragmentShader:''}
ground.onBeforeCompile(shader)
const mask=shader.uniforms.northFork.value
let released=false
mask.addEventListener('dispose',()=>{released=true})
const after=place()
ground.dispose()
assert(released,'Bank texture was not released')

// Removing a shrub may change cell insertion order. Match complete records,
// including rotation, scale and colour, without relying on that order.
function checkSeeds(rows,remaining){
  const ids=new Set(rows.map(p=>p.join()))
  for(const p of remaining)assert(ids.delete(p.join()),'A retained transform or colour changed')
  return ids.size
}
assert.equal(checkSeeds(before.rocks,after.rocks),0,'Rocks removed')
const removed=checkSeeds(before.plants,after.plants)
assert(removed>0&&after.plants.length>0,'No meaningful vegetation sample')

// Project indexed water triangles into the horizontal plane independently
// of the four-metre distance grid. Bin them with padding larger than any
// plant footprint to limit exact point/triangle tests to the river corridor.
streams(kit,art,heights)
const bins=new Map(),cell=x=>Math.floor(x/16),key=(x,z)=>x*4096+z
const padding=12
let triangles=0
for(const mesh of kit.root.children){
  const g=mesh.geometry
  if(!g?.attributes.current)continue
  const p=g.attributes.position
  const vertex=i=>new T.Vector3(p.getX(i),0,p.getZ(i))
  for(let i=0;i<g.index.count;i+=3){
    const a=vertex(g.index.getX(i)),b=vertex(g.index.getX(i+1)),c=vertex(g.index.getX(i+2))
    const tri=new T.Triangle(a,b,c)
    const box=new T.Box3().setFromPoints([a,b,c]).expandByScalar(padding)
    triangles++
    for(let x=cell(box.min.x);x<=cell(box.max.x);x++)for(let z=cell(box.min.z);z<=cell(box.max.z);z++){
      const k=key(x,z)
      if(!bins.has(k))bins.set(k,[])
      bins.get(k).push(tri)
    }
  }
}
assert(triangles>0,'Missing river mesh')
function inspect(rows){
  const point=new T.Vector3(),nearest=new T.Vector3()
  let roots=0,crowns=0,minMargin=Infinity,maxRadius=0
  for(const [,,,,w,,d] of rows)maxRadius=Math.max(maxRadius,1.55*Math.max(w,d))
  assert(maxRadius<padding,'Extend water lookup padding')
  for(const [,x,,z,w,,d] of rows){
    point.set(x,0,z)
    let distance=padding
    for(const tri of bins.get(key(cell(x),cell(z)))||[]){
      tri.closestPointToPoint(point,nearest)
      distance=Math.min(distance,nearest.distanceTo(point))
    }
    const margin=distance-1.55*Math.max(w,d)
    if(distance<1e-6)roots++
    if(margin<0)crowns++
    minMargin=Math.min(minMargin,margin)
  }
  assert(minMargin<padding-maxRadius,'Extend search to confirm the global minimum')
  return {plants:rows.length,roots,crowns,minMarginM:+minMargin.toFixed(4)}
}
const baseline=inspect(before.plants),masked=inspect(after.plants)
assert(baseline.roots>0,'Expected a river overlap without the mask')
assert.equal(masked.crowns,0,'Dry plants overlap the North Fork')
console.log(JSON.stringify({passed:true,course:data.id,triangles,baseline,masked,removed,
  unchangedRocks:after.rocks.length,maskBytes:mask.image.data.byteLength,released},null,2))

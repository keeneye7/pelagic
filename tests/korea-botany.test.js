// SPDX-License-Identifier: MIT
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {palm} from '../src/models.js'
import {District} from '../src/korea/places/index.js'
import {distantPalm} from '../src/korea/places/understory.js'
import {mapped} from '../tools/korea/places/check-sightlines.mjs'

const create=({route,doc,data,seoul,pack},art)=>new District(new T.Group(),route,doc,data,seoul,pack,undefined,{art})
const compile=(mat,kind)=>{
  const p={...T.ShaderLib[kind],uniforms:{}}
  mat.onBeforeCompile(p)
  return p
}

test('The 588-triangle Jeju crown preserves the tips and attachment of the detailed palm',()=>{
  const [trunk,full]=palm(),small=distantPalm(full)
  const {position,normal}=small.attributes
  const tip=full.attributes.position
  const v=new T.Vector3()
  const key=(attr,i)=>v.fromBufferAttribute(attr,i).toArray().join(' ')
  const source=new Set()
  for(let i=0;i<tip.count;i++)source.add(key(tip,i))
  const center=new T.Vector3()
  let roots=0
  for(let i=0;i<trunk.attributes.position.count;i++){
    v.fromBufferAttribute(trunk.attributes.position,i)
    if(v.y===8){center.add(v);roots++}
  }
  center.multiplyScalar(1/roots)
  assert.equal(small.index.count/3,588)
  assert.ok(position.count<=903)
  const tri=new T.Triangle()
  let pointed=0
  for(let i=0;i<position.count;i++){
    const point=key(position,i)
    if(!source.has(point))assert.ok(v.distanceTo(center)<.04)
    else if(small.attributes.uv.getX(i)!==.5)pointed++
    assert.ok(Math.abs(v.fromBufferAttribute(normal,i).length()-1)<1e-5)
  }
  assert.equal(pointed,588)
  for(let i=0;i<small.index.count;i+=3){
    tri.setFromAttributeAndIndices(position,...small.index.array.subarray(i,i+3))
    assert.ok(tri.getArea()>1e-5)
  }
  for(const g of [trunk,full,small])g.dispose()
})

test('Jeju palms stay on the same trunks through detail and distance changes',()=>{
  const d=create(mapped('kr-jeju-01'))
  const {stem,fronds,palmLOD}=d.trees
  const positions=stand=>{
    const keys=[]
    const mesh=stand.mesh
    for(let i=0;i<mesh.count;i++)keys.push(mesh.instanceMatrix.array.slice(16*i,16*i+16).join(' '))
    return keys.sort()
  }
  for(const s of [0,16,9855]){
    for(const high of [false,true]){
      d.trees.update(s,high,null)
      assert.deepEqual(positions(stem),[...positions(fronds),...positions(palmLOD)].sort())
      if(!high)assert.equal(fronds.mesh.count,0)
    }
  }
  assert.ok(palmLOD.mesh.count>0)
  assert.ok(fronds.mesh.count>0)
  for(const group of [palmLOD,fronds]){
    const material=group.mesh.material
    assert.equal(material.map,null)
    assert.match(compile(material,'lambert').vertexShader,/sway\*=smoothstep/)
  }
  d.dispose()
})

test('Terrain and outer banks share the existing grass and soil maps without moving relief or contact surfaces',()=>{
  const ctx=mapped('kr-cross-13')
  const t=ctx.route.length-795
  const gather=d=>{
    const r=ctx.route.sample(t,true)
    d.terrain.update(r,false)
    d.paving.update(t,false)
    const road=d.paving.chunks.get(Math.floor(t/96)).children[0].geometry
    const ground=d.terrain.land.geometry
    return [ground.attributes.position.array,ground.attributes.krCover.array,road.attributes.position.array,
      road.attributes.krType.array,road.attributes.krRoad.array,r.walkHeight,r.grade]
  }
  const bare=create(ctx)
  const before=gather(bare)
  bare.dispose()
  let released=0
  const art=Object.fromEntries(['grass','dirt','paving','rock','pavement','sand'].map(k=>[k,new T.Texture()]))
  art.basalt={face:new T.Texture()}
  const maps=[...Object.values(art),art.basalt.face].filter(t=>t.isTexture)
  for(const map of maps)map.addEventListener('dispose',()=>released++)
  const d=create(ctx,art)
  assert.deepEqual(gather(d),before)
  const road=compile(d.ctx.paving,'standard')
  const surface=compile(d.terrain.ground,'lambert')
  assert.equal(road.uniforms.krSward.value,surface.uniforms.fieldTile.value)
  assert.equal(road.uniforms.krGrit.value,surface.uniforms.soilTile.value)
  assert.equal(surface.uniforms.stoneTile.value,art.basalt.face)
  assert.match(surface.vertexShader,/krSlope=normal/)
  assert.match(surface.fragmentShader,/normalize\(krSlope\)/)
  for(const p of [road,surface])assert.match(p.fragmentShader,/vec3 sodField=/)
  d.dispose()
  assert.equal(released,0)
  for(const map of maps)map.dispose()
})

// SPDX-License-Identifier: MIT
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {parse} from '@shaderfrog/glsl-parser/index.js'
import {mapped} from '../tools/korea/places/check-sightlines.mjs'
import {District} from '../src/korea/places/index.js'
import {seongsuWeight} from '../src/korea/places/seongsu.js'
import {at} from '../src/korea/places/station.js'
import {seongsuBlocks,seongsuTransform} from '../src/korea/places/seongsu-blocks.js'

function district(key){
  const {route,doc,data,seoul,pack}=mapped(key)
  return new District(new T.Group(),route,doc,data,seoul,pack)
}
const stages=['kr-river-01','kr-cross-03']

// Test the rendered triangle lattice, not just the function that supplies
// its heights. An isolated high vertex could otherwise obscure the water.
test('The Han flood bench reveals mapped water on both Seongsu approaches and leaves the track untouched',()=>{
  for(const id of stages){
    const d=district(id)
    const {route,special,terrain}=d.ctx
    const station=special.corridor.passages.find(q=>q.name==='성수대교').s
    const bank=terrain.water.seongsu
    assert.equal(station,bank.crossing)
    const path=route.data.slice()
    for(const high of [false,true])for(const [offset,reach] of [[0,79],[50,42],[150,42],[250,40]]){
      const q=route.sample(station+offset,true,true)
      const eye=new T.Vector3(...at(q,.471,1.511))
      const target=new T.Vector3(q.x-q.dn*reach,2.94,q.z-q.dx*reach)
      assert.equal(terrain.shore.kind(target.x,target.z),'river')
      terrain.update(q,high)
      const dir=target.clone().sub(eye)
      const ray=new T.Raycaster(eye,dir.clone().normalize(),0,dir.length()+.01)
      assert.equal(ray.intersectObject(terrain.land,false).length,0)
      const [hit]=ray.intersectObject(terrain.sheet,false)
      assert.ok(hit?.point.distanceTo(target)<.01,id+' at '+offset)
      for(const lane of [-7.06,-3,0,8,52]){
        const edge={s:q.s,y:q.y,lane}
        assert.equal(bank.ground(q.y,edge),q.y)
      }
      assert.equal(bank.ground(2.94,{s:q.s,y:q.y,lane:-26},'river'),2.94)
    }
    assert.deepEqual(route.data,path)
    d.dispose()
  }
})

test('Seongsu draws one streamed bank and a two-level ramp atlas, keeps it across turns and releases all resources',()=>{
  for(const id of stages){
    const d=district(id)
    const {water}=d.terrain,bank=water.seongsu,s=bank.crossing
    assert.equal(bank.mesh,undefined)
    if(id==='kr-river-01'){
      bank.update(s-255)
      assert.ok(bank.uniforms.krRampMap.value)
      assert.equal(bank.mesh,undefined)
      bank.update(s-218)
      assert.equal(bank.mesh.visible,false)
    }
    d.update(s,null,true,0)
    const {mesh,uniforms}=bank
    const atlas=uniforms.krRampMap.value,arc=uniforms.krPierArc.value
    assert.equal(mesh.parent,d.root)
    assert.equal(mesh.geometry.groups.length,0)
    assert.ok(mesh.geometry.index.count<90000)
    const positions=mesh.geometry.attributes.position
    const faces=mesh.geometry.attributes.krBankFace
    assert.equal(positions.count,faces.count)
    assert.ok(positions.array.every(Number.isFinite))
    assert.ok(faces.array.some((v,i)=>i%3===2&&v===2))
    const [lower,upper]=uniforms.krRampHeight.value.toArray()
    assert.ok(lower>10&&upper-lower>2&&upper<38)
    assert.ok(atlas.image.data.length<=512*256*4)
    for(let channel=0;channel<4;channel++)
      assert.ok(atlas.image.data.some((v,i)=>i%4===channel&&v>128))
    assert.ok(bank.piers.length>=10)
    for(const p of bank.piers)assert.equal(d.terrain.shore.kind(p.x,p.z),'river')
    for(const offset of [-220,-175,0,352,465,33]){
      bank.update(s+offset)
      assert.equal(mesh.visible,seongsuWeight(d.ctx.route,s+offset)>0)
      assert.equal(uniforms.krSeongsu.value,seongsuWeight(d.ctx.route,s+offset))
      assert.equal(bank.mesh,mesh)
      assert.equal(uniforms.krRampMap.value,atlas)
    }
    const camera=new T.PerspectiveCamera()
    camera.position.set(...at(d.ctx.route.sample(s,true),0,1.52))
    camera.updateMatrixWorld()
    water.material.onBeforeRender(null,null,camera)
    const original=arc.image.data.slice(),version=arc.version
    // Blue is the distant profile, alpha is the support silhouette.
    for(const channel of [2,3])assert.ok(original.some((v,k)=>k%4===channel&&v>0))
    camera.rotateY(.3);camera.updateMatrixWorld()
    water.material.onBeforeRender(null,null,camera)
    assert.equal(arc.version,version)
    camera.position.x+=11;camera.updateMatrixWorld()
    water.material.onBeforeRender(null,null,camera)
    assert.notDeepEqual(arc.image.data,original)
    const disposed=[]
    for(const item of [mesh.geometry,mesh.material,atlas,arc])
      item.addEventListener('dispose',()=>disposed.push(item))
    d.dispose();d.dispose()
    assert.equal(mesh.parent,null)
    assert.equal(new Set(disposed).size,4)
    assert.equal(disposed.length,4)
  }
})

test('The water and bank GLSL parse together, and the west Han and coast omit the Seongsu programs',()=>{
  for(const id of ['kr-river-01','kr-seoulwest-01','kr-jeju-01']){
    const d=district(id)
    const water=d.terrain.water
    const enabled=id==='kr-river-01'
    assert.equal(!!water.seongsu,enabled)
    if(enabled)water.seongsu.update(water.seongsu.crossing)
    for(const mat of [water.material,water.seongsu?.mesh.material].filter(Boolean)){
      const program={...T.ShaderLib.basic,uniforms:{}}
      mat.onBeforeCompile(program)
      if(!enabled){
        assert.equal(program.uniforms.krPierArc,undefined)
        assert.doesNotMatch(program.fragmentShader,/krSeongsu/)
        continue
      }
      assert.equal(program.uniforms.krSeongsu,water.seongsu.uniforms.krSeongsu)
      for(const stage of ['vertex','fragment'])
        assert.doesNotThrow(()=>parse(program[stage+'Shader'],{stage,quiet:true}))
    }
    d.dispose()
  }
})

test('The opposite Seongsu survey reprojects onto dry ground and keeps its OSM identities on both stages',()=>{
  const [east,north,angle]=seongsuTransform
  const rotate=([x,n])=>[east+x*Math.cos(angle)-n*Math.sin(angle),north+x*Math.sin(angle)+n*Math.cos(angle)]
  const portals=[],rows=[]
  assert.equal(seongsuBlocks.length,344)
  assert.equal(new Set(seongsuBlocks.map(r=>r[0])).size,344)
  assert.equal(seongsuBlocks.filter(r=>r[8]===1).length,315)
  for(const id of stages){
    const d=district(id),{special,terrain}=d.ctx
    const entrance=special.corridor.passages.find(p=>p.name==='성수대교')
    portals.push(entrance.xy)
    const existing=new Set([...special.buildings,...special.skyline].map(b=>b[7]))
    const bank=terrain.water.seongsu
    bank.update(entrance.s)
    rows.push(bank.blocks)
    for(const [x,n,y,w,depth,h,yaw,way] of bank.blocks){
      assert.ok(!existing.has(way))
      assert.ok(w>4&&depth>4&&h>=17&&h<400&&Number.isFinite(yaw))
      assert.equal(terrain.shore.kind(x,-n),undefined)
      assert.ok(y+h>terrain.surface(x,-n,null).h)
      const distance=Math.hypot(x-entrance.xy[0],n-entrance.xy[1])
      assert.ok(distance>=1100&&distance<3321)
    }
    d.dispose()
  }
  const [x,n]=rotate(portals[0])
  assert.ok(Math.hypot(x-portals[1][0],n-portals[1][1])<.02)
  for(const [i,row] of rows[0].entries()){
    const [u,v]=rotate(row),other=rows[1][i]
    assert.ok(Math.hypot(u-other[0],v-other[1])<.001)
    assert.deepEqual(row.slice(2,6),other.slice(2,6))
    assert.ok(Math.abs(other[6]-row[6]-angle)<1e-7)
    assert.equal(other[7],row[7])
  }
})

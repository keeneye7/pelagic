// SPDX-License-Identifier: MIT
import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {District} from '../src/korea/places/index.js'
import {bridgeBoards,displayBridge} from '../src/korea/places/crossings.js'
import {Batch} from '../src/korea/places/batch.js'
import {at} from '../src/korea/places/station.js'
import {seongsuStation} from '../src/korea/places/seongsu.js'
import {mapped} from '../tools/korea/places/check-sightlines.mjs'

const stages=['river','kr-cross-03']
function inspect(id,visit){
  const {route,doc,data,seoul,pack}=mapped(id)
  const district=new District(new T.Group(),route,doc,data,seoul,pack)
  const b=new Batch(new T.Group())
  const {ctx}=district,s=seongsuStation(route)
  const c=ctx.primary.find(c=>c.item.name==='성수대교')
  try{
    assert.equal(c.s,s)
    visit({ctx,s,c,b,r:route.sample(s,true)})
  }finally{b.dispose();district.dispose()}
}

test('Seongsu has a seated multilingual pier plaque, a separate 20 sign and the mapped lift on both courses',()=>{
  for(const id of stages)inspect(id,({ctx,c,r,s,b})=>{
    const active=[],obstacles=[]
    bridgeBoards(b,ctx,s-54,s+33,true,active,obstacles)
    b.finish()
    assert.deepEqual(active.map(a=>a.kind),['limit','pier'])
    const [limit,plate]=active
    assert.equal(plate.name,c.item.name)
    assert.ok(Math.abs(plate.s-(s-.376))<.075)
    assert.ok((plate.x-r.x)*r.dn+(plate.z-r.z)*r.dx<-6.2)
    assert.ok(limit.s<plate.s-13&&limit.y-r.y>5)
    assert.ok(obstacles.length===1&&obstacles[0].lane>3.48&&obstacles[0].lane<4)
    // The face is within 2 cm of its steel backing, rather than floating
    // between the upper deck and the bicycle lane.
    for(const {x,y,z,yaw} of active){
      const cast=new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),0,.021)
      assert.ok(cast.intersectObject(b.buckets.cube.mesh,false).length>0)
    }
    const lift=ctx.corridor.signs.find(q=>q.id==='n8450140835')
    assert.ok(lift.s<plate.s&&lift.s>limit.s)
    const q=ctx.route.sample(lift.s,true)
    const up=new T.Raycaster(new T.Vector3(...at(q,-8.5,26)),new T.Vector3(0,-1,0))
    const roof=up.intersectObject(b.buckets.cube.mesh,false)[0].point.y
    assert.ok(roof>c.top+6&&roof<c.top+6.35)
    up.ray.origin.set(...at(q,-6.98,24))
    assert.ok(up.intersectObject(b.buckets.cube.mesh,false)[0].point.y>roof+.53)
    assert.equal(c.item.southBank,undefined)
    assert.equal(displayBridge(ctx,c.item).southBank,c.u)
    assert.ok(Math.abs(c.top-r.y-16.11)<.01)
    assert.ok(c.lower-r.y>13)
  })
})

test('Seongsu places the two branches of the east loop on distinct levels without a cantilever over the exit',()=>{
  for(const id of stages)inspect(id,({ctx,r,c})=>{
    const {nodes,spans}=ctx.corridor.decks.find(t=>t.row.wayIds.includes(59079485))
    const east=nodes.filter(n=>Math.hypot(n.point[0]-r.x,-n.point[1]-r.z)<26)
    assert.ok(east.some(q=>Math.abs(q.base-c.top)<.31))
    assert.ok(east.some(q=>q.base<c.lower-4&&q.base>r.y+7))
    assert.ok(east.some(q=>q.mount?.shared))
    for(const node of nodes)if(node.mount)assert.equal(node.mount.side,0)
    for(const seg of spans)assert.ok(Math.abs(Math.tan(seg.pitch))<=.11701)
    const left=ctx.corridor.decks.find(t=>t.row.wayIds.includes(59079474))
    const height=s=>left.nodes.reduce((p,q)=>Math.abs(q.s-s)<Math.abs(p.s-s)?q:p).base
    assert.ok(height(336)>height(260)+.68)
    const eastRamp=ctx.corridor.decks.find(t=>t.row.wayIds.includes(967697614))
    const approach=eastRamp.nodes.filter(node=>node.mount?.access)
    assert.equal(approach.length,1)
    const [shaft]=approach
    assert.ok(Math.abs(shaft.mount.side)<1.7)
    assert.ok(shaft.mount.near.lane>8.85)
    assert.ok(Math.abs(shaft.mount.near.s-c.s-351)<1.1)
  })
})

// Test this bridge independently of route furniture. Reject even a bounding
// box overlap in the rider and pedestrian envelopes in the local yaw frame.
function clearStreet(b,ctx,s,r,from=-51,to=151){
  const local=new T.Matrix4().makeRotationY(-r.yaw).multiply(new T.Matrix4().makeTranslation(-r.x,-r.y,-r.z))
  const slots=[]
  for(let offset=from;offset<=to;offset+=.64){
    const sample=ctx.route.sample(s+offset,true)
    const lanes=[-5.81,-4.25,-2.61,0,2.61,4.25,5.81]
    if(offset>=-18&&offset<=23)lanes.push(5,6.5,7.25,8,8.75,9.1)
    for(const lane of lanes){
      const point=new T.Vector3(...at(sample,lane,1.265)).applyMatrix4(local)
      const box=new T.Box3().setFromCenterAndSize(point,new T.Vector3(.72,1.98,.72))
      slots.push({box,lane,offset})
    }
  }
  const m=new T.Matrix4(),bounds=new T.Box3()
  for(const [name,{mesh,n}] of Object.entries(b.buckets)){
    const g=mesh.geometry
    if(!g.boundingBox)g.computeBoundingBox()
    for(let i=0;i<n;i++){
      mesh.getMatrixAt(i,m)
      bounds.copy(g.boundingBox).applyMatrix4(m.premultiply(local))
      if(bounds.min.y>4||bounds.max.y<-2||bounds.max.z<-to-2||bounds.min.z>2-from)continue
      for(const slot of slots)if(slot.box.intersectsBox(bounds)){
        assert.fail(name+' intersects lane '+slot.lane+' at '+(s+slot.offset).toFixed(1))
      }
    }
  }
}

test('Seongsu high and low LOD assemblies clear the path, pedestrian lanes and exercise apron',()=>{
  for(const id of stages)inspect(id,({ctx,r,s,b})=>{
    const counts=[]
    for(const high of [true,false]){
      b.reset()
      bridgeBoards(b,ctx,s-86,s+157,high,[])
      ctx.corridor.draw(b,s,high)
      b.finish()
      counts.push(b.count)
      assert.ok(b.buckets.rim.n>0)
      assert.equal(b.buckets.arch.n,2)
      clearStreet(b,ctx,s,r)
    }
    assert.ok(counts[1]<counts[0]*.75)
    b.reset()
    ctx.corridor.draw(b,s+281,true)
    b.finish()
    clearStreet(b,ctx,s,r,224,387)
  })
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {Staging} from '../src/staging.js'
import {Seabed} from '../src/seabed.js'

test('Preparation leaves a single detached destination and never serves a stale piece',()=>{
  const queue=new Staging()
  let built=0
  queue.plan('voyage:0:0',-2,24,id=>{built++;return {id}})
  queue.step(1)
  assert.equal(built,1)
  queue.step(.012)
  assert.equal(built,1)
  queue.step(.024)
  assert.equal(built,2)
  assert.equal(queue.take('surf:0:0',-2),undefined)
  assert.equal(queue.take('voyage:0:0',-2).id,-2)
  assert.equal(queue.take('voyage:0:0',-2),undefined)
  queue.plan('park',51,67,id=>({id}))
  for(let j=0;j<300;j++)queue.step(1/120)
  assert.equal(queue.ready.size,17)
  assert.equal(queue.build,null)
  assert.equal(queue.take('voyage:0:0',-1),undefined)
  queue.clear()
  assert.equal(queue.ready.size,0)
  assert.equal(queue.pending,null)
})

test('Staged and immediate ocean charts match byte for byte, including negative and wrapped slots',()=>{
  const live=new Seabed(),staged=new Seabed()
  const geo={attributes:{position:{array:new Float32Array([-52,3,0,26,-12,0,52,7,-72,-24,-5,-72])}},
    index:{array:new Uint16Array([0,1,2,2,0,3])}}
  for(const id of [-2,-1,0,1,2,33,2560]){
    geo.attributes.position.array[1]=id%11
    const version=staged.texture.version
    const detached=staged.raster(geo)
    assert.equal(staged.texture.version,version)
    assert.deepEqual(live.data,staged.data)
    assert.ok(detached.some(n=>n>0))
    live.add(72*id,geo)
    staged.add(72*id,null,detached)
    assert.deepEqual(live.data,staged.data)
  }
})

test('Staging spreads map and road work and leaves resident maps untouched',()=>{
  const queue=new Staging(),steps=[]
  const ren={properties:{get:t=>({__version:t.uploaded})},initTexture:t=>steps.push(t.name)}
  const maps=[null,{isTexture:true,name:'albedo',version:2,uploaded:1},
    {isTexture:true,name:'ice',version:2,uploaded:2},{isTexture:true,name:'soil',version:3}]
  queue.prepare('pass',ren,maps,[2,6],row=>steps.push(row))
  queue.step(1)
  assert.deepEqual(steps,['albedo'])
  queue.step(.012)
  assert.deepEqual(steps,['albedo'])
  for(let i=0;i<4;i++)queue.step(.036)
  assert.deepEqual(steps,['albedo','soil',2,6])
  queue.prepare('pass',ren,maps)
  queue.clear()
  queue.step(1)
  assert.equal(steps.length,4)
})

test('A tour preloads only the approaching leg or the next view after an explicit jump',()=>{
  const queue=new Staging()
  const sea={route:{},start:80000,end:104600,views:[10980,17340]}
  const pass={route:{},start:0,end:6000}
  const ride={current:sea,s:80200,legs:[sea,pass],leg:0}
  assert.equal(queue.approach(ride),undefined)
  ride.scoutNext=true;ride.s=90980
  assert.deepEqual(queue.approach(ride),{route:sea.route,start:97340})
  assert.equal(queue.approach(ride),undefined)
  ride.scoutNext=true;ride.s=97340
  assert.equal(queue.approach(ride),pass)
  assert.equal(queue.approach(ride),undefined)
  ride.s=104467
  assert.equal(queue.approach(ride),undefined)
  delete ride.staged
  assert.equal(queue.approach(ride),pass)
  queue.plan('previous',0,1,id=>id)
  ride.current=pass;ride.leg=1;ride.s=4
  assert.equal(queue.approach(ride),undefined)
  assert.equal(queue.pending,null)
})

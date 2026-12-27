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

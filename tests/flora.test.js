import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {readPlants,readRocks} from '../src/herbarium.js'
const raw=gunzipSync(readFileSync(new URL('../public/art/grove.bin',import.meta.url)))

test('vegetation retains the two woody crowns and four separate understory meshes',()=>{
  const padded=new Uint8Array(raw.length+3)
  padded.set(raw,3)
  const {trees,plants}=readPlants(padded.subarray(3))
  assert.equal(trees.length,2)
  assert.equal(plants.length,4)
  for(const {canopy,wood} of trees){
    assert.ok(canopy.length>1000*5)
    wood.computeBoundingBox()
    assert.ok(wood.boundingBox.min.y<.1)
    for(let i=0;i<canopy.length;i+=5){
      const [x,y,z,light,width]=canopy.subarray(i,i+5)
      assert.ok(Math.hypot(x,z)<9&&y>.45&&y<11)
      assert.ok(light>0&&light<=1&&width>.1&&width<2)
    }
  }
  for(const g of [...plants,...trees.map(t=>t.wood)]){
    assert.ok(g.index.count%3===0)
    const a=g.attributes,v=a.position.count
    assert.equal(v,a.uv.count)
    assert.equal(v,a.normal.count)
    assert.ok(a.uv.array.every(t=>t>=0&&t<=1))
    assert.ok(a.normal.array.every(Number.isFinite))
  }
})

test('a truncated or unknown plant asset cannot create partial geometry',()=>{
  for(const data of [raw.subarray(1),raw.subarray(0,-13),raw.subarray(0,7),
    Buffer.concat([raw,Buffer.alloc(1)]),Buffer.from('PRT1xffffffff')])
    assert.throws(()=>readPlants(data),/Invalid grove.bin/)
})

test('all three named stone meshes keep the radius assumed by the placement code',()=>{
  const data=gunzipSync(readFileSync(new URL('../public/art/pali.bin',import.meta.url)))
  const {stones}=readRocks(data)
  assert.equal(stones.length,3)
  for(const g of stones){
    const pos=g.attributes.position
    let max=0
    for(let i=0;i<pos.count;i++)max=Math.max(max,Math.hypot(pos.getX(i),pos.getZ(i)))
    assert.ok(max>=.9997&&max<=1.0003)
  }
  assert.throws(()=>readRocks(raw),/Invalid pali.bin/)
  assert.throws(()=>readPlants(data),/Invalid grove.bin/)
})

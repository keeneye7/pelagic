#!/usr/bin/env node
// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,readdirSync,statSync} from 'node:fs'
import {resolve} from 'node:path'
import {revision,assets} from './sdk.mjs'

const dir=resolve(process.argv[2]||assets)
const read=name=>readFileSync(resolve(dir,name))
const book=JSON.parse(read('index.json'))
assert.equal(book.version,1)
assert.equal(book.revision,revision)
assert.deepEqual(readdirSync(dir).sort(),['index.json',...Object.keys(book.files)].sort())
for(const [key,sha] of Object.entries(book.files)){
  assert.match(key,/^[a-z0-9_.-]+$/i)
  assert.equal(createHash('sha256').update(read(key)).digest('hex'),sha,key)
}
assert.equal(JSON.parse(read('route.json')).id,'tokyo')
assert.equal(book.plots,8509)
assert.equal(book.length,4441)
const bytes=file=>statSync(resolve(dir,file)).size
assert.equal(book.storage.tiles,bytes('sumida.bin'))
assert.equal(book.storage.base,bytes('base.bin'))
const base=read('base.bin')
function geometry(d){
  assert.equal(d.indices%3,0)
  assert.ok(d.vertices>2&&d.indices>0)
  for(const [k,n] of [['p',12],['n',12],['u',8],['s',4],['c',4]]){
    if(d[k]==null&&['s','c'].includes(k))continue
    assert.ok(d[k]>=0&&d[k]%4===0&&d[k]+d.vertices*n<=base.length,k)
  }
  const index=new Uint32Array(base.buffer,base.byteOffset+d.i,d.indices)
  for(const i of index)if(i>=d.vertices)assert.fail('Invalid ray proxy face')
}
let source=0,expanded=0,tiles=0,trees=0,cherries=0,extent=0
for(const m of book.meshes){
  const count=m.user.instances?.length
  if(count){
    trees+=count
    if(/^crown-[01]-/.test(m.name))cherries+=count
    for(const item of m.user.instances)assert.ok(item.length===6&&item.every(Number.isFinite))
  }else tiles++
  const tri=m.steps.at(-1).triangles
  source+=tri
  expanded+=tri*(count??1)
  assert.ok(m.offset>=extent)
  for(const step of m.steps){
    assert.ok(step.bytes>0&&step.offset>=0)
    extent=m.offset+step.offset+step.bytes
    assert.ok(extent<=book.storage.tiles)
  }
  geometry(m.user)
}
assert.equal(source,book.storage.triangles)
assert.ok(tiles>1&&cherries&&trees>cherries)
for(const m of book.fixed)geometry(m)
for(const actor of book.actors){
  assert.ok(actor.period>0&&actor.keys.length>1)
  for(const k of actor.keys)assert.ok(k.length===4&&k.every(Number.isFinite))
  for(const m of actor.parts)geometry(m)
}
assert.equal(book.hulls.length,2)
for(const hull of book.hulls){
  assert.ok(hull.length)
  for(const part of hull)geometry(part)
}
assert.equal(book.channel.bridges.length,10)
for(const sign of book.signs)assert.ok(book.files[sign.file])
console.log('Sumida verified',{metres:book.length,plots:book.plots,tiles,trees,cherries,
  meshes:book.meshes.length,source,expanded,signs:book.signs.length,actors:book.actors.length})

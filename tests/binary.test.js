import test from 'node:test'
import assert from 'node:assert/strict'
import {gzipSync} from 'node:zlib'
import {packPlanes} from '../tools/planes.mjs'
import {decodeField} from '../src/binary.js'

const buffer=x=>x.buffer.slice(x.byteOffset,x.byteOffset+x.byteLength)
const raw=Buffer.from(Array.from({length:65536},(_,i)=>i*37^(i>>3)))
test('Lossless field decoder accepts raw development data and existing gzip geography',async()=>{
  assert.deepEqual(Buffer.from(await decodeField(buffer(raw))),raw)
  assert.deepEqual(Buffer.from(await decodeField(buffer(gzipSync(raw)))),raw)
})
test('Distribution encoding preserves all channel values, including wrap at 255',async()=>{
  for(const name of ['art/tropic.bin','art/air.bin','art/polarSea.bin','art/swell.bin']){
    const packed=packPlanes(name,raw)
    assert.ok(packed.length<raw.length)
    assert.deepEqual(Buffer.from(await decodeField(buffer(packed))),raw)
  }
})
test('Truncated or malformed field headers do not reach the renderer',async()=>{
  const packed=packPlanes('art/air.bin',raw)
  await assert.rejects(decodeField(buffer(packed.subarray(0,6))),/Invalid packed/)
  packed[5]^=1
  await assert.rejects(decodeField(buffer(packed)),/Invalid field length/)
  packed[3]=2
  await assert.rejects(decodeField(buffer(packed)),/Invalid packed/)
})

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Writable} from 'node:stream'
import {receiveFrames} from '../tools/frames.mjs'

const base='http://127.0.0.1:5173'
const packet=n=>Buffer.from([255,216,7,n,3,255,217])

async function capture(t){
  const chunks=[]
  // Use a tiny high water mark so each acknowledgment exercises drain.
  const output=new Writable({highWaterMark:1,write(chunk,_,done){
    setImmediate(()=>{chunks.push(chunk);done()})
  }})
  const receiver=await receiveFrames(base+'/',output)
  t.after(()=>{receiver.close();output.end()})
  const post=async (n,body=packet(n),origin=base,type='image/jpeg')=>{
    const headers={origin,'content-type':type,'x-pelagic-frame':String(n)}
    return (await fetch(receiver.url,{method:'POST',headers,body})).status
  }
  return {chunks,receiver,post}
}

test('local replay sends consecutive frames to the encoder with backpressure',async t=>{
  const {receiver,post,chunks}=await capture(t)
  const preflight=await fetch(receiver.url,{method:'OPTIONS',headers:{origin:base}})
  assert.equal(preflight.status,204)
  assert.equal(preflight.headers.get('access-control-allow-origin'),base)
  await receiver.batch(2,async()=>{
    assert.equal(await post(0),204)
    assert.deepEqual(chunks,[packet(0)])
    assert.equal(await post(0),409)
    assert.equal(await post(1),204)
    assert.equal(await post(2),409)
  })
  await receiver.batch(3,async()=>assert.equal(await post(2),204))
  assert.deepEqual(chunks,[0,1,2].map(packet))
  assert.equal(receiver.frame,3)
})

test('incomplete or interrupted replay blocks late frames until another batch',async t=>{
  const {receiver,post,chunks}=await capture(t)
  await assert.rejects(receiver.batch(2,()=>post(0)),/Missing frame at 1/)
  assert.equal(await post(1),409)
  await assert.rejects(receiver.batch(1,()=>{}),/Invalid frame range/)
  await assert.rejects(receiver.batch(2,()=>{throw Error('Lost browser')}),/Lost browser/)
  assert.equal(await post(1),409)
  assert.deepEqual(chunks,[packet(0)])
  await receiver.batch(2,async()=>assert.equal(await post(1),204))
  assert.deepEqual(chunks,[packet(0),packet(1)])
})

test('a replay accepts only its local renderer and well-framed JPEG payloads',async t=>{
  const {receiver,post,chunks}=await capture(t)
  assert.equal(await post(0),409)
  await receiver.batch(1,async()=>{
    assert.equal(await post(0,packet(0),'http://127.0.0.1:5180'),403)
    assert.equal(await post(0,packet(0),base,'text/plain'),400)
    assert.equal(await post(0,packet(0).subarray(0,6)),409)
    assert.equal(await post(1),409)
    assert.equal(chunks.length,0)
    assert.equal(await post(0),204)
  })
  assert.deepEqual(chunks,[packet(0)])
})

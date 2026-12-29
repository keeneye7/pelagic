import test from 'node:test'
import assert from 'node:assert/strict'
import {gzipSync} from 'node:zlib'
import {lanes,partition} from '../tools/threert/static-pack.mjs'
import {inflate,restore,pagedReader} from '../threert/src/static-store.js'

function series(){
  const src=Buffer.from(Array.from({length:803},(_,i)=>(i*93+7)%256))
  const meshes=[{offset:0,steps:[{offset:0,bytes:25},{offset:25,bytes:359}]},
    {offset:384,steps:[{offset:0,bytes:21},{offset:21,bytes:355},{offset:376,bytes:43}]}]
  const chunks=[]
  const ranges=partition(src,meshes,b=>{
    const name='data:application/octet-stream;base64,'+gzipSync(lanes(b)).toString('base64')
    return chunks.push([name,b.length])-1
  },127)
  return {src,chunks,ranges}
}
test('Pages restores every byte lane including short, uneven tails',()=>{
  const {src}=series()
  for(const n of [1,31,32,64,128,491,src.length])
    assert.deepEqual(Buffer.from(restore(lanes(src.subarray(0,n)))),src.subarray(0,n))
})
test('Pages streams adjacent first steps together and reads across mesh and chunk boundaries',async()=>{
  const all=series()
  assert.equal(all.ranges[0][2],all.ranges.find(x=>x[0]===384)[2])
  let n=0
  const read=pagedReader(all,'',undefined,()=>n++,78)
  const visits=[[0,1],[384,21],[0,384],[384,419],[383,2],[27,484],[802,1],[0,803]]
  await Promise.all(visits.map(async([i,l])=>{
    assert.deepEqual(Buffer.from(await read(i,l)),all.src.subarray(i,i+l))
  }))
  assert.equal(n,visits.length)
  for(const [i,l] of visits)assert.deepEqual(Buffer.from(await read(i,l)),all.src.subarray(i,i+l))
  for(const [i,l] of [[-1,1],[1,0],[800,4],[NaN,1],[.2,2],[1,Infinity]])await assert.rejects(read(i,l),/range/)
})
test('A page in flight has a single fetch and can be retried after a transfer error',async t=>{
  const all=series(),get=globalThis.fetch
  let calls=0
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    assert.equal(options.cache,'force-cache')
    if(++calls===1)throw Error('lost')
    return get(url,options)
  })
  const read=pagedReader(all,'',undefined,()=>{})
  await assert.rejects(read(384,21),/lost/)
  await Promise.all([read(384,21),read(0,25),read(2,17)])
  await read(384,21)
  assert.equal(calls,2)
})
test('Reject a closed ride, broken layout and truncated geometry',async()=>{
  const all=series(),abort=new AbortController()
  abort.abort()
  await assert.rejects(pagedReader(all,'',abort.signal,()=>{})(0,20),{name:'AbortError'})
  await assert.rejects(inflate(new Response(null,{status:404}),10),/Missing/)
  await assert.rejects(inflate(new Response(gzipSync(all.src)),800),/Truncated/)
  assert.throws(()=>partition(all.src,[],()=>{},0),/page/)
  assert.throws(()=>partition(all.src,[{offset:1,steps:[{offset:0,bytes:32}]}],()=>0),/contiguous/)
  assert.throws(()=>partition(all.src,[{offset:0,steps:[{offset:0,bytes:32}]}],()=>0),/Incomplete/)
  assert.throws(()=>partition(all.src,[{offset:0,steps:[{offset:0,bytes:805}]}],()=>0),/Invalid/)
})

// SPDX-License-Identifier: MIT
// The native store reads byte ranges. Static sites get the same bytes by
// mesh refinement level. Adjacent early reads share a small set of files.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {gzipSync,gunzipSync} from 'node:zlib'
import {restore} from '../../threert/src/static-store.js'
import {createHash} from 'node:crypto'

export function partition(tiles,meshes,write,maxBytes=2*1024*1024){
  if(!Number.isSafeInteger(maxBytes)||maxBytes<1)throw Error('Invalid page size')
  const ranges=[],levels=[]
  for(const mesh of meshes)for(const [i,step] of mesh.steps.entries()){
    const start=mesh.offset+step.offset
    if(!Number.isSafeInteger(start)||start<0||!Number.isSafeInteger(step.bytes)||step.bytes<1||
      start+step.bytes>tiles.length)throw Error('Invalid mesh step')
    levels[i]??=[]
    levels[i].push([start,step.bytes])
  }
  // Keep all first silhouettes together. Split a large step if needed.
  // Retain the source offsets so one SDK read can span several levels.
  for(const level of levels){
    let size=0,items=[]
    const flush=()=>{
      if(!size)return
      const data=Buffer.concat(items.map(([offset,n])=>tiles.subarray(offset,offset+n)))
      const chunk=write(data)
      let at=0
      for(const [offset,n] of items){
        ranges.push([offset,n,chunk,at])
        at+=n
      }
      size=0;items=[]
    }
    for(let [offset,n] of level){
      while(n){
        const take=Math.min(maxBytes-size,n)
        items.push([offset,take]);size+=take;offset+=take;n-=take
        if(size===maxBytes)flush()
      }
    }
    flush()
  }
  ranges.sort((a,b)=>a[0]-b[0])
  let end=0
  for(const [offset,n] of ranges){
    if(offset!==end)throw Error('Non-contiguous Sumida tiles')
    end+=n
  }
  if(end!==tiles.length)throw Error('Incomplete Sumida tiles')
  return ranges
}

// ThreeRT stores a vertex in 32 bytes. Group each byte lane and delta
// code adjacent values. This reversible transform also covers a short tail.
export function lanes(block){
  const out=Buffer.allocUnsafe(block.length)
  let w=0
  for(let k=0;k<32;k++){
    let prior=0
    for(let i=k;i<block.length;i+=32){
      const n=block[i]
      out[w++]=n-prior
      prior=n
    }
  }
  return out
}

export function staticPack(folder,dest){
  mkdirSync(dest,{recursive:true})
  const chunks=[],assets={}
  const read=file=>readFileSync(join(folder,file))
  const write=(body,stem,compress=true)=>{
    const raw=compress?gzipSync(body,{level:7}):body
    const key=createHash('sha256').update(raw).digest('hex').slice(0,16)
    const name=stem+'-'+key+(compress?'.bin':'.'+stem.split('-').at(-1))
    writeFileSync(join(dest,name),raw)
    return [name,body.length]
  }
  const book=JSON.parse(read('index.json'))
  for(const file of ['index.json',...Object.keys(book.files)]){
    if(file==='sumida.bin'||file==='route.json')continue
    if(!/^[a-zA-Z0-9_.-]+\.(json|bin|png|jpg)$/.test(file))throw Error('Unexpected Tokyo asset '+file)
    assets[file]=write(read(file),file.replace('.','-'),!/\.(png|jpg)$/.test(file))
  }
  const original=read('sumida.bin')
  const ranges=partition(original,book.meshes,part=>chunks.push(write(lanes(part),'lod'))-1)
  // Compare every published byte with the native source before shipping.
  for(const [id,[name]] of chunks.entries()){
    const data=Buffer.from(restore(gunzipSync(readFileSync(join(dest,name)))))
    for(const [offset,len,key,start] of ranges){
      if(key===id&&!data.subarray(start,start+len).equals(original.subarray(offset,offset+len)))
        throw Error('Geometry mismatch at '+offset)
    }
  }
  console.log('Packed',book.meshes.length,'meshes into',chunks.length,'compressed geometry files')
  return {assets,chunks,ranges}
}

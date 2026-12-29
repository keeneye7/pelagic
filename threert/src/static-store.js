// SPDX-License-Identifier: MIT
// Only the static-host build embeds a content-addressed lookup table.
export const atlas=typeof __SUMIDA_PACK__==='object'?__SUMIDA_PACK__:null

export async function inflate(response,size){
  if(!response.ok||!response.body)throw Error('Missing Tokyo data')
  const data=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  if(data.byteLength!==size)throw Error('Truncated Tokyo data')
  return data
}

export function restore(buf){
  const lanes=new Uint8Array(buf),out=new Uint8Array(lanes.length)
  let at=0
  for(let k=0;k<32;k++){
    let prior=0
    for(let i=k;i<lanes.length;i+=32){
      prior=(prior+lanes[at++])&255
      out[i]=prior
    }
  }
  return out
}

// SDK reads can include more than one step. Coalesce in-flight downloads
// separately from the LRU so two meshes never race to fetch the same file.
export function pagedReader({chunks,ranges},base,signal,onData,limit=24*1024*1024){
  const cache=new Map(),pending=new Map()
  if(!(limit>=0))throw Error('Invalid cache budget')
  let used=0
  function part(key){
    const old=cache.get(key)
    if(old){
      cache.delete(key)
      cache.set(key,old)
      return old
    }
    if(pending.has(key))return pending.get(key)
    const [name,size]=chunks[key]
    // Chunk URLs include their content fingerprint. After GPU or LRU
    // eviction the HTTP cache can still supply those exact same bytes.
    const request=fetch(base+name,{signal,cache:'force-cache'}).then(res=>inflate(res,size)).then(buf=>{
      signal?.throwIfAborted()
      const bytes=restore(buf)
      cache.set(key,bytes)
      used+=size
      while(used>limit){
        const k=cache.keys().next().value
        used-=cache.get(k).byteLength
        cache.delete(k)
      }
      return bytes
    }).finally(()=>pending.delete(key))
    pending.set(key,request)
    return request
  }
  return async(offset,n)=>{
    signal?.throwIfAborted()
    const end=offset+n,last=ranges.at(-1)
    if(!Number.isSafeInteger(offset)||offset<0||!Number.isSafeInteger(n)||n<1||end>last[0]+last[1])
      throw Error('Invalid Tokyo byte range')
    let i=0,j=ranges.length
    while(i+1<j){
      const m=(i+j)>>1
      if(ranges[m][0]<=offset)i=m
      else j=m
    }
    const tasks=[]
    const result=new Uint8Array(n)
    while(i<ranges.length&&ranges[i][0]<end){
      const [start,len,key,at]=ranges[i++]
      const lo=Math.max(offset,start),hi=Math.min(end,start+len)
      tasks.push(Promise.resolve(part(key)).then(bytes=>
        result.set(bytes.subarray(at+lo-start,at+hi-start),lo-offset)))
    }
    await Promise.all(tasks)
    signal?.throwIfAborted()
    onData()
    return result
  }
}

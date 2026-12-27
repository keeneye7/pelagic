import {DefaultLoadingManager as loading} from 'three'
import {asset} from './assets.js'

// Development uses raw files. Both distribution formats also accept
// channel-major first differences. The expanded bytes are identical.
export async function decodeField(buf){
  const a=new Uint8Array(buf)
  const delta=a[0]===80&&a[1]===76&&a[2]===49
  if(!delta&&(a[0]!==31||a[1]!==139))return buf
  if(delta&&(a.length<10||![1,4].includes(a[3])))throw Error('Invalid packed field')
  const input=new Blob([a.subarray(delta?8:0)])
  const raw=await new Response(input.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  if(!delta)return raw
  const stride=a[3],length=new DataView(buf).getUint32(4,true)
  if(raw.byteLength!==length||length%stride||!length)throw Error('Invalid field length')
  const diff=new Uint8Array(raw),out=new Uint8Array(length)
  for(let k=0;k<stride;k++){
    let value=0,w=k*(length/stride)
    for(let i=k;i<length;i+=stride){
      value=(value+diff[w++])&255
      out[i]=value
    }
  }
  return out.buffer
}
export async function binaryAsset(file){
  const url=asset(file)
  loading.itemStart(url)
  try{
    const r=await fetch(url)
    if(!r.ok)throw Error(file+' '+r.status)
    return await decodeField(await r.arrayBuffer())
  }finally{loading.itemEnd(url)}
}

// SPDX-License-Identifier: MIT
// A shader cache is an optimization only. Entries are the same compiler
// result obtained from the complete expanded vertex and fragment strings.
// Never cache personal uniforms, sensor samples or material instances.
import {inflateSync} from 'three/addons/libs/fflate.module.js'

export const revision='pelagic-wgsl-2'
export function programKey(v,f){
  // Only generated in-process materials are allowed, no network shaders.
  // Include lengths and independent lanes to keep identity stable across
  // browsers and line up with the deterministic offline bake.
  let a=2166136261,b=5381
  for(const text of [v,f])for(let i=0;i<text.length;i++){
    const t=text.charCodeAt(i)
    a=Math.imul(a^t,16777619)
    b=(Math.imul(b,33)+t)|0
  }
  return [v.length,f.length,a>>>0,b>>>0].map(x=>x.toString(36)).join('-')
}
export const limits=Object.freeze({lines:8192,raw:2**21,directory:262144})
const reader=new TextDecoder('utf-8',{fatal:true})
function unpack(bytes,words){
  const size=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(0,true)
  if(size>bytes.length-4)return null
  const [pair,literals,split,total]=JSON.parse(reader.decode(bytes.subarray(4,4+size)))
  const start=(size+5)&~1
  if(!Number.isInteger(split)||!Number.isInteger(total)||split<1||split>=total||
    total>65535||start+2*total>bytes.length||!Array.isArray(literals))return null
  const codes=new Uint16Array(bytes.buffer,bytes.byteOffset+start,total)
  const deltas=new Int16Array(bytes.buffer,codes.byteOffset+codes.byteLength,(bytes.length-start)/2-total)
  let literal=0,pos=0
  function stage(begin,end){
    const lines=new Array(end-begin)
    let value=0,len=0
    for(let i=begin;i<end;i++){
      const id=codes[i]
      let line=id===65535?literals[literal++]:words[id]
      if(line==null)return null
      if(Array.isArray(line)){
        let text=line[0]
        for(let j=1;j<line.length;j++){
          value+=deltas[pos++]
          if(!(value>=0&&value<=32767))return null
          text+=value+line[j]
        }
        line=text
      }
      len+=line.length+1
      if(len>limits.raw)return null
      lines[i-begin]=line
    }
    return lines.join('\n')
  }
  pair.v=stage(0,split)
  pair.f=stage(split,total)
  if(!pair.v||!pair.f||literal!==literals.length||pos!==deltas.length)return null
  // Sampler locations and the rest of the uniform table share objects.
  pair.samples=pair.uniforms.filter(u=>u.binding)
  return pair
}

export function indexPrograms(buffer){
  if(buffer.byteLength<8)return null
  try{
    const n=new DataView(buffer).getUint32(0,true)
    if(n>limits.directory||n>buffer.byteLength-4)return null
    const info=JSON.parse(reader.decode(new Uint8Array(buffer,4,n)))
    if(info.revision!==revision||!info.entries)return null
    function inflate([offset,length,size]){
      if(!Number.isInteger(offset)||!Number.isInteger(length)||!Number.isInteger(size)||
        offset<0||length<1||size<1||size>limits.raw||length+offset+n+4>buffer.byteLength)return null
      const src=new Uint8Array(buffer,offset+n+4,length)
      const out=inflateSync(src,{out:new Uint8Array(size)})
      return out.length===size?out:null
    }
    const raw=inflate(info.table)
    if(!raw)return null
    const words=reader.decode(raw).split('\n')
    if(words.length>limits.lines)return null
    for(let i=0;i<words.length;i++)if(words[i].includes('$'))words[i]=words[i].split('$')
    return key=>{
      const entry=info.entries[key]
      if(!entry)return null
      try{
        const bytes=inflate(entry)
        return bytes?unpack(bytes,words):null
      }catch{return null}
    }
  }catch{return null}
}

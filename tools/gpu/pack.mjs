// SPDX-License-Identifier: MIT
// Only the build tool learns the shared vocabulary. WGSL varies by Naga
// expression and temporary parameter numbers even where the line is
// otherwise identical. Encode their decimal tails as signed deltas. No
// shaders are edited, minified, evaluated or expanded from user input.
import {deflateSync} from 'three/addons/libs/fflate.module.js'
import {revision,limits} from '../../src/gpu/library.js'

const json=x=>Buffer.from(JSON.stringify(x))
const deflate=raw=>deflateSync(raw,{level:6})
function word(line){
  if(line.includes('$'))return {line}
  const digits=[]
  const pattern=line.replace(/(?:_e|param_)([1-9][0-9]*|0)(?![0-9])/g,(id,suffix)=>{
    digits.push(+suffix)
    return id.slice(0,-suffix.length)+'$'
  })
  // Leave large or custom identifiers exactly as written.
  return digits.some(n=>n>32767)?{line}:{line,pattern,digits}
}
function dictionary(programs){
  const counts=new Map()
  for(const {v,f} of programs.values())for(const text of [v,f]){
    for(const line of text.split('\n')){
      const {pattern}=word(line)
      if(pattern!=null)counts.set(pattern,(counts.get(pattern)??0)+1)
    }
  }
  const score=([text,n])=>(n-1)*(text.length-2)
  return [...counts].filter(([,n])=>n>1)
    .sort((a,b)=>score(b)-score(a)).slice(0,limits.lines).map(([line])=>line)
}

function encode({v,f,samples,...pair},lookup){
  const codes=[],values=[],literals=[]
  for(const source of [v,f]){
    let last=0
    for(const line of source.split('\n')){
      const {pattern,digits}=word(line)
      const id=lookup.get(pattern)
      if(id===undefined){
        codes.push(0xffff)
        literals.push(line)
      }else{
        codes.push(id)
        for(const current of digits){
          values.push(current-last)
          last=current
        }
      }
    }
  }
  const info=json([pair,literals,v.split('\n').length,codes.length])
  // First field = byte length of metadata. The two 16-bit columns
  // immediately follow the JSON and its optional single padding byte.
  const prefix=(info.length+5)&~1
  const output=Buffer.alloc(prefix+2*(codes.length+values.length))
  output.writeUInt32LE(info.length)
  info.copy(output,4)
  codes.forEach((n,i)=>output.writeUInt16LE(n,prefix+2*i))
  values.forEach((n,i)=>output.writeInt16LE(n,prefix+2*(i+codes.length)))
  return output
}

export function packLibrary(programs){
  const table=dictionary(programs)
  const lookup=new Map(table.map((key,i)=>[key,i]))
  const words=Buffer.from(table.join('\n'))
  const data=deflate(words)
  const entries={},parts=[data]
  let offset=data.length
  for(const [key,pair] of programs){
    const raw=encode(pair,lookup)
    if(raw.length>limits.raw)throw Error('Program exceeds library budget')
    const bytes=deflate(raw)
    entries[key]=[offset,bytes.length,raw.length]
    parts.push(bytes)
    offset+=bytes.length
  }
  const index=json({revision,table:[0,data.length,words.length],entries})
  if(words.length>limits.raw||index.length>limits.directory)throw Error('Oversized WGSL dictionary')
  const header=Buffer.alloc(4)
  header.writeUInt32LE(index.length)
  return Buffer.concat([header,index,...parts])
}

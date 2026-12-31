// SPDX-License-Identifier: MIT
import {test} from 'node:test'
import {strict as a} from 'node:assert'
import {indexPrograms,limits} from '../src/gpu/library.js'
import {prepareGraphics} from '../src/gpu/startup.js'
import {packLibrary} from '../tools/gpu/pack.mjs'

const pair=(id,second)=>({
  v:`// param_001 if $\n\nlet _e${id} = param_${second};\nlet _e0 = param_0;\n`,
  f:`let _e${second} = param_${id};\nlet _e0 = param_0;\n// _e987654 and _e007 and {{{\n`,
  uniforms:[{name:'texture0',binding:1},{name:'colour'}],attrs:[],slots:1,points:false
})
function data(){
  const inputs=new Map([['a',pair(32767,15)],['b',pair(41,911)],['c',pair(9,0)]])
  const b=packLibrary(inputs)
  const meta=JSON.parse(b.subarray(4,4+b.readUInt32LE(0)))
  const read=buf=>indexPrograms(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length))
  return {inputs,b,meta,read}
}

test('Baked programs preserve boundaries, signed jumps, leading zeroes, literals and exact sampler identity',()=>{
  const {inputs,b,read}=data()
  const get=read(b)
  for(const [key,row] of inputs){
    const current=get(key)
    const {samples,...out}=current
    a.deepEqual(out,row)
    a.equal(samples.length,1)
    a.equal(samples[0],current.uniforms[0])
    current.uniforms[0].unit=4
    a.equal(get(key).samples[0].unit,undefined)
  }
  a.deepEqual(packLibrary(inputs),b)
})

test('A broken program makes only its own entry miss. Oversized tables and incompatible archives are ignored.',()=>{
  const {b,meta,read}=data()
  const damaged=Buffer.from(b)
  const [offset,size]=meta.entries.b
  const p=4+b.readUInt32LE(0)+offset
  damaged.fill(255,p,p+size)
  const get=read(damaged)
  a.ok(get('a')&&get('c'))
  a.equal(get('b'),null)
  const rewrap=x=>{
    const metaBytes=Buffer.from(JSON.stringify(x))
    const header=Buffer.alloc(4)
    header.writeUInt32LE(metaBytes.length)
    return Buffer.concat([header,metaBytes,b.subarray(4+b.readUInt32LE(0))])
  }
  for(const table of [[0,3,limits.raw+1],[0,-1,32],[],[0,0,1],[2**30,10,50]]){
    a.equal(read(rewrap({...meta,table})),null)
  }
  a.equal(read(rewrap({...meta,revision:'pelagic-wgsl-1'})),null)
  a.equal(read(b.subarray(0,22)),null)
  a.equal(read(Buffer.from('04000000a09f80ff','hex')),null)
  const bad=read(rewrap({...meta,entries:{...meta.entries,b:[0,9,limits.raw+1]}}))
  a.ok(bad('a')&&bad('c'))
  a.equal(bad('b'),null)
})

test('Compiler bootstrap settles, rejects early or yields control to the recovery path',async()=>{
  const result={ready:true}
  a.equal(await prepareGraphics(Promise.resolve(result),50),result)
  await a.rejects(prepareGraphics(Promise.reject(Error('lost')),50),/lost/)
  await a.rejects(prepareGraphics(new Promise(()=>{}),1),/setup timed out/)
})

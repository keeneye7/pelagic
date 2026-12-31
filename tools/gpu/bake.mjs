// SPDX-License-Identifier: MIT
// Input is a local expanded Three program dump from cases.mjs --shaders.
// The binary contains WGSL, reflection and an index. It is optional at run
// time. A missed key always uses the same compiler in the browser.
import {strict as a} from 'node:assert'
import {readFile,writeFile} from 'node:fs/promises'
import {packLibrary} from './pack.mjs'
import gl from '@webgpu/glslang'
import {translate} from 'naga-wasm'
import {programKey,indexPrograms} from '../../src/gpu/library.js'
import {translateProgram} from '../../src/gpu/translate.js'
const [out,...files]=process.argv.slice(2)
const base=files[0]==='--extend'?files.splice(0,2)[1]:null
a.ok(out&&files.length,'Use node tools/gpu/bake.mjs OUTPUT.bin [--extend ORIGINAL.bin] DUMP1.json [DUMP2.json...]')
const compiler=gl(),sources=new Map()
for(const file of files){
  const {programs}=JSON.parse(await readFile(file,'utf8'))
  for(const {v,f} of programs){
    a.ok(v&&f)
    const key=programKey(v,f)
    if(sources.has(key))a.deepEqual(sources.get(key),{v,f},'Conflicting shader keys')
    sources.set(key,{v,f})
  }
}
const expected=new Map()
// Add optional coverage without retiring any existing track or device
// variant. A compiler change must regenerate the library from scratch.
if(base){
  const b=await readFile(base)
  const rows=indexPrograms(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))
  a.ok(rows,'Unrecognised base library')
  const directory=JSON.parse(b.subarray(4,4+b.readUInt32LE(0)))
  for(const key of Object.keys(directory.entries)){
    const pair=rows(key)
    a.ok(pair,'Invalid base program '+key)
    expected.set(key,pair)
  }
}
let total=0
for(const key of [...sources.keys()].sort()){
  const {v,f}=sources.get(key)
  const pair=translateProgram(v,f,compiler,translate)
  if(expected.has(key))a.deepEqual(expected.get(key),pair,'Compiler mismatch '+key)
  expected.set(key,pair)
  total+=Buffer.byteLength(JSON.stringify({...pair,samples:undefined}))
}
const output=packLibrary(expected)
const read=indexPrograms(output.buffer.slice(output.byteOffset,output.byteOffset+output.length))
for(const [key,pair] of expected){
  const test=read(key)
  a.deepEqual(test,pair)
  for(const u of test.samples)a.ok(test.uniforms.includes(u))
}
console.log({programs:sources.size,packed:expected.size,total,bytes:output.length})
await writeFile(out,output)

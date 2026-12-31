// SPDX-License-Identifier: MIT
// Three's expanded, fully lit shaders remain the shared source for both
// backends. SPIR-V is an intermediate, not a device requirement.
import load from '@webgpu/glslang/dist/web-devel-onefile/glslang.js'
import {init,translate} from 'naga-wasm'
import nagaURL from 'naga-wasm/naga_bg.wasm?url'
import libraryURL from './rides.bin?url'
import {indexPrograms,programKey} from './library.js'
import {translateProgram} from './translate.js'

async function library(){
  try{
    const res=await fetch(libraryURL)
    return res.ok?indexPrograms(await res.arrayBuffer()):null
  }catch{return null}
}
export async function compiler(){
  const [glslang,read]=await Promise.all([load(),library(),init({module_or_path:nagaURL})])
  const stats={baked:0,translated:0}
  const compile=(v,f)=>{
    if(read)try{
      const pair=read(programKey(v,f))
      if(pair){stats.baked++;return pair}
    }catch{/* A damaged cache entry must not block the ride. */}
    stats.translated++
    return translateProgram(v,f,glslang,translate)
  }
  compile.stats=stats
  return compile
}

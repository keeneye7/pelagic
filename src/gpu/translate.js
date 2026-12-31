// SPDX-License-Identifier: MIT
import {frontend} from './program.js'

export function translateProgram(v,f,glslang,translate){
  function wgsl(text,stage){
    const source=glslang.compileGLSL(text,stage)
    return 'diagnostic(off, derivative_uniformity);\n'+translate({from:'spirv',to:'wgsl',source})
  }
  const output=frontend(v,f)
  output.v=wgsl(output.v,'vertex')
  output.f=wgsl(output.f,'fragment')
  return output
}

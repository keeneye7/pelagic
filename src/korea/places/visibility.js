// SPDX-License-Identifier: MIT
import {screenSample} from '../paint.js'

// Keep the coverage test identical for all opaque scenery. The resident
// page is a cache, never the lifetime of a visible object. Coverage uses the
// actual rider position and a stable screen pattern instead of blending.
export function coverage(material,ctx,key,attributes,compute,uniforms={}){
  const decorate=material.onBeforeCompile.bind(material)
  const base=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>base+'-'+key
  material.onBeforeCompile=(shader,renderer)=>{
    decorate(shader,renderer)
    Object.assign(shader.uniforms,{krViewpoint:ctx.viewpoint},uniforms)
    shader.vertexShader=`
      ${attributes}
      uniform vec3 krViewpoint;
      flat varying float krDensity;
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      ${compute}
    `)
    shader.fragmentShader='flat varying float krDensity;\n'+shader.fragmentShader
      .replace('#include <clipping_planes_fragment>',`
        #include <clipping_planes_fragment>
        if(krDensity<.999 && ${screenSample}>=krDensity)discard;
      `)
  }
  return material
}

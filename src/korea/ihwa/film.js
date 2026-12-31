// SPDX-License-Identifier: MIT
import {coat} from '../lens.js'
import {shellGeometry} from '../../helmetShell.js'

// The same helmet and wardrobe on A and B. Only the colour of this kit's
// private geometry changes. Do not recolour the shared helmet material.
export function matchKit(rider){
  const shell=rider.gear.children.find(o=>o.isMesh&&o.material?.customProgramCacheKey?.()==='vented-helmet')
  if(!shell)return false
  const initial=shell.geometry
  shell.geometry=shellGeometry(0x535356,0x26282b,true)
  initial.dispose()
  return true
}

// A single-pass daylight print on B. Distance uses actual eye depth, so
// the local veil cannot bleed across the near spokes or follow the camera.
// The reference branch leaves the original Korean grade in place.
const print=`
  if(inPass>.5){
    float leaf=smoothstep(.012,.138,color.g-max(color.r,color.b)*.99);
    float lightness=dot(color,vec3(.235,.655,.11));
    color=mix(color,vec3(lightness),.068+.118*leaf);
    float warm=smoothstep(.35,.86,lightness);
    color*=mix(vec3(1.026,.99,.976),vec3(1.035,.999,.954),warm);
    float mist=1.-exp(-.00231*max(0.,depth-7.));
    color=mix(color,vec3(.815,.876,.932),min(.136,mist)*.91);
    color+=vec3(.009,.006,.002)*(1.-warm);
  }
`
export function mountainPrint(g,ride){
  coat(g.optics,g.korea,ride)
  const mat=g.optics.koreaFinish.material
  const inPass=mat.uniforms.inPass={value:0}
  const marker='color=mix(color,vec3(.814,.851,.902),liftFade);'
  if(!mat.fragmentShader.includes(marker))throw Error('Missing film response')
  mat.fragmentShader='uniform float inPass;\n'+mat.fragmentShader.replace(marker,print+marker)
  mat.needsUpdate=true
  return inPass
}

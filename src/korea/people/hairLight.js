// SPDX-License-Identifier: MIT
import {BufferAttribute} from 'three'
import {fibreMaterial} from '../../fibre.js'
import {smooth} from '../../route.js'

// Only unhelmeted, detailed actors. Bake the penetration of light into the
// combed layers when the cut changes. No sorting or buffers per camera.
// In a disk projected down from the crown, a fringe and the layer going
// back to the tie can overlap while their specular directions disagree.
const material=fibreMaterial()
material.defines={...material.defines,KR_HAIR:1}
const N=128
function taper(x){
  return smooth(.018,.225,x)
}
export function hairLight(hairdo,female){
  // Ignore the moving tail, the band and earrings. The static scalp and
  // frontal clumps are authored in the same, unscaled head coordinates.
  const locks=hairdo.children.filter(m=>m.geometry?.attributes.tangentHair)
  if(!locks.length)return
  const depth=new Float32Array(N*N)
  const coords=[]
  const rx=female?.0803:.085,ry=female?.104:.109,rz=female?.1024:.109
  for(const {geometry} of locks){
    const {position:p}=geometry.attributes
    const columns=new Uint16Array(p.count),radius=new Float32Array(p.count)
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)/rx,y=(p.getY(i)-.013)/ry,z=(p.getZ(i)+.008)/rz
      const r=Math.sqrt(x*x+y*y+z*z)
      // Equal-area azimuthal projection, with the singular point at the
      // throat. Keep hanging ends outside the modelled crown.
      if(y<-.52||r<.74||r>1.66)continue
      const k=43/Math.sqrt(r*(r+y))
      const index=(64+z*k|0)*N+(64+x*k|0)
      columns[i]=index
      radius[i]=r
      depth[index]=Math.max(depth[index],r)
    }
    coords.push({columns,radius})
  }
  for(let j=0;j<locks.length;j++){
    const mesh=locks[j],{columns,radius}=coords[j]
    const light=new Uint8Array(columns.length)
    for(let i=0;i<columns.length;i++){
      const c=columns[i],r=radius[i]
      if(!c){light[i]=255;continue}
      // Local angular aperture. A flyaway in a single column cannot
      // blacken a whole lock. Near the roots, keep some warm scatter.
      const a=taper(depth[c]-r)
      const b=taper(depth[c+1]-r)+taper(depth[c-1]-r)+taper(depth[c+N]-r)+taper(depth[c-N]-r)
      const d=taper(depth[c-N-1]-r)+taper(depth[c-N+1]-r)+taper(depth[c+N-1]-r)+taper(depth[c+N+1]-r)
      const shade=(.24*a+.13*b+.06*d)*smooth(-.52,-.21,(mesh.geometry.attributes.position.getY(i)-.013)/ry)
      light[i]=Math.round(255*(1-shade))
    }
    mesh.geometry.setAttribute('lockLight',new BufferAttribute(light,1,true))
    // A draped lock owns two materials. The colour and depth programs
    // share the live collar and gust uniforms. Replacing just the colour
    // material would leave the shadow moving over a static shoulder lock.
    if(mesh.customDepthMaterial){
      mesh.material.defines={...mesh.material.defines,KR_HAIR:1}
      mesh.material.needsUpdate=true
    }else mesh.material=material
  }
}
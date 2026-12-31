// SPDX-License-Identifier: MIT
import {DynamicDrawUsage,InstancedBufferAttribute} from 'three'
import {Batch} from './batch.js'
import {coverage} from './visibility.js'

// Each house keeps one roof, wall and window layout. The stairwell, door
// and individual windows never change sides between levels of detail.
// Tag each part with its own fade band, measured from the same footprint.
// Only these two local box geometries get extra attributes. All other
// districts, monuments and furniture can still use the global primitives.
export class Fronts extends Batch{
  constructor(root,ctx){
    const cache=new Map()
    super(root,true,{get(style){
      if(!cache.has(style)){
        const source=ctx.finishes.get(style)
        const mat=source.clone()
        mat.onBeforeCompile=source.onBeforeCompile
        mat.customProgramCacheKey=source.customProgramCacheKey
        cache.set(style,coverage(mat,ctx,'fronts','attribute vec3 krHouse;',`
          float gapKr=length(krHouse.xy-krViewpoint.yz);
          krDensity=1.-smoothstep(.79*krHouse.z,krHouse.z,gapKr);
        `))
      }
      return cache.get(style)
    }})
    this.cache=cache
    this.layers={}
  }
  address(x,y,z,yaw,horizon,detail,glass){
    this.root(x,y,z,yaw)
    this.x=x;this.z=z
    this.band=this.horizon=horizon
    this.detail=detail
    this.glass=glass
  }
  trim(...args){
    this.band=this.detail
    this.box(...args)
    this.band=this.horizon
  }
  pane(...args){
    this.band=this.glass
    this.box(...args)
    this.band=this.horizon
  }
  put(k,tint){
    super.put(k,tint)
    const {mesh,n}=this.buckets[k]
    let layer=this.layers[k]
    if(!layer||mesh.geometry!==layer.geometry){
      const geometry=mesh.geometry=mesh.geometry.clone()
      const zone=new InstancedBufferAttribute(new Float32Array(mesh.instanceMatrix.count*3),3)
      zone.setUsage(DynamicDrawUsage)
      geometry.setAttribute('krHouse',zone)
      if(layer){
        zone.array.set(layer.zone.array)
        layer.geometry.dispose()
      }
      layer=this.layers[k]={geometry,zone}
    }
    layer.zone.setXYZ(n-1,this.x,this.z,this.band)
  }
  finish(){
    super.finish()
    for(const [key,{zone}] of Object.entries(this.layers)){
      zone.clearUpdateRanges()
      zone.addUpdateRange(0,this.buckets[key].n*3)
      zone.needsUpdate=true
    }
  }
  dispose(){
    for(const {geometry} of Object.values(this.layers))geometry.dispose()
    for(const mat of this.cache.values())mat.dispose()
    super.dispose()
  }
}

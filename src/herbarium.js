// Runtime counterpart to tools/geo/flora.py. The handoff is little endian
// and the variable-length streams align to two bytes, not four.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {asset} from './assets.js'

export function readPlants(bytes){
  const view=ArrayBuffer.isView(bytes)?
    new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength):new DataView(bytes)
  let offset=0
  const invalid=()=>{throw Error('Invalid grove.bin at byte '+offset)}
  const need=n=>{if(offset+n>view.byteLength)invalid()}
  const integer=()=>{need(4);const n=view.getUint32(offset,true);offset+=4;return n}
  const signed=()=>{const n=view.getInt16(offset,true);offset+=2;return n}
  function mesh(scale,wood=false){
    const count=integer(),size=integer()
    if(!count||count>=65535||!size||size%3||size>300000)invalid()
    need(18*count+size*2)
    const xyz=new Float32Array(count*3),normal=new Float32Array(count*3)
    const uv=new Float32Array(count*2),color=new Float32Array(count*3)
    for(let i=0;i<count;i++){
      for(let k=0;k<3;k++)xyz[i*3+k]=signed()*scale/4096
      for(let k=0;k<3;k++)normal[i*3+k]=signed()/32767
      uv[i*2]=signed()/32767;uv[i*2+1]=signed()/32767
      const ao=signed()/32767
      if(ao<0)invalid()
      color[i*3]=ao*(wood?.89:.74)
      color[i*3+1]=ao*(wood?.822:.834)
      color[i*3+2]=ao*(wood?.734:.88)
    }
    const index=new Uint16Array(size)
    for(let i=0;i<size;i++){
      index[i]=view.getUint16(offset,true);offset+=2
      if(index[i]>=count)invalid()
    }
    const g=new T.BufferGeometry()
    for(const [label,a,n] of [['position',xyz,3],['normal',normal,3],['uv',uv,2],['color',color,3]])
      g.setAttribute(label,new T.BufferAttribute(a,n))
    g.setIndex(new T.BufferAttribute(index,1))
    return g
  }
  function tree(scale){
    const wood=mergeGeometries([mesh(scale,true),mesh(scale,true)])
    const count=integer()
    if(!count||count>8192)invalid()
    need(count*20)
    const canopy=new Float32Array(count*5)
    for(let i=0;i<canopy.length;i++){
      const v=view.getFloat32(offset,true);offset+=4
      if(!Number.isFinite(v)||Math.abs(v)>8)invalid()
      canopy[i]=i%5===3?v:v*scale
    }
    return {wood,canopy}
  }
  if(integer()!==0x31545250)invalid() // PRT1
  const trees=[tree(1.81),tree(2.44)]
  const plants=[mesh(1),mesh(1),mesh(1),mesh(1)]
  if(offset!==view.byteLength)invalid()
  return {trees,plants}
}

export async function loadPlants(loader){
  const [data,...textures]=await Promise.all([
    fetch(asset('art/grove.bin')).then(r=>{
      if(!r.ok)throw Error('grove.bin '+r.status)
      return r.arrayBuffer()
    }),
    ...['fern_02','shrub_02'].map(f=>loader.loadAsync(asset('art/'+f+'.png')))
  ])
  for(const map of textures){
    map.flipY=false
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=4
  }
  const bytes=new Uint8Array(data)
  const raw=bytes[0]===31&&bytes[1]===139?
    await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():data
  return {...readPlants(raw),textures}
}

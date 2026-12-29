// SPDX-License-Identifier: MIT
export const path=name=>(typeof __SUMIDA_MEDIA__==='string'?__SUMIDA_MEDIA__:'assets/')+name
export async function load(name,as='json'){
  const response=await fetch(path(name))
  if(!response.ok)throw Error(name+' '+response.status)
  return response[as]()
}
export async function picture(file,colour=true){
  const t=await new T.TextureLoader().loadAsync(path(file))
  if(colour)t.colorSpace=T.SRGBColorSpace
  t.anisotropy=8
  return t
}
import * as T from 'three/webgpu'

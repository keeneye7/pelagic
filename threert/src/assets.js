// SPDX-License-Identifier: MIT
import * as T from 'three/webgpu'
import {atlas,inflate} from './static-store.js'

export const media=typeof __SUMIDA_MEDIA__==='string'?__SUMIDA_MEDIA__:'assets/'
export const path=name=>media+(atlas?.assets[name]?.[0]??name)
export async function load(name,as='json',signal){
  const response=await fetch(path(name),signal?{signal}:undefined)
  if(!response.ok)throw Error(name+' '+response.status)
  if(atlas?.assets[name]){
    const data=await inflate(response,atlas.assets[name][1])
    return as==='json'?JSON.parse(new TextDecoder().decode(data)):data
  }
  return response[as]()
}
export async function picture(file,colour=true){
  const t=await new T.TextureLoader().loadAsync(path(file))
  if(colour)t.colorSpace=T.SRGBColorSpace
  t.anisotropy=8
  return t
}

// SPDX-License-Identifier: MIT
import {TextureLoader,RepeatWrapping,SRGBColorSpace} from 'three'
import {asset} from '../assets.js'
import {plates,platePath} from './textures.js'

const pending=new WeakMap()

async function readPlate(name,loader,url){
  const texture=await loader.loadAsync(url(platePath(name)))
  texture.name='Wayside / '+name
  if(name!=='pebbles')texture.colorSpace=SRGBColorSpace
  if(name!=='leaves')texture.wrapS=texture.wrapT=RepeatWrapping
  texture.anisotropy=name==='gravel'||name==='pebbles'?8:4
  return texture
}
// Only this plate is shared with the atlas, coast and the alpine ascent.
// No tree atlas, retaining wall or other Korea asset on their critical path.
export function roadPlate(loader){
  return readPlate('gravel',loader,asset).catch(()=>null)
}
// Defer decoding until the first eligible landscape is opened. Install
// all maps at once, between scenes. A failed WebP never swaps in halfway
// through a bend, or prevents a ride on the existing materials.
export function terrainArt(art,loader=new TextureLoader(),url=asset){
  if(!art)return Promise.resolve(null)
  if(art.wayside!==undefined)return Promise.resolve(art.wayside)
  if(pending.has(art))return pending.get(art)
  const task=Promise.allSettled(Object.keys(plates).map(async name=>{
    if(name==='gravel'&&art.seal)return [name,art.seal]
    return [name,await readPlate(name,loader,url)]
  })).then(rows=>{
    pending.delete(art)
    if(rows.some(r=>r.status==='rejected')){
      for(const row of rows)if(row.status==='fulfilled'&&row.value[1]!==art.seal)row.value[1].dispose()
      return art.wayside=null
    }
    return art.wayside=Object.fromEntries(rows.map(r=>r.value))
  })
  pending.set(art,task)
  return task
}

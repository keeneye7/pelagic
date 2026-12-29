// SPDX-License-Identifier: MIT
// Build the same banks, bridges, railroad, route, streets and shops as AtlasWorld.
// The packer runs outside the game. Its only DOM dependency is a paint surface.
import {readFileSync} from 'node:fs'
import {createCanvas} from '@napi-rs/canvas'
import {Group,MeshStandardMaterial,Texture} from 'three'
import {AtlasRoute} from '../../src/atlas/route.js'
import {decodeField} from '../../src/binary.js'
import {Kit} from '../../src/atlas/kit.js'
import {roadway} from '../../src/atlas/road.js'
import {district,readBanks} from '../../src/atlas/city.js'
import {buildCity} from '../../src/atlas/tokyo.js'
import {riverside} from '../../src/atlas/asakusa.js'

export const media=path=>readFileSync(new URL('../../public/'+path,import.meta.url))

export function withCanvas(build){
  const previous=globalThis.document
  globalThis.document={createElement(type){
    if(type==='canvas')return createCanvas(1,1)
    throw new TypeError('Unknown paint surface '+type)
  }}
  try{return build()}finally{
    if(!previous)delete globalThis.document
    else globalThis.document=previous
  }
}

export async function sumida(){
  const bank=await decodeField(Uint8Array.from(media('atlas/tokyo-bank.bin')).buffer)
  return withCanvas(()=>{
    const data=JSON.parse(media('atlas/tokyo.json'))
    const root=new Group(),route=new AtlasRoute(data)
    const kit=new Kit(root,data,route,{dusk:{value:0}},new MeshStandardMaterial())
    const art={dirt:new Texture(),grass:new Texture(),pavement:new Texture(),normal:new Texture()}
    buildCity(kit)
    const trees=readBanks(kit,art,bank)
    district(kit)
    kit.flush()
    roadway(kit,art,x=>x)
    riverside(kit)
    kit.flush()
    kit.step(0)
    return {root,kit,route,trees,data}
  })
}

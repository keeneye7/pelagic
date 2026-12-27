import * as T from 'three'
import {asset} from './assets.js'
import {rng,sin,cos,mix,clamp,smooth,noise,abs,floor,mod,min,max,hash,TAU} from './route.js'
import {land,materials} from './tropic.js'
import {Ocean} from './ocean.js'
import {Garden} from './scenery.js'
import {Archipelago} from './archipelago.js'
import {reefDistance} from './seabed.js'

const CHUNK=72
const tile=(m,n=4)=>{m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=n;return m}
export async function loadArt(){
  const loader=new T.TextureLoader()
  const files=['asphalt_01_Diffuse','asphalt_01_nor_gl','grass_path_3_Diffuse','rock_face_03_Diffuse','grass_ground_Diffuse','palm_bark_Diffuse','coast_sand_01_Diffuse']
  const root=f=>asset('art/'+f)
  const maps=await Promise.all([...files.map(async f=>{
    const m=tile(await loader.loadAsync(root(f+'.jpg')),8)
    if(!f.includes('nor_gl'))m.colorSpace=T.SRGBColorSpace
    return m
  }),fetch(root('air.bin')).then(r=>{if(!r.ok)throw Error('air.bin '+r.status);return r.arrayBuffer()})])
  if(maps.at(-1).byteLength!==128**3*4)throw Error('Invalid atmosphere volume')
  const [fir,canopy,groves,relief]=await Promise.all([
    loader.loadAsync(root('fir.png')),loader.loadAsync(root('canopy.png')),
    loader.loadAsync(root('groves.png')),fetch(root('tropic.bin')).then(r=>r.arrayBuffer())
  ])
  if(relief.byteLength!==1024*2048)throw Error('Invalid tropical relief')
  fir.anisotropy=4
  canopy.colorSpace=T.SRGBColorSpace;canopy.anisotropy=4
  groves.flipY=false
  return {fir,canopy,groves:tile(groves),tropic:new Uint8Array(relief),...Object.fromEntries(['pavement','normal','dirt','rock','grass','bark','sand','air'].map((key,i)=>[key,maps[i]]))}
}
export class World {
  constructor(scene,light,art){
    this.scene=scene;this.mats=materials(art,light);this.field=art.tropic
    this.ocean=new Ocean(scene,light)
    this.archipelago=new Archipelago(scene,this.field,this.mats.earth)
    this.reefOrigin={value:0}
    Object.assign(this.ocean.water.material.uniforms,{
      reefField:{value:reefDistance(this.field)},reefOrigin:this.reefOrigin
    })
    this.garden=new Garden(scene,art,light)
    this.chunks=new Map();this.base=0
  }
  add(id,route){
    const start=id*CHUNK,chunk=new T.Group()
    const {meshes,path,sea,surface}=land(start,route,this.mats,this.field,CHUNK)
    this.ocean.bed.add(start,meshes[0].geometry)
    const wave=this.ocean.breaker?.(start,CHUNK,route)
    if(wave)meshes.push(wave)
    if(meshes.length)chunk.add(...meshes)
    this.garden.populate(chunk,start,CHUNK,route,path,sea,surface)
    this.chunks.set(id,chunk);this.scene.add(chunk)
  }
  drop(id,chunk) {
    this.scene.remove(chunk)
    chunk.traverse(m=>{
      if(m.isInstancedMesh)m.dispose()
      if(m.geometry&&!m.geometry.userData.shared)m.geometry.dispose()
    })
    this.chunks.delete(id)
  }
  update(s,route,cam,time,ride){
    const here=floor(s/CHUNK)
    const first=here-2,last=here+24
    this.base=here*CHUNK
    for(const [id,chunk] of this.chunks){
      if(this.route!==route||id<first||id>last)this.drop(id,chunk)
    }
    this.route=route
    for(let id=first;id<=last;id++){
      if(!this.chunks.has(id))this.add(id,route)
      const chunk=this.chunks.get(id)
      chunk.position.z=this.base-id*CHUNK
      const delta=id*CHUNK-s
      for(const mesh of chunk.children){
        mesh.visible=delta<(mesh.userData.range||Infinity)&&delta>=(mesh.userData.near??-Infinity)
      }
    }
    this.reefOrigin.value=mod(this.base,8192)
    this.archipelago.update(this.base,s,ride.r,route,cam)
    this.ocean.update(cam,s,route,this.base,time,ride)
    this.garden.update(time,s,this.base,route,cam)
  }
}

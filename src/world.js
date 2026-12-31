import {roadPlate} from './landscape/pack.js'
import {PlantWindow} from './plantWindow.js'
import * as T from 'three'
import {binaryAsset} from './binary.js'
import {asset} from './assets.js'
import {loadBasalt,loadPlants} from './herbarium.js'
import {loadSky} from './skylight.js'
import {rng,sin,cos,mix,clamp,smooth,noise,abs,floor,mod,min,max,hash,TAU} from './route.js'
import {land,materials} from './tropic.js'
import {Ocean} from './ocean.js'
import {Garden} from './scenery.js'
import {Archipelago} from './archipelago.js'
import {reefDistance} from './seabed.js'

const CHUNK=72,WAKE=11
const identity=r=>r.mode+":"+r.seed+":"+r.offset
const tile=(m,n=4)=>{m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=n;return m}
export async function loadArt(detail=false){
  const loader=new T.TextureLoader()
  const files=['asphalt_01_Diffuse','asphalt_01_nor_gl','grass_path_3_Diffuse','rock_face_03_Diffuse','grass_ground_Diffuse','palm_bark_Diffuse','coast_sand_01_Diffuse']
  const root=f=>asset('art/'+f)
  const surfaces=files.map(async f=>{
    const m=tile(await loader.loadAsync(root(f+'.jpg')),8)
    if(!f.includes('nor_gl'))m.colorSpace=T.SRGBColorSpace
    return m
  })
  const [maps,fir,canopy,groves,relief,sky,topography,coverField,paving,flora,basalt,seal]=await Promise.all([
    Promise.all([...surfaces,binaryAsset('art/air.bin')]),
    loader.loadAsync(root('fir.png')),loader.loadAsync(root('canopy.png')),
    loader.loadAsync(root('groves.png')),binaryAsset('art/tropic.bin'),loadSky(),
    loader.loadAsync(root('wind-slope.jpg')),loader.loadAsync(root('wind-field.jpg')),
    loader.loadAsync(root('paving.jpg')),loadPlants(loader),loadBasalt(loader),detail?roadPlate(loader):null
  ])
  if(maps.at(-1).byteLength!==128**3*4)throw Error('Invalid atmosphere volume')
  if(relief.byteLength!==1024*2048)throw Error('Invalid tropical relief')
  fir.anisotropy=4
  canopy.colorSpace=T.SRGBColorSpace;canopy.anisotropy=4
  groves.flipY=false
  for(const m of [topography,coverField]){
    m.flipY=false;m.colorSpace=T.NoColorSpace;tile(m,4)
  }
  paving.flipY=false
  return {sky,seal,flora,basalt,topography,coverField,paving:tile(paving,8),fir,canopy,groves:tile(groves),tropic:new Uint8Array(relief),...Object.fromEntries(['pavement','normal','dirt','rock','grass','bark','sand','air'].map((key,i)=>[key,maps[i]]))}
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
    this.plants=new PlantWindow()
    this.chunks=new Map();this.base=0
  }
  stage(route,s){
    const here=floor(s/CHUNK),key=identity(route)
    this.queue.plan(key,here-2,here+24,id=>{
      if(this.key===key&&this.chunks.has(id))return
      const chunk=this.make(id,route)
      chunk.userData.strip=this.ocean.bed.raster(chunk.children[0].geometry)
      return chunk
    })
  }
  make(id,route){
    const start=id*CHUNK,chunk=new T.Group()
    const {meshes,path,sea,surface}=land(start,route,this.mats,this.field,CHUNK)
    const wave=this.ocean.breaker?.(start,CHUNK,route)
    if(wave)meshes.push(wave)
    if(meshes.length)chunk.add(...meshes)
    this.garden.populate(chunk,start,CHUNK,route,path,sea,surface)
    return chunk
  }
  add(id,route){
    const chunk=this.queue?.take(this.key,id)??this.make(id,route)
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
    const focus=.5*cam.userData.pixels*cam.projectionMatrix.elements[5]
    // The surfing camera can turn nearly 150 degrees. Give it enough
    // history for palms, sailboats and beacons to leave view at their
    // normal distance, instead of disappearing at the 144 m back edge.
    const aft=WAKE*smooth(0,.25,cam.userData.surfDolly||0)
    const first=here-2-Math.ceil(aft),last=here+24
    // Leave 16.8 m between the interleaved terrain and the last tile.
    this.mats.earth.userData.aftRange.value=(2+aft)*CHUNK-16.8
    // Retain already generated land as we leave it. If a chapter jump
    // skipped this coast, prepare at most one hidden tile per frame.
    const p=ride.r.p
    const keep=p>9920&&p<11760?here-2-WAKE:first
    this.base=here*CHUNK
    const key=identity(route)
    for(const [id,chunk] of this.chunks){
      if(this.key!==key||id<keep||id>last)this.drop(id,chunk)
      else if(id<first){chunk.visible=false;chunk.userData.charted=false}
    }
    if(this.key!==key)this.route=route
    this.key=key
    if(p>10690)for(let id=first-1;id>=keep;id--){
      if(this.chunks.has(id))continue
      this.add(id,route)
      this.chunks.get(id).visible=false
      break
    }
    for(let id=first;id<=last;id++){
      if(!this.chunks.has(id))this.add(id,route)
      const chunk=this.chunks.get(id)
      // Rear-only geometry must never overwrite the 32-slot seabed atlas.
      const charted=id>=here-2
      if(charted&&!chunk.userData.charted){
        this.ocean.bed.add(id*CHUNK,chunk.children[0].geometry,chunk.userData.strip)
        chunk.userData.strip=null
      }
      chunk.userData.charted=charted
      chunk.visible=true
      chunk.position.z=this.base-id*CHUNK
      const delta=id*CHUNK-s,gap=aft>0?max(delta,-delta-CHUNK):delta
      for(const mesh of chunk.children){
        mesh.visible=gap<(mesh.userData.range||Infinity)&&gap>=(mesh.userData.near??-Infinity)
        if(mesh.visible&&mesh.userData.lod)mesh.userData.lod(cam.position,chunk.position.z,focus)
      }
    }
    this.reefOrigin.value=mod(this.base,8192)
    this.archipelago.update(this.base,s,ride.r,this.route,cam)
    this.ocean.update(cam,s,route,this.base,time,ride)
    this.garden.update(time,s,this.base,route,cam)
  }
}

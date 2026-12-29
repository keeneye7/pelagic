// SPDX-License-Identifier: MIT
import * as T from 'three/webgpu'
import {attribute,vec2,vec3,float,mix,uv,fwidth,positionWorld,cameraPosition,dot,normalWorld,uniform} from 'three/tsl'
import {VirtualStore} from '@threert/three/virtual'
import {paving} from './paving.js'
import {shippingLane} from '../../src/atlas/sumidaTraffic.js'
import {openFile} from '@threert/three/streaming'

import {load,path,picture,media} from './assets.js'
import {atlas,pagedReader} from './static-store.js'
function data(buf,m){
  const n=m.vertices
  return {position:new Float32Array(buf,m.p,3*n),normal:new Float32Array(buf,m.n,3*n),
    uv:new Float32Array(buf,m.u,2*n),index:new Uint32Array(buf,m.i,m.indices),
    surf:m.s!=null?new Uint8Array(buf,m.s,4*n):null,
    paint:m.c!=null?new Uint8Array(buf,m.c,4*n):null}
}
function geometry(d){
  const g=new T.BufferGeometry()
  for(const k of ['position','normal','uv'])g.setAttribute(k,new T.BufferAttribute(d[k],k==='uv'?2:3))
  g.setIndex(new T.BufferAttribute(d.index,1))
  return g
}
function coat(g,d){
  g.setAttribute('surf',new T.Uint8BufferAttribute(d.surf,4,true))
  g.setAttribute('paint',new T.Uint8BufferAttribute(d.paint,4,true))
  return g
}

export function cityFinish(evening){
  const m=new T.MeshStandardNodeMaterial({side:T.DoubleSide})
  const paint=attribute('paint','vec4'),surf=attribute('surf','vec4')
  const pigment=paint.rgb.pow(2.2)
  const tile=uv().mul(64),lot=paint.w
  const f=tile.fract().sub(.5).abs(),aa=fwidth(tile).mul(.46).clamp(.004,.46)
  const windows=surf.w.smoothstep(.012,.09)
  const office=surf.w.smoothstep(.23,.37).oneMinus()
  const residential=surf.w.smoothstep(.62,.77)
  const ribbons=lot.smoothstep(.291,.316).mul(lot.smoothstep(.53,.56).oneMinus())
  const radius=vec2(lot.mul(.043).add(.309),lot.mul(-.079).add(.342))
    .add(vec2(.094,.023).mul(office)).add(vec2(.102,.027).mul(residential))
    .add(vec2(.105,-.071).mul(ribbons)).min(.468)
  const detail=aa.x.max(aa.y).smoothstep(.112,.354).oneMinus()
  const box=f.smoothstep(radius.sub(aa),radius.add(aa)).oneMinus()
  const divider=f.x.smoothstep(.008,.043).oneMinus().mul(detail).mul(.61)
  const panes=mix(radius.x.mul(radius.y).mul(4),box.x.mul(box.y).mul(divider.oneMinus()),detail)
  const lit=windows.mul(panes)
  // Occupants vary by storey and tenancy. Only the camera changes the
  // reflection on glass. Preserve area coverage once bays are subpixel.
  const hash=p=>dot(p,vec2(13.125,6.36)).sin().mul(1743.7).fract()
  const parcel=tile.mul(vec2(.351,1)).floor().add(lot.mul(191))
  const room=hash(parcel)
  const blind=mix(float(.33),room.smoothstep(.39,.93),detail)
  const rim=f.y.smoothstep(.284,.334).mul(f.y.smoothstep(.38,.48).oneMinus())
    .mul(detail).mul(residential).mul(windows)
  const wall=pigment.mul(rim.mul(-.47).add(1))
  const view=cameraPosition.sub(positionWorld).normalize()
  const fresnel=dot(normalWorld,view).abs().oneMinus().pow(3)
  const high=positionWorld.y.smoothstep(8,73)
  const sheen=mix(vec3(.037,.067,.088),vec3(.16,.302,.426),high.mul(.67).add(fresnel).min(1))
  const closed=blind.mul(.413).add(residential.mul(.097))
  const glass=mix(sheen,pigment.mul(.534),closed)
  const lights=mix(float(.21),room.smoothstep(.68,.745),detail)
    .mul(lit).mul(evening.smoothstep(.417,.941))
  m.colorNode=mix(wall,glass,lit)
  m.roughnessNode=mix(surf.x,float(.157),lit)
  m.metalnessNode=mix(surf.y,float(.368),lit)
  m.emissiveNode=pigment.mul(surf.z).mul(evening.mul(2.79).add(.81))
    .add(vec3(1.004,.54,.236).mul(lights)).add(sheen.mul(lit).mul(.136))
  m.userData.threeRTRoom=()=>128
  return m
}

export function still(parent,g,m){
  const mesh=new T.Mesh(g,m)
  mesh.castShadow=mesh.receiveShadow=true
  mesh.userData.threeRTMeshlets=false
  parent.add(mesh)
  return mesh
}

async function readTiles(web,signal,onData){
  if(web&&atlas)return pagedReader(atlas,media,signal,onData)
  const url=path('sumida.bin')
  if(!web)return openFile(url)
  // A static host may answer every range with a 200. Probe once so the
  // fallback holds one buffer instead of reading the whole pack per mesh.
  const test=await fetch(url,{headers:{Range:'bytes=0-0'},signal})
  if(test.status===206){
    await test.arrayBuffer()
    return async(offset,n)=>{
      const response=await fetch(url,{headers:{Range:'bytes='+offset+'-'+(offset+n-1)},signal})
      if(response.status!==206)throw Error('Lost byte range support')
      const part=new Uint8Array(await response.arrayBuffer())
      if(part.byteLength!==n)throw Error('Short Tokyo tile')
      onData()
      return part
    }
  }
  if(!test.ok)throw Error('Tokyo data unavailable')
  const data=new Uint8Array(await test.arrayBuffer())
  return (offset,n)=>data.subarray(offset,offset+n)
}

export async function streets(renderer,scene,web,signal,onData){
  const [book,base,read]=await Promise.all([load('index.json','json',signal),load('base.bin','arrayBuffer',signal),readTiles(web,signal,onData)])
  const store=new VirtualStore(renderer,{memoryMiB:web?156:256,pixelError:web?1.12:.84,lookahead:1.75,budgetMs:3})
  renderer.drawingPipeline=store.pipeline
  const {road,bank}=await paving(load)
  for(const m of book.fixed)still(scene,geometry(data(base,m)),m.kind==='lane'?road:bank)
  const evening=uniform(.17),building=cityFinish(evening)
  const foliage=new T.MeshStandardNodeMaterial({side:T.DoubleSide,roughness:.876})
  const leaf=attribute('paint','vec4').rgb.pow(2.2)
  foliage.colorNode=leaf
  foliage.emissiveNode=leaf.mul(attribute('surf','vec4').z).mul(1.94)
  foliage.userData.threeRTRoom=count=>count>=1024?384:2304
  const meshes=book.meshes.map(record=>{
    const d=data(base,record.user)
    const instances=record.user.instances
    const g=coat(store.geometry(record,read,d,{errorScale:instances?.5:1}),d)
    const mesh=instances?new T.InstancedMesh(g,foliage,instances.length):new T.Mesh(g,building)
    if(instances){
      const mat=new T.Matrix4(),scale=new T.Vector3()
      instances.forEach(([x,y,z,angle,w,h],i)=>mesh.setMatrixAt(i,
        mat.makeRotationY(angle).scale(scale.set(w,h,w)).setPosition(x,y,z)))
      mesh.instanceMatrix.needsUpdate=true
      mesh.userData.threeRTRayStart=.256
    }
    mesh.receiveShadow=mesh.castShadow=true
    store.add(mesh)
    return mesh
  })
  const train=book.actors.map(({parts,period,keys})=>{
    const group=new T.Group()
    for(const part of parts){
      const d=data(base,part)
      still(group,coat(geometry(d),d),building)
    }
    scene.add(group)
    return clock=>{
      const x=(clock%period)/period*keys.length
      const i=Math.floor(x),a=keys[i],b=keys[(i+1)%keys.length]
      const t=i===keys.length-1?0:x-i
      group.position.set(a[0]+t*(b[0]-a[0]),a[2],-a[1]-t*(b[1]-a[1]))
      const turn=b[3]-a[3]
      group.rotation.y=a[3]+t*Math.atan2(Math.sin(turn),Math.cos(turn))
    }
  })
  // The bow rides its own curve through the bridge spans. Sample the
  // stern separately so that the wake follows the turn already made.
  const lane=shippingLane(book.channel)
  const fleet=[[7228,0],[2510,0],[5055,1],[9672,1]].map(([origin,kind])=>{
    const hull=new T.Group()
    for(const part of book.hulls[kind]){
      const d=data(base,part)
      still(hull,coat(geometry(d),d),building)
    }
    scene.add(hull)
    return {origin,hull,kind}
  })
  const stem=new T.Vector3(),trail=new T.Vector3()
  function cruise(t,cam,current){
    let closest=Infinity
    for(const {origin,hull,kind} of fleet){
      const d=origin+t*4.72
      const angle=lane.position(d,hull.position)
      const range=hull.position.distanceTo(cam.position)
      hull.visible=range<1700
      if(!hull.visible)continue
      const phase=.217*origin+t*1.43
      hull.position.y=.037+.045*Math.sin(phase)
      hull.rotation.set(.009*Math.cos(1.33*phase),angle,.007*Math.cos(.73*phase),'YXZ')
      if(range>=closest)continue
      closest=range
      const draft=kind?3.54:10.42
      lane.position(d-draft,stem)
      lane.position(d-draft-26,trail)
      trail.sub(stem).normalize()
      current.set(stem.x,stem.z,trail.x,trail.z)
    }
  }
  await Promise.all(book.signs.map(async({file,at,angle,w,h})=>{
    const map=await picture(file)
    const mat=new T.MeshStandardMaterial({map,roughness:.6,side:T.DoubleSide,
      emissiveMap:map,emissive:0x52504a})
    const sign=still(scene,new T.PlaneGeometry(w,h),mat)
    sign.position.fromArray(at)
    sign.rotation.y=angle
  }))
  return {store,book,meshes,move(time,dusk,cam,current){
    evening.value=dusk
    for(const drive of train)drive(time)
    cruise(time,cam,current)
  }}
}

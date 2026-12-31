// Portable exchange models are optional. The game builds its live bodies
// from the original local Pelagic rig and never needs to fetch all 120 files.
import {AnimationMixer} from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {asset} from '../../assets.js'
import {validId,castRoles} from './identity.js'

export function filename(role,id){
  if(!validId(id)||!castRoles.includes(role))throw RangeError('Unknown club clip')
  return role+'/club-'+String(id+1).padStart(2,'0')+'.glb'
}
export async function loadModel(role,id,{bytes,signal}={}){
  const file=filename(role,id)
  let buffer
  if(bytes){
    buffer=bytes instanceof ArrayBuffer?bytes:bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
  }else{
    const r=await fetch(asset('korea/models/people/'+file),{signal})
    if(!r.ok)throw Error('Club clip unavailable • '+file)
    buffer=await r.arrayBuffer()
  }
  const header=new DataView(buffer)
  if(header.byteLength<28||header.getUint32(0,true)!==0x46546c67||header.getUint32(4,true)!==2||
    header.getUint32(8,true)!==header.byteLength||header.getUint32(16,true)!==0x4e4f534a)
    throw Error('Invalid club clip')
  const json=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,header.getUint32(12,true))))
  const meta=json.scenes?.[0]?.extras
  if(meta?.id!==id||meta?.role!==role||json.skins?.[0]?.joints?.length!==15||
    json.animations?.length!==1||json.buffers?.length!==1||json.buffers[0].uri||
    json.images?.length||json.extensionsUsed?.length)throw Error('Mismatched club clip')
  const {scene,animations:[animation]}=await new GLTFLoader().parseAsync(buffer,'')
  const instances=new Set()
  let disposed=false
  function instantiate(parent,offset=0){
    if(disposed)throw Error('Club clip disposed')
    const root=clone(scene),mixer=new AnimationMixer(root)
    const action=mixer.clipAction(animation)
    action.play();parent?.add(root)
    const sample=time=>{
      const x=time+offset
      mixer.setTime(x-animation.duration*Math.floor(x/animation.duration))
      root.updateMatrixWorld(true)
    }
    const current={root,mixer,action,sample,dispose(){
      if(!instances.delete(current))return
      mixer.stopAllAction();mixer.uncacheRoot(root)
      root.traverse(o=>o.skeleton?.dispose());root.removeFromParent()
    }}
    instances.add(current)
    sample(0)
    return current
  }
  function dispose(){
    if(disposed)return
    disposed=true
    for(const it of instances)it.dispose()
    const materials=new Set(),geometry=new Set()
    scene.traverse(o=>{
      if(o.geometry)geometry.add(o.geometry)
      if(o.material)materials.add(o.material)
      o.skeleton?.dispose()
    })
    for(const g of geometry)g.dispose()
    for(const m of materials)m.dispose()
  }
  return {meta,scene,animation,instantiate,dispose}
}

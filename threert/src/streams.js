// SPDX-License-Identifier: MIT
import * as T from 'three/webgpu'
import {Fn,instanceIndex,storage,vec3,vec4,uint,uniform} from 'three/tsl'

// Keep the edit surface, collar, eyelids and skeleton in their original
// reference frames. The raster and ray passes share one computed pose.
// A rest attribute edit used to repack every corrective into the BLAS input.
function pose(source){
  const g=source.geometry
  const {position,normal,skinIndex,skinWeight}=g.attributes
  const n=position.count,targets=g.morphAttributes.position.length
  const weights=uniform(new T.Vector4())
  if(!g.morphTargetsRelative||targets>4)throw Error('Unexpected Pelagic morph layout')
  const input=a=>storage(a,'float',a.count).toReadOnly()
  // Scalar input buffers use packed xyz. vec3 storage outputs are padded
  // by three.js for WGSL and bound directly as vertex streams.
  const p=new T.StorageBufferAttribute(position.array,1)
  const d=new T.StorageBufferAttribute(normal.array,1)
  const start=input(p),direction=input(d)
  const morph=new T.StorageBufferAttribute(6*n*targets,1)
  for(let j=0;j<targets;j++){
    morph.array.set(g.morphAttributes.position[j].array,j*n*6)
    morph.array.set(g.morphAttributes.normal[j].array,(2*j+1)*n*3)
  }
  const shapes=input(morph)
  const body=source.isSkinnedMesh
  let joints,bones,palette
  if(body){
    const skeleton=source.skeleton
    const indices=new T.StorageBufferAttribute(n*2,4)
    for(let i=0;i<n;i++)for(let j=0;j<4;j++){
      indices.array[8*i+j]=skinIndex.getComponent(i,j)
      indices.array[8*i+4+j]=skinWeight.getComponent(i,j)
    }
    joints=storage(indices,'vec4',n*2).toReadOnly()
    palette=new T.StorageBufferAttribute(skeleton.bones.length,16)
    bones=storage(palette,'mat4',skeleton.bones.length).toReadOnly()
  }
  const placed=new T.StorageBufferAttribute(position.array.slice(),3)
  const axis=new T.StorageBufferAttribute(normal.array.slice(),3)
  const points=storage(placed,'vec3',n),normals=storage(axis,'vec3',n)
  const read=(src,i)=>vec3(src.element(i),src.element(i.add(1)),src.element(i.add(2)))
  const kernel=Fn(()=>{
    const i=instanceIndex.mul(3)
    const at=read(start,i).toVar(),out=read(direction,i).toVar()
    for(let j=0;j<targets;j++){
      const w=weights.element(j)
      at.addAssign(read(shapes,i.add(6*j*n)).mul(w))
      out.addAssign(read(shapes,i.add((6*j+3)*n)).mul(w))
    }
    if(body){
      const pair=instanceIndex.mul(2)
      const ids=joints.element(pair),w=joints.element(pair.add(1))
      const influence=j=>bones.element(uint(ids.element(j))).mul(w.element(j))
      const matrix=influence(0).add(influence(1)).add(influence(2)).add(influence(3)).toVar()
      at.assign(matrix.mul(vec4(at,1)).xyz)
      out.assign(matrix.mul(vec4(out,0)).xyz)
    }
    points.element(instanceIndex).assign(at)
    normals.element(instanceIndex).assign(out.normalize())
  })().compute(n)
  const geometry=new T.BufferGeometry()
  for(const key of ['uv','color','zones','fabric','cutPoint','cosmetics','aperture']){
    if(g.attributes[key])geometry.setAttribute(key,g.attributes[key])
  }
  geometry.setAttribute('position',placed)
  geometry.setAttribute('normal',axis)
  geometry.setIndex(g.index)
  geometry.setDrawRange(g.drawRange.start,g.drawRange.count)
  const draw=new T.Mesh(geometry,source.material)
  draw.userData.threeRTMeshlets=false
  draw.name=source.name
  draw.castShadow=draw.receiveShadow=true
  draw.frustumCulled=false
  source.layers.disableAll()
  source.userData.threeRTTraced=false
  source.castShadow=false
  source.add(draw)
  let vp=-1,vn=-1
  async function check(renderer){
    const buffer=await renderer.getArrayBufferAsync(placed)
    const points=new Float32Array(buffer),stride=points.length/n
    if(stride!==4&&stride!==3)throw Error('Invalid GPU vertex stride '+stride)
    const v=new T.Vector3(),w=new T.Vector3()
    let error=0
    for(let i=0;i<n;i++){
      source.getVertexPosition(i,v)
      w.fromArray(points,i*stride)
      error=Math.max(error,w.distanceTo(v))
    }
    if(!(error<.000025))throw Error('Pose error '+source.name+' '+error)
    console.log('Pose check',source.name,n,error)
  }
  return {kernel,check,update(){
    if(vp!==position.version){vp=position.version;p.needsUpdate=true}
    if(vn!==normal.version){vn=normal.version;d.needsUpdate=true}
    for(let j=0;j<targets;j++)weights.value.setComponent(j,source.morphTargetInfluences[j])
    if(body){
      source.skeleton.update()
      palette.array.set(source.skeleton.boneMatrices)
      palette.needsUpdate=true
    }
  }}
}

export function streams(renderer){
  const bindings=[],batch=[]
  function bind(source){
    const b=pose(source)
    bindings.push(b)
    batch.push(b.kernel)
  }
  function update(){
    for(const b of bindings)b.update()
    if(batch.length)renderer.compute(batch)
  }
  return {bind,update,async check(){
    if(bindings.length!==4)throw Error('Incomplete pair')
    for(const item of bindings)await item.check(renderer)
  }}
}

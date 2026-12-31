// glTF 2.0 exchange format. Only core glTF features are required to play
// a clip. No application shader, native library or external texture URI.
import {Quaternion,Vector3,DoubleSide} from 'three'
import {MeshoptSimplifier} from 'meshoptimizer'
import {strict as assert} from 'node:assert'
await MeshoptSimplifier.ready

const scalar={Uint8Array:5121,Uint16Array:5123,Uint32Array:5125,Float32Array:5126}
const type={1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4',16:'MAT4'}
const align=n=>Math.ceil(n/4)*4
function range(data,size){
  const min=Array(size).fill(Infinity),max=Array(size).fill(-Infinity)
  for(let j=0;j<data.length;j++){
    assert(Number.isFinite(data[j]))
    const k=j%size
    min[k]=Math.min(min[k],data[j]);max[k]=Math.max(max[k],data[j])
  }
  return {min,max}
}
const normalized=(v)=>Math.max(0,Math.min(255,Math.round(v*255)))
function reduced(g,limit){
  const {position,normal,color}=g.attributes
  const n=Math.min(g.index?.count??position.count,g.drawRange.count)
  let index=g.index?Uint32Array.from(g.index.array.subarray(0,n)):Uint32Array.from({length:n},(_,j)=>j)
  if(n>3*limit){
    // Retain garment edges and facial pigment gradients, not just silhouette.
    const aux=new Float32Array(position.count*6)
    for(let i=0;i<position.count;i++){
      for(let k=0;k<3;k++)aux[6*i+k]=normal.array[3*i+k]
      for(let k=0;k<3;k++)aux[6*i+k+3]=color?.array[3*i+k]??1
    }
    ;[index]=MeshoptSimplifier.simplifyWithAttributes(index,position.array,3,
      aux,6,[.005,.005,.005,.017,.017,.017],null,3*limit,.12)
  }
  // Procedural torus, tube and sphere meshes carry UV seam vertices. These
  // clips have no UVs. Weld a seam only when normal and pigment also match.
  if(!g.attributes.skinIndex&&limit===Infinity){
    const seam=new Map(),unique=new Uint32Array(position.count)
    for(let i=0;i<position.count;i++){
      const j=i*3
      const key=[...position.array.subarray(j,j+3)].map(x=>Math.round(1e7*x))
      for(let k=0;k<3;k++)key.push(Math.round(1e5*normal.array[j+k]))
      for(let k=0;k<3;k++)key.push(normalized(color?.array[j+k]??1))
      const name=key.join(',')
      if(!seam.has(name))seam.set(name,i)
      unique[i]=seam.get(name)
    }
    index=index.map(i=>unique[i])
  }
  const lut=new Map(),ids=[]
  for(let i=0;i<index.length;i++){
    const k=index[i]
    if(!lut.has(k)){lut.set(k,ids.length);ids.push(k)}
    index[i]=lut.get(k)
  }
  assert(ids.length<65536)
  return {ids,index:Uint16Array.from(index)}
}
export class Clip{
  constructor(label,meta,seconds){
    this.label=label;this.size=0;this.chunks=[]
    const notice='Pelagic contributors. Modified GNM v4 model, Apache-2.0, see public/licenses/gnm.txt.'+
      (meta.role==='walk'?' Locomotion adapted by Open Studio from mocap.cs.cmu.edu, NSF EIA-0196217, do not resell motion data, see ../GAIT.txt.':'')
    this.doc={asset:{version:'2.0',generator:'Pelagic • Korea',copyright:notice},scene:0,
      scenes:[{name:label,nodes:[],extras:meta}],nodes:[],meshes:[],materials:[],
      animations:[{name:label,channels:[],samplers:[]}],accessors:[],bufferViews:[],buffers:[]}
    this.mat=new Map()
    this.tracks=new Map()
    this.time=this.accessor(Float32Array.from(seconds),1,{range:true})
  }
  store(bytes,target){
    const v={buffer:0,byteOffset:this.size,byteLength:bytes.byteLength}
    if(target)v.target=target
    const pad=align(bytes.byteLength)-bytes.byteLength
    this.chunks.push(Buffer.from(bytes.buffer,bytes.byteOffset,bytes.byteLength))
    if(pad)this.chunks.push(Buffer.alloc(pad))
    this.size+=bytes.byteLength+pad
    return this.doc.bufferViews.push(v)-1
  }
  accessor(data,n,params={}){
    const id=this.store(data,params.target)
    const obj={bufferView:id,count:data.length/n,componentType:scalar[data.constructor.name],type:type[n]}
    assert(obj.type&&obj.componentType&&obj.count>0&&Number.isInteger(obj.count))
    if(params.range)Object.assign(obj,range(data,n))
    if(params.normalized)obj.normalized=true
    return this.doc.accessors.push(obj)-1
  }
  sparse(attribute,ids){
    const indices=[],values=[]
    for(let j=0;j<ids.length;j++){
      const i=ids[j],x=attribute.getX(i),y=attribute.getY(i),z=attribute.getZ(i)
      if(x||y||z){indices.push(j);values.push(x,y,z)}
    }
    assert(indices.length)
    const index=this.store(Uint16Array.from(indices)),data=this.store(Float32Array.from(values))
    const bounds=range([...values,0,0,0],3)
    return this.doc.accessors.push({count:ids.length,type:'VEC3',componentType:5126,...bounds,
      sparse:{count:indices.length,indices:{bufferView:index,componentType:5123},values:{bufferView:data}}})-1
  }
  mesh(name,source,limit=Infinity){
    const g=source.geometry,{position,normal,color,skinIndex,skinWeight}=g.attributes
    const {ids,index}=reduced(g,limit),n=ids.length
    const positions=new Float32Array(3*n),normals=new Float32Array(3*n),colors=new Uint8Array(4*n)
    const joints=skinIndex&&new Uint8Array(4*n),weights=skinWeight&&new Uint8Array(4*n)
    const vec=new Vector3()
    for(let j=0;j<n;j++){
      const i=ids[j]
      vec.fromBufferAttribute(position,i).toArray(positions,j*3)
      vec.fromBufferAttribute(normal,i)
      if(!vec.lengthSq())vec.set(0,1,0)
      vec.normalize().toArray(normals,j*3)
      for(let k=0;k<3;k++)colors[4*j+k]=normalized(color?.array[3*i+k]??1)
      colors[4*j+3]=255
      if(joints){
        let sum=0,largest=0
        for(let k=0;k<4;k++){
          const raw=skinWeight.array[4*i+k]
          const w=skinWeight.normalized?raw:normalized(raw)
          weights[4*j+k]=w
          joints[4*j+k]=w?skinIndex.array[4*i+k]:0
          if(w>weights[4*j+largest])largest=k
          sum+=w
        }
        assert(Math.abs(sum-255)<=2)
        weights[4*j+largest]+=255-sum
      }
    }
    const vertex={target:34962},norm={...vertex,normalized:true}
    const attrs={POSITION:this.accessor(positions,3,{...vertex,range:true}),NORMAL:this.accessor(normals,3,vertex),
      COLOR_0:this.accessor(colors,4,norm)}
    const material=source.material
    if(!this.mat.has(material)){
      const mat={pbrMetallicRoughness:{metallicFactor:material.metalness??0,roughnessFactor:material.roughness??.68}}
      if(material.side===DoubleSide)mat.doubleSided=true
      this.mat.set(material,this.doc.materials.push(mat)-1)
    }
    const p={attributes:attrs,indices:this.accessor(index,1,{target:34963}),material:this.mat.get(material)}
    const mesh={name,primitives:[p]}
    if(joints){
      attrs.JOINTS_0=this.accessor(joints,4,vertex)
      attrs.WEIGHTS_0=this.accessor(weights,4,norm)
      p.targets=g.morphAttributes.position.map(v=>({POSITION:this.sparse(v,ids)}))
      mesh.weights=p.targets.map(()=>0)
      mesh.extras={targetNames:name==='Wrap'?['hem']:['kneeL','elbowL','kneeR','elbowR']}
    }
    return this.doc.meshes.push(mesh)-1
  }
  node(name,mesh,root=true){
    const obj={name}
    if(mesh!=null)obj.mesh=mesh
    const i=this.doc.nodes.push(obj)-1
    if(root)this.doc.scenes[0].nodes.push(i)
    return i
  }
  skin(node,skin,joints){
    const root=this.node('Skeleton')
    this.doc.nodes[root].children=joints
    const data=new Float32Array(joints.length*16)
    skin.boneInverses.forEach((inverse,i)=>inverse.toArray(data,16*i))
    this.doc.skins=[{joints,skeleton:root,inverseBindMatrices:this.accessor(data,16)}]
    this.doc.nodes[node].skin=0
  }
  track(id,key,series){
    const start=series[0]
    this.doc.nodes[id][key]=start
    if(!series.some(current=>current.some((v,k)=>Math.abs(v-start[k])>1e-7)))return
    const dim=key==='weights'?1:start.length
    const animation=this.doc.animations[0]
    const values=Float32Array.from(series.flat())
    const cacheKey=dim+':'+Buffer.from(values.buffer).toString('base64')
    if(!this.tracks.has(cacheKey))this.tracks.set(cacheKey,this.accessor(values,dim))
    const output=this.tracks.get(cacheKey)
    const sampler=animation.samplers.push({input:this.time,output,interpolation:'LINEAR'})-1
    animation.channels.push({sampler,target:{node:id,path:key}})
  }
  motion(id,keys){
    const position=[],rotation=[],scale=[],v=new Vector3(),q=new Quaternion(),s=new Vector3()
    let prev
    for(const m of keys){
      m.decompose(v,q,s);q.normalize()
      if(prev&&prev.dot(q)<0)q.set(-q.x,-q.y,-q.z,-q.w)
      prev=q.clone()
      position.push(v.toArray());rotation.push(q.toArray());scale.push(s.toArray())
    }
    this.track(id,'translation',position)
    this.track(id,'rotation',rotation)
    this.track(id,'scale',scale)
  }
  binary(){
    this.doc.buffers=[{byteLength:this.size}]
    const json=Buffer.from(JSON.stringify(this.doc)),L=align(json.length)
    const buf=Buffer.alloc(28+L+this.size,0x20)
    buf.write('glTF',0);buf.writeUInt32LE(2,4);buf.writeUInt32LE(buf.length,8)
    buf.writeUInt32LE(L,12);buf.write('JSON',16);json.copy(buf,20)
    buf.writeUInt32LE(this.size,20+L);buf.write('BIN\0',24+L)
    Buffer.concat(this.chunks).copy(buf,28+L)
    return buf
  }
}

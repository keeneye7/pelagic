import {Box3,DynamicDrawUsage,Frustum,Matrix4} from 'three'

// One set of instance attributes is uploaded per frame in Three. The main
// and depth draws can use different *prefixes* of that buffer. Put the
// intersection first, then the smaller exclusive set, then the larger one.
// This keeps off-screen shadow casters without a second GPU buffer.
export function plantBatch(mesh,plants,sink=false){
  const g=mesh.geometry
  if(!g.boundingBox)g.computeBoundingBox()
  const source=g.boundingBox.clone()
  // Gusts deform the palm tips by < .20 m and the leaves sink into
  // the hillside at their range limit. Expand before anisotropic scale.
  source.expandByScalar(Math.max(.23,.044*Math.abs(source.max.y)))
  if(sink)source.min.y-=3.61
  const boxes=plants.map(([matrix])=>source.clone().applyMatrix4(matrix))
  const n=plants.length,tag=new Uint8Array(n),order=new Uint32Array(n)
  const slot=new Uint32Array(4)
  order.fill(0xffffffff)
  let cameraCount=n,shadowCount=n
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.instanceColor.setUsage(DynamicDrawUsage)
  mesh.frustumCulled=false
  mesh.onBeforeShadow=()=>{mesh.count=shadowCount}
  mesh.onAfterShadow=()=>{mesh.count=cameraCount}
  return (camera,sun,z,box)=>{
    let changed=false,a=0,b=0,both=0
    for(let i=0;i<n;i++){
      box.copy(boxes[i]);box.min.z+=z;box.max.z+=z
      const next=(camera.intersectsBox(box)?1:0)|(sun.intersectsBox(box)?2:0)
      if(next===3)both++
      else if(next===1)a++
      else if(next===2)b++
      if(tag[i]!==next){changed=true;tag[i]=next}
    }
    const total=a+b+both
    mesh.visible=!!total
    if(!total||!changed)return
    const eyeFirst=a<b
    cameraCount=eyeFirst?both+a:total
    shadowCount=eyeFirst?total:both+b
    mesh.count=cameraCount
    slot[3]=0;slot[1]=eyeFirst?both:both+b;slot[2]=eyeFirst?both+a:both
    let first=total,last=-1
    for(let i=0;i<n;i++){
      if(!tag[i])continue
      const to=slot[tag[i]]++
      if(order[to]===i)continue
      order[to]=i
      mesh.setMatrixAt(to,plants[i][0])
      mesh.setColorAt(to,plants[i][1])
      first=Math.min(first,to);last=Math.max(last,to)
    }
    if(first>last)return
    for(const attribute of [mesh.instanceMatrix,mesh.instanceColor]){
      // A shadow-only batch may have skipped the last upload. Coalesce
      // outstanding ranges, including changes made before the first draw.
      for(const r of attribute.updateRanges){
        first=Math.min(first,r.start/attribute.itemSize)
        last=Math.max(last,(r.start+r.count)/attribute.itemSize-1)
      }
      attribute.clearUpdateRanges()
      attribute.addUpdateRange(first*attribute.itemSize,(last+1-first)*attribute.itemSize)
      attribute.needsUpdate=true
    }
  }
}

export class PlantWindow{
  eye=new Frustum()
  sun=new Frustum()
  pv=new Matrix4()
  view=new Matrix4()
  box=new Box3()
  select(chunks,cam,key){
    // Do not touch shadow.matrix. It still corresponds to the previous
    // depth texture on frames when no new sun pass is scheduled.
    cam.updateMatrixWorld()
    this.eye.setFromProjectionMatrix(this.pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
    const shadow=key.shadow.camera
    this.view.lookAt(key.position,key.target.position,shadow.up).setPosition(key.position).invert()
    this.sun.setFromProjectionMatrix(this.pv.multiplyMatrices(shadow.projectionMatrix,this.view))
    for(const chunk of chunks.values())if(chunk.visible){
      for(const mesh of chunk.children)if(mesh.visible&&mesh.userData.plants)
        mesh.userData.plants(this.eye,this.sun,chunk.position.z,this.box)
    }
  }
}

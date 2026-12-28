import {Box3,BufferGeometry,BufferAttribute,DynamicDrawUsage,Frustum,Matrix4,Vector3} from 'three'

// For every scan the untouched source is the closest level.
// The other levels refer to precisely the same vertex attributes.
export function scanLevels(scans,bytes){
  const buf=new DataView(bytes)
  if(buf.getUint32(0)!==0x504c4431)throw Error('Invalid scan detail header')
  let at=4
  const result=scans.map(source=>{
    source.computeBoundingSphere()
    const levels=[{geometry:source,error:0}]
    for(let i=0;i<3;i++){
      const count=buf.getUint32(at,true),error=buf.getFloat32(at+4,true)
      at+=8
      if(!count||count%3||count>=source.index.count||!(error>levels[i].error&&error<1))
        throw Error('Invalid scan detail level')
      const ids=new Uint16Array(bytes,at,count)
      if(ids.some(k=>k>=source.attributes.position.count))throw Error('Invalid scan vertex')
      at+=count*2
      const geo=new BufferGeometry()
      geo.attributes={...source.attributes}
      geo.setIndex(new BufferAttribute(ids,1))
      geo.boundingSphere=source.boundingSphere
      geo.userData.shared=true
      levels.push({geometry:geo,error})
    }
    return levels
  })
  if(at!==bytes.byteLength)throw Error('Invalid scan detail size')
  return result
}

export const rockLevels=scanLevels

// Cache original bounds in strip coordinates, including nonuniform scale.
// A single draw uses the finest level required by any stone in the batch.
export function landscapeDetail(mesh,levels,transforms){
  const {center,radius}=levels[0].geometry.boundingSphere
  const bounds=transforms.map(([matrix])=>{
    const size=matrix.getMaxScaleOnAxis()
    return {point:center.clone().applyMatrix4(matrix),size,radius:radius*size}
  })
  let tier=0
  return (eye,z,focus)=>{
    let scale=0
    for(const item of bounds){
      const {point:p,size,radius}=item
      const dx=p.x-eye.x,dy=p.y-eye.y,dz=p.z+z-eye.z
      const distance=Math.max(.01,Math.sqrt(dx*dx+dy*dy+dz*dz)-radius)
      scale=Math.max(scale,focus*size/distance)
    }
    // Separate enter/exit thresholds keep the silhouette steady on a bend.
    while(tier>0&&scale*levels[tier].error>1.05)tier--
    while(tier+1<levels.length&&scale*levels[tier+1].error<.81)tier++
    mesh.geometry=levels[tier].geometry
  }
}

// The sea grid grows nonlinearly to the horizon on all four sides. Submit
// the original triangles only for blocks visible to this camera. Expanded
// boxes include lateral displacement, all five waves and packet swell.
export class OceanWindow{
  constructor(geo,columns,rows,span=16){
    this.geo=geo
    this.matrix=new Matrix4()
    this.frustum=new Frustum()
    this.bounds=new Box3()
    this.tiles=[]
    const p=geo.attributes.position
    const source=geo.index.array
    for(let y=0;y<rows;y+=span)for(let x=0;x<columns;x+=span){
      const h=Math.min(rows-y,span),w=Math.min(columns-x,span)
      const ids=new source.constructor(h*w*6)
      for(let j=0;j<h;j++){
        const offset=((y+j)*columns+x)*6
        ids.set(source.subarray(offset,offset+6*w),j*6*w)
      }
      const first=y*(columns+1)+x,last=(y+h)*(columns+1)+x+w
      const box=new Box3().setFromPoints([new Vector3().fromBufferAttribute(p,first),new Vector3().fromBufferAttribute(p,last)])
      box.expandByVector(new Vector3(.6,5,.6))
      this.tiles.push({box,ids,seen:false})
    }
    this.geo.index.setUsage(DynamicDrawUsage)
    this.count=-1
  }
  clip(cam,offset){
    cam.updateMatrixWorld()
    this.frustum.setFromProjectionMatrix(this.matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
    let changed=this.count<0
    for(const tile of this.tiles){
      const visible=this.frustum.intersectsBox(this.bounds.copy(tile.box).translate(offset))
      if(visible!==tile.seen){tile.seen=visible;changed=true}
    }
    if(!changed)return
    const {index}=this.geo
    let count=0
    for(const tile of this.tiles)if(tile.seen){
      index.array.set(tile.ids,count)
      count+=tile.ids.length
    }
    this.count=count
    this.geo.setDrawRange(0,count)
    index.clearUpdateRanges()
    if(count){index.addUpdateRange(0,count);index.needsUpdate=true}
  }
}

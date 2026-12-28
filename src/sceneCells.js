import {Box3,BufferAttribute,Frustum,Matrix4,Vector3} from 'three'

// Subdivide only opaque, static draws. One tile can cover both riverbanks
// while the shadow camera sees a few metres of pavement. Test against the
// actual camera for each pass, including the reflection and sun cameras.
const tables=new WeakMap()
const corner=new Vector3()

export function partition(geo){
  const {position}=geo.attributes,src=geo.index.array
  if(src.length<12000||geo.groups.length)return
  const regions=[]
  const {min,max}=new Box3().setFromBufferAttribute(position)
  const grid=src.length>90000?8:4
  const sx=(grid-.001)/(max.x-min.x||1),sz=(grid-.001)/(max.z-min.z||1)
  const bins=new Uint8Array(src.length/3),next=new Uint32Array(grid*grid)
  const p=position.array
  for(let i=0,k=0;i<src.length;i+=3,k++){
    const a=src[i]*3,b=src[i+1]*3,c=src[i+2]*3
    const x=Math.floor(((p[a]+p[b]+p[c])/3-min.x)*sx)
    const z=Math.floor(((p[a+2]+p[b+2]+p[c+2])/3-min.z)*sz)
    const id=x+z*grid
    bins[k]=id
    next[id]+=3
  }
  let start=0
  for(let i=0;i<next.length;i++){
    const count=next[i]
    if(count)regions.push({start,count})
    next[i]=start
    start+=count
  }
  if(regions.length<=1)return
  const indices=new src.constructor(src.length)
  for(let i=0,k=0;i<src.length;i+=3,k++){
    const j=next[bins[k]]
    indices[j]=src[i];indices[j+1]=src[i+1];indices[j+2]=src[i+2]
    next[bins[k]]+=3
  }
  geo.setIndex(new BufferAttribute(indices,1))
  for(const region of regions){
    const box=region.box=new Box3()
    const end=region.start+region.count
    for(let i=region.start;i<end;i++)box.expandByPoint(corner.fromBufferAttribute(position,indices[i]))
    box.expandByScalar(.08)
  }
  tables.set(geo,{index:geo.index,regions})
  return regions
}

// Hair motion, contacts, UVs and the number of locks stay the same.
// The second set of faces joins every other ring of the same strand.
export function lockTriangles(start,steps,sides,out){
  const stride=sides+1,around=Math.min(sides,4)
  for(let i=0;i<steps;i+=2){
    const row=start+i*stride,next=start+Math.min(steps,i+2)*stride
    for(let j=0;j<around;j++){
      const a=Math.round(j*sides/around),b=Math.round((j+1)*sides/around)
      out.push(row+a,row+b,next+a,row+b,next+b,next+a)
    }
  }
}
const details=new WeakMap()
export function compactLocks(geometry,locks){
  const coarse=[]
  for(const [base,steps,sides] of locks)lockTriangles(base,steps,sides,coarse)
  if(!coarse.length)return
  const full=geometry.index.array
  const packed=new full.constructor(full.length+coarse.length)
  packed.set(full);packed.set(coarse,full.length)
  geometry.setIndex(new BufferAttribute(packed,1))
  geometry.setDrawRange(0,full.length)
  details.set(geometry,coarse.length)
}

export function installCells(ren){
  const frustum=new Frustum(),matrix=new Matrix4()
  const original=ren.renderBufferDirect
  const runs=Array.from({length:32},()=>({start:0,count:0}))
  ren.renderBufferDirect=function(cam,scene,geo,material,object,group){
    const hair=details.get(geo)
    if(hair){
      const eye=-object.modelViewMatrix.elements[14]
      const pitch=cam.projectionMatrix.elements[5]
      const distant=cam.isOrthographicCamera||
        (cam.userData.pixels&&eye>2.25&&cam.userData.pixels*pitch<370*eye)
      if(distant){
        const originalCount=geo.drawRange.count
        geo.setDrawRange(originalCount,hair)
        try{return original.call(this,cam,scene,geo,material,object,group)}
        finally{geo.setDrawRange(0,originalCount)}
      }
    }
    const cells=tables.get(geo)
    if(!cells||cells.index!==geo.index||group||material.wireframe)
      return original.call(this,cam,scene,geo,material,object,group)
    matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(object.matrixWorld)
    frustum.setFromProjectionMatrix(matrix)
    let n=0,total=0
    for(const row of cells.regions){
      if(!frustum.intersectsBox(row.box))continue
      const last=runs[n-1]
      // Absorb a small gap to avoid a separate draw for a few triangles.
      const gap=last?row.start-(last.start+last.count):Infinity
      if(gap<768){last.count+=gap+row.count;total+=gap}
      else{const item=runs[n++];item.start=row.start;item.count=row.count}
      total+=row.count
    }
    if(!n)return
    if(total+1650*(n-1)>geo.index.count*.88)
      return original.call(this,cam,scene,geo,material,object,null)
    for(let i=0;i<n;i++)original.call(this,cam,scene,geo,material,object,runs[i])
  }
}

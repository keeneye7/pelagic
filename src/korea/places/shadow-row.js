// SPDX-License-Identifier: MIT
import {Frustum,Matrix4,Sphere} from 'three'

// Instancing normally submits the whole avenue to a 68 m shadow map.
// Pack the nearest roots first on a page change. During the depth draw,
// only omit a contiguous tail proven outside the CURRENT light frustum.
// The colour pass always sees every tree. No second mesh or draw call.
const light=new Frustum(),projection=new Matrix4(),pose=new Matrix4()
export class ShadowRow{
  constructor(mesh){
    this.mesh=mesh
    this.items=[]
    const capacity=mesh.instanceMatrix.count
    this.matrices=new Float32Array(capacity*16)
    this.colours=new Float32Array(capacity*3)
    this.ranges=new Float32Array(capacity*2)
    mesh.onBeforeShadow=(_renderer,_object,_camera,sun)=>{
      if(!this.total)return
      projection.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse).multiply(mesh.matrixWorld)
      light.setFromProjectionMatrix(projection,sun.coordinateSystem,sun.reversedDepth)
      let count=this.total
      while(count&&!light.intersectsSphere(this.items[count-1].sphere))count--
      mesh.count=count
    }
    mesh.onAfterShadow=()=>{mesh.count=this.total}
  }
  order(centre){
    const {mesh,items,matrices,colours,ranges}=this
    const n=this.total=mesh.count
    const data=mesh.instanceMatrix.array,tints=mesh.instanceColor.array
    const geometry=mesh.geometry
    const reach=geometry.attributes.krReach.array
    if(!geometry.boundingSphere)geometry.computeBoundingSphere()
    const whole=mesh.boundingSphere??=new Sphere()
    whole.makeEmpty()
    for(let i=0;i<n;i++){
      const row=items[i]??={sphere:new Sphere()}
      row.id=i
      row.d=(data[i*16+12]-centre.x)**2+(data[i*16+14]-centre.z)**2
      pose.fromArray(data,i*16)
      row.sphere.copy(geometry.boundingSphere).applyMatrix4(pose)
      // Include the small canopy sway even at full wind amplitude.
      row.sphere.radius+=.44
      whole.union(row.sphere)
    }
    items.length=n
    items.sort((a,b)=>a.d-b.d)
    for(let i=0;i<n;i++){
      const j=items[i].id
      ranges[i*2]=reach[j*2]
      ranges[i*2+1]=reach[j*2+1]
      for(let a=0;a<16;a++)matrices[i*16+a]=data[j*16+a]
      for(let a=0;a<3;a++)colours[i*3+a]=tints[j*3+a]
    }
    data.set(matrices.subarray(0,n*16))
    tints.set(colours.subarray(0,n*3))
    reach.set(ranges.subarray(0,n*2))
  }
}

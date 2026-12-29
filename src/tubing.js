import * as T from 'three'
import {finish,paintwork} from './finish.js'
import {V,paint} from './models.js'
import {TAU,sin,cos} from './route.js'

// Frame drawings use millimetres. X is lateral, Y vertical and +Z is aft.
// Each moving assembly gets an indexed draw, not one object per spoke,
// fitting or bolt. The conversion to game metres happens in finish().
export class Tubing {
  p=[];rgb=[];tri=[];cuts=[]
  constructor(kind=paintwork){this.mark(kind)}
  mark(kind){this.cuts.push([this.p.length/3,kind]);return this}
  ring(center,side,deep,width,depth,tint,n,foil,power=1){
    const start=this.p.length/3,c=paint(tint)
    const edge=x=>power===1?x:Math.sign(x)*Math.abs(x)**power
    for(let i=0;i<n;i++){
      const a=i*TAU/n,s=sin(a)
      const u=width*edge(cos(a))*(1.-foil*s),v=depth*edge(s)
      this.p.push(center.x+u*side.x+v*deep.x,center.y+u*side.y+v*deep.y,center.z+u*side.z+v*deep.z)
      this.rgb.push(c.r,c.g,c.b)
    }
    return start
  }
  bridge(a,b,n,flip=false){
    if(flip){const x=b;b=a;a=x}
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      this.tri.push(a+i,a+j,b+i,b+i,a+j,b+j)
    }
  }
  cap(start,n,flip){
    for(let i=1;i<n-1;i++){
      const a=start+i
      if(flip)this.tri.push(start,a+1,a)
      else this.tri.push(start,a,a+1)
    }
  }
  // [x,y,z, lateral radius, section depth, optional paint]. Project the
  // previous lateral onto each new normal plane, even on swept fork blades.
  loft(rows,tint,n=12,foil=0,caps=true,power=1){
    const centers=rows.map(v=>V(v[0],v[1],v[2]))
    const side=V(1,0,0),deep=V(),tangent=V()
    let last
    for(let j=0;j<rows.length;j++){
      const here=centers[j],prior=centers[j-1],next=centers[j+1]
      if(prior&&next)tangent.subVectors(here,prior).normalize().add(deep.subVectors(next,here).normalize()).normalize()
      else tangent.subVectors(next||here,prior||here).normalize()
      if(Math.abs(side.dot(tangent))>.996)side.set(0,1,0)
      side.addScaledVector(tangent,-side.dot(tangent)).normalize()
      deep.crossVectors(tangent,side).normalize()
      const [,,,w,d=w,c=tint]=rows[j]
      const start=this.ring(here,side,deep,w,d,c,n,foil,power)
      if(j)this.bridge(last,start,n)
      else if(caps)this.cap(start,n,true)
      last=start
    }
    if(caps)this.cap(last,n,false)
    return this
  }
  rod(a,b,w,tint,end=w,n=9){
    return this.loft([[...a,w],[...b,end]],tint,n)
  }
  hub(x,y,z,r,thickness,c,n=12){
    return this.rod([x-thickness*.5,y,z],[x+thickness*.5,y,z],r,c,r,n)
  }
  // Revolve a closed section around the wheel axis. In (x,r) space the
  // outside edge runs left to right. Reuse the first ring at the seam.
  lathe(rows,tint,n=72,cy=0,cz=0){
    const side=V(0,1,0),forward=V(0,0,1)
    const rings=rows.map(([x,r,c=tint])=>this.ring(V(x,cy,cz),side,forward,r,r,c,n,0))
    for(let i=0;i<rings.length;i++)this.bridge(rings[i],rings[(i+1)%rings.length],n)
    return this
  }
  band(x,inner,outer,thickness,tint,n=52,y=0,z=0){
    const a=x-thickness/2,b=x+thickness/2
    return this.lathe([[a,outer],[b,outer],[b,inner],[a,inner]],tint,n,y,z)
  }
  block(center,size,tint,angles){
    const c=paint(tint)
    const axes=[V(size[0]/2,0,0),V(0,size[1]/2,0),V(0,0,size[2]/2)]
    if(angles){
      const rotation=new T.Euler(...angles)
      for(const a of axes)a.applyEuler(rotation)
    }
    const pos=V(...center)
    for(let k=0;k<3;k++){
      const up=axes[k],u=axes[(k+1)%3],v=axes[(k+2)%3]
      for(const side of [-1,1]){
        const i=this.p.length/3
        for(const [l,h] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          const p=pos.clone().addScaledVector(up,side).addScaledVector(u,l*side).addScaledVector(v,h)
          this.p.push(p.x,p.y,p.z);this.rgb.push(c.r,c.g,c.b)
        }
        this.tri.push(i,i+1,i+2,i+2,i+3,i)
      }
    }
    return this
  }
  finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3))
    const treatment=new Uint8Array(this.p.length/3)
    for(const [i,kind] of this.cuts)treatment.fill(kind,i)
    g.setAttribute('treatment',new T.Uint8BufferAttribute(treatment,1))
    g.setIndex(this.tri);g.scale(.001,.001,.001)
    g.computeVertexNormals();g.computeBoundingSphere()
    return g
  }
}
export const black=0x15191e,carbon=0x252b32,gun=0x414955,alloy=0x939da4,steel=0xbec3c4
export const bikeFinish=finish()
export function mountPart(parent,part,material=bikeFinish,name=''){
  const model=new T.Mesh(part instanceof Tubing?part.finish():part,material)
  model.castShadow=model.receiveShadow=true
  model.name=name
  parent.add(model)
  return model
}
export function removeParts(root){
  root.removeFromParent()
  root.traverse(o=>{
    if(o.isInstancedMesh)o.dispose()
    if(o.isMesh&&!o.geometry.userData.shared)o.geometry.dispose()
  })
}
export function fastener(m,x,y,z,size=11){
  const s=Math.sign(x)
  m.hub(x,y,z,size,4,black,12)
  m.hub(x+2*s,y,z,size*.77,3,alloy,12)
  m.hub(x+3.7*s,y,z,size*.37,1,black,6)
}

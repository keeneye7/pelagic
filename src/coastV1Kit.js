import * as T from 'three'
import {V} from './models.js'

// Indexed hard-surface sections. Each island of vertices belongs to one
// physical material. UV metres run along steel flanges, timber and cables,
// even on a bank or a sloping span. No per-part mesh or material allocation.
export const finish={
  stone:1, cement:2, steel:3, enamel:4, wire:5, bolt:6,
  wood:7, plank:8, stripe:9, reflector:10, slate:11,
  wall:12, tile:13, paint:14, shutter:15, glass:16,
  awning:17, lamp:18, leaf:19, trim:20, canvas:21, port:22, facade:23, sign:24, pavers:25
}
const inks=new Map()
function matches(color){
  if(color.isColor)return color
  let ink=inks.get(color)
  if(!ink){ink=new T.Color(color);inks.set(color,ink)}
  return ink
}
const yAxis=V(0,1,0),zAxis=V(0,0,1)

export class Works {
  pos=[]; uv=[]; rgb=[]; type=[]; index=[]; shells=[]
  quad(a,b,c,d,tone,kind,shade=1,u=0,v=0,w=a.distanceTo(b),h=a.distanceTo(c)){
    const i=this.pos.length/3
    this.pos.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z,d.x,d.y,d.z)
    this.uv.push(u,v,u+w,v,u,v+h,u+w,v+h)
    this.type.push(kind,kind,kind,kind)
    const color=matches(tone),r=color.r*shade,g=color.g*shade,k=color.b*shade
    this.rgb.push(r,g,k,r,g,k,r,g,k,r,g,k)
    this.index.push(i,i+1,i+2,i+1,i+3,i+2)
  }
  triangle(a,b,c,tone,kind,shade=1){
    const i=this.pos.length/3
    this.pos.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z)
    this.uv.push(0,0,a.distanceTo(b),0,0,a.distanceTo(c))
    this.type.push(kind,kind,kind)
    const color=matches(tone),r=color.r*shade,g=color.g*shade,k=color.b*shade
    this.rgb.push(r,g,k,r,g,k,r,g,k)
    this.index.push(i,i+1,i+2)
  }
  // Rings start at the lower-left. Consecutive quads have independent
  // normals at the arris and a continuous grain along the member.
  connect(a,b,tone,kind,shade=1,cap=3,phase=null){
    const w=phase===null?a[0].distanceTo(b[0]):1
    for(let i=0;i<4;i++){
      const j=(i+1)&3
      this.quad(a[i],b[i],a[j],b[j],tone,kind,shade*(i===0?.67:i===2?1:.934),phase??0,0,w)
    }
    if(cap&1)this.quad(a[0],a[1],a[3],a[2],tone,kind,shade*.815)
    if(cap&2)this.quad(b[1],b[0],b[2],b[3],tone,kind,shade*.815)
  }
  beam(a,b,w,h,tone,kind,shade=1,cap=3){
    const line=b.clone().sub(a)
    const n=line.length()
    if(n<.0001)return
    line.divideScalar(n)
    const side=V().crossVectors(line,Math.abs(line.y)>.94?zAxis:yAxis).normalize()
    const vert=V().crossVectors(side,line).normalize().multiplyScalar(h*.5)
    side.multiplyScalar(w*.5)
    const ends=p=>[p.clone().sub(side).sub(vert),p.clone().add(side).sub(vert),
      p.clone().add(side).add(vert),p.clone().sub(side).add(vert)]
    this.connect(ends(a),ends(b),tone,kind,shade,cap)
  }
  box(x,y,z,w,h,d,tone,kind,shade=1){
    const section=t=>[V(x-w/2,y-h/2,t),V(x+w/2,y-h/2,t),
      V(x+w/2,y+h/2,t),V(x-w/2,y+h/2,t)]
    this.connect(section(z+d*.5),section(z-d*.5),tone,kind,shade)
  }
  rod(a,b,r,tone,kind,sides=6,shade=1,rEnd=r){
    const line=b.clone().sub(a).normalize()
    const side=V().crossVectors(line,Math.abs(line.y)>.94?zAxis:yAxis).normalize()
    const vert=V().crossVectors(side,line).normalize()
    let p,q
    for(let i=0;i<=sides;i++){
      const theta=i*Math.PI*2/sides
      const radial=side.clone().multiplyScalar(Math.cos(theta)).addScaledVector(vert,Math.sin(theta))
      const c=a.clone().addScaledVector(radial,r),d=b.clone().addScaledVector(radial,rEnd)
      if(i)this.quad(p,q,c,d,tone,kind,shade)
      p=c;q=d
    }
  }
  fitPosts(first,r,z,datum){
    // A world-aligned square base can overhang the lane on a tight bend.
    // Shear each little footing to the local tangent plane of the deck.
    for(let i=first;i<this.pos.length;i+=3){
      const along=z-this.pos[i+2]
      this.pos[i+1]+=along*r.dy+(this.pos[i]-r.x-datum)*r.bank
      this.pos[i]+=along*r.dx
    }
  }
  round(first,centre,w,h,d){
    this.shells.push({first,end:this.pos.length,centre,w,h,d})
  }
  build(){
    if(!this.index.length)return
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    g.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3))
    g.setAttribute('part',new T.Uint8BufferAttribute(this.type,1))
    g.setIndex(this.index)
    g.computeVertexNormals()
    const normal=g.attributes.normal,v=V()
    for(const {first,end,centre,w,h,d} of this.shells){
      for(let i=first;i<end;i+=3){
        v.set((this.pos[i]-centre.x)/(w*w),(this.pos[i+1]-centre.y)/(h*h),
          (this.pos[i+2]-centre.z)/(d*d)).normalize()
        normal.setXYZ(i/3,v.x,v.y,v.z)
      }
    }
    return g
  }
}

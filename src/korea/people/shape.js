// Indexed, vertex-coloured components. Keep both sides of a bicycle in the
// same stationary mesh, with separate transforms only for moving assemblies.
import * as T from 'three'

const {PI}=Math
export const bodyMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.69})
export const frameMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.39,metalness:.21})
export const trimMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.06})
const v=new T.Vector3(),d=new T.Vector3(),up=new T.Vector3(0,1,0),turn=new T.Quaternion()
const rgb=new T.Color(),m=new T.Matrix4(),N=new T.Matrix3(),e=new T.Euler(),xyz=new T.Vector3()
export const V=(...args)=>new T.Vector3(...args)
export function sprite(root,geometry,name,material=bodyMaterial){
  const mesh=new T.Mesh(geometry,material)
  mesh.castShadow=mesh.receiveShadow=true
  mesh.name=name
  root.add(mesh)
  return mesh
}
export function mount(parent,name){
  const group=new T.Group()
  group.name=name
  parent.add(group)
  return group
}
const unit=new T.BoxGeometry(),primitives=new Map()
function cached(id,make){
  if(!primitives.has(id))primitives.set(id,make())
  return primitives.get(id)
}
export class Shape{
  constructor(simple=false){
    this.simple=simple
    this.pos=[];this.normal=[];this.color=[];this.indices=[]
  }
  put(g,c=0xffffff,p=[0,0,0],r=[0,0,0],s=[1,1,1]){
    const start=this.pos.length/3
    const {position,normal,color}=g.attributes
    const q=r.isQuaternion?r:turn.setFromEuler(e.set(...r,'XYZ'))
    m.compose(xyz.fromArray(p),q,v.fromArray(s))
    N.getNormalMatrix(m)
    rgb.set(c)
    for(let j=0;j<position.count;j++){
      v.fromBufferAttribute(position,j).applyMatrix4(m)
      this.pos.push(v.x,v.y,v.z)
      v.fromBufferAttribute(normal,j).applyNormalMatrix(N)
      if(v.lengthSq()<1e-10)v.set(0,1,0)
      this.normal.push(v.x,v.y,v.z)
      if(color)this.color.push(rgb.r*color.getX(j),rgb.g*color.getY(j),rgb.b*color.getZ(j))
      else this.color.push(rgb.r,rgb.g,rgb.b)
    }
    for(let j=0;j<(g.index?.count??position.count);j++)this.indices.push(start+(g.index?.getX(j)??j))
    return this
  }
  oval(p,size,c,r,n=this.simple?7:14){
    const sphere=cached('s'+n,()=>new T.SphereGeometry(1,n,Math.max(4,Math.ceil(n*.6))))
    return this.put(sphere,c,p,r,size)
  }
  box(p,size,c,r){return this.put(unit,c,p,r,size)}
  line(a,b,width,color,end=width,n=this.simple?5:10){
    xyz.fromArray(a);d.fromArray(b).sub(xyz)
    const len=d.length()
    if(len<1e-6)return this
    const p=xyz.addScaledVector(d,.5).toArray()
    const q=turn.setFromUnitVectors(up,d.normalize())
    const taper=end/width
    const cyl=taper===1?
      cached('c'+n,()=>new T.CylinderGeometry(1,1,1,n,1,true)):
      new T.CylinderGeometry(taper,1,1,n,1,true)
    return this.put(cyl,color,p,q,[width,len,width])
  }
  tube(points,width,c,n=points.length*2,k=this.simple?5:9){
    const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)),false,'centripetal')
    return this.put(new T.TubeGeometry(curve,n,width,k),c)
  }
  hoop(p,radius,width,c,n=this.simple?24:64,k=this.simple?5:10){
    return this.put(new T.TorusGeometry(radius,width,k,n),c,p,[0,PI/2,0])
  }
  // Rounded cross sections about local Y. Individual rings set half-width,
  // depth and centre, with a gentle recessed seam along both side panels.
  loft(rows,n=this.simple?10:22){
    const start=this.pos.length/3
    for(let i=0;i<rows.length;i++){
      const [y,w,h,c,z=0]=rows[i]
      const prev=rows[Math.max(0,i-1)],next=rows[Math.min(rows.length-1,i+1)]
      const dy=next[0]-prev[0],dx=(next[1]-prev[1])/dy,dz=(next[2]-prev[2])/dy
      const offset=((next[4]??0)-(prev[4]??0))/dy
      rgb.set(c)
      for(let j=0;j<n;j++){
        const a=j*2*PI/n,x=Math.sin(a),b=Math.cos(a)
        const fade=.924+.076*(.5+.5*b*b)-.093*Math.abs(x)**36
        this.pos.push(x*w,y,z+b*h)
        v.set(x*h,-dx*x*x*h-(offset+dz*b)*b*w,b*w).normalize()
        this.normal.push(v.x,v.y,v.z);this.color.push(rgb.r*fade,rgb.g*fade,rgb.b*fade)
        if(i>0){
          const l=start+i*n+j,r=start+i*n+(j+1)%n
          this.indices.push(l-n,r-n,l,r-n,r,l)
        }
      }
    }
    return this
  }
  geometry(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(this.normal,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.color,3))
    g.setIndex(this.indices)
    return g
  }
  add(parent,name,mat){return sprite(parent,this.geometry(),name,mat)}
}

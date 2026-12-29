import {partition} from '../sceneCells.js'
import * as T from 'three'
import {cityMaterial} from './surface.js'

// ENH authoring coordinates throughout this module. A single rotation into
// Three's east, up, -north basis is applied at the final geometry write.
const kinds=['stone','metal','glass','light','dark']
const add=(p,u,s=1)=>[p[0]+u[0]*s,p[1]+u[1]*s,p[2]+u[2]*s]
const sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const n=Math.hypot(...a)||1;return [a[0]/n,a[1]/n,a[2]/n]}
const toHex=c=>typeof c==='number'?c:parseInt(c.replace(/^#/,''),16)
const uv0=[0,0,1,0,1,1,0,1],across=[0,0,0,1,1,1,1,0]
const rough=[.78,.37,.136,.57,.93]
const elev=[0,0,1]

class Chunk {
  constructor(){
    this.p=[];this.paint=[];this.panel=[];this.indices=[]
  }
  write(a,b,c,d,paint,key,coords=uv0,finish=rough[key]??.48){
    const rgb=toHex(paint),red=rgb>>16,green=rgb>>8&255,blue=rgb&255
    const k=this.p.length/3
    const points=d?[a,b,c,d]:[a,b,c]
    for(let i=0;i<points.length;i++){
      const v=points[i]
      this.p.push(v[0],v[2],-v[1])
      this.paint.push(red,green,blue)
      this.panel.push(coords[i*2],coords[2*i+1],key,finish)
    }
    this.indices.push(k,k+1,k+2)
    if(d)this.indices.push(k,k+2,k+3)
  }
  build(mat,animated){
    // A negative signed finish tags moving opaque panels without a
    // second material, draw call or motion render target.
    if(animated)for(let j=3;j<this.panel.length;j+=4)this.panel[j]*=-1
    const geom=new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
    geom.setAttribute('color',new T.Uint8BufferAttribute(this.paint,3,true))
    geom.setAttribute('panel',new T.Float32BufferAttribute(this.panel,4))
    geom.setIndex(this.indices)
    geom.computeVertexNormals();geom.computeBoundingSphere()
    if(!animated)partition(geom)
    const mesh=new T.Mesh(geom,mat)
    mesh.layers.enable(4)
    mesh.castShadow=mesh.receiveShadow=true
    return mesh
  }
}

export class Kit {
  constructor(root,data,route,U,material){
    this.root=root;this.data=data;this.route=route;this.U=U
    this.material=material||cityMaterial(U)
    this.walks=[]
    this.grid=new Map();this.omitted=new Set()
    this.actors=[];this.textures=new Map()
  }
  ground(i){
    const {id,buildingGround}=this.data
    if(id==='nyc')return Math.max(1.9,buildingGround[i]??3.1)
    return id==='seoul'?4.3:3.1
  }
  at(s,lateral=0,up=0){return this.route.at(s,lateral,up)}
  exclude(i){if(Number.isInteger(i))this.omitted.add(i)}
  chunk(p){
    const tag=Math.floor(p[0]/614)*1000+Math.floor(p[1]/614)
    let cell=this.grid.get(tag)
    if(!cell){cell=new Chunk();this.grid.set(tag,cell)}
    return cell
  }
  flush(){
    for(const bucket of this.grid.values())if(bucket.p.length)this.root.add(bucket.build(this.material,this.animated))
    this.grid.clear()
  }
  face(a,b,c,d,color,kind='stone'){
    const k=typeof kind==='number'?kind:Math.max(0,kinds.indexOf(kind))
    // Broad vertical sheet metal bays take a ribbed roll-up finish.
    const shutter=k===1&&d&&Math.abs(a[2]-b[2])<.001&&c[2]-b[2]>2.8&&c[2]-b[2]<3.8&&
      Math.hypot(b[0]-a[0],b[1]-a[1])>2.82
    this.chunk(a).write(a,b,c,d,color,shutter?1.25:k)
  }
  facade(a,b,c,d,color,options={}){
    const {floor=3.45,bay=2.2,style=0,offsetZ=a[2]}=options
    const ab=sub(b,a),cd=sub(c,d)
    const u=unit(Math.hypot(...ab)>Math.hypot(...cd)?ab:cd)
    // Keep a whole number of bays per frontage. Custom landmark meshes
    // retain explicit spacing across their separate triangular panels.
    const span=options.parcel==null?0:Math.hypot(...ab)
    const pitch=span>1?span/Math.max(1,Math.round(span/bay)):bay
    const uv=[a,b,c,d].flatMap(p=>[((p[0]-a[0])*u[0]+(p[1]-a[1])*u[1])/pitch,(p[2]-offsetZ)/floor])
    // Preserve a building's finish across all its faces. The integer part
    // selects the family. The spare fractional bits hold a parcel index.
    // A facade supplies roof altitude in the ordinary roughness channel.
    const cell=this.chunk(a),roof=Math.max(.5,c[2],d[2])
    const parcel=options.parcel??((Math.trunc(roof*157)+toHex(color)*19)%191)/191
    const key=5+style+Math.floor(parcel*192)/512
    if(Math.hypot(...ab)<.001)cell.write(b,c,d,null,color,key,uv.slice(2),roof)
    else cell.write(a,b,c,Math.hypot(...cd)<.001?null:d,color,key,uv,roof)
  }
  solid(p,u,v,z,color,kind){
    const a=add(add(add(p,u,-.5),v,-.5),z,-.5)
    const b=add(a,u),c=add(b,v),d=add(a,v)
    const e=add(a,z),f=add(b,z),g=add(c,z),h=add(d,z)
    const cell=this.chunk(p),rgb=toHex(color),k=Math.max(0,kinds.indexOf(kind))
    // Long steel members use their real length and local direction for
    // the flange underside. Pack it into the existing material tag.
    let underside=k,st=uv0
    if(k===1&&z[2]>.06&&z[2]<2.5&&!u[2]&&!v[2]){
      const w=Math.hypot(...u),len=Math.hypot(...v)
      const span=Math.max(w,len),side=Math.min(w,len)
      if(span>6&&side>.36&&side<1.6){
        underside=1.02+Math.min(48,span)/300
        if(w<len)st=across
      }
    }
    cell.write(d,c,b,a,rgb,underside,st,rough[k])
    cell.write(e,f,g,h,rgb,k)
    cell.write(a,b,f,e,rgb,k);cell.write(b,c,g,f,rgb,k)
    cell.write(c,d,h,g,rgb,k);cell.write(d,a,e,h,rgb,k)
  }
  box(p,[w,l,h],color,rot=0,kind='stone'){
    const c=Math.cos(rot),s=Math.sin(rot)
    this.solid(p,[w*c,w*s,0],[-l*s,l*c,0],[0,0,h],color,kind)
  }
  beam(a,b,w,h,color,kind='metal'){
    const z=sub(b,a)
    if(Math.hypot(...z)<.00001)return
    const x=unit(Math.hypot(z[0],z[1])<1.e-7?[1,0,0]:cross(elev,z))
    const y=unit(cross(z,x))
    this.solid(add(a,z,.5),x.map(v=>v*w),y.map(v=>v*h),z,color,kind)
  }
  tube(a,b,rad,color,sides=6,topRad=rad,kind='metal'){
    const z=unit(sub(b,a)),x=Math.abs(z[2])>.99?unit(cross([0,1,0],z)):unit(cross(elev,z))
    const y=cross(z,x)
    const cell=this.chunk(a),k=Math.max(0,kinds.indexOf(kind))
    let lower=add(a,x,rad),upper=add(b,x,topRad)
    for(let j=1;j<=sides;j++){
      const angle=2*Math.PI*j/sides
      const dir=add(x.map(v=>v*Math.cos(angle)),y,Math.sin(angle))
      const p=add(a,dir,rad),q=add(b,dir,topRad)
      if(rad>.0001)cell.write(a,p,lower,null,color,k)
      if(topRad>.0001)cell.write(b,upper,q,null,color,k)
      cell.write(lower,p,q,topRad>.0001?upper:null,color,k)
      lower=p;upper=q
    }
  }
  label(text,centre,normal,width,height,fg='#fff',bg='#123945'){
    const key=[text,width/height,fg,bg].join('|')
    let mat=this.textures.get(key)
    if(!mat){
      const cvs=document.createElement('canvas')
      cvs.width=1024;cvs.height=Math.min(1024,Math.max(72,Math.round(1024*height/width)))
      const ctx=cvs.getContext('2d')
      const paint=v=>typeof v==='number'?'#'+v.toString(16).padStart(6,'0'):v
      ctx.fillStyle=paint(bg);ctx.fillRect(0,0,cvs.width,cvs.height)
      ctx.fillStyle=paint(fg);ctx.strokeStyle=paint(fg)
      ctx.lineWidth=cvs.height*.025;ctx.strokeRect(10,8,cvs.width-20,cvs.height-16)
      ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.font=`bold ${Math.floor(cvs.height*.61)}px system-ui, sans-serif`
      ctx.fillText(text,cvs.width/2,cvs.height*.504,cvs.width*.9)
      const map=new T.CanvasTexture(cvs);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
      mat=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.57,emissiveMap:map,emissive:0x585553})
      this.textures.set(key,mat)
    }
    const plate=new T.Mesh(new T.PlaneGeometry(width,height),mat)
    plate.position.set(centre[0],centre[2],-centre[1])
    plate.rotation.y=Math.atan2(normal[0],-normal[1])
    plate.receiveShadow=true;this.root.add(plate)
    return plate
  }
  // Save the exact walkable strip as the paving is built. Rows never
  // join across a missing panel or a shoreline gap.
  footpath(a,b){
    const last=this.walks.at(-1)
    const p=last?.at(-1)
    if(p&&Math.hypot(a[0]-p[0],a[1]-p[1],a[2]-p[2])<.05)last.push(b)
    else this.walks.push([a,b])
  }
  mover(build,animate,period){
    const group=new T.Group()
    const localKit=new Kit(group,this.data,this.route,this.U,this.material)
    localKit.animated=true
    build(localKit);localKit.flush()
    this.root.add(group)
    this.actors.push({group,animate,period})
  }
  step(time){
    for(const {group,animate} of this.actors){
      const [x,n,h,angle=0,pitch=0]=animate(time)
      group.position.set(x,h,-n)
      group.rotation.set(0,angle,pitch,'YXZ')
    }
  }
}

// SPDX-License-Identifier: MIT
import {Vector3,Color,IcosahedronGeometry,Matrix4,MeshStandardMaterial,Float32BufferAttribute} from 'three'
import {Foliage} from '../../models.js'
import {TAU,hash,rng,clamp,mix} from '../../route.js'
import {at} from './station.js'
import {waterSide} from './roadside.js'
import {underBridge} from './crossings.js'
import {bankHeight} from './littoral.js'

function reedTuft(){
  const f=new Foliage(),r=rng(83654)
  const root=new Color(0x45451c),green=new Color(0x998c44),plume=new Color(0xe1c696)
  for(let k=0;k<19;k++){
    const a=r()*TAU,x=.45*r()*Math.cos(a),z=.45*r()*Math.sin(a)
    const h=.34+r()*.73,w=.011+.017*r(),c=Math.cos(a),s=Math.sin(a)
    const blade=(v,tint)=>f.add(x+v*c,h*.007,z+v*s,0,0,tint)
    const n=blade(-w,root)
    blade(w,root)
    f.add(x-c*w+.12*s,h*.691,z-s*w-.12*c,0,1,green)
    f.add(x+c*w+.12*s,h*.691,z+s*w-.12*c,1,1,green)
    f.add(x+.31*s,h,z-.31*c,1,1,k%3?green:plume)
    f.quad(n,n+1,n+2,n+3)
    f.ix.push(n+2,n+3,n+4)
    if(k%3)continue
    const tip=f.add(x+.31*s,h-.02,z-.31*c,0,0,green)
    f.add(x-.048*c+.34*s,h+.132,z-.048*s-.34*c,0,1,plume)
    f.add(x+.048*c+.34*s,h+.132,z+.048*s-.34*c,1,1,plume)
    f.add(x+.393*s,h+.268,z-.393*c,0,1,plume)
    f.quad(tip,tip+1,tip+2,tip+3)
  }
  return f.build(true)
}
function boulder(){
  const g=new IcosahedronGeometry(1,1)
  const p=g.attributes.position,colors=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const a=1+.137*Math.sin(9*x+3*y+z)+.083*Math.cos(6*y-7*z)
    p.setXYZ(i,x*a+.21*y,Math.min(.84,a*y+.148*z),z*a+.121*y)
    const c=clamp(.69+.46*y,.19,1)
    colors.push(c,c*.997,c*.916)
  }
  g.setAttribute('color',new Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  return g
}
const m=new Matrix4(),v=new Vector3(),tint=new Color()
export class Foreshore{
  constructor(ctx,put,fade,leaves){
    this.ctx=ctx
    this.reeds=put(reedTuft(),fade(leaves(null,ctx),ctx),624,'river reeds')
    if(ctx.coast){
      const rock=new MeshStandardMaterial({map:ctx.art.basalt?.face??ctx.art.rock,vertexColors:true,roughness:.813})
      this.stone=put(boulder(),fade(rock,ctx),456,'wave-cut basalt',false)
    }
  }
  update(s,high){
    const {ctx}=this
    const {index,route,terrain,roadside,shore}=ctx
    const reach=high?97:61
    const from=Math.max(0,Math.floor(s-reach*.5-14)),to=Math.min(route.length,s+reach+14)
    for(let i=from;i<to;i++){
      if(index.on('bridge',i,4)||index.on('tunnel',i,8)||underBridge(ctx.crossings,i,6))continue
      for(const side of [-1,1]){
        const tag=roadside.cover(i,side)
        const ocean=tag==='sea'||tag==='rock'&&ctx.coast
        if(!waterSide(tag)&&tag!=='sand'&&!ocean)continue
        const r=route.sample(i,true,true)
        if(Math.abs(r.curvature)>.044)continue
        const shelf=shore.at(i,side),seed=317*i+side*2521
        const patch=hash(351*Math.floor(i/9)+55*side)
        if(ocean&&this.stone&&shelf.edge>.72){
          const lava=ctx.region==='jeju'
          const count=high&&lava&&patch>.43?2:1
          for(let j=0;j<count;j++){
            const k=seed+j*39
            const size=.366+hash(k+63)**1.73*(lava?1.57:1.12)
            const d=mix(7.24+size*.634,shelf.end,hash(k+85)**(j===0?1.83:.75))
            if(d-size<7.12)continue
            const y=bankHeight(shelf,d)
            const [x,h,z]=at(r,side*d,y-.096)
            if(index.nearOther(x,z,i,7.35+size))continue
            const height=size*(.493+hash(k+773)*.447)
            m.makeRotationY(TAU*hash(k+234)).scale(v.set(size,height,size*.762)).setPosition(x,h,z)
            const tone=(lava?.24:.54)+hash(k+108)*(lava?.29:.37)
            this.stone.put(m,tint.setRGB(tone*.938,tone,tone*1.053),i,reach)
          }
        }
        if(patch<.181||hash(seed+685)>(ocean?.34:.85))continue
        const d=7.355+hash(seed+62)*Math.min(1.891,(shelf.end-7)*.224)
        const [x,y,z]=at(r,d*side,bankHeight(shelf,d)-.037)
        if(terrain.shore.kind(x,z)||index.nearOther(x,z,i,7.32))continue
        const h=(ocean?.39:1.24)*(.52+.51*patch+.37*hash(seed+42))
        m.makeRotationY(TAU*hash(seed+44)).scale(v.set(1.17,h,1.29)).setPosition(x,y,z)
        this.reeds.put(m,tint.setRGB(.63+.32*patch,.79+.21*patch,.652+.34*patch),i,reach)
      }
    }
  }
}

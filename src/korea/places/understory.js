// SPDX-License-Identifier: MIT
import * as T from 'three'
import {Foliage} from '../../models.js'
import {hash,rng,TAU} from '../../route.js'
import {waterSide,built} from './roadside.js'
import {at} from './station.js'
import {bankHeight} from './littoral.js'
import {coverage} from './visibility.js'
import {seongsuOffset} from './seongsu.js'

// Each blade has a bent tip, a darker sheath and a different azimuth. Tall
// flowering seed heads share the same mesh; wind is applied in the material.
function sedge(){
  const g=new Foliage()
  const pick=rng(88342),leaf=new T.Color()
  for(let i=0;i<29;i++){
    const a=pick()*TAU,c=Math.cos(a),si=Math.sin(a)
    const x=pick()-.5,z=pick()-.5
    const h=.238+pick()*.514,w=.018+pick()*.024
    const bend=.19+.24*pick()
    const shade=pick()
    leaf.setRGB(.034+.03*shade,.053+.057*shade,.017+.013*shade)
    const n=g.add(x+w*c,0,z+w*si,0,0,leaf)
    g.add(x-w*c,0,z-w*si,1,0,leaf)
    leaf.setRGB(.102+.167*shade,.173+.144*shade,.049+.038*shade)
    g.add(x+w*c*.83-si*bend*.39,h*.691,z+w*si*.83+c*bend*.39,0,.63,leaf)
    g.add(x-w*c*.83-si*bend*.39,h*.691,z-w*si*.83+c*bend*.39,1,.63,leaf)
    leaf.multiplyScalar(1.23)
    g.add(x-si*bend,h,z+c*bend,.5,1,leaf)
    g.quad(n,n+1,n+2,n+3)
    g.ix.push(n+2,n+3,n+4)
    if(i%7)continue
    const dx=x-si*bend*.43,dz=z+c*bend*.43
    const t=g.add(x+w*.227*c,0,z+w*.227*si,0,0,leaf)
    g.add(x-w*.227*c,0,z-w*.227*si,1,0,leaf)
    g.add(dx+w*.271*c,h+.157,dz+w*.271*si,0,.7,leaf)
    g.add(dx-w*.271*c,h+.157,dz-w*.271*si,1,.7,leaf)
    g.quad(t,t+1,t+2,t+3)
    leaf.setHex(i%2?0xbb9d57:0xc4ac78)
    const head=g.add(dx,h+.142,dz,0,.661,leaf)
    g.add(dx-w*.91*c,h+.228,dz-w*.91*si,.5,.762,leaf)
    g.add(dx+w*.91*c,h+.228,dz+w*.91*si,.5,.762,leaf)
    g.add(dx-.1*si,h+.342,dz+.1*c,1,1,leaf)
    g.quad(head,head+1,head+2,head+3)
  }
  return g.build(true)
}

export function useBasalt(ctx){return !!ctx.art?.basalt?.levels?.[1]?.[3]?.geometry}
const mat=new T.Matrix4(),scale=new T.Vector3(),tint=new T.Color()
function place(group,x,y,z,yaw,w,h,d,tone){
  group.put(mat.makeRotationY(yaw).scale(scale.set(w,h,d)).setPosition(x,y,z),tone)
}
export class Understory{
  constructor(ctx,put,leaves){
    this.ctx=ctx
    if(ctx.urban)return
    // Scan geometries are owned by the wider game. Read each root from
    // its transform, leaving the shared vertex buffers and layout intact.
    this.fringe={value:72}
    this.patches={value:36}
    const verge=(mat,krLimit)=>coverage(mat,ctx,'verge','uniform float krLimit;',`
      float dKr=length(instanceMatrix[3].xz-krViewpoint.yz);
      krDensity=1.-smoothstep(.73*krLimit,krLimit,dKr);
    `,{krLimit})
    this.sedge=put(sedge(),verge(leaves(null,ctx),this.fringe),209,'sedge')
    const {art}=ctx
    if(art?.flora?.leaves?.[2]?.[3]?.geometry){
      const plant=(id,count,name)=>{
        const geo=art.flora.leaves[id][3].geometry
        return put(geo,verge(leaves(art.flora.textures[id>>1],ctx),this.patches),count,name,true,false)
      }
      this.fern=plant(1,62,'ferns')
      this.shrubs=plant(2,54,'shrubs')
    }
    if((ctx.coast||ctx.climb)&&useBasalt(ctx)){
      const {basalt}=ctx.art
      const rock=new T.MeshStandardMaterial({map:basalt.diffuse,normalMap:basalt.normal,normalScale:new T.Vector2(.754,.754),
        roughness:.915,vertexColors:true})
      verge(rock,this.fringe)
      this.stone=put(basalt.levels[1][3].geometry,rock,ctx.land?448:248,'lava stones',true,false)
      this.crag=put(basalt.levels[2][3].geometry,rock,66,'outcrops',true,false)
    }
  }
  refresh(s,high){
    if(!this.sedge)return
    this.fringe.value=high?72:42
    this.patches.value=high?36:18
    const {ctx}=this
    const {route,index,coast,climb,han,region}=ctx
    const from=Math.max(0,Math.floor(s)-(high?42:24))
    const to=Math.min(route.length,Math.ceil(s)+(high?88:57))
    for(let i=from;i<to;i++){
      if(index.on('bridge',i,1.2)||index.on('tunnel',i,2))continue
      const bank=seongsuOffset(route,i)
      if(bank>-197&&bank<379)continue
      const r=route.sample(i,true)
      if(Math.abs(r.curvature)>.064)continue
      const delta=Math.abs(i-s)
      for(const side of [-1,1]){
        const seed=i*127+side*1987
        const cover=ctx.roadside.cover(i,side)
        const water=waterSide(cover)
        const woodland=climb||cover==='forest'
        const sand=cover==='sand'
        const home=built(cover)
        const wet=water||han&&side<0
        const wall=region==='jeju'&&side<0&&!water&&Math.abs(r.curvature)<.045
        const block=hash(Math.floor(i/11)*563+side*117)
        const tuft=hash(seed+79)
        const lane=7.333+hash(seed+531)*(wet?2.284:1.453)
        const shelf=ctx.shore?.at(i,side)
        const [x,y,z]=at(r,lane*side,-.021+bankHeight(shelf,lane))
        if(index.nearest(x,z,6.97)||ctx.terrain.shore.kind(x,z))continue
        if(tuft>.141+block*.477&&!home&&(!wall||tuft>.793)){
          const h=(wet?.659:sand?.284:woodland?.374:.295)*(.717+hash(seed+88)*.932)
          const w=.791+hash(seed)*1.361
          const tawny=sand||cover==='farm'||region==='geum'
          const brightness=.757+.284*hash(seed+67)
          tint.setRGB(tawny?1.23:.863,tawny?.838:1.006,tawny?.688:.828).multiplyScalar(brightness)
          place(this.sedge,x,y,z,hash(seed+47)*TAU,w,h,w*.681,tint)
        }
        if(this.fern&&delta<(high?51:31)&&!wall&&!sand&&!home){
          const vigor=hash(seed+843)
          const shrub=hash(seed+13)<(woodland?.369:.248)
          if(vigor<.308+(woodland?.252:.066)){
            const w=(shrub?.783:1.719)*(.666+hash(seed+453)*.578)
            const h=w*(.703+.515*hash(seed+451))
            const hue=.823+.297*hash(seed+551)
            tint.setRGB(.826*hue,.967*hue,.766*hue)
            place(shrub?this.shrubs:this.fern,x,y-.032,z,hash(seed+513)*TAU,w,h,w,tint)
          }
        }
        if(!this.stone)continue
        if(wall&&i%2===0){
          // Dry-stacked basalt in irregular courses. Avoid touching the
          // pavement or placing this wall through another leg of a hairpin.
          const [a,,b]=at(r,-7.72)
          const close=ctx.land?true:delta<(high?32:17)
          if(!index.nearest(a,b,7.224))for(let j=0;j<(close?3:1);j++)for(let k=0;k<(close?2:1);k++){
            const h=seed+j*51+k*35
            const u=close?.932*((j%2)*.394+k-.623):0
            const [x,y,z]=at(r,-7.73+hash(h)*.086,(close?.097+j*.239:.267)+r.dy*u)
            const c=.529+hash(h+151)*.333
            tint.setRGB(c,c*.985,c*.993)
            place(this.stone,x+r.dx*u,y,z-r.dn*u,r.yaw+.219*(hash(h+89)-.5),
              .441+hash(h+8)*.062,close?.178+hash(h+16)*.101:.459,close?.851:1.552,tint)
          }
        }
        if(i%4||!(coast&&(water||sand||cover==='rock')||climb&&side>0))continue
        if(climb&&hash(seed+881)<.386)continue
        const span=coast?2:1
        for(let k=0;k<span;k++){
          const t=seed+k*927
          const w=(climb?2.78:1.376)*(.678+.639*hash(t))
          const lane=8.852+w*.913+hash(t+9)*2.451
          const [x,y,z]=at(r,side*lane,shelf?.edge?bankHeight(shelf,lane)-.28:-.28-(lane-7.03)*.036)
          if(index.nearest(x,z,7.089+w*1.081)||ctx.terrain.shore.kind(x,z))continue
          const h=w*(climb?1.97:1.23)
          const c=(region==='jeju'?.584:.891)+hash(t+171)*.336
          tint.setRGB(c,c*.988,c*.945)
          place(this.crag,x,y,z,r.yaw+TAU*hash(t+20),w,h,w*.99,tint)
        }
      }
    }
  }
}

// Read the blade vertices that end the reusable crown in models.palm().
// Every two or three neighbouring pinnae collapse to one tapered triangle.
// A fan has the same 588 triangles as the former opaque strips, but real
// gaps and matching outer tips instead of a solid cutout on the horizon.
export function distantPalm(crown){
  const {position,color}=crown.attributes
  const n=21,leaflets=35,steps=14,offset=position.count-n*leaflets*2*5
  if(offset<0)throw new RangeError('Incomplete palm crown')
  const g=new Foliage(),tint=new T.Color(),centre=new T.Vector3(),sample=new T.Vector3()
  const index=(i,h,side=0)=>offset+((i*leaflets+h)*2+side)*5
  for(let i=0;i<n;i++)centre.add(sample.fromBufferAttribute(position,index(i,0)))
  centre.multiplyScalar(1/n)
  centre.y=8 // the first blades start above the attachment on the trunk
  const point=(vertex,shade,u,v,root=false)=>{
    if(root)sample.copy(centre)
    else sample.fromBufferAttribute(position,vertex)
    tint.fromBufferAttribute(color,vertex).multiplyScalar(shade)
    return g.add(sample.x,sample.y,sample.z,u,v,tint)
  }
  for(let i=0;i<n;i++){
    let root=point(index(i,0),.911,.5,0,true)
    for(let j=0;j<steps;j++){
      const a=Math.round(j*leaflets/steps),b=Math.round((j+1)*leaflets/steps)
      const next=point(index(i,b-1)+1,.718+.298*b/leaflets,.5,b/leaflets)
      for(let side=0;side<2;side++){
        const h=side===0?Math.floor((a+b-1)/2):Math.floor((a+b)/2)
        const tip=point(index(i,h,side)+4,.893,side,h/leaflets)
        if(side===0)g.ix.push(root,next,tip)
        else g.ix.push(root,tip,next)
      }
      root=next
    }
  }
  return g.build(true)
}

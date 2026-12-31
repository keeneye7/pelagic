// SPDX-License-Identifier: MIT
import {clamp,mix} from '../../route.js'
import {profileDeck,deckLevels} from './viaduct.js'
import {footLevel} from './roadside.js'
import {seongsuRamp,seongsuSupport} from './seongsu-structure.js'

const silver=0xa2aeb2, road=0x626b6e, concrete=0xb1b0a7, ochre=0xd9a34d
const dam=0x9daaae, rail=0x475961
const localDeckColours={
  한남대교:0x60816d,동호대교:0x3971a0,성수대교:0xb95442,영동대교:0x4877a3,
  청담대교:0x587f77,탄천2고가교:0x68928e,잠실대교:0x5e8378
}
const station=(route,s)=>route.sample(clamp(s,0,route.length),true)
function nearPlate(plates,s){
  let hit=null,limit=365
  for(const p of plates){
    const ds=Math.abs(p.s-s)
    if(ds<limit){hit=p;limit=ds}
  }
  return hit
}
export function roadLevel(ctx,x,z){
  const foot=ctx.index.nearest(x,z,44)
  if(!foot)return ctx.terrain.surface(x,z,null).h
  const r=station(ctx.route,foot.s)
  const offset=r.dn*(x-r.x)+r.dx*(z-r.z)
  if(foot.distance<7.1)return r.y+footLevel(r,offset)+r.bank*offset
  const slope=clamp((foot.distance-7.03)/10.57)
  const y=r.y+r.bank*offset-.32*slope
  const h=ctx.terrain.surface(x,z,null).h
  return mix(y,h,clamp((foot.distance-17.6)/4))
}
// Distances for vertices near a path endpoint are projected on the road's
// closest branch. A second side of a hairpin is handled independently.
function paths(ctx,seg,b,near){
  const {a:[x,n],b:[u,v],row}=seg
  const length=Math.hypot(u-x,v-n)
  const steps=Math.ceil(length/(near?3.2:8))
  const w=clamp(row.width,.83,6)
  const cycle=row.kind==='cycleway'
  const colour=cycle?0x994f41:row.kind==='ramp'?0x858d8b:0xb6af9c
  const point=t=>{
    const e=mix(x,u,t),z=-mix(n,v,t)
    return [e,roadLevel(ctx,e,z),z]
  }
  let p=point(0)
  for(let i=1;i<=steps;i++){
    const q=point(i/steps),a=p
    p=q
    const x=(a[0]+q[0])*.5,z=(a[2]+q[2])*.5
    const d=ctx.index.nearest(x,z,10)
    // Avoid putting any transverse geometry across the carriageway.
    if(d&&d.distance<6.56+length/(2*steps)+w*.32)continue
    if(ctx.terrain.shore.kind(x,z))continue
    const dx=q[0]-a[0],dy=q[1]-a[1],dz=q[2]-a[2]
    const len=Math.hypot(dx,dz)
    if(Math.abs(dy)>len*.62)continue
    const yaw=Math.atan2(-dx,-dz)
    b.root(x,(q[1]+a[1])*.5,z,yaw,Math.atan2(dy,len))
    const run=Math.hypot(len,dy)
    b.box(0,-.117,0,w,.301,run+.051,colour)
    if(cycle)b.box(0,.037,0,.053,.014,run,ochre)
    if(row.kind==='steps'&&near){
      for(let k=0;k<6;k++)b.box(0,.062,(k/6-.42)*run,w,.089,run/8,concrete)
    }
  }
}

function pillar(b,ctx,node,w,height,detail){
  const {mount,point:[x,n],base,yaw}=node
  if(node.wall){
    const {breadth,ground,end}=node.wall
    const y=base-ground+2
    b.root(x,base,-n,yaw)
    b.box(0,-.5*y,-end*.84,breadth,y,2.21,concrete)
    b.box(0,-.59,-end*.84,breadth+.218,.74,2.67,dam)
    for(const d of [-1,1])b.box(d*(breadth*.5-.19),-y*.5-.64,-end*1.14,.41,y,3.59,0x999789)
    return
  }
  if(!mount)return
  const {side,near,ground}=mount
  const cap=Math.min(side,0)-w*.436
  const reach=Math.max(6,base-height-ground+7)
  const stem=Math.min(2.32,w*.52)
  if(near&&near.s>0&&near.s<ctx.route.length){
    for(const h of [.23,.49,.78])ctx.penumbra.piers.push({
      s:near.s,lane:near.lane,height:(base-height-near.y)*h,radius:stem*.67
    })
  }
  b.root(x,base-height,-n,yaw)
  const width=w*.872+Math.abs(side)
  b.box(side,-reach*.5,0,stem,reach,1.762,concrete)
  b.box(cap+width*.5,-.517,0,width,1.12,1.927,concrete)
  for(const d of [-1,1]){
    const target=clamp(side*.647+d*w*.377,cap+.416,cap+width-.416)
    b.line([side+d*stem*.33,-2.349,0],[target,-.629,0],.779,concrete,'cube')
  }
  if(detail){
    b.box(side,-2.36,0,stem+.069,.114,1.791,dam)
    b.box(side,-4.811,0,stem+.037,.047,1.773,dam)
    for(const d of [-1,1])b.box(d*w*.273,-.179,0,.866,.512,1.993,rail)
    b.line([side+stem*.5,-1.04,-.828],[side+stem*.5,-reach,-.828],.108,silver,'pole')
  }
}

function deck(seg,b,ctx,detail,row,colour){
  const {x,z,base,yaw,pitch}=seg
  const distance=seg.distance+seg.overlap
  const bridge=row.kind==='footbridge'
  const railway=row.kind==='rail'
  const w=row.width
  const height=bridge?.663:1.571
  b.root(x,base,z,yaw,pitch)
  b.box(0,.013,0,w,.53,distance+.47,concrete)
  b.box(0,.277,0,w-.41,.051,distance+.54,road)
  b.box(0,-height*.5,0,w-.46,height,distance+.43,colour)
  for(const s of [-1,1]){
    const edge=(w*.5-.218)*s
    b.box(edge,.716,0,.319,1.019,distance+.459,concrete)
    b.box(edge,1.295,0,.081,.12,distance+.442,silver)
    b.box(edge,-.443,0,.261,.451,distance+.454,colour)
    if(detail){
      b.box(edge,-height*.732,0,.225,.136,distance+.46,silver)
      b.box(edge-s*.667,-height-.074,0,.269,.165,distance+.416,colour)
    }
    if(railway){
      b.box(s*1.573,.391,0,.141,.24,distance+.41,rail)
      b.shape('pole',edge,2.92,-distance*.5,.161,5.74,.161,rail)
    }
  }
  if(railway)b.box(0,5.71,-distance*.5,w,.139,.142,rail)
  if(detail){
    b.box(0,-height-.178,0,w-.743,.341,.229,colour)
    for(let k=-1;k<=1;k++)b.box(k*w*.249,-height-.061,0,.118,.128,distance+.421,silver)
  }
  pillar(b,ctx,seg.start,w,height,detail)
  if(seg.last)pillar(b,ctx,seg.end,w,height,detail)
}

// Extra flyovers and connecting paths use OSM axes. Heights are visual
// clearances, not surveyed elevations or changes to the trainer's load.
export class Corridor{
  constructor(ctx){
    this.ctx=ctx
    this.segments=new Map()
    this.extra=[]
    this.decks=[]
    this.signs=[]
    const corridor=ctx.special?.corridor
    if(!corridor)return
    const store=row=>{
      for(let i=0;i<row.axis.length-1;i++){
        const a=row.axis[i],b=row.axis[i+1]
        const x=(a[0]+b[0])*.5,z=-(a[1]+b[1])*.5
        const key=Math.floor(x/96)*65536+Math.floor(z/96)
        if(!this.segments.has(key))this.segments.set(key,[])
        this.segments.get(key).push({a,b,x,z,i,row})
      }
    }
    const levels=deckLevels(ctx,corridor.decks)
    for(const row of corridor.decks){
      if(row.atGrade){
        store(row)
        continue
      }
      const {s,kind,width}=row
      const nearest=nearPlate(corridor.passages,s)
      const colour=localDeckColours[nearest?.name]??(kind==='footbridge'?0x729795:0x6e858f)
      const {nodes,spans,seongsu}=profileDeck(ctx,row,levels)
      const stations=row.crossings??[s]
      this.decks.push({row,nodes,spans,colour,seongsu})
      for(const t of stations){
        const r=station(ctx.route,t)
        let hit=null
        for(const seg of spans){
          const [x,n]=seg.start.point,[u,v]=seg.end.point
          const dx=u-x,dn=v-n,d=Math.hypot(dx,dn)
          const w=clamp(((r.x-x)*dx+(-r.z-n)*dn)/(d*d))
          const gap=Math.hypot(r.x-x-w*dx,r.z+n+w*dn)
          if(!hit||gap<hit.gap)hit={gap,nx:dn/d,nz:dx/d,base:mix(seg.start.base,seg.end.base,w)}
        }
        if(!hit)continue
        const {nx,nz,base}=hit
        const span=clamp(width*.5/Math.max(.21,Math.abs(r.dx*nx-r.dn*nz)),2,32)
        this.extra.push({auxiliary:true,s:t,start:t-span,finish:t+span,top:base,lower:base-1.97,
          item:row,profile:{paint:colour},x:r.x,z:r.z,nx,nz,half:width*.5})
      }
    }
    for(const row of corridor.paths)store(row)
    this.signs=corridor.signs
  }
  draw(b,s,high){
    if(!this.segments.size&&!this.decks.length)return
    const {ctx}=this
    const r=station(ctx.route,s)
    const distance=high?331:204
    // Cull connected spans as a unit. Clipping the end of a close ramp
    // at a fixed radius leaves the underside visibly suspended in mid-air.
    for(const {row,spans,colour,seongsu} of this.decks){
      const radius=distance+147
      if(!spans.some(p=>(p.x-r.x)**2+(p.z-r.z)**2<radius*radius))continue
      for(const seg of spans){
        const d=Math.hypot(seg.x-r.x,seg.z-r.z)
        if(d>(high?1145:826))continue
        if(seongsu){
          const detail=d<(high?103:52)
          seongsuRamp(b,seg,row,detail,d>(high?206:118))
          const support=node=>{
            if(node.wall)pillar(b,ctx,node,row.width,1.637,d<84)
            else seongsuSupport(b,ctx,node,d<(high?71:33))
          }
          support(seg.start)
          if(seg.last)support(seg.end)
          continue
        }
        deck(seg,b,ctx,d<(high?127:76),row,colour)
      }
    }
    const x0=Math.floor((r.x-distance)/96),x1=Math.floor((r.x+distance)/96)
    const z0=Math.floor((r.z-distance)/96),z1=Math.floor((r.z+distance)/96)
    for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){
      const list=this.segments.get(i*65536+j)
      if(!list)continue
      for(const seg of list){
        const d=Math.hypot(seg.x-r.x,seg.z-r.z)
        if(d<distance*.646)paths(ctx,seg,b,d<(high?127:76))
      }
    }
  }
}

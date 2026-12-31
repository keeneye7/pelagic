// SPDX-License-Identifier: MIT
// A 105 m elevation sample can be on a hill on the far side of a 40 m
// reservoir. Never draw that return as a wall of water above a towpath.
// This is a render-only envelope. Keep the original shoreline, water
// polygons, DEM, trainer and even the positions of the terrain lattice.
import {clamp,mix,smooth} from '../../route.js'

const cell=80
const key=(i,j)=>i*65536+j
const reach=92

export class Shelf{
  constructor(ctx,basins){
    this.basins=basins
    this.bins=new Map()
    for(const [id,body] of (ctx.pack.water??[]).entries()){
      const caps=[]
      for(const ring of body.rings){
        for(let i=0;i<ring.length;i++){
          const [x,n]=ring[i],[x1,n1]=ring[(i+1)%ring.length]
          const z=-n,z1=-n1,dx=x1-x,dz=z1-z
          const l2=dx*dx+dz*dz
          if(l2<.0001)continue
          if(body.kind==='lake'){
            const foot=ctx.index.nearest(x,z,37)
            if(foot&&!ctx.index.on('tunnel',foot.s,11)&&!ctx.index.on('bridge',foot.s,9))
              caps.push(foot.y)
          }
          // Split long map edges before indexing to avoid covering the
          // whole bounding rectangle of a diagonal or a coastal closure.
          const cuts=Math.ceil(Math.sqrt(l2)/113)
          for(let j=0;j<cuts;j++){
            const ax=x+dx*(j/cuts),az=z+dz*(j/cuts)
            const bx=x+dx*((j+1)/cuts),bz=z+dz*((j+1)/cuts)
            const part={id,x:ax,z:az,dx:dx/cuts,dz:dz/cuts,inv:cuts*cuts/l2}
            const lo=Math.floor((Math.min(ax,bx)-reach)/cell),hi=Math.floor((Math.max(ax,bx)+reach)/cell)
            const start=Math.floor((Math.min(az,bz)-reach)/cell),end=Math.floor((Math.max(az,bz)+reach)/cell)
            for(let a=lo;a<=hi;a++)for(let b=start;b<=end;b++){
              const k=key(a,b)
              if(!this.bins.has(k))this.bins.set(k,[])
              this.bins.get(k).push(part)
            }
          }
        }
      }
      if(caps.length>=3){
        // Exclude a solitary low point by a culvert. One level per
        // still-water polygon, including its islands and both banks.
        const top=caps.sort((a,b)=>a-b)[Math.floor(.08*caps.length)]
        const pool=basins.parts[id]
        pool.flat=Math.max(0,Math.min(pool.flat??Infinity,top-1.84))
      }
    }
  }
  bank(x,z,h,d){
    if(d<14||h<.4)return h
    const edges=this.bins.get(key(Math.floor(x/cell),Math.floor(z/cell)))
    if(!edges)return h
    let squared=reach*reach,id=-1,px=0,pz=0
    for(let i=0;i<edges.length;i++){
      const e=edges[i],u=x-e.x,v=z-e.z
      const f=clamp((u*e.dx+v*e.dz)*e.inv)
      const dx=u-f*e.dx,dz=v-f*e.dz,l2=dx*dx+dz*dz
      if(l2<squared){squared=l2;id=e.id;px=x-dx;pz=z-dz}
    }
    if(id<0)return h
    const y=this.basins.parts[id]?this.basins.level(id,px,pz,h):0
    const dist=Math.sqrt(squared)
    // Keep steep scree on the outside, feather only the innermost drop.
    // Absolute map coordinates keep the rock bands in phase across pages.
    const rough=.52+.13*Math.sin(x*.173+z*.117)+.094*Math.sin(z*.314-x*.062)
    const limit=y+.49+dist*(rough+.0016*dist)
    if(limit>=h)return h
    return mix(h,limit,smooth(14,33,d)*(1.-smooth(22,reach,dist)))
  }
}

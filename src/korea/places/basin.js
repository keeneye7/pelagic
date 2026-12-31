// SPDX-License-Identifier: MIT
// Visual water elevations only. The road, trainer grade and raw elevation
// tiles are never changed. A terrain post on a bridge can be tens of
// metres higher than nearby water. Use in-polygon samples separately for
// each basin, excluding islands. Interpolate on a coarser, fixed lattice.
import {mix,clamp} from '../../route.js'

const stride=65536
const bin=(i,j)=>i+j*stride
const level=a=>Math.max(0,a.sort((x,y)=>x-y)[Math.floor((a.length-1)*.27)]-.87)

// D distance to estuary, in grid steps. It is only used if this river
// touches the ocean. A mountain lake never inherits a nearby sea level.
function seaDistance(field,w,h){
  const visit=(p,q,fee)=>field[p]=Math.min(field[p],field[q]+fee)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const p=j*w+i
    if(i)visit(p,p-1,1)
    if(j){
      visit(p,p-w,1)
      if(i)visit(p,p-w-1,Math.SQRT2)
      if(i+1<w)visit(p,p-w+1,Math.SQRT2)
    }
  }
  for(let j=h-1;j>=0;j--)for(let i=w-1;i>=0;i--){
    const p=j*w+i
    if(i+1<w)visit(p,p+1,1)
    if(j+1<h){
      visit(p,p+w,1)
      if(i)visit(p,p+w-1,Math.SQRT2)
      if(i+1<w)visit(p,p+w+1,Math.SQRT2)
    }
  }
}

class Channel{
  constructor(kind){
    this.kind=kind
    this.samples=[]
    this.cells=new Map()
    this.nodes=new Map()
  }
  sample(i,j,dem){
    const k=bin(Math.floor(i/3),Math.floor(j/3))
    if(!this.cells.has(k))this.cells.set(k,[])
    this.cells.get(k).push(dem)
    this.samples.push(dem)
  }
  finish(estuary,dx){
    if(!this.samples.length)return
    this.flat=level(this.samples)
    if(this.kind==='river'){
      for(const k of this.cells.keys()){
        const x=k%stride,y=Math.floor(k/stride)
        for(let j=y-1;j<=y+2;j++)
          for(let i=x-1;i<=x+2;i++){
            const key=bin(i,j)
            if(this.nodes.has(key))continue
            const local=[]
            for(let m=j-2;m<j+2;m++)for(let n=i-2;n<i+2;n++){
              const heights=this.cells.get(bin(n,m))
              if(heights)local.push(...heights)
            }
            if(!local.length)continue
            let h=level(local)
            if(estuary){
              // A gently rising cap for lowland reaches. Never join
              // separated inland water to the ocean across a headland.
              const d=estuary(i*3,j*3)*dx
              h=Math.min(h,.00065*Math.max(d-210,0))
            }
            this.nodes.set(key,h)
          }
      }
    }
    this.cells.clear()
    this.samples.length=0
  }
  at(u,v,raw){
    if(this.flat===undefined)return raw
    if(!this.nodes.size)return this.flat
    const i=Math.floor(u),j=Math.floor(v),k=bin(i,j)
    const n=this.nodes,a=n.get(k)??this.flat,b=n.get(k+1)??a
    const c=n.get(k+stride)??a,d=n.get(k+stride+1)??c
    return mix(mix(a,b,u-i),mix(c,d,u-i),v-j)
  }
}

export class Basins{
  constructor(pack,shore){
    const {width:w,height:h,grid,x,n,dx}=pack
    this.pack=pack
    this.parts=shore.kinds.map(kind=>kind==='sea'?null:new Channel(kind))
    if(!this.parts.some(Boolean))return
    const ocean=shore.kinds.includes('sea')?new Float32Array(w*h).fill(Infinity):null
    for(let j=0;j<h;j++){
      const spans=shore.spans(-n-j*dx)
      for(const [left,right,kind,id] of spans){
        const start=Math.max(0,Math.ceil((left-x)/dx)),end=Math.min(w,Math.ceil((right-x)/dx))
        const basin=this.parts[id]
        for(let i=start;i<end;i++){
          if(kind==='sea')ocean[j*w+i]=0
          else basin.sample(i,j,grid[j*w+i])
        }
        if(start===end&&start>0&&start<w&&basin){
          // Represent narrow channels even if their centre falls between posts.
          const t=clamp((.5*(left+right)-x)/dx-start+1)
          basin.sample(start-1+t,j,mix(grid[j*w+start-1],grid[j*w+start],t))
        }
      }
    }
    if(ocean)seaDistance(ocean,w,h)
    const cellsToSea=(i,j)=>ocean[clamp(i,0,w-1)+w*clamp(j,0,h-1)]
    for(const basin of this.parts){
      if(!basin)continue
      const coastal=ocean&&basin.kind==='river'&&[...basin.cells.keys()].some(k=>
        cellsToSea((k%stride)*3+1,Math.floor(k/stride)*3+1)<2.5)
      basin.finish(coastal?cellsToSea:null,dx)
    }
  }
  level(id,x,z,fallback){
    const basin=this.parts[id]
    if(!basin)return fallback
    const p=this.pack
    return basin.at((x-p.x)/(3*p.dx),(-z-p.n)/(3*p.dx),fallback)
  }
}

// A triangle crossing dry ground used to pull the surface up towards a
// roof or cliff. Extrapolate the nearest wet elevation for clipping instead.
export function waterEdges(wave,wet,n,rims){
  for(const k of rims){
    if(wet[2*k])continue
    let y=0,count=0,sea=0
    const i=k%n,j=Math.floor(k/n)
    for(let b=Math.max(0,j-1);b<=Math.min(n-1,j+1);b++){
      for(let a=Math.max(0,i-1);a<=Math.min(n-1,i+1);a++){
        const p=b*n+a
        if(!wet[2*p])continue
        y+=wave[3*p+1]
        sea+=wet[2*p+1]
        count++
      }
    }
    if(!count)continue
    wave[3*k+1]=y/count
    wet[2*k+1]=sea/count
  }
}

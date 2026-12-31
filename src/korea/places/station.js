// SPDX-License-Identifier: MIT
import {clamp, mix} from '../../route.js'

// Source metres are measured along the geographic line. The road ribbon and
// seat positions are measured along the conditioned line instead.
export function modelStation(doc,source){
  const a=doc.stations
  if(!a?.length)return clamp(source,0,doc.length)
  if(source<=a[0][0])return a[0][1]
  if(source>=a.at(-1)[0])return a.at(-1)[1]
  let l=0,h=a.length-1
  while(l+1<h){
    const i=(l+h)>>1
    if(a[i][0]<=source)l=i
    else h=i
  }
  return mix(a[l][1],a[h][1],(source-a[l][0])/(a[h][0]-a[l][0]))
}
export function stageSpans(doc,group){
  const {start,end}=doc.info
  return (group?.spans??[]).filter(([kind,a,b])=>
    (kind==='tunnel'||kind==='bridge')&&b>start&&a<end)
    .map(([kind,a,b,...rest])=>[kind,modelStation(doc,a-start),modelStation(doc,b-start),...rest])
    .filter(([,a,b])=>b>a)
    .sort((a,b)=>a[1]-b[1])
}
export const at=(r,lateral=0,up=0)=>[r.x+lateral*r.dn,r.y+up+lateral*r.bank,r.z+lateral*r.dx]
export function extend(route,s){
  const clamped=clamp(s,0,route.length)
  const r=route.sample(clamped,true,true),d=s-clamped
  return d?{...r,s,x:r.x+r.dx*d,y:r.y+r.dy*d,z:r.z-r.dn*d}:r
}

// Catch a second branch of the road across a hairpin as well as the current
// station. Hash samples every 4 metres only once per stage. Cell keys remain
// distinct across the full AtlasRoute envelope.
const cell=40
const key=(x,z)=>Math.floor(x/cell)*65536+Math.floor(z/cell)
export class RoadIndex{
  constructor(route,spans){
    this.bins=new Map()
    this.spans=spans
    this.route=route
    const anchors=[]
    for(let s=-68;s<=route.length+72;s+=4)anchors.push(extend(route,s))
    for(let i=0;i<anchors.length-1;i++){
      const a=anchors[i],b=anchors[i+1],dx=b.x-a.x,dz=b.z-a.z
      const layer={x:a.x,y:a.y,z:a.z,s:a.s,dx,dz,dy:b.y-a.y,den:dx*dx+dz*dz||1}
      const k=key(a.x,a.z)
      if(!this.bins.has(k))this.bins.set(k,[])
      this.bins.get(k).push(layer)
    }
  }
  nearest(x,z,radius=35){
    let squared=radius*radius,hit=null,f=0
    const a=Math.floor((x-radius-5)/cell),b=Math.floor((x+radius+5)/cell)
    const c=Math.floor((z-radius-5)/cell),d=Math.floor((z+radius+5)/cell)
    for(let i=a;i<=b;i++)for(let j=c;j<=d;j++){
      const rows=this.bins.get(i*65536+j)
      if(!rows)continue
      for(const r of rows){
        const u=x-r.x,v=z-r.z,t=clamp((u*r.dx+v*r.dz)/r.den)
        const delta=(u-t*r.dx)**2+(v-t*r.dz)**2
        if(delta<squared){squared=delta;hit=r;f=t}
      }
    }
    if(!hit)return null
    const lane=((z-hit.z)*hit.dx-(x-hit.x)*hit.dz)/Math.sqrt(hit.den)
    return {distance:Math.sqrt(squared),s:hit.s+4*f,y:hit.y+f*hit.dy,lane}
  }
  occupied(x,y,z,reach=7.6,below=.54,above=4.87){
    const a=Math.floor((x-reach-5)/cell),b=Math.floor((x+reach+5)/cell)
    const c=Math.floor((z-reach-5)/cell),d=Math.floor((z+reach+5)/cell)
    for(let i=a;i<=b;i++)for(let j=c;j<=d;j++){
      const rows=this.bins.get(i*65536+j)
      if(!rows)continue
      for(const r of rows){
        const u=x-r.x,v=z-r.z,t=clamp((u*r.dx+v*r.dz)/r.den)
        const dh=y-r.y-r.dy*t
        if(dh< -below||dh>above)continue
        if((u-t*r.dx)**2+(v-t*r.dz)**2<reach*reach)return true
      }
    }
    return false
  }
  on(kind,s,pad=0){
    return this.spans.some(([type,a,b])=>type===kind&&s>=a-pad&&s<b+pad)
  }
  // Keep objects out of the full road and footway corridor on another leg.
  nearOther(x,z,s,reach=7.4){
    const a=Math.floor((x-reach-5)/cell),b=Math.floor((x+reach+5)/cell)
    const c=Math.floor((z-reach-5)/cell),d=Math.floor((z+reach+5)/cell)
    for(let i=a;i<=b;i++)for(let j=c;j<=d;j++){
      const rows=this.bins.get(i*65536+j)
      if(!rows)continue
      for(const r of rows){
        if(Math.abs(r.s+2-s)<=12)continue
        const u=x-r.x,v=z-r.z,t=clamp((u*r.dx+v*r.dz)/r.den)
        if(Math.abs(r.s+t*4-s)<=14)continue
        if((u-t*r.dx)**2+(v-t*r.dz)**2<reach*reach)return true
      }
    }
    return false
  }
}

// A finish portal must not block the earlier leg of an out-and-back.
// The race clock still ends at the route's final metre, independently of
// where the visual timing stripe can stand clear of other carriageways.
export function portalStations(route,index){
  const choose=(first,dir)=>{
    for(let i=0;i<141;i++){
      const s=first+dir*i
      const r=route.sample(s,true)
      if(Math.abs(r.curvature)>.052||index.on('tunnel',s,2))continue
      let safe=true
      for(const d of [-3.46,3.46]){
        const [x,,z]=at(r,d)
        if(index.nearOther(x,z,s,7.81)){safe=false;break}
      }
      if(safe)return s
    }
    return first
  }
  return [choose(8,1),choose(route.length-11,-1)]
}

// SPDX-License-Identifier: MIT
import {smooth,clamp} from '../../route.js'
import {at} from './station.js'
import {reaches} from './cross-details.js'
import {built,waterSide} from './roadside.js'
import {underBridge} from './crossings.js'

// A bay is exactly four metres on the survey axis. The exposed toe stays
// inside the original 3.48 .. 3.73 m kerb. Both walking lanes remain free.
// The coarse DEM chooses the uphill side only. It is not a wall survey.
export const baySize=4,lip=3.608
const ridge=new Set(['daegwal','hangye','misi','jungmi','bugak'])
export class CutPlan{
  constructor(ctx){
    this.ctx=ctx
    this.cross=ctx.region==='cross'?ctx.doc.info.n:0
    this.zones=reaches[this.cross]??[]
    this.highland=ridge.has(ctx.region)||ctx.land.ihwa||
       ctx.land.name==='foothill'||ctx.land.name==='reservoir'||ctx.land.name==='valley'
    this.bays=new Map()
  }
  bay(s,side){
    const i=Math.floor(s/baySize),key=2*i+Number(side>0)
    if(this.bays.has(key))return this.bays.get(key)
    const b=this.inspect(i*baySize,side)
    this.bays.set(key,b)
    return b
  }
  drop(first,last){
    // Cached samples are inexpensive but must not accumulate over a
    // 32 km stage. Cull the whole inactive strip on jumps as well.
    for(let i=Math.floor(first/baySize);i<Math.ceil(last/baySize);i++){
      this.bays.delete(i*2)
      this.bays.delete(i*2+1)
    }
  }
  kind(s,side){return this.bay(s,side)?.kind}
  inspect(s,side){
    const {ctx,zones,highland,cross}=this
    const {route,index,terrain,roadside,street}=ctx
    const m=s+2
    if(s<12||s+12>=route.length)return null
    const feature=zones.find(([a,b,k,t])=>(!k||k===side)&&t!=='hedge'&&s>=a&&s+baySize<=b)
    let kind=feature?.[3]
    if(kind&&kind!=='timber'&&kind!=='mesh')return null
    const row=roadside.read(m)
    const cover=side<0?row.left:row.right
    const alpine=highland&&!built(cover)&&!waterSide(cover)&&cover!=='farm'&&
      cover!=='park'&&cover!=='sand'&&!(row.walk&(side<0?1:2))
    if(!kind&&!alpine)return null
    if(index.on('tunnel',m,8)||index.on('bridge',m,7)||underBridge(ctx.crossings,m,9)||
       street.occupied(m,side)||ctx.booths?.some(p=>p.side===side&&Math.abs(p.s-m)<6))return null
    const before=route.sample(s,true,true),after=route.sample(s+baySize,true,true)
    if(Math.max(Math.abs(before.curvature),Math.abs(after.curvature))>.055)return null
    for(const r of [before,after]){
      const [x,,z]=at(r,lip*side)
      if(index.nearOther(x,z,r.s,7.52))return null
    }
    let cut=0
    if(alpine){
      // One contour sample for each 32 m reach avoids rapidly alternating
      // uphill and downhill rails at a switchback.
      const mid=route.sample(Math.min(route.length,Math.floor(m/32)*32+16),true,true)
      const relief=k=>terrain.raw(mid.x+mid.dn*k,mid.z+mid.dx*k)
      const rise=relief(side*46)-mid.y,drop=mid.y-relief(-side*46)
      const rough=cover==='rock'||cover==='forest'
      const pass=cross===14&&m>=128&&m<3420||cross===13&&m>=13592&&m<route.length-95
      if(pass){
        kind??=(cross===14?1:-1)===side?'mesh':'timber'
      }else if(!kind&&rough&&rise>8&&rise+drop>10){
        kind='mesh'
      }else if(!kind&&rough&&rise< -8&&rise+drop< -10&&Math.abs(mid.grade)>3.5){
        kind='timber'
      }
      if(kind==='mesh'){
        const [x,,z]=at(before,12*side)
        if(!index.nearOther(x,z,s,10)&&!terrain.shore.kind(x,z)){
          cut=ctx.land.bank*clamp((rise+4)*.078,pass?.67:.26,1)
        }
      }
    }
    if(!kind)return null
    return {kind,cut,s,side}
  }
  // Interpolate the same three-point kernel at every mesh end and every
  // tree root. A bay fetch outside the current page never changes a seam.
  strength(s,side){
    const a=Math.floor(s/baySize)*baySize
    const w=k=>this.bay(a+k*baySize,side)?.cut??0
    const l=w(-2),m=w(-1),n=w(0),r=w(1),t=smooth(a,a+baySize,s)
    return .25*((1-t)*(l+m)+m+n+t*(n+r))
  }
  height(s,d){
    const side=d<0?-1:1
    return this.heightAt(s,Math.abs(d),this.strength(s,side))
  }
  heightAt(s,offset,w){
    const q=Math.max(0,offset-7.08)
    if(!q||!this.highland)return -.046
    const jag=.19*Math.sin(s*.456+q*1.73)+.15*Math.sin(s*.158-q*2.212)+.29*Math.cos(q*1.071+s*.121)
    const hill=q*(.93+.17*Math.sin(s*.247)+.19*Math.cos(s*.117))+smooth(.18,1.8,q)*(.41+jag)
    return -.046+w*hill*(1-smooth(5.4,9.24,q))
  }
}

// SPDX-License-Identifier: MIT
import {DoubleSide,MeshStandardMaterial} from 'three'
import {hash} from '../../route.js'
import {makeWall,makeFence,withFenceUV} from '../ihwa/materials.js'
import {makeTimber} from '../ihwa/road.js'
import {makeBank} from '../ihwa/slopes.js'
import {MeshData,point,tube,tint} from '../ihwa/geometry.js'
import {CutPlan,baySize,lip} from './cut-plan.js'

// Retain the trial's bevelled concrete, double timber rail and wire
// coverage filter. One batch per material on a resident 96 m road page.
const sides=[-1,1]
const stone=[
  [-.11,-.21,.16],[-.093,.067,.73],[-.073,.542,.97],[-.05,.58,1.18],
  [.051,.58,.94],[.093,.542,.86],[.105,-.21,.29]
]
const widths=[7.021,7.33,7.72,8.16,8.8,9.63,10.5,11.33,12.39,13.63,15.2,16.6]
// Four metres of straight rail need two intermediate rings at most.
// Keep the full sampling on a curve or a large banking transition.
function rail(rows){
  if(rows.length!==5||rows.some(r=>Math.abs(r.curvature)>.014))return rows
  return [rows[0],rows[2],rows[4]]
}
function retaining(groups,rows,bay,high,last){
  const {wall,net,posts}=groups
  const {side,s}=bay
  const n=rows.length-1
  // Do not move the near toe out over the walkers' path.
  wall.strip(n,stone.length,(i,t)=>{
    for(const [x,y,c] of stone){
      wall.add(point(rows[i],side*(lip+x),y),(s+baySize*t)*.6875,y,tint(0xffffff,c))
    }
  })
  net.strip(n,2,(i,t)=>{
    for(const h of [.578,2.57])net.add(point(rows[i],side*lip,h),s+baySize*t,h)
  })
  for(let j=0;j<=n;j+=n/2){
    if(j===n&&!last)break
    const metal=tint(0x9fa7a8,.81+.32*hash(s+j+20))
    const p=(x,h)=>point(rows[j],side*(lip+x),h)
    tube(posts,[p(0,.54),p(0,2.56),p(-.184,2.868)],[.054,.048,.045],
      high?5:4,metal,{caps:true})
    if(high)tube(posts,[p(0,.57),p(0,.617)],.085,5,tint(0x647071),{caps:true})
  }
  for(const h of high?[1.22,1.872,2.562]:[1.671,2.562]){
    tube(posts,rail(rows).map(r=>point(r,side*lip,h)),h>2?.018:.012,3,tint(0x85898b))
  }
}
function logRail(wood,rows,bay,high,last){
  const {side,s}=bay
  const n=rows.length-1
  for(let j=0;j<=n;j+=n/2){
    if(j===n&&!last)break
    const c=tint(0xe4ccac,.72+.46*hash(s+j+54))
    const p=(x,h)=>point(rows[j],side*(lip+x),h)
    tube(wood,[p(.019,-.11),p(.019,.12),p(.03,.965),p(.03,.986)],
      [.099,.094,.091,.085],high?6:5,k=>k===0?tint(0x724e2d):k===3?tint(0xfff6db):c,
      {caps:true,repeat:1.08,around:.61,rough:.04})
  }
  for(const h of [.445,.84]){
    tube(wood,rail(rows).map(r=>point(r,side*(lip-.061),h)),.064,high?6:5,
      tint(0xf6e0bb,.864+.22*hash(s+side*71)),{offset:s,repeat:3.224,around:.41,rough:.028,caps:last})
  }
}

export class Cuttings extends CutPlan{
  constructor(ctx){
    super(ctx)
    const tex=ctx.art.wayside
    this.finishes={
      wood:makeTimber(tex),wall:makeWall(tex),net:withFenceUV(makeFence()),
      posts:new MeshStandardMaterial({vertexColors:true,roughness:.538,metalness:.247}),
      soil:makeBank(tex,ctx.art)
    }
    this.finishes.wall.side=DoubleSide
  }
  *build(page,from,to,high){
    if(!this.highland&&!this.zones.length)return
    const {route}=this.ctx
    const groups={wood:new MeshData(),wall:new MeshData(),net:new MeshData(),
      posts:new MeshData(),soil:new MeshData()}
    const start=Math.max(0,from),end=Math.min(to,route.length)
    // The same cross section is used for near and far pages. End points
    // are exact multiples of a bay, independent of the current frame.
    const n=high?4:2
    for(let s=start;s<end;s+=baySize){
      // A steady ride can prepare this page gradually off screen.
      if(s>start&&(s-start)%16===0)yield
      let rows
      for(const side of sides){
        const b=this.bay(s,side)
        const bank=this.highland&&(b?.cut||this.strength(s,side)||this.strength(s+baySize,side))
        if(!b&&!bank)continue
        rows??=Array.from({length:n+1},(_,i)=>route.sample(s+i*baySize/n,true,true))
        if(b){
          const last=b.kind!==this.kind(s+baySize,side)
          if(b.kind==='mesh')retaining(groups,rows,b,high,last)
          else logRail(groups.wood,rows,b,high,last)
        }
        if(bank){
          const profile=high?widths:[7.021,7.72,8.8,10.5,12.39,13.63,16.6]
          groups.soil.strip(n,profile.length,(j,f)=>{
            const r=rows[j],m=s+f*baySize
            const h=this.strength(m,side)
            for(const offset of profile){
              const d=side*offset
              const rise=this.heightAt(m,offset,h)
              const c=tint(0xd0c7b8,.52+.12*Math.sin(m*.777+offset*.812)+.13*Math.min(1,Math.max(0,rise)))
              groups.soil.add(point(r,d,rise),m,d+rise*.46,c)
            }
          })
        }
      }
    }
    for(const [key,data] of Object.entries(groups)){
      if(!data.idx.length)continue
      yield
      const mesh=data.mesh(page,this.finishes[key],'Korea • cutting '+key,key!=='net')
      if(mesh)mesh.userData.bayStart=start
    }
  }
  dispose(){
    for(const material of Object.values(this.finishes))material.dispose()
    this.bays.clear()
  }
}

// SPDX-License-Identifier: MIT
import {clamp,smooth} from '../../route.js'
import {at} from './station.js'
import {centreline,profiles} from './spans.js'
import {seongsuStructure} from './seongsu-structure.js'

// Each bridge's nearest point to its map label can differ substantially
// from its crossing with the cycle route. Compute physical passages in the
// current stage's metre grid. The station of the landmark stays unchanged.
export function bridgePasses(ctx){
  const {index,route,special}=ctx
  const passages=[]
  for(const item of special?.landmarks??[]){
    const profile=profiles[item.name]
    if(!profile)continue
    const line=centreline(item)
    let best=null
    const probe=u=>{
      const frame=line.frame(u,1)
      const point=index.nearest(frame.x,frame.z,28)
      if(point&&point.s>0&&point.s<route.length&&(!best||point.distance<best.distance))
        best={...point,frame,u}
    }
    for(let u=0;u<line.length;u+=4)probe(u)
    probe(line.length)
    if(!best)continue
    const middle=best.u
    for(let u=middle-4;u<=middle+4;u+=.125)if(u>=0&&u<=line.length)probe(u)
    if(best.distance>9)continue
    const {u,frame:{x,z,a}}=best
    const road=route.sample(best.s,true)
    const nx=Math.sin(a),nz=Math.cos(a)
    const slope=road.dx*nx-road.dn*nz
    if(Math.abs(slope)<.169)continue
    const offset=(road.x-x)*nx+(road.z-z)*nz
    const s=special.corridor?.passages.find(p=>p.name===item.name)?.s??
      clamp(best.s-offset/slope,0,route.length)
    const half=profile.width*.5
    const end=d=>{
      let q=s
      const limit=Math.min(120,(half+13)/Math.abs(slope)+12)
      for(let i=0;i<limit;i++){
        q+=d
        if(q<0||q>=route.length)break
        const r=route.sample(q,true)
        if(Math.abs((r.x-x)*nx+(r.z-z)*nz)>half)break
      }
      return clamp(q,0,route.length)
    }
    const start=end(-1),finish=end(1)
    const deck=item.base+(profile.rail&&profile.drop?20:16)
    // The deep V-truss is over open water. Above the south-bank ride the
    // shallower welded plate girders clear a second tier of approach roads.
    const underside=item.name==='성수대교'?deck-2.77:profile.drop?deck-profile.drop-1.29:profile.truss?deck-7.73:deck-2.67
    // A similar Han road is reused by the cross-country course with a
    // separately filtered height profile. Lift only the visual deck above
    // the highest covered point. The trajectory and trainer remain untouched.
    // The cross-country DEM is higher here than the river-stage DEM.
    // Preserve the same visual rise to the landing in the two local frames.
    let lift=item.name==='성수대교'?Math.max(0,route.sample(s,true).y+16.11-deck):0
    for(let m=Math.max(start-125,0);m<=Math.min(route.length,finish+125);m+=2){
      const r=route.sample(m,true)
      const side=Math.abs((r.x-x)*nx+(r.z-z)*nz)
      if(side>half+8.21)continue
      lift=Math.max(lift,r.y+5.97-underside)
    }
    const top=deck+lift,lower=underside+lift
    const warm=!!(profile.truss||profile.twin||profile.weir||profile.olympic)
    const center=route.sample(s,true)
    const axial=(center.x-x)*nz-(center.z-z)*nx
    const c={item,line,profile,start,s,finish,lift,u:u+axial,x:center.x,z:center.z,nx,nz,a,half,top,lower,warm}
    passages.push(c)
  }
  return passages.sort((a,b)=>a.s-b.s)
}

export function displayBridge(ctx,item){
  const c=ctx.primary.find(c=>c.item===item)
  if(c&&item.name==='성수대교')return {...item,base:item.base+c.lift,southBank:c.u}
  return c?.lift>0?{...item,base:item.base+c.lift}:item
}

export function underBridge(list,s,margin=0){
  return list.find(p=>p.start-margin<=s&&p.finish+margin>=s)
}
export function shadeAt(list,s){
  let shadow=0
  for(const b of list){
    if(s<b.start-9||s>b.finish+9)continue
    shadow=Math.max(shadow,smooth(b.start-9,b.start+3,s)*(1-smooth(b.finish-3,b.finish+9,s)))
  }
  return shadow
}

const metal=0x7a858b,stone=0xb4b0a8,ink=0x364654
function structure(b,c,ctx,high){
  const {profile:p,half,top,lower,warm}=c
  const {index}=ctx
  const bottom=top-2.67
  const paint=p.paint
  const width=p.width
  const length=Math.max(69,2*(c.finish-c.start)+16)
  const split=p.twin||p.rail&&!p.drop
  const roadGap=split?(p.twin?1.64:9.5):0
  const n=Math.ceil(width/(high?2.04:3.18))
  b.root(c.x,0,c.z,c.a)
  // The surveyed bridge can end at the bank. A short approach carries
  // the upper slab over the remaining path and ends behind the abutment.
  if(c.u<length*.5){
    const reach=length*.5-c.u
    const k=-c.u-reach*.5
    b.box(k,top-.46,0,reach+.13,1.34,width,stone)
    b.box(k,top-1.86,0,reach+.13,1.62,width-1.93,paint)
    if(p.drop)b.box(k,top-p.drop-.71,0,reach+.12,1.16,15.64,stone)
    for(const side of [-1,1]){
      b.box(k,top+.63,side*(half-.35),reach+.13,.99,.53,stone)
    }
  }
  for(let i=0;i<n;i++){
    const z=((i+.5)/n-.5)*(width-1.54)
    if(Math.abs(z)<roadGap*.5)continue
    b.box(0,bottom-.319,z,length,.701,.191,paint)
    const strip=c.item.name==='잠실철교'?0xa8b75e:paint
    b.box(0,bottom-.667,z,length,.109,.41,strip)
    if(high&&i%3===0)b.box(0,bottom-.328,z+.18,length,.161,.109,metal)
  }
  const steps=Math.ceil(length/6.71),pitch=length/steps
  for(let i=0;i<=steps;i++){
    const x=length*(-.5+i/steps)
    b.box(x,bottom-.758,0,.232,.247,width-1.19,paint)
    if(p.drop)b.box(x,lower-.083,0,.251,.179,15.45,paint)
    if(high&&p.truss){
      for(const side of [-1,1]){
        b.line([x,lower+.42,side*(half-1.37)],[x+pitch,lower+4.42,side*(half-1.37)],.186,paint,'cube')
      }
    }
  }
  if(p.drop){
    const n=p.rail?7:5
    for(let i=0;i<n;i++)b.box(0,lower-.142,((i+.5)/n-.5)*15.3,length,.293,.231,paint)
  }
  for(const side of [-1,1]){
    const z=side*(half-.56)
    b.line([-length*.5,bottom+.291,z],[length*.5,bottom+.291,z],.237,metal,'pole')
    b.line([-length*.5,bottom-.135,z],[length*.5,bottom-.135,z],.093,warm?0xdb9767:0x487780,'pole')
  }
  // Cap beams mark each bank. Test their entire transverse width against
  // the swept road; Cheongdam in particular crosses the path very obliquely.
  for(const side of [-1,1]){
    const along=Math.sin(c.a)*ctx.route.sample(c.s,true).dx-Math.cos(c.a)*ctx.route.sample(c.s,true).dn
    const run=side*clamp(15.48/Math.abs(along),13,length*.43)
    const cols=p.twin?4:3
    for(let j=0;j<cols;j++){
      const d=((j+.5)/cols-.5)*width
      const x=c.x+c.nz*run+c.nx*d,z=c.z-c.nx*run+c.nz*d
      if(index.nearest(x,z,10.71))continue
      const topY=Math.abs(d)<8&&p.drop?lower-.179:p.truss?lower-.16:bottom-.64
      const near=index.nearest(x,z,41)
      if(near){
        const q=ctx.route.sample(near.s,true)
        const lane=(x-q.x)*q.dn+(z-q.z)*q.dx
        for(const h of [.27,.56,.86])ctx.penumbra.piers.push({s:near.s,lane,height:(topY-q.y)*h,radius:1.89})
      }
      const ground=Math.min(ctx.terrain.raw(x,z)-10,topY-25)
      const h=topY-ground
      b.box(run,ground+h*.5,d,2.18,h,2.05,stone)
      b.box(run,topY-.34,d,3.15,.821,3.67,0xc0bdb4)
      for(let i=1;i<5;i++)b.box(run,topY-i*2.27,d,2.21,.072,2.08,0xa7a598)
      const wall=run-side*1.109
      b.box(wall,topY-3.64,d,.137,.259,2.11,paint)
      b.line([wall,topY-.12,d+.97],[wall,ground,d+.97],.118,metal,'pole')
    }
  }
}

function lamps(b,c,route){
  const {warm,lower}=c
  for(let u=Math.ceil(c.start/11)*11;u<c.finish;u+=11){
    const r=route.sample(u,true)
    const lampY=Math.max(r.y+4.43,lower-1.274)
    for(const side of [-1,1]){
      const [x,,z]=at(r,side*2.18)
      // Two light strips per mounting, coloured from the bridge palette.
      b.root(x,lampY,z,r.yaw)
      b.box(0,.52,0,.052,1.08,.059,metal)
      b.box(0,0,0,.491,.141,2.389,ink)
      for(const s of [-1,1])b.box(s*.107,-.082,0,.157,.041,2.251,warm?0xffdab0:0xfff3d3)
    }
  }
}

export function bridgeBoards(b,ctx,from,to,high,active,obstacles=[]){
  for(const c of ctx.primary){
    if(c.item.name==='성수대교'){
      if(c.finish>=from&&c.s-43<to)seongsuStructure(b,c,ctx,high,active,obstacles)
      continue
    }
    if(c.finish<from||c.start>=to)continue
    structure(b,c,ctx,high)
    lamps(b,c,ctx.route)
    const r=ctx.route.sample(c.start+1.5,true)
    const y=clamp(c.lower-r.y-1.671,4.44,7.73)
    const w=c.item.name.length>5?5.82:5.02,h=.99
    b.root(r.x,r.y+y,r.z,r.yaw)
    b.box(0,0,0,w+.142,h+.116,.129,ink)
    for(const side of [-1,1]){
      const post=Math.max(.1,c.lower-r.y-y-.31)
      b.box(1.89*side,post*.5+.39,0,.091,post,.082,metal)
    }
    active.push({s:r.s,name:c.item.name,x:r.x-r.dx*.077,y:r.y+y,z:r.z+r.dn*.077,yaw:r.yaw,w,h,tint:c.profile.paint})
  }
}

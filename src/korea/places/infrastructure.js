// SPDX-License-Identifier: MIT
import {hash,clamp} from '../../route.js'
import {at} from './station.js'
import {waterSide} from './roadside.js'

const paint=0xebece4,shade=0xcad2ce,galvanic=0x9ba8ae
const charcoal=0x313d42,amber=0xfdb73f,white=0xffe7bb
const sides=[-1,1]

function bridgeLantern(b,side,near){
  const body=0xb8c8c7
  b.shape('taper',0,3.43,0,.17,6.87,.17,body)
  b.shape('taper',0,.472,0,.256,.926,.256,shade)
  b.line([0,6.12,0],[-side*.31,6.72,0],.109,body,'pole')
  b.line([-side*.31,6.72,0],[-side*1.039,7.12,0],.109,body,'pole')
  b.line([-side*1.039,7.12,0],[-side*2.38,7.208,0],.103,body,'pole')
  b.box(-side*2.5,7.197,0,.871,.106,.278,charcoal,0,0,-side*.058)
  b.box(-side*2.51,7.112,0,.77,.069,.237,white,0,0,-side*.058)
  if(!near)return
  b.box(-side*.092,1.86,0,.025,.249,.129,0x415d66)
  b.shape('pole',0,.93,0,.276,.075,.276,galvanic)
  b.shape('pole',0,5.71,0,.179,.199,.179,galvanic)
  for(const t of sides)b.box(t*.169,.035,0,.042,.07,.26,galvanic)
}

// Work in map metres from the start of the mapped bridge. Without this
// the post pattern drifts as new road chunks are uploaded every few metres.
function railing(b,ctx,from,to,station,high,obstacles){
  const {spans,route,index}=ctx
  for(const [type,a,end] of spans){
    if(type!=='bridge'||end<from||a>to||end-a<.4)continue
    const n=Math.ceil((end-a)/3.28),step=(end-a)/n
    const railDeck=ctx.river.rail?.s>=a-18&&ctx.river.rail?.s<=end+18
    const finish=railDeck?0x273334:paint
    const handle=railDeck?0x885237:paint
    const primer=railDeck?0x394346:shade
    const first=Math.max(0,Math.floor((from-a)/step))
    const last=Math.min(n-1,Math.ceil((to-a)/step))
    for(let i=first;i<=last;i++){
      const u=a+i*step
      if(index.on('tunnel',u))continue
      const r=route.sample(u,true),q=route.sample(u+step,true)
      const near=Math.abs(u-station)<(high?104:56)
      const mid=Math.abs(u-station)<(high?226:112)
      const twin=end-a>27
      for(const side of sides){
        const lane=6.92*side
        const [x,y,z]=at(r,lane,.139)
        const [ex,,ez]=at(q,lane)
        if(index.nearOther(x,z,u,9.21)||index.nearOther(ex,ez,q.s,9.21))continue
        b.root(0,0,0)
        const rail=(d,h,w,c=paint,k='cube')=>b.line(at(r,d*side,h),at(q,d*side,h),w,c,k)
        rail(6.92,1.365,.111,handle,near?'pole':'cube')
        rail(6.92,.331,.097,primer)
        if(mid)rail(6.92,1.147,.069,finish)
        b.root(x,y,z,r.yaw)
        b.box(0,.61,0,.124,1.22,.157,finish)
        if(near){
          b.box(0,.032,0,.208,.072,.324,galvanic)
          b.box(0,1.09,0,.143,.083,.187,primer)
        }
        if(i%8===0)bridgeLantern(b,side,near)
        const nBars=near?10:mid?4:2
        for(let j=1;j<=nBars;j++){
          const t=u+step*j/(nBars+1)
          const e=route.sample(t,true)
          b.root(...at(e,lane,.722),e.yaw)
          b.box(0,0,0,.04,.815,.043,primer)
        }
        if(i===n-1){
          b.root(...at(q,lane,.139),q.yaw)
          b.box(0,.61,0,.124,1.22,.157,finish)
        }
        if(!twin||Math.abs(r.curvature)>.058)continue
        // Inside separator sits on the kerb. Its centre stays between the
        // 3.48 m carriageway and 3.73 m start of the pedestrian tiles.
        const d=3.604
        const [sx,,sz]=at(r,side*d)
        const [dx,,dz]=at(q,side*d)
        if(index.nearOther(sx,sz,u,8.512)||index.nearOther(dx,dz,q.s,8.512))continue
        // The blue/white windbreak replaces the inner railing at the
        // estuary. Keep its clearance record even where it covers a post.
        const [bx,by,bz]=at(r,side*d,.15)
        obstacles.push({x:bx,y:by,z:bz,radius:.083,s:u,lane:side*d})
        if(side===1&&ctx.region==='cross'&&ctx.doc.info.n===27&&a>27000&&end-a>660&&
            u>=a+8&&u<end-12)continue
        b.root(0,0,0)
        rail(d,.953,.085,handle,near?'pole':'cube')
        rail(d,.556,.062,primer)
        b.root(...at(r,side*d,.149),r.yaw)
        b.box(0,.413,0,.091,.827,.097,finish)
        if(near){
          b.box(0,.031,0,.158,.062,.184,galvanic)
          b.box(0,.718,.053,.083,.118,.021,i%3===0?amber:paint)
        }
        if(i===n-1){
          b.root(...at(q,side*d,.15),q.yaw)
          b.box(0,.411,0,.094,.823,.094,finish)
        }
      }
    }
  }
}

function pole(b,side,seed,near){
  b.shape('taper',0,4.64,0,.308,10.23,.308,0xb1ada1)
  for(let j=0;j<5;j++)b.shape('pole',0,.33+j*.28,0,.339,.285,.339,j%2?charcoal:0xf6b542)
  b.box(0,9.365,0,1.862,.094,.114,galvanic)
  b.line([0,8.733,0],[.761,9.365,0],.052,galvanic,'pole')
  b.line([0,8.733,0],[-.761,9.365,0],.052,galvanic,'pole')
  for(const a of [-.751,0,.751]){
    b.shape('pole',a,9.551,0,.071,.27,.071,shade)
    if(near)for(let j=0;j<3;j++)b.shape('pole',a,9.561+j*.041,0,.129,.025,.129,0x628f83)
  }
  if(hash(seed)>.64){
    b.shape('rod',side*.396,8.011,0,.54,.749,.54,0x9aa9a5)
    b.box(side*.245,7.66,0,.622,.13,.13,galvanic)
  }
  if(near){
    b.box(-side*.138,2.41,0,.059,.356,.167,0xf4efdf)
    b.box(-side*.177,2.51,0,.033,.062,.163,0x345a92)
  }
}

// Shallow catenaries between real attachment points. One row on rural
// roads leaves the river or sea side open. No wire crosses a mapped tunnel.
function overhead(b,ctx,from,to,station,high){
  if(ctx.urban||ctx.han)return
  const {route,index,terrain}=ctx
  const side=ctx.coast?(ctx.region==='jeju'?1:-1):ctx.climb?-1:1
  const spacing=ctx.climb?28:39
  let prev=null
  for(let j=Math.floor(from/spacing);j*spacing<to+spacing;j++){
    const seed=j*249+721
    const s=j*spacing+hash(seed)*3.12
    if(s>route.length||index.on('tunnel',s,11)||index.on('bridge',s,4)){
      prev=null
      continue
    }
    const row=ctx.roadside.read(s)
    const land=ctx.roadside.cover(s,side)
    if(waterSide(land)||land==='sand'||row.type==='path'||
      land==='forest'&&hash(Math.floor(s/254))<.68){
      prev=null
      continue
    }
    const r=route.sample(s,true)
    const d=side*(8.63+hash(seed+7)*.987)
    const [x,y,z]=at(r,d,-.13)
    if(index.nearest(x,z,7.64)||terrain.shore.kind(x,z)){
      prev=null
      continue
    }
    const near=high&&Math.abs(s-station)<124
    b.root(x,y,z,r.yaw)
    pole(b,side,seed,near)
    if(prev){
      const dr=Math.hypot(r.dx-prev.r.dx,r.dn-prev.r.dn)
      const mid=(s+prev.s)*.5
      const m=route.sample(mid,true)
      const dy=.5*(y+prev.y)-m.y
      // An overhead wire can run under a road on a different leg.
      // Inspect every nearby height, not just the closest centreline.
      let clear=dr<1.152&&dy>-1.75&&!index.on('tunnel',mid,spacing*.43)
      for(let k=0;clear&&k<=12;k++){
        const t=k/12
        const px=prev.x+(x-prev.x)*t,pz=prev.z+(z-prev.z)*t
        const py=prev.y+(y-prev.y)*t+9.676
        if(index.occupied(px,py,pz,9.52,1.15,6.27))clear=false
      }
      if(clear){
        b.root(0,0,0)
        const wires=high?[-.751,0,.751]:[-.751,.751]
        for(const a of wires){
          const ax=prev.x+prev.r.dn*a,az=prev.z+prev.r.dx*a
          const bx=x+r.dn*a,bz=z+r.dx*a
          const scale=clamp(Math.hypot(ax-bx,az-bz)/36,.54,1.37)
          const sag=scale*(.641+hash(seed+57)*.324+.069*a)
          const n=near?8:4
          let start=[ax,prev.y+9.676,az]
          for(let k=1;k<=n;k++){
            const t=k/n
            const p=[ax+(bx-ax)*t,prev.y+(y-prev.y)*t+9.676-sag*4*t*(1-t),az+(bz-az)*t]
            b.line(start,p,near?.022:.037,charcoal,'cube')
            start=p
          }
        }
      }
    }
    prev={s,r,x,y,z}
  }
}
export function facilities(b,ctx,from,to,station,high,obstacles){
  railing(b,ctx,from,to,station,high,obstacles)
  overhead(b,ctx,from,to,station,high)
}

// SPDX-License-Identifier: MIT
// Small, station-locked details from the Incheon to Busan POV study.
// The curb occupies 3.48..3.73 m. Sidewalk centre lines stay at ±4.25.
// All pieces use the street instance buffers and share their rebuild clock.
import {hash} from '../../route.js'
import {at} from './station.js'
import {overheads} from './cross-section.js'

const iron=0x384143,blue=0x2a647c,cedar=0x704738
const zinc=0x98a5a4,white=0xe9e7db,green=0x486959
const sides=[-1,1],edge=3.608
const arc=Array.from({length:11},(_,i)=>{
  const t=i*Math.PI/10
  return [edge*Math.cos(t),2.046+2.762*Math.sin(t),0]
})

function pergola(b,r,q,near,planted){
  b.root(r.x,r.y,r.z,r.yaw,r.pitch,r.bank)
  const metal=planted?0x474c3b:iron
  for(const side of sides)b.box(side*edge,1.05,0,.069,2.082,.067,metal)
  const stride=near?1:2
  for(let j=0;j<10;j+=stride)b.line(arc[j],arc[j+stride],.057,metal,'cube')
  b.root(0,0,0)
  for(const i of near?[1,3,5,7,9]:[1,5,9]){
    const [x,h]=arc[i]
    b.line(at(r,x,h),at(q,x,h),.042,metal,'cube')
  }
  if(!planted)return
  // Fine runners support the cut-out foliage on the outside of each rib.
  for(const side of sides){
    const x=side*edge
    for(const h of [.46,1.02,1.63])b.line(at(r,x,h),at(q,x,h),.024,metal,'cube')
    if(near){
      b.line(at(r,x,.09),at(q,x,2.056),.022,green,'cube')
      b.line(at(r,x,2.056),at(q,x,.09),.023,green,'cube')
    }
  }
}

function railSpan(b,r,q,i,near){
  // A through truss on the former rail alignment. The bottom chord sits
  // over the existing kerb separator. The diagonal alternates by bay.
  b.root(0,0,0)
  for(const side of sides){
    const x=side*edge
    const low=at(r,x,1.04),top=at(r,x,5.64)
    b.line(low,top,.155,iron,'cube')
    b.line(top,at(q,x,5.64),.241,iron,'cube')
    b.line(i%2?low:top,at(q,x,i%2?5.64:1.04),.176,iron,'cube')
    b.line(top,at(q,-x,5.64),.102,iron,'cube')
    if(near){
      b.root(...top,r.yaw)
      b.box(0,-.13,0,.188,.684,.54,0x4d524b)
      b.box(0,-.25,.281,.092,.127,.021,zinc)
      b.root(0,0,0)
    }
  }
  b.line(at(r,-edge,5.64),at(r,edge,5.64),.199,iron,'cube')
}

function post(b,r,d,hue,near){
  b.root(...at(r,d),r.yaw)
  b.box(0,.59,0,.105,1.14,.095,hue)
  if(near){
    b.box(0,.188,0,.165,.121,.148,iron)
    b.box(0,.94,.055,.082,.133,.019,0xe1b14f)
  }
}

function handrail(b,r,q,d,hue,near,lower=true){
  post(b,r,d,hue,near)
  b.root(0,0,0)
  b.line(at(r,d,1.167),at(q,d,1.167),.096,hue,'cube')
  if(lower)b.line(at(r,d,.561),at(q,d,.561),.057,hue,'cube')
  if(near)b.line(at(r,d,.862),at(q,d,.862),.049,hue,'cube')
}

// The Busan approach is identifiable by the alternating white and blue
// fins to the right. Never close the open, river-facing left railing.
function estuary(b,route,r,q,near){
  const n=near?8:4
  b.root(0,0,0)
  b.line(at(r,edge,2.72),at(q,edge,2.72),.113,zinc,'cube')
  for(let i=0;i<n;i++){
    const t=r.s+(q.s-r.s)*(i+.5)/n,v=route.sample(t)
    const split=1.56+.71*Math.cos((t-27257)*.263)
    const flip=(t-27257)%48>=24
    b.root(...at(v,edge),v.yaw)
    const width=(q.s-r.s)/n-.061
    b.box(0,(split+.13)/2,0,.108,split-.13,width,flip?white:blue)
    b.box(0,(2.71+split)/2,0,.112,2.71-split,width,flip?blue:white)
    if(near)b.box(-.074,1.459,width*.5,.055,2.51,.052,white)
  }
}

function screen(b,r,q,d,near){
  const [x,y,z]=at(r,d),[u,v,w]=at(q,d)
  const length=Math.hypot(u-x,v-y,w-z)
  b.root((x+u)/2,(y+v)/2,(z+w)/2,Math.atan2(x-u,z-w),Math.asin((v-y)/length))
  const slab=(h,t,c,height)=>b.box(0,h,0,t,height,length+.016,c)
  slab(.81,.118,0xadafa8,1.48)
  slab(2.709,.071,0x919796,2.36)
  for(const h of [1.53,3.887])slab(h,.138,white,.113)
  if(near)for(const h of [.55,1.08,2.34,3.128])slab(h,.135,0x6a7175,.027)
  b.root(...at(r,d),r.yaw)
  b.box(0,1.986,0,.173,3.928,.131,zinc)
}

function meshFence(b,r,q,d,near,hue){
  b.root(...at(r,d),r.yaw)
  b.box(0,1.364,0,.093,2.711,.082,hue)
  b.line([0,2.71,0],[-Math.sign(d)*.187,2.96,0],.061,hue,'cube')
  b.root(0,0,0)
  b.line(at(r,d,2.713),at(q,d,2.713),.044,hue,'cube')
  b.line(at(r,d,.331),at(q,d,.331),.078,zinc,'cube')
  for(const h of near?[.615,.923,1.25,1.59,1.937,2.311]:[.94,1.71,2.31])
    b.line(at(r,d,h),at(q,d,h),.021,green,'cube')
}

// Reuse the game's cut-out leaves. Height and colour follow each root,
// independently of the furniture page boundaries or the user's frame rate.
export function crossPlantings(ctx,s,high,plant){
  const {route,index}=ctx,n=route.info.n
  const low=Math.max(0,s-(high?58:40)),highEnd=Math.min(route.length,s+(high?124:89))
  for(const [a,z,d,kind] of reaches[n]??[]){
    if(kind!=='hedge'||z<=low||a>=highEnd)continue
    for(let m=2*Math.ceil(Math.max(a,low)/2);m<Math.min(z,highEnd);m+=2){
      if(index.on('bridge',m,3)||index.on('tunnel',m,3)||ctx.crossings.some(c=>m>c.start-5&&m<c.finish+4))continue
      const r=route.sample(m)
      if(Math.abs(r.curvature)>.036)continue
      for(const side of sides){
        if(d!==0&&d!==side||!clear(index,r,side*edge))continue
        for(let i=0;i<2;i++){
          const key=m*89+i*31+side*7
          const point=i?route.sample(m+1):r
          plant(at(point,side*edge,.016),point.yaw,0,.55,.76+.31*hash(key),1.98,key,false,m+i)
        }
      }
    }
  }
  if(n!==1)return
  for(const [a,z] of overheads(route)){
    if(z<=low||a>=highEnd)continue
    for(let m=Math.max(a,Math.floor(low));m<Math.min(z,highEnd);m++){
      const r=route.sample(m)
      for(const side of sides){
        const seed=251*m+13*side
        // Soft clumps at the base, then sparse tendrils following the
        // wires. Keep the central skylight and most of the ironwork clear.
        const thick=.48+.23*Math.sin(.37*m+2*side)+.19*Math.sin(.92*m+side)+.11*hash(seed)
        const height=.67+1.72*thick+.48*hash(seed+52)
        const turn=r.yaw+.71*(hash(seed+37)-.5)
        const lean=side*(hash(seed+11)-.36)
        plant(at(r,side*edge,.046),turn,lean*.15,.76,height,1.72,seed+293,false,m)
        plant(at(r,side*edge,.13),turn,-lean*.24,.92,height+.71,1.86,seed+58,true,m)
        if(hash(seed+18)>.24+thick)continue
        for(let i=0;i<(thick>.63?3:2);i++){
          const key=seed+i*71
          const t=i===0?0:.27*i+.38*hash(key+19)
          const x=side*edge*Math.cos(t)
          const y=i===0?.82+.61*thick:1.83+2.762*Math.sin(t)
          plant(at(r,x,y),turn+.54*hash(key+34),side*t+lean*.48,
            .95+.4*hash(key+91),1.22+hash(key+14)*.73,1.95,key,true,m)
        }
      }
    }
  }
}

// [start, end, side, detail] in stage metres. Side zero means both.
// Where there is already a mapped bridge we keep its separator and only
// add the superstructure. Never string rails through a crossing or tunnel.
export const reaches={
  1:[[46,292,1,'hedge'],[380,1652,1,'timber'],[463,562,-1,'timber'],
     [721,862,-1,'screen'],[1830,2050,1,'screen'],[9380,10330,1,'mesh'],
     [18630,19345,1,'mesh']],
  2:[[236,2048,1,'hedge'],[4590,6310,-1,'timber'],[7670,8750,-1,'rail']],
  4:[[3635,5280,-1,'timber'],[12320,13230,1,'hedge']],
  5:[[1820,4018,1,'rail'],[4420,5610,1,'timber']],
  6:[[255,1300,-1,'rail'],[3120,4018,0,'rail'],[5310,5970,1,'mesh'],[17630,18760,1,'timber']],
  7:[[2450,5810,1,'timber'],[6350,7400,0,'timber'],[12530,13670,-1,'timber']],
  8:[[2950,4490,-1,'timber'],[9000,10080,1,'rail']],
  9:[[1330,3980,-1,'timber'],[7000,8680,1,'hedge']],
  10:[[844,1700,-1,'timber'],[7180,8080,1,'timber'],[18450,20880,-1,'timber']],
  11:[[8620,9550,-1,'timber'],[14220,15200,1,'mesh']],
  12:[[5180,5730,1,'hedge'],[8840,10752,1,'guard'],[17500,19220,-1,'guard']],
  13:[[5200,6370,1,'timber'],[13140,17522,1,'timber'],[14505,16240,-1,'mesh']],
  14:[[102,3020,1,'mesh'],[1590,3420,-1,'timber']],
  15:[[7204,9012,-1,'rail'],[13321,15600,1,'mesh'],[19600,20530,-1,'timber']],
  16:[[228,1852,1,'mesh'],[4700,5870,0,'timber']],
  17:[[8130,9532,0,'timber'],[9580,10640,-1,'guard']],
  18:[[7520,7980,0,'rail'],[13120,14040,1,'rail']],
  19:[[1520,3150,1,'hedge'],[17250,20200,1,'mesh'],[23030,25270,1,'rail']],
  20:[[11320,13840,0,'rail'],[15040,16480,0,'rail'],[24110,25230,0,'rail']],
  21:[[1300,2090,1,'rail'],[8000,8790,1,'hedge']],
  22:[[5420,7390,1,'rail'],[11220,11822,-1,'rail'],[22800,23620,1,'timber']],
  23:[[8120,10200,1,'mesh'],[10980,13690,0,'rail'],[24520,27160,1,'mesh']],
  24:[[2740,3690,-1,'guard'],[6450,8870,1,'mesh']],
  25:[[5900,6840,-1,'guard'],[8690,9440,0,'rail']],
  26:[[16970,18120,1,'mesh'],[23600,25060,1,'timber'],[28600,29560,0,'rail']],
  27:[[550,3560,-1,'hedge'],[7490,8730,1,'timber'],[13000,16600,-1,'hedge'],
      [19350,22920,0,'hedge'],[24460,27170,-1,'hedge'],[24900,26280,1,'hedge']]
}

function clear(index,r,d){
  const [x,,z]=at(r,d)
  return !index.nearOther(x,z,r.s,7.52)
}

export function southbound(b,ctx,from,to,s,high){
  const {route,index,doc}=ctx
  const n=doc.info.n
  if(n===3)return
  // Anchor every bay at the same station regardless of camera, direction
  // of travel, frame rate or which 36 m furniture block is active.
  const near=high?119:72
  const lo=Math.max(from,s-(high?98:86)),hi=Math.min(to,s+(high?238:190))
  for(const [a,z] of overheads(route)){
    if(z<lo||a>hi)continue
    const stride=n===6?9:4
    for(let i=Math.max(0,Math.floor((lo-a)/stride));a+i*stride<Math.min(z,hi);i++){
      const m=a+i*stride,r=route.sample(m),q=route.sample(m+stride)
      if(!clear(index,r,edge)||!clear(index,r,-edge))continue
      const detail=Math.abs(m-s)<near
      if(n===6)railSpan(b,r,q,i,detail)
      else pergola(b,r,q,detail,n===1)
    }
  }
  if(n===27){
    const span=ctx.spans.find(([kind,a,z])=>kind==='bridge'&&a>27000&&z-a>660)
    if(span){
      const a=span[1]+8,z=span[2]-12
      for(let m=a+4*Math.max(0,Math.floor((lo-a)/4));m<Math.min(z,hi);m+=4){
        const r=route.sample(m),q=route.sample(Math.min(z,m+4))
        if(clear(index,r,edge))estuary(b,route,r,q,Math.abs(m-s)<near)
      }
    }
  }
  for(const [a,z,direction,kind] of reaches[n]??[]){
    if(kind==='hedge'||z<lo||a>hi)continue
    for(let m=4*Math.ceil(Math.max(a,lo)/4);m<Math.min(z,hi)-3;m+=4){
      if(index.on('tunnel',m+2,4)||index.on('bridge',m+2,4)||
          ctx.crossings.some(c=>m>c.start-6&&m<c.finish+4))continue
      const r=route.sample(m),q=route.sample(m+4)
      if(Math.max(Math.abs(q.curvature),Math.abs(r.curvature))>.043)continue
      const detail=Math.abs(m-s)<near
      for(const side of sides){
        if(direction!==0&&direction!==side)continue
        if(ctx.cuts?.kind(m,side)===kind)continue
        const d=side*edge
        if(!clear(index,r,d)||!clear(index,q,d))continue
        if(kind==='screen')screen(b,r,q,d,detail)
        else if(kind==='mesh')meshFence(b,r,q,d,detail,n===14||n===23?zinc:green)
        else handrail(b,r,q,d,kind==='timber'?cedar:kind==='guard'?zinc:iron,detail,kind!=='guard')
      }
    }
  }
}

// SPDX-License-Identifier: MIT
// Incheon–Busan furnishings. Each object stands in the same station frame
// as the wheels. Landmarks here are authored interpretations, never photos.
import {hash,TAU} from '../../route.js'
import {at,extend} from './station.js'
import {southbound} from './cross-details.js'
import {footLevel,waterSide} from './roadside.js'
import {roadLevel} from './corridor.js'

const crimson=0xcf3329,wine=0x812c2b,scarlet=0xe44735,glass=0x334d56,white=0xfaf3df
const steel=0x879597,coal=0x344249,copper=0x9c6342,timber=0x654939,stone=0xb4b6b3
const blue=0x126583,orange=0xe39439
const sides=[-1,1]

// Keep walker lanes (±4.25 m) and the racing strip clear. Where the
// split falls on a bridge, use the first landing on the next map instead.
// Survey coordinates, splits, brake physics and lap times never move.
export function booths(ctx){
  if(ctx.region!=='cross')return []
  const {route,doc,index}=ctx
  const n=doc.info.n
  const stations=[]
  const names=doc.info.title.split(' → ')
  function choose(first){
    const prefer=n===5?1:n===27?-1:1
    for(let i=0;i<110;i++){
      const s=first?19+i:route.length-(n===27?39:26)-i
      if(index.on('tunnel',s,6)||index.on('bridge',s,4)||ctx.crossings.some(c=>s>=c.start-5&&s<=c.finish+5))continue
      const r=route.sample(s,true,true)
      if(Math.abs(r.curvature)>.044||Math.abs(r.dy)>.073)continue
      for(const side of [prefer,-prefer]){
        const lane=side*5.91
        const [x,y,z]=at(r,lane,footLevel(r,lane))
        if(index.nearOther(x,z,s,8.33)||s%34===0||s%43===0)continue
        const q=route.sample(s+4,true,true),[u,,v]=at(q,lane)
        if(index.nearOther(u,v,s+4,8.56)||index.on('bridge',s+4,2))continue
        stations.push({x,y,z,s,lane,radius:.938,side,yaw:r.yaw-.21*side,
          name:names[first?0:1],n:first?n-1:n})
        return
      }
    }
  }
  // Yeoju weir (08) and Yangsan (26) have no land before the map ends.
  if(n===1||n===9||n===27)choose(true)
  if(n!==8&&n!==26)choose(false)
  return stations
}
function kiosk(b,p,detail){
  const {x,y,z,yaw}=p
  b.root(x,y,z,yaw)
  b.box(0,-.022,0,1.551,.167,1.58,stone)
  b.box(0,.198,0,1.185,.32,1.224,wine)
  b.box(0,1.037,0,1.088,1.507,1.153,glass)
  b.box(0,1.997,0,1.22,.432,1.247,crimson)
  b.box(0,2.227,0,1.324,.106,1.331,wine)
  for(let j=0;j<5;j++)b.box(0,2.288+j*.036,0,1.26-j*.146,.058,1.29-j*.143,j%2?crimson:scarlet)
  for(const side of sides){
    for(const t of sides)b.box(side*.549,1.071,t*.565,.093,1.673,.098,scarlet)
    for(const h of [.356,.973,1.793,2.128]){
      b.box(0,h,side*.592,1.185,.065,.062,crimson)
      b.box(side*.566,h,0,.061,.065,1.201,crimson)
    }
    if(detail){
      for(const t of sides)b.box(side*.187,1.066,t*.594,.039,1.493,.06,crimson)
      b.box(side*.573,1.044,0,.041,1.487,.041,crimson)
      b.box(side*.58,.946,0,.037,.17,.443,white)
      b.box(0,1.34,side*.596,1.143,.038,.042,crimson)
    }
  }
  b.box(-.228,.739,.621,.503,.731,.062,white)
  b.box(-.23,.96,.658,.458,.147,.023,blue)
  b.box(.447,1.017,.647,.045,.224,.088,steel)
  b.box(0,2.301,0,.326,.289,.327,crimson)
  if(detail){
    for(let i=0;i<4;i++)b.box(-.231,.823-i*.094,.659,.431,.019,.013,steel)
    b.box(0,.883,.681,.874,.055,.218,wine)
    b.box(.201,.962,.69,.137,.111,.109,crimson)
  }
}

// Parallel remnants of the old Jungang line stand beyond the shared path.
// Both rails follow the surveyed bends and grade rather than one long chord.
function sleepers(b,ctx,from,to,s,high){
  const {route,index,doc}=ctx
  const n=doc.info.n
  const start=n===5?route.length-179:0,end=n===5?route.length:238
  const a=Math.max(start,from),z=Math.min(to,end)
  for(let m=Math.ceil(a/4)*4;m<z;m+=4){
    const r=route.sample(m,true,true),q=extend(route,m+4)
    const [x,,u]=at(r,-9.5)
    if(index.nearest(x,u,7.94)||ctx.terrain.shore.kind(x,u))continue
    const centre=-9.5
    const point=(t,d,h)=>at(t,d,h+(d+7.03)*.03)
    const mid=extend(route,m+2)
    b.root(...point(mid,centre,-.125),mid.yaw,mid.pitch,mid.bank)
    b.box(0,0,0,3.36,.271,4.169,0x89827a)
    b.root(0,0,0)
    for(const side of sides){
      const d=centre+.718*side
      b.line(point(r,d,.161),point(q,d,.161),.127,0x735141,'cube',.112)
      if(high)b.line(point(r,d,.237),point(q,d,.237),.037,steel,'cube',.105)
    }
    const detailed=high&&Math.abs(m-s)<84
    for(let k=0;k<(detailed?6:3);k++){
      const t=extend(route,m+k*4/(detailed?6:3))
      b.root(...point(t,centre,.058),t.yaw,t.pitch,t.bank)
      b.box(0,0,0,2.481,.126,.232,k%2?timber:0x51443d)
    }
  }
  const anchor=n===5?end-31:0
  if(n!==5||anchor<from||anchor>=to)return
  const r=route.sample(anchor,true,true)
  const [x,,u]=at(r,-15.91)
  if(index.nearest(x,u,11.06)||ctx.terrain.shore.kind(x,u))return
  b.root(x,roadLevel(ctx,x,u),u,r.yaw+Math.PI*.5)
  b.box(0,-.156,0,28.15,.784,7.511,0x94908a)
  b.box(0,1.781,0,12.705,3.18,5.324,0xe8dbc3)
  b.box(0,.542,0,12.787,.676,5.418,0x9d694f)
  for(let i=-3;i<=3;i++){
    const x=i*1.78
    b.box(x,i?1.932:1.494,2.682,1.461,i?1.591:2.491,.142,timber)
    b.box(x,i?1.947:1.522,2.764,1.284,i?1.416:2.317,.043,glass)
    b.box(x,i?1.924:1.502,2.797,.076,i?1.449:2.353,.051,0xf0daba)
    b.box(x,2.356,2.79,1.286,.065,.042,0xe7d4b3)
    b.box(x,3.18,2.989,.078,.163,1.857,0x806048)
  }
  for(const side of sides){
    b.box(0,3.706,side*1.92,14.279,.213,4.102,0x405a5e,0,.307*side)
    for(let j=-15;j<=15;j++)b.box(j*.45,3.803,side*1.924,.052,.074,4.131,0x516d6e,0,.307*side)
  }
  b.box(0,4.371,0,14.326,.149,.238,coal)
  for(let k=-2;k<=2;k++)b.box(k*3.06,1.639,3.627,.129,2.998,.14,timber)
  b.box(0,2.895,3.693,2.59,.403,.089,0x215c69)
}

function blooms(b,ctx,from,to,s,high){
  const reach=high?91:60
  const {route,index}=ctx
  for(let m=Math.ceil(Math.max(from,s-reach)/3)*3;m<Math.min(to,s+reach+24);m+=3){
    if(index.on('bridge',m,4)||index.on('tunnel',m,7))continue
    const r=route.sample(m,true,true)
    for(const t of sides){
      const zone=Math.sin(.022*m+2*t)+Math.sin(.011*m+t)
      if(zone<-.19&&Math.abs(m-2060)>76)continue
      const [x,y,z]=at(r,t*(7.67+.319*hash(m)),.013)
      if(index.nearest(x,z,7.23)||ctx.terrain.shore.kind(x,z))continue
      b.root(x,y,z,r.yaw,r.pitch,r.bank)
      const count=high&&Math.abs(s-m)<46?10:4
      for(let j=0;j<count;j++){
        const seed=(m+17*t)*67+j*31,k=hash(seed)
        const side=t*(hash(seed+21)*1.41-.31)
        const z=3*(hash(seed+11)-.5)
        const h=.343+.307*k
        const w=.62+hash(seed+3)*.872
        b.shape('leaf',side,h*.311,z,w,h*1.17,w,hash(seed+4)>.54?0x7c8c36:0x8f9b41,k*TAU)
        const tone=k>.56?0xf8cc42:k>.24?0xf4b828:0xe59c27
        if(count>4){
          for(let i=0;i<4;i++)b.shape('leaf',side+.212*Math.cos(i*2),h+.087*hash(seed+i),z+.236*Math.sin(i*2),
            .185,.108,.237,tone,i+k)
        }else b.shape('leaf',side,h*.94,z,.668,.141,.675,tone,TAU*k)
      }
    }
  }
}

// Low square loop sections and a dark handrail on exposed levees. Avoid
// adding a second barrier over the mapped crossings and bridge furniture.
function levee(b,ctx,from,to,s,high){
  const {route,index,roadside}=ctx
  const n=route.info.n
  for(let m=Math.ceil(from/4)*4;m<to;m+=4){
    if(index.on('bridge',m,4)||index.on('tunnel',m,6))continue
    const r=route.sample(m,true,true)
    const edge=waterSide(roadside.cover(m,1))?1:waterSide(roadside.cover(m,-1))?-1:0
    if(!edge&&(n!==18||Math.abs(m-4740)>371))continue
    const side=edge||-1,lane=side*6.905
    const [x,,z]=at(r,lane)
    if(index.nearOther(x,z,m,7.58))continue
    const q=extend(route,m+4)
    const stain=n>=20?0x504337:0x353f40
    b.root(0,0,0)
    for(const h of [.428,.819,1.315]){
      b.line(at(r,lane,h),at(q,lane,h),h>1?.101:.047,h>1?stain:coal,'cube')
    }
    for(let k=0;k<(high&&Math.abs(m-s)<80?2:1);k++){
      const p=k?extend(route,m+2):r
      b.root(...at(p,lane),p.yaw)
      b.box(0,.688,0,.119,1.36,.115,stain)
      b.box(0,1.369,0,.155,.052,.149,steel)
      if(m%16===0)b.box(-side*.064,1.181,0,.018,.095,.082,white)
    }
  }
}

function bankClimb(b,ctx,from,to){
  const {route,index,doc}=ctx
  const pass=doc.info.n===23
  const min=pass?24225:5980,max=pass?26300:7830
  for(let s=Math.ceil(Math.max(from,min)/4)*4;s<Math.min(to,max);s+=4){
    if(index.on('bridge',s,4)||index.on('tunnel',s,6))continue
    const r=route.sample(s,true,true),q=extend(route,s+4),d=6.887
    const [x,,z]=at(r,d)
    if(index.nearOther(x,z,s,8.2))continue
    b.root(...at(r,d),r.yaw,r.pitch,r.bank)
    b.box(0,.414,-2,.223,1.088,4.109,0x8d8c80)
    b.box(0,.978,-2,.255,.116,4.117,stone)
    b.box(0,1.846,0,.091,1.668,.087,steel)
    for(let k=0;k<3;k++)b.box(0,1.184+.736*k,-2,.054,.049,4.122,steel)
    if(s%28===0){
      b.box(-.103,1.874,0,1.21,1.078,.094,coal)
      for(const side of sides)b.line([.172,1.874+.432*side,.064],[-.24,1.874,.064],.173,orange,'cube')
    }
    b.root(0,0,0)
    for(const side of sides)b.line(at(r,d,1.818+side*.72),at(q,d,1.818-side*.72),.023,steel,'cube')
  }
}

export function alongTraverse(b,ctx,from,to,s,high,blocked){
  const n=ctx.doc.info.n
  for(const p of ctx.booths){
    if(p.s<from||p.s>=to)continue
    kiosk(b,p,high&&Math.abs(s-p.s)<113)
    blocked.push(p)
  }
  if(n===5||n===6)sleepers(b,ctx,from,to,s,high)
  if(n>=6&&n<=11)blooms(b,ctx,from,to,s,high)
  if(n>=15&&n<=26)levee(b,ctx,from,to,s,high)
  if(n===23||n===24)bankClimb(b,ctx,from,to)
  southbound(b,ctx,from,to,s,high)
}

// The West Sea start has long, sparse silhouettes. Keep rotor motion on
// one group transform, not a fresh instance buffer or a second render pass.
export function windmill(base,rotor,ctx){
  const r=ctx.route.sample(188,true,true)
  const [x,,z]=at(r,-64)
  const h=roadLevel(ctx,x,z)
  base.root(x,h,z,r.yaw-.59)
  base.shape('taper',0,32,0,3.245,66,3.245,0xeeeae1)
  base.shape('taper',0,1.1,0,3.277,3.26,3.277,stone)
  base.box(0,65.39,-.907,2.874,2.671,6.321,0xe2e4e2)
  base.oval(0,65.37,2.55,2.67,2.672,3.61,0xf7f7ef)
  for(let i=0;i<3;i++){
    rotor.push(0,0,0,0,0,i*TAU/3)
    rotor.line([0,0,0],[.26,6,0],1.26,0xf1efe9,'cube',1.95)
    rotor.line([.26,6,0],[.006,16,.361],.75,0xeeeeee,'cube',1.47)
    rotor.line([.006,16,.361],[-.87,26,.447],.49,0xedece7,'cube',.94)
    rotor.line([-.87,26,.447],[-1.38,31,.902],.341,0xd95b45,'cube',.574)
    rotor.pop()
  }
  const yaw=r.yaw-.59
  return {x:x+Math.sin(yaw)*2.57,y:h+65.37,z:z+Math.cos(yaw)*2.57,yaw}
}

// The Arc is visible in the approach to the Gangjeong–Goryeong weir.
// These metre-scale coordinates are for a distant silhouette only. The
// stored paths and the player's station are never projected a second time.
export function arcSite(route){
  const [lon,lat]=route.origin
  const x=(128.46818-lon)*111300*Math.cos((35.83884+lat)*Math.PI/360)
  const z=(lat-35.83884)*110950
  return {x,z}
}
export function riverPavilion(b,ctx){
  const {x,z}=arcSite(ctx.route)
  const y=roadLevel(ctx,x,z)
  b.root(x,y,z,.69)
  b.oval(0,-.636,0,169,6,105,0x9dafa2)
  b.oval(0,4,0,67,20,34,0x445e65)
  const curve=(u,v)=>{
    const a=u*TAU,t=v**.78
    const length=27+29*Math.sin(t*2.102),width=12.32+12*Math.sin(t*1.98)
    const tip=Math.cos(a)
    return [length*tip,6.8+12.68*t+(tip*tip*7.36+tip*1.42)*t*t,width*Math.sin(a)]
  }
  b.patch('Nakdong · curved pavilion',48,12,curve,(u,v)=>
    v<.12?0x4a707b:v<.52?0x9daeb2:v>.928?0xe1e5e0:0xb6c9ce)
  b.patch('Nakdong · observation roof',48,3,(u,v)=>{
    const [x,h,z]=curve(u,1)
    return [x*v,19+(h-19)*v,z*v]
  },0x657a7e)
  for(let i=0;i<32;i++){
    b.line(curve(i/32,.28),curve(i/32,1),.32,0xf0f1ee,'cube')
    b.line(curve(i/32,1),curve((i+1)/32,1),.91,0xffffff,'cube')
  }
}

import * as T from 'three'
import {abs,max,clamp,mix,mod,hash,floor} from './route.js'
import {V} from './models.js'
import {Works,finish as M} from './coastV1Kit.js'
import {siteMaterial} from './coastV1Finish.js'
import {kerb,plaza,poles,steps,access} from './coastV1Street.js'
import {spanDesign,landmark,pier} from './coastV1Bridge.js'

export const bridgeMaterials=(art,light)=>siteMaterial(art,light)

// Find continuous, buildable sections using the actual route the rider
// follows. A new passage and a changed route seed may reveal new crossings.
const surveys=new WeakMap()
function survey(route,target,narrow){
  let best=null,score=Infinity
  for(const half of narrow?[36,24]:[108,76]){
    for(let shift=0;shift<=372;shift+=12)for(const dir of shift?[1,-1]:[1]){
      const centre=target+shift*dir
      let steep=0,weight=0,bend=0,prior,ok=true,count=0
      for(let j=-half;j<=half;j+=4){
        const r=route.sample(centre+j)
        const grade=Math.abs(r.dy)/Math.hypot(1,r.dx)
        if(grade>(narrow?.33:.239)||r.y<37||r.water>.001||
          (narrow?r.trail<.96:r.trail>.035)){ok=false;break}
        steep=max(steep,grade)
        if(prior)bend+=Math.abs(r.yaw-prior.yaw)
        weight+=grade;prior=r;count++
      }
      if(!ok)continue
      const cost=steep*.74+weight/count*.39+shift*.00118+bend*.019-half*.00218
      if(cost>=score)continue
      score=cost
      const tower=Math.round(half/3)
      const suspension=!narrow&&bend<3.65&&route.y(centre)>80
      best={centre,half,narrow,tower,suspension}
      if(!shift&&half>30)return best
    }
    if(best)return best
  }
  return best
}
export function spans(route,start,rows){
  let cache=surveys.get(route)
  if(!cache){cache=new Map();surveys.set(route,cache)}
  const found=[]
  for(const narrow of [false,true]){
    const period=narrow?1772:2420,origin=narrow?1733:845
    const target=origin+Math.round((start-origin)/period)*period
    if(Math.abs(start-target)>499+rows)continue
    const key=2*target+Number(narrow)
    if(!cache.has(key)){
      if(cache.size>18)cache.delete(cache.keys().next().value)
      const plan=survey(route,target,narrow)
      if(plan)spanDesign(plan,route)
      cache.set(key,plan)
    }
    const plan=cache.get(key)
    if(plan&&start+rows>=plan.centre-plan.half&&start<=plan.centre+plan.half)found.push(plan)
  }
  return found
}

const sides=[-1,1]
const cast=0xb7b5aa,iron=0x4d5454,steel=0x8d9191,black=0x24272a
const cedar=[0x977355,0x9a805f,0x957155,0xb79876,0x826950,0xb39a7c]
const sills=[0xdbceb4,0xc5b69c,0xb7ac9b,0xa4937b]

// Each board has two end faces, a cambered upper face and a true separation
// at the next plank. Corner positions interpolate the two surveyed rows.
// The existing trail continues underneath and receives the edge shadows.
function boards(m,a,b,start){
  const count=4
  const row=(t,k,h)=>{
    const x=mix(a.x,b.x,t),w=mix(a.width,b.width,t)
    const off=k*(w+.286)
    const y=mix(a.y+a.bank*off,b.y+b.bank*off,t)
    return V(x+off,y-.049*k*k+h,start-a.s-t)
  }
  for(let j=0;j<count;j++){
    const number=a.s*count+j
    const h=.017+.194*abs(a.bank-b.bank)+.005*hash(number*7)
    const u=(j+.016)/count,v=(j+.984)/count
    const board=mod(number,243)
    const color=cedar[floor(hash(131+number)*cedar.length)]
    const shade=.829+.248*hash(1827+number)
    for(let i=0;i<4;i++){
      const k=i*.5-1,l=k+.5
      const x=row(u,k,h),y=row(u,l,h),z=row(v,k,h),w=row(v,l,h)
      m.quad(x,y,z,w,color,M.plank,shade,k*1.519,board+.002,.7595,.996)
      m.quad(row(u,k,h-.096),row(u,l,h-.096),x,y,black,M.wood,.68)
      m.quad(z,w,row(v,k,h-.096),row(v,l,h-.096),black,M.wood,.67)
    }
  }
}

function trailRail(m,a,b,side,edge,ribbon){
  const old=mod(Math.round((a.s-1733)/1772),3)===1
  const wood=old?0x836348:0x8c6f52
  const A=(d,h)=>edge(a,d,h),B=(d,h)=>edge(b,d,h)
  const dark=0x5e5143
  ribbon(.136,.349,-.772,-.097,dark,M.wood)
  ribbon(.093,.276,-.083,.117,wood,M.wood)
  ribbon(.134,.356,.981,1.095,0xaa8d69,M.wood)
  ribbon(.157,.332,.861,.984,dark,M.wood)
  if(old)ribbon(.174,.282,.419,.524,wood,M.wood)
  for(const h of (old?[.246,.688]:[.288,.486,.686])){
    m.rod(A(.204,h),B(.204,h),.013,steel,M.wire,4)
  }
  if(a.s%2)return
  const first=m.pos.length,p=A(.267,.165),q=A(.267,.99)
  m.beam(A(.257,-.618),q,.171,.191,wood,M.wood)
  for(const h of [.095,.848])m.beam(A(.261,h),A(.261,h+.097),.196,.221,iron,M.steel)
  for(const h of [.257,.707])m.rod(A(.159,h),A(.118,h),.023,steel,M.steel,6)
  const sign=side===1?0xe9b36c:0xd3d0b9
  if(a.s%8===0){
    m.box(p.x,p.y+.488,p.z+.099,.087,.14,.024,black,M.steel)
    m.box(p.x,p.y+.493,p.z+.118,.066,.102,.016,sign,M.reflector)
  }
  m.beam(A(.261,.318),A(.166,-.267),.094,.053,iron,M.steel)
  m.fitPosts(first,a,p.z,side*(a.width+.244))
}

// Low rubber seal between two steel lips. It follows the same lateral
// crown as the running surface and stops short of the edge paint.
function expansion(m,a,b,start){
  const edge=t=>(k)=>{
    const w=mix(a.width,b.width,t),off=k*w
    const y=mix(a.y+a.bank*off,b.y+b.bank*off,t)
    return V(mix(a.x,b.x,t)+off,y-.053*k*k+.014,start-a.s-t)
  }
  const front=edge(.247),end=edge(.381)
  const cross=[-.984,-.926,-.65,-.21,0,.21,.65,.926,.984]
  for(let j=1;j<cross.length;j++){
    const x=cross[j-1],y=cross[j]
    m.quad(front(x),front(y),end(x),end(y),0x5c5c54,M.stripe,1,
      x*a.width,0,(y-x)*a.width,1)
  }
}
function highwayRail(m,a,b,side,point,edge,ribbon,plan){
  const s=a.s,k=mod(Math.round((plan.centre-845)/2420),4)
  const coast=k===1,apron=coast?.49:.295,rail=coast?0x697979:k===3?0x8d999d:0xbabdb9
  const trim=k===3?0x566c65:0x7b8581
  const paint=coast?0x768186:k===0?0x67534b:0x586464
  const A=(dx,h)=>edge(a,dx,h)
  ribbon(.001,.868,-1.143,-.069,cast,M.cement)
  ribbon(.668,.829,-1.525,-1.143,iron,M.enamel)
  ribbon(.56,.926,-1.513,-1.412,trim,M.steel)
  if(plan.suspension&&abs(s-plan.centre)<plan.half*.758){
    const coating=k===0?0x793b2f:0x526864
    ribbon(.758,.87,-2.318,-2.172,coating,M.enamel)
    const h=mod(s-plan.centre,4)
    const low=t=>-2.19+.694*.5*abs(2-t)
    m.beam(A(.849,low(h)),edge(b,.849,low(h+1)),.124,.149,coating,M.enamel,.88,0)
    if(h===2)m.beam(A(.847,-1.291),A(.847,-2.336),.162,.149,coating,M.enamel)
  }
  ribbon(.051,.728,-.098,apron-.082,coast?0x9e9786:0xa09e95,coast?M.stone:M.cement)
  ribbon(.025,.758,apron-.082,apron,coast?0xe2d7bd:0xc6c4b8,M.slate)
  // The painted cap and a dark recessed underside read as a single
  // continuous rail even at oblique angles and fast optical flow.
  ribbon(.224,.426,1.012,1.098,rail,M.steel)
  ribbon(.254,.392,.961,1.012,iron,M.steel)
  ribbon(.209,.401,.632,.714,coast?trim:0xa0a6a1,M.steel)
  if(!coast)ribbon(.238,.337,.432,.471,iron,M.steel)
  if(mod(s,3))return
  const first=m.pos.length
  m.beam(A(.371,apron-.035),A(.371,1.042),.12,.086,paint,M.enamel)
  for(const d of [.299,.443])m.beam(A(d,apron-.035),A(d,1.042),.157,.033,trim,M.steel)
  const plate=A(.371,apron+.032)
  m.box(plate.x,plate.y,plate.z,.331,.056,.379,iron,M.steel)
  for(const t of sides){
    const p=A(.244,apron+.061)
    m.box(p.x,p.y,p.z+t*.121,.041,.046,.046,steel,M.steel)
  }
  if(s%9===0){
    const dot=A(.343,.839)
    m.box(dot.x,dot.y,dot.z+.09,.128,.145,.041,black,M.enamel)
    m.box(dot.x,dot.y,dot.z+.116,.092,.099,.021,side>0?0xeac886:0xe59c4a,M.reflector)
  }
  m.fitPosts(first,a,plate.z,side*(a.width+.371))
  if(mod(s,18)===0){
    const tie=A(.836,-.712)
    m.beam(point(a,0,-.994),tie,.36,.467,trim,M.steel)
  }
}

function boulevard(m,a,b,side,edge,ribbon,path){
  const s=a.s,section=floor((s+(side>0?11:0))/19)
  const theme=mod(Math.round((s-1289)/1471),4)
  const cap=theme===1?0xcdbeac:0xd7cebb
  const plinth=sills[(section&3)]
  const h=side>0?.39:.34
  const margin=(r,d,h)=>edge(r,kerb(r,side)-d,h)
  const walk=r=>[edge(r,.01,-.853),margin(r,0,-.853),margin(r,0,.103),edge(r,.01,.103)]
  const A=walk(a),B=walk(b)
  const {d}=plaza(a,side)
  for(let i=0;i<4;i++){
    if(i===2)continue
    const j=(i+1)&3
    m.quad(A[i],B[i],A[j],B[j],plinth,M.stone,.761,s%92160,0,1)
  }
  m.quad(A[3],B[3],A[2],B[2],cap,M.pavers,.837,d,0,1,kerb(a,side))
  ribbon(.01,.24,-.152,.116,0xb4aa96,M.slate)
  if(mod(s+(side>0?11:0),19)<4||access(path,s,side))return
  const parapet=(near,far,low,top,tone,mat)=>{
    const profile=r=>[margin(r,near,low),margin(r,far,low),margin(r,far,top),margin(r,near,top)]
    const ring=r=>side>0?profile(r):profile(r).reverse()
    m.connect(ring(a),ring(b),tone,mat,1,3,mod(s,92160))
  }
  parapet(.356,.054,.092,h,theme===0?0xd7cfb4:plinth,M.stone)
  parapet(.393,.008,h,h+.072,cap,M.slate)
  if(mod(s+(side>0?11:0),19)===5){
    const first=m.pos.length,p=margin(a,.215,.35)
    m.box(p.x,p.y,p.z-.126,.41,.526,.292,plinth,M.stone)
    m.box(p.x,p.y+.274,p.z-.126,.492,.09,.373,cap,M.slate)
    m.fitPosts(first,a,p.z,p.x-a.x)
  }
}

export function viaduct(chunk,path,material){
  const start=path[0].s
  const point=(r,x,h)=>V(r.x+x,r.y+h+clamp(x,-r.width,r.width)*r.bank,start-r.s)
  const m=new Works()
  poles(m,path)
  steps(m,path)
  for(let i=0;i+1<path.length;i++){
    const a=path[i],b=path[i+1],plan=a.span||b.span
    const town=a.town>.43&&b.town>.43
    if(!plan&&!town)continue
    const narrow=plan?.narrow
    const capA=a.span?0:1,capB=b.span?0:2
    for(const side of sides){
      const edge=(r,dx,h)=>point(r,side*(r.width+dx),h)
      const ribbon=(left,right,low,high,tone,kind)=>{
        const [x,y]=side>0?[left,right]:[right,left]
        const ends=r=>[edge(r,x,low),edge(r,y,low),edge(r,y,high),edge(r,x,high)]
        m.connect(ends(a),ends(b),tone,kind,1,capA+capB,mod(a.s,92160))
      }
      if(!plan)boulevard(m,a,b,side,edge,ribbon,path)
      else if(narrow)trailRail(m,a,b,side,edge,ribbon)
      else highwayRail(m,a,b,side,point,edge,ribbon,plan)
    }
    if(!plan)continue
    const frame=r=>{
      const w=r.width+.072,y=narrow?-.541:-1.124
      return [point(r,-w,y),point(r,w,y),point(r,-w,-.139),point(r,w,-.139)]
    }
    m.connect(frame(a),frame(b),narrow?0x6a5849:cast,narrow?M.wood:M.cement,.821,capA+capB)
    if(narrow)boards(m,a,b,start)
    else if(mod(a.s-plan.centre+19,44)===0)expansion(m,a,b,start)
    if(a.span){
      landmark(m,a,start)
      pier(m,a,start-a.s,narrow,point)
    }
  }
  const geo=m.build()
  if(!geo)return
  const mesh=new T.Mesh(geo,material)
  mesh.name='Bridges and street works'
  mesh.castShadow=mesh.receiveShadow=true
  chunk.add(mesh)
}

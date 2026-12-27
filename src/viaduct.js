import * as T from 'three'
import {max} from './route.js'
import {paint,V} from './models.js'

const spanMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.74,side:T.DoubleSide})
const cement=0x989d9d,rail=0xdad8c9,girder=0x406574,rust=0xc54f32,wood=0x875e37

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
      cache.set(key,survey(route,target,narrow))
    }
    const plan=cache.get(key)
    if(plan&&start+rows>=plan.centre-plan.half&&start<=plan.centre+plan.half)found.push(plan)
  }
  return found
}

// Swept deck and beams follow the same bank and slope as the actual road.
export function viaduct(chunk,path){
  const start=path[0].s
  const point=(r,x,h)=>V(r.x+x,r.y+h+x*r.bank,start-r.s)
  const pos=[],rgb=[],indices=[]
  const face=(a,b,c,d,tone,shade=1)=>{
    const k=pos.length/3
    const tint=paint(tone).multiplyScalar(shade)
    for(const p of [a,b,c,d]){
      pos.push(p.x,p.y,p.z)
      rgb.push(tint.r,tint.g,tint.b)
    }
    indices.push(k,k+1,k+2,k+2,k+1,k+3)
  }
  // A deck follows the road's exact cross sections. Orienting it as a
  // sequence of straight boxes would cut through steep banked bends.
  function sweep(a,b,left,right,low,high,tone){
    if(left(a)>right(a))[left,right]=[right,left]
    const edge=r=>[
      point(r,left(r),low),point(r,right(r),low),
      point(r,left(r),high),point(r,right(r),high)
    ]
    const [l,r,L,R]=edge(a),[m,s,M,S]=edge(b)
    face(L,R,M,S,tone)
    face(m,s,l,r,tone,.51)
    face(l,L,m,M,tone,.79)
    face(R,r,S,s,tone,.69)
    if(a.softness>.999)face(l,r,L,R,tone,.77)
    if(b.softness>.999)face(s,m,S,M,tone,.77)
  }
  function beam(a,b,w,h,tone){
    const along=b.clone().sub(a).normalize()
    const up=Math.abs(along.y)>.92?V(0,0,1):V(0,1,0)
    const side=along.clone().cross(up).normalize()
    const axis=side.clone().cross(along).normalize()
    side.multiplyScalar(w*.5)
    axis.multiplyScalar(h*.5)
    const k=pos.length/3
    for(const at of [a,b])for(const d of [-1,1])for(const s of [-1,1]){
      const p=at.clone().addScaledVector(side,d).addScaledVector(axis,s)
      const c=paint(tone).multiplyScalar(s===1?1:.67)
      pos.push(p.x,p.y,p.z)
      rgb.push(c.r,c.g,c.b)
    }
    for(const [a,b,c,d] of [[0,1,2,3],[6,7,4,5],[0,4,1,5],[3,7,2,6],[2,6,0,4],[1,5,3,7]]){
      indices.push(k+a,k+b,k+c,k+c,k+b,k+d)
    }
  }
  for(let i=0;i+1<path.length;i++){
    const a=path[i],b=path[i+1]
    if(a.softness>.999&&b.softness>.999){
      if(a.town>.43&&b.town>.43){
        for(const side of [-1,1]){
          const inner=r=>side*r.width,outer=r=>side*(r.width+.749)
          sweep(a,b,inner,outer,-.793,.068,0xd5c6ad)
          if((a.s+(side>0?13:0))%29>22)continue
          const near=r=>side*(r.width+.438)
          const h=side>0?.434:.284
          sweep(a,b,near,outer,.068,h,0xfff3da)
          sweep(a,b,r=>near(r)-.028*side,r=>outer(r)+.048*side,h,h+.098,0xc7b99f)
        }
      }
      continue
    }
    const narrow=a.boardwalk>0||b.boardwalk>0
    const plan=a.span||b.span
    const s=a.s
    const deck=(r,side,d=.23)=>side*(r.width+d)
    const rim=r=>r.width+.46
    for(const side of [-1,1]){
      const x=deck(a,side),u=deck(b,side)
      const post=point(a,x,-.89),top=point(a,x,.936)
      const inner=r=>side*(r.width+.004),outer=r=>side*rim(r)
      sweep(a,b,inner,outer,-1.17,-.042,narrow?wood:cement)
      sweep(a,b,inner,outer,-1.5,-1.17,narrow?wood:girder)
      if(s%3===0)beam(post,top,.12,.116,narrow?wood:girder)
      for(const h of [.42,.91]){
        beam(point(a,x,h),point(b,u,h),.134,.093,narrow?wood:rail)
      }
      if(narrow||!plan?.suspension)continue
      const {centre,tower}=plan
      const crossing=s-centre
      if(crossing>=-2*tower&&crossing<2*tower){
        const cable=q=>{
          const u=Math.abs(q)/tower
          return 1.06+.331*tower*(u<1?u*u:2-u)
        }
        beam(point(a,x,cable(crossing)),point(b,u,cable(crossing+1)),.14,.15,rust)
        if(s%3===0)beam(top,point(a,x,cable(crossing)),.045,.042,girder)
        if(Math.abs(crossing)===tower){
          const height=cable(crossing)
          beam(point(a,x,-1.4),point(a,x,height+1.16),.714,.686,rust)
          if(side>0){
            for(const h of [height-1.95,height+.47])beam(point(a,-x,h),point(a,x,h),.635,.712,rust)
          }
        }
      }
    }
    sweep(a,b,r=>-r.width-.019,r=>r.width+.019,-1.16,-.19,narrow?wood:cement)
    if(s%15===0){
      const post=point(a,0,-.95)
      beam(post,point(a,0,-max(50,a.y*.51)),narrow?.94:1.7,narrow?.73:1.9,narrow?wood:cement)
      for(const side of [-1,1])beam(point(a,0,-6),point(a,side*a.width,-1.2),.45,.52,narrow?wood:girder)
    }
  }
  if(!pos.length)return
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,spanMaterial)
  mesh.castShadow=mesh.receiveShadow=true
  chunk.add(mesh)
}

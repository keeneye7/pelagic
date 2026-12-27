import * as T from 'three'
import {PI,TAU,mod,sin,cos,abs,max,clamp,smooth,hash} from './route.js'
import {V} from './models.js'
import {Works,finish as M} from './coastV1Kit.js'

const sides=[-1,1]
const iron=0x333835,zinc=0x90989b,copper=0x90684c,ivory=0xe3d5b2,blue=0x244f62,oak=0xa97c52

// Original place names for a fictional island. This optional atlas is
// generated in memory at startup. Headless geometry tests need no canvas.
export function signAtlas(){
  if(typeof document==='undefined')return null
  const canvas=document.createElement('canvas')
  canvas.width=768;canvas.height=1536
  const c=canvas.getContext('2d')
  const signs=['PORTO','LAGOA','FAROL','VILA','COSTA','PRAIA','CAFÉ','MARÉ']
  signs.forEach((text,i)=>{
    const y=i*192
    const ink=i<6?'#f2eee3':'#e6d39e'
    c.fillStyle=i<6?'#295c75':i===6?'#345449':'#834138';c.fillRect(0,y,768,192)
    c.strokeStyle=ink;c.lineWidth=i<6?8:5
    c.strokeRect(16,y+15,736,162)
    c.font=i<6?'bold 119px sans-serif':'bold 124px serif'
    c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle'
    c.fillText(text,i<6?331:384,y+104,490)
    if(i<6){
      c.beginPath();c.lineWidth=19;c.moveTo(646,y+148);c.lineTo(646,y+51)
      c.moveTo(602,y+89);c.lineTo(646,y+45);c.lineTo(690,y+89);c.stroke()
    }
  })
  const atlas=new T.CanvasTexture(canvas)
  atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4
  return atlas
}

function enamel(m,a,b,c,d,index){
  m.quad(a,b,c,d,0xffffff,M.sign,1,.003,1-(index+1)/8+.001,.994,.123)
}
export function shopSign(m,x,z,index){
  const y=2.866,base=y-.342
  m.box(x,y,z+.588,.065,.081,1.227,iron,M.steel)
  m.beam(V(x,y+.168,z),V(x,y+.012,z+.691),.042,.042,iron,M.steel)
  m.box(x,base,z+.638,.092,.401,1.134,iron,M.enamel)
  for(const side of sides){
    m.box(x,y-.087,z+.645+side*.381,.023,.162,.026,iron,M.steel)
    const at=(u,v)=>V(x+side*.049,base+v*.174,z+.638-u*side*.537)
    enamel(m,at(-1,-1),at(1,-1),at(-1,1),at(1,1),index)
  }
}
function guide(name){
  const m=new Works(),w=.736,y=2.093
  m.rod(V(0,-.476,0),V(0,2.27,0),.052,zinc,M.steel,8)
  m.box(0,.079,0,.216,.168,.214,iron,M.steel)
  m.box(0,y,.016,2*w+.057,.492,.088,iron,M.steel)
  const at=(x,h)=>V(x*w,y+h*.216,.064)
  enamel(m,at(-1,-1),at(1,-1),at(-1,1),at(1,1),name)
  for(const d of sides)m.box(0,y+d*.146,-.056,1.329,.032,.083,zinc,M.steel)
  return m.build()
}

function bench(){
  const m=new Works()
  for(const d of sides){
    for(const t of sides)m.beam(V(d*.793,.015,t*.249),V(d*.758,.432,t*.196),.062,.079,iron,M.steel)
    m.beam(V(d*.758,.417,-.194),V(d*.759,.948,-.371),.042,.077,iron,M.steel)
    m.box(d*.757,.417,0,.077,.069,.547,iron,M.steel)
  }
  for(let i=0;i<5;i++)m.box(0,.47,-.208+i*.105,2.047,.047,.092,oak,M.wood,.893+.171*hash(i+21))
  for(let i=0;i<3;i++)m.box(0,.617+i*.117,-.226-i*.039,2.046,.108,.052,oak,M.wood)
  return m.build()
}

function lamp(){
  const m=new Works()
  for(const [height,top,radius,w] of [[-.362,.249,.121,.121],[.249,.868,.094,.066],
    [.868,3.94,.061,.044],[3.94,4.146,.072,.161],[4.146,4.584,.172,.214],
    [4.584,4.839,.308,.044],[4.839,4.981,.047,.014]]){
    m.rod(V(0,height,0),V(0,top,0),radius,height===4.146?0xf5d49b:iron,height===4.146?M.lamp:M.steel,8,1,w)
  }
  for(const y of [.23,.826,.91,3.911,4.13,4.58])m.rod(V(0,y-.024,0),V(0,y+.024,0),y>4?.21:y<.3?.127:.089,copper,M.steel,8)
  for(let i=0;i<8;i++){
    const a=i*PI/4
    m.rod(V(.172*cos(a),4.132,.172*sin(a)),V(.216*cos(a),4.586,.216*sin(a)),.016,iron,M.steel,4)
  }
  return m.build()
}

// A small parked step-through scooter establishes a human scale in a bay.
// The wheelbase, hubs, steering fork, saddle, mirrors and stand are geometry.
function scooter(red){
  const m=new Works(),enamel=red?0x984237:0x96ac9e,rubber=0x222427
  const hub=(centre,r,h,tone,tag,n=16)=>{
    const p=(i,k)=>centre.clone().add(V(r*cos(TAU*i/n),r*sin(TAU*i/n),k*h*.5))
    for(let i=0;i<n;i++){
      m.quad(p(i,-1),p(i+1,-1),p(i,1),p(i+1,1),tone,tag)
      for(const d of sides)m.triangle(centre.clone().add(V(0,0,d*h*.5)),p(i,d),p(i+1,d),tone,tag)
    }
  }
  const shell=(x,y,z,w,h,d,tone,tag)=>{
    const first=m.pos.length
    const q=(i,k)=>{
      const t=k*PI/6,a=i*TAU/12
      return V(x+cos(a)*sin(t)*w,y+cos(t)*h,z+sin(a)*sin(t)*d)
    }
    for(let k=0;k<6;k++)for(let i=0;i<12;i++){
      if(k===0)m.triangle(q(i,0),q(i,1),q(i+1,1),tone,tag)
      else if(k===5)m.triangle(q(i,6),q(i,5),q(i+1,5),tone,tag)
      else m.quad(q(i,k),q(i+1,k),q(i,k+1),q(i+1,k+1),tone,tag)
    }
    m.round(first,V(x,y,z),w,h,d)
  }
  for(const d of sides){
    const base=V(d*.601,.232,0)
    const profile=[[.153,-.049],[.201,-.059],[.225,-.037],[.232,0],[.225,.037],[.201,.059],[.153,.049]]
    const tyre=(i,[r,z])=>base.clone().add(V(r*cos(TAU*i/24),r*sin(TAU*i/24),z))
    for(let i=0;i<24;i++)for(let j=0;j<profile.length-1;j++){
      m.quad(tyre(i,profile[j]),tyre(i+1,profile[j]),tyre(i,profile[j+1]),tyre(i+1,profile[j+1]),rubber,M.paint)
    }
    hub(base,.159,.138,zinc,M.steel)
    hub(base,.114,.148,iron,M.steel)
    hub(base,.084,.171,zinc,M.steel,10)
    hub(base,.026,.204,iron,M.steel,7)
  }
  shell(-.431,.512,0,.431,.263,.253,enamel,M.enamel)
  shell(-.436,.716,0,.407,.047,.231,zinc,M.steel)
  shell(-.42,.757,0,.427,.097,.229,0x382d29,M.paint)
  shell(.611,.436,0,.248,.087,.094,enamel,M.enamel)
  shell(.414,.629,0,.117,.296,.231,enamel,M.enamel)
  shell(.432,.964,0,.151,.098,.124,enamel,M.enamel)
  shell(.533,.964,0,.092,.091,.097,zinc,M.steel)
  shell(.559,.964,0,.084,.083,.089,ivory,M.reflector)
  m.box(.538,.628,0,.038,.307,.038,zinc,M.steel)
  for(let i=0;i<3;i++)m.box(.567,.609-i*.036,0,.026,.021,.095,iron,M.steel)
  shell(-.831,.587,0,.053,.048,.092,0xb63022,M.reflector)
  m.box(.009,.243,0,.781,.079,.332,enamel,M.enamel)
  m.box(.009,.293,0,.786,.034,.346,rubber,M.paint)
  m.box(-.823,.483,0,.024,.111,.21,ivory,M.enamel)
  m.rod(V(.392,.993,-.383),V(.392,.993,.383),.021,zinc,M.steel)
  for(const t of sides){
    m.rod(V(.601,.231,.078*t),V(.391,.961,.078*t),.029,zinc,M.steel)
    m.rod(V(.391,.991,.231*t),V(.471,1.18,.303*t),.008,zinc,M.steel,4)
    hub(V(.472,1.187,.307*t),.052,.029,iron,M.steel,10)
    hub(V(.472,1.187,.307*t),.041,.037,zinc,M.steel,10)
    m.rod(V(-.789,.615,.185*t),V(-.252,.597,.209*t),.011,zinc,M.steel,6)
    m.rod(V(.393,.992,.229*t),V(.393,.992,.393*t),.031,rubber,M.paint,6)
    m.rod(V(-.861,.296,.154*t),V(-.312,.293,.162*t),.051,zinc,M.steel,7)
  }
  m.rod(V(-.123,.236,0),V(-.254,.022,.217),.019,iron,M.steel,5)
  return m.build()
}

export function registerStreet(register,mat){
  register('bench',bench(),mat,true,461)
  register('scooter',scooter(true),mat,true,416)
  register('scooterBlue',scooter(false),mat,true,416)
  register('lantern',lamp(),mat,true,461)
  for(let i=0;i<6;i++)register('enamel'+i,guide(i),mat,true,461)
}

const uses=['bench','scooter','lamp','bench','scooterBlue','lamp','bench','lamp']
export function district(s){return Math.round((s-1289)/1471)}
export function plaza(r,side){
  const id=district(r.s),u=r.s-(1289+1471*id)
  const k=Math.round((u+side*13)/42)
  const d=u+13*side-42*k
  const use=side===1&&k===-2?'sign':uses[mod(k+(side>0?0:3)+id*3,uses.length)]
  return {d,id,use}
}

export function kerb(r,side){
  const {d,use}=plaza(r,side)
  const shoulder=use==='lamp'?.17:.94
  return .964+shoulder*smooth(6.98,2.63,abs(d))
}

export function street(r,j,put){
  for(const side of sides){
    const {d,id,use}=plaza(r,side)
    if(d!==0||r.town<.493)continue
    const byLane=side*(r.width+(use==='lamp'?.619:1.131))
    const x=r.x+byLane,y=r.y+side*r.bank*r.width+.093
    const forward=r.yaw-side*PI/2
    if(use==='lamp')put('lantern',x,y,-j,1,1,1,r.yaw)
    else if(use==='sign'){
      const distance=1.182*Math.hypot(r.dx,1)
      put('enamel'+mod(id,6),r.x+r.width+distance,y,-j,1,1,1,r.yaw)
    }else{
      const tilt=Math.atan(r.dy/Math.hypot(1,r.dx))
      const amount=use==='bench'?1.084:.987
      put(use,x,y,-j,amount,amount,amount,forward,1,side<0?tilt:-tilt)
    }
  }
}

export function poles(m,path){
  // The 24 m pole spacing divides a streaming tile. A cable is wholly
  // owned by one tile, and the pole at its north end belongs to the next.
  const valid=r=>r&&r.town>.461&&!r.span
  const pos=(r,j,h,d=0)=>V(r.x-r.width-max(1.148,kerb(r,-1)+.184)+d,r.y-r.bank*r.width+h,-j)
  for(let j=0;j+1<path.length;j++){
    const r=path[j]
    if(!valid(r)||mod(r.s,24))continue
    const p=(h,d=0)=>pos(r,j,h,d)
    m.rod(p(-1.32),p(6.891),.107,0x725a45,M.wood,7,1,.072)
    m.beam(p(6.271,-.528),p(6.271,.529),.091,.103,iron,M.steel)
    for(const d of [-.429,.419])m.rod(p(6.328,d),p(6.478,d),.063,ivory,M.trim,6)
    const box=p(2.898)
    m.box(box.x,box.y,box.z+.173,.291,.442,.221,0x767970,M.steel)
    const next=path[j+24]
    if(!valid(next))continue
    for(const [h,offset] of [[6.436,-.429],[6.436,.419],[5.845,.061]]){
      const a=p(h,offset),b=pos(next,j+24,h,offset)
      const nextPoint=t=>{
        const c=a.clone().lerp(b,t)
        c.y-=4*t*(1.-t)*(h>6?.439:.58)
        return c
      }
      let clear=true
      for(let i=1;i<24;i++)if(nextPoint(i/24).y<path[j+i].y+4.71)clear=false
      if(clear)for(let k=0;k<6;k++){
        m.rod(nextPoint(k/6),nextPoint((k+1)/6),h>6?.012:.021,iron,M.wire,4)
      }
    }
  }
}

// A plot is owned by exactly one streamed path. The WeakMap shares a
// doorstep with its street without retaining any dropped terrain or meshes.
const thresholds=new WeakMap()
export function connectDoor(path,local,x,y,j,scale,vertical,angle,side){
  const x0=x+scale*(local.x*cos(angle)+local.z*sin(angle))
  const y0=y+vertical*local.y
  const z0=-j+scale*(local.z*cos(angle)-local.x*sin(angle))
  // Advance from the outer tread towards the surveyed pavement. Reject
  // entrances that would have to cross a boundary, a span or a bench.
  const at=t=>{
    const X=x0+t*sin(angle),Z=z0+t*cos(angle)
    const i=Math.floor(-Z),u=-Z-i,a=path[i],b=path[i+1]
    if(!a||!b||Math.min(a.town,b.town)<.49||a.span||b.span)return
    const line=r=>r.x+side*(r.width+kerb(r,side))
    const floor=r=>r.y+side*r.bank*r.width+.11
    const gap=side*(X-(line(a)*(1-u)+line(b)*u))
    return {gap,foot:V(X,floor(a)*(1-u)+floor(b)*u,Z),at:a,t}
  }
  let hit=at(0)
  if(!hit||hit.gap<1.018)return
  for(let t=.12;t<7.4&&hit?.gap>.141;t+=.12)hit=at(t)
  if(!hit||hit.gap>.15||hit.t<.811||abs(plaza(hit.at,side).d)<3)return
  const n=max(1,Math.round(abs(y0-hit.foot.y)/.17))
  if(hit.t/n<.219||hit.t/n>4.93)return
  const record={from:V(x0,y0,z0),to:hit.foot,side,n,station:path[0].s-hit.foot.z}
  if(!thresholds.has(path))thresholds.set(path,[])
  thresholds.get(path).push(record)
}

export function reserveSteps(path,surface){
  const entries=thresholds.get(path)
  if(!entries?.length)return
  surface.onSteps=(x,z,radius=0)=>{
    for(const {from:a,to:b} of entries){
      const u=b.x-a.x,v=b.z-a.z
      const t=clamp(((x-a.x)*u+(z-a.z)*v)/(u*u+v*v))
      const dx=x-a.x-t*u,dz=z-a.z-t*v
      if(dx*dx+dz*dz<(.748+Math.min(2.16,radius))**2)return true
    }
    return false
  }
}

export function access(path,station,side){
  return thresholds.get(path)?.some(p=>p.side===side&&abs(station+.5-p.station)<1.214)
}

export function steps(m,path){
  for(const {from,to,n} of thresholds.get(path)??[]){
    const direction=to.clone().sub(from);direction.y=0;direction.normalize()
    const across=V(direction.z,0,-direction.x)
    const point=(t,x,h)=>{
      const v=from.clone().lerp(to,t).addScaledVector(across,x)
      v.y=h
      return v
    }
    const tread=0xc0b6a5
    for(let i=0;i<n;i++){
      const u=i/n,v=(i+1)/n
      const h=from.y+(to.y-from.y)*(i+1)/n
      const at=t=>[point(t,-.696,h-.368),point(t,.696,h-.368),
        point(t,.696,h),point(t,-.696,h)]
      m.connect(at(u),at(v),tread,M.slate,.916+.131*hash(39+i))
    }
    const high=n>=4
    for(const k of sides){
      const x=k*.764
      m.beam(point(0,x,from.y-.105),point(1,x,to.y-.105),.192,.512,0xb2a48f,M.stone)
      if(!high)continue
      m.beam(point(0,x,from.y+.866),point(1,x,to.y+.866),.046,.047,iron,M.steel)
      for(const t of [.023,.5,.977]){
        const y=from.y+(to.y-from.y)*t
        m.beam(point(t,x,y+.123),point(t,x,y+.875),.046,.047,iron,M.steel)
      }
    }
  }
}

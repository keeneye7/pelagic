import {sampleBanks} from './banksSample.js'

// Brooklyn streets and park, authored in local metres. In each small frame
// +x runs down the street or frontage, +y points to the right or outwards.
const both=[-1,1],tau=Math.PI*2
const mix=(a,b,t)=>a+(b-a)*t
const iron=0x414847,dark=0x343c40,rail=0x606d73,zinc=0x9aa1a2
const chalk=0xc9bca6,cream=0xded9c9,amber=0xffbd72
const salt=0x83989a,pierBlue=0x76a9bb,navy=0x2a4351,teal=0x385e58
const oak=0x9c714b,glass=0x354852
const hash=i=>{const a=Math.sin(i*137.31+47.11)*2515.361;return a-Math.floor(a)}

function block(ctx,x,n,z,a) {
  const c=Math.cos(a),s=Math.sin(a),k=ctx.k
  const p=(u,v,h=0)=>[x+c*u+s*v,n+s*u-c*v,z+h]
  const box=(u,v,h,w,d,t,col,kind='stone',yaw=0)=>k.box(p(u,v,h),[w,d,t],col,a-yaw,kind)
  const beam=(b,e,w,t,col,kind='metal')=>k.beam(p(...b),p(...e),w,t,col,kind)
  const tube=(b,e,r,col,j=8,t=r,kind='metal')=>k.tube(p(...b),p(...e),r,col,j,t,kind)
  const face=(b,e,l,r,col,kind='stone')=>k.face(p(...b),p(...e),p(...l),r&&p(...r),col,kind)
  const strip=(b,e,d,col,kind='metal')=>face(b,e,[e[0],e[1],e[2]+d],[b[0],b[1],b[2]+d],col,kind)
  const wall=(b,e,l,r,col,options)=>k.facade(p(...b),p(...e),p(...l),p(...r),col,options)
  const label=(text,u,v,h,dx,dy,w,t,fg,bg)=>k.label(text,p(u,v,h),[dx*c+dy*s,dx*s-dy*c],w,t,fg,bg)
  const reserve=(u,v,w,d,slope=0)=>ctx.mark(p(u,v),w,d,a-slope)
  const floor=(u,v)=>{
    const g=ctx.ground(...p(u,v))
    return g==null?null:g-z
  }
  const clear=(u,v,r)=>{
    const q=p(u,v)
    return ctx.clear(q[0],q[1],r)
  }
  const at=(u,v,h=0,da=0)=>block(ctx,...p(u,v,h),a-da)
  return {p,box,beam,tube,face,strip,label,reserve,floor,clear,at,wall}
}

// A small oriented-rectangle index also lets the pedestrian and grass passes
// query the actual footprints of the street furniture after this build.
function occupancy() {
  const cells=new Map()
  const cell=x=>Math.floor(x/12)
  const key=(i,j)=>i*4096+j
  function mark([x,y],width,depth,angle,paved=false) {
    const c=Math.cos(angle),s=Math.sin(angle),w=width/2,d=depth/2
    const rx=w*Math.abs(c)+d*Math.abs(s),ry=d*Math.abs(c)+w*Math.abs(s)
    const obj={x,y,w,d,c,s,paved}
    for(let i=cell(x-rx);i<=cell(x+rx);i++)for(let j=cell(y-ry);j<=cell(y+ry);j++){
      const id=key(i,j)
      if(!cells.has(id))cells.set(id,[])
      cells.get(id).push(obj)
    }
  }
  function pave(a,b,u,v) {
    const x=(a[0]+b[0]+u[0]+v[0])*.25,n=(a[1]+b[1]+u[1]+v[1])*.25
    const yaw=Math.atan2(b[1]+v[1]-a[1]-u[1],b[0]+v[0]-a[0]-u[0])
    const c=Math.cos(yaw),s=Math.sin(yaw)
    let w=0,d=0
    for(const [e,y] of [a,b,u,v]){
      w=Math.max(w,Math.abs((e-x)*c+(y-n)*s))
      d=Math.max(d,Math.abs((e-x)*s-(y-n)*c))
    }
    mark([x,n],2*w+.07,2*d+.098,yaw,true)
  }
  function busy(x,y,pad=0,plants=false) {
    for(let i=cell(x-pad);i<=cell(x+pad);i++)for(let j=cell(y-pad);j<=cell(y+pad);j++){
      const items=cells.get(key(i,j))
      if(!items)continue
      for(const b of items){
        if(b.paved&&!plants)continue
        const u=x-b.x,v=y-b.y
        if(Math.abs(u*b.c+v*b.s)<=b.w+pad&&Math.abs(u*b.s-v*b.c)<=b.d+pad)return true
      }
    }
    return false
  }
  return {mark,pave,busy}
}

function roadside(ctx,station,side,radius=.5) {
  const [x,n]=ctx.k.at(station,side),z=ctx.ground(x,n)
  if(z==null||!ctx.clear(x,n,radius)||ctx.busy(x,n,radius))return
  return block(ctx,x,n,z,Math.PI/2-ctx.k.route.bearing(station))
}

function site(ctx,x,n,deg) {
  const z=ctx.ground(x,n)
  return z==null?null:block(ctx,x,n,z,deg*tau/360)
}


// Slab joints, granite nosing and a run of drains give the city blocks
// a curb rhythm at riding speed. End the kerbs before each street corner.
function pavement(ctx) {
  const {k,ground}=ctx
  const runs=[[3,163],[217,439],[460,625],[677,830],[895,939],
    [2408,2455],[2539,2595],[2647,2674],[2703,2750],[2773,2837],
    [2866,2922],[2943,2993],[3016,3060],[3076,3145],[3193,3255],
    [3275,3333],[3362,3408],[3427,3485],[3510,3581],[3612,3654]]
  for(const [start,end] of runs)for(const side of both) {
    const count=Math.ceil((end-start)/2.73)
    const inner=side<0&&start<3027?3.37:3.14
    const place=(s,d,h)=>{
      const [x,n]=k.at(s,side*d)
      const z=ground(x,n)
      return z==null?null:[x,n,z+h]
    }
    for(let j=0;j<count;j++){
      const a=mix(start,end,j/count),b=mix(start,end,(j+1)/count)
      const near=inner+.19
      const p=place(a,inner,.133),q=place(b,inner,.133)
      const r=place(a,near,.129),t=place(b,near,.129)
      const width=s=>{
        const [x,y]=k.at(s,side*5.24)
        return ctx.clear(x,y,1.74)?5.24:4.839
      }
      const da=width(a),db=width(b)
      const u=place(a,da,.091),v=place(b,db,.091)
      if(!p||!q||!r||!t||!u||!v)continue
      const l=place(a,inner,-.068),m=place(b,inner,-.068)
      ctx.pave(p,q,u,v)
      // Keep a continuous pedestrian lane between Plymouth's loading
      // aprons and the kerb, clear of the older warehouse bumpers.
      const centre=d=>start===3275?4.006:(inner+d)*.5
      k.footpath?.(place(a,centre(da),.111),place(b,centre(db),.111))
      k.face(l,p,q,m,0x948f86)
      k.face(p,r,t,q,j%3===0?0xb3aea1:0xc1bcae)
      const color=[0x989287,0xa59e91,0xa5a097,0x9a988f,0x9d978d][(a|0)%5]
      k.face(r,u,v,t,color)
      if(start===3275){
        // A single course of worn Belgian blocks recessed behind the
        // granite kerb. It follows the local crossfall of each slab.
        const inset=(f,d)=>r.map((h,i)=>mix(mix(h,t[i],f),mix(u[i],v[i],f),d)+(i===2?.013:0))
        for(let i=0;i<8;i++){
          const x=i/8,y=(i+.945)/8
          const c=[0x68625c,0x817970,0x6f6d67,0x7a7875,0x8c877d][(j*11+i*7)%5]
          k.face(inset(x,.013),inset(y,.013),inset(y,.128),inset(x,.128),c)
        }
      }
      k.face(u,v,place(b,db,-.12),place(a,da,-.12),0x6b6b63)
      const edge=place(a+.039,mix(da,db,.039/(b-a)),.101)
      k.face(place(a,inner,.143),place(a,da,.101),edge,place(a+.039,inner,.143),0x625e59,'dark')
      if(j%9===3){
        const u=place(b-.87,inner-.41,.057),v=place(b-.14,inner-.41,.057)
        k.face(u,v,place(b-.14,inner,.062),place(b-.87,inner,.062),0x373432,'dark')
        for(let w=0;w<6;w++){
          const n=b-.81+w*.117
          k.face(place(n,inner-.39,.064),place(n+.042,inner-.39,.064),
            place(n+.042,inner,.069),place(n,inner,.069),0x625e55,'metal')
        }
      }
    }
  }
}

// Raised promenade, with reclaimed timber and steel expansion joints.
// It stays inside the quay even along the irregular salt-marsh edge.
function promenade(ctx) {
  const {k,ground}=ctx
  const runs=[[1068,1173],[1195,1279],[1358,1445],[1672,1744],[1865,1889],
    [1986,2014],[2051,2090],[2123,2171],[2223,2287],[2303,2381]]
  for(const [a,b] of runs) {
    const n=Math.ceil((b-a)/.64)
    const section=s=>{
      const point=(d,h)=>{
        const [x,y]=k.at(s,-d),z=ground(x,y)
        return z==null?null:[x,y,z+h]
      }
      return [point(3.22,.084),point(5.44,.078),point(5.44,-.09),point(3.22,-.06)]
    }
    let p=section(a)
    for(let j=1;j<=n;j++){
      const q=section(mix(a,b,j/n))
      if(p.every(Boolean)&&q.every(Boolean)){
        const color=[0x97785c,0x967961,0x9e846c,0x8a7057,0x9d8065][(hash(j+37)*5)|0]
        ctx.pave(p[0],q[0],p[1],q[1])
        k.footpath?.(p[0].map((v,i)=>mix(v,p[1][i],.5)),q[0].map((v,i)=>mix(v,q[1][i],.5)))
        k.face(p[0],p[1],q[1],q[0],color)
        k.face(p[0],p[3],q[3],q[0],0x684f39)
        k.face(p[1],p[2],q[2],q[1],0x615644)
        if(j%12===3)k.beam(q[0],q[1],.055,.038,rail)
      }
      p=q
    }
  }
}

function post(g,x,y,z,lamp=false) {
  const {tube,box,reserve}=g
  tube([x,y,z-.28],[x,y,z+.87],.109,dark,7,.096)
  tube([x,y,z+.8],[x,y,z+.94],.116,lamp?0xffcc93:zinc,7,.114,lamp?'light':'metal')
  tube([x,y,z+.94],[x,y,z+1.02],.124,iron,7,.086)
  box(x,y,z+.049,.29,.28,.14,iron,'metal')
  reserve(x,y,.38,.38)
}

function hydrant(g) {
  const {tube,box,reserve}=g
  reserve(0,0,.7,.67)
  tube([0,0,-.26],[0,0,.17],.24,iron)
  tube([0,0,.13],[0,0,.76],.178,0x242b2c)
  tube([0,0,.71],[0,0,.77],.213,rail)
  tube([0,0,.78],[0,0,.927],.21,0xb5b8b0,8,.126)
  tube([0,0,.927],[0,0,.99],.09,rail,5)
  for(const e of both){
    tube([.067*e,0,.508],[.253*e,0,.508],.132,iron)
    tube([.238*e,0,.508],[.31*e,0,.508],.149,zinc,6,.102)
    box(.313*e,0,.507,.073,.069,.07,salt,'metal')
  }
  tube([0,0,.458],[0,-.22,.458],.14,iron)
  tube([0,-.22,.458],[0,-.32,.458],.161,zinc,8,.13)
  box(0,-.343,.46,.08,.061,.079,iron,'metal')
}

function signal(g,name) {
  const {tube,box,beam,face,label,reserve}=g
  reserve(0,0,.56,.56)
  tube([0,0,-.37],[0,0,4.86],.122,rail,8,.079)
  tube([0,0,-.09],[0,0,.56],.194,0x515a59,8,.17)
  box(0,0,.06,.46,.46,.184,zinc,'metal')
  box(-.214,0,2.98,.254,.397,1.23,0xd69823,'metal')
  for(const h of [2.59,2.98,3.37]){
    tube([-.347,0,h],[-.399,0,h],.154,dark,9)
    tube([-.399,0,h],[-.42,0,h],.124,h===2.59?0x4af4a9:0x292928,9,.12,h===2.59?'light':'dark')
    face([-.59,-.147,h+.117],[-.59,.147,h+.117],[-.341,.147,h+.174],[-.341,-.147,h+.174],0x90651d)
  }
  beam([0,-.82,4.09],[0,.82,4.09],.067,.38,0x426453)
  label(name,-.109,0,4.09,-1,0,1.63,.365,0xfff6e6,0x245640)
  box(0,0,4.53,1.18,.067,.27,0x396651,'metal')
  box(0,0,1.85,.22,.25,.42,0xbba170,'metal')
}

// A parked step-through commuter with curved mudguards and a rear lock.
// Use annular ribbons: the spokes stay open rather than becoming solid discs.
function parkedBike(g,i) {
  const {face,beam,box,strip}=g
  const paint=[0x2e6681,teal,0x4a7591,0x3c607a][i%4]
  const axle=.333,r=.328
  function wheel(x){
    const spoke=(angle,d)=>[x+d*Math.cos(angle),0,axle+d*Math.sin(angle)]
    for(let j=0;j<15;j++){
      const u=tau*j/15,v=tau*(j+1)/15
      face(spoke(u,r),spoke(v,r),spoke(v,r-.052),spoke(u,r-.052),0x2c3032,'dark')
      if(j%3===0)strip([x,0,axle],spoke(u,r-.042),.012,zinc)
      if(j<8){
        const p=spoke(u,r+.025),q=spoke(v,r+.025)
        face([p[0],-.04,p[2]],[p[0],.04,p[2]],[q[0],.04,q[2]],[q[0],-.04,q[2]],x>0?paint:iron,'metal')
      }
    }
  }
  wheel(-.543);wheel(.586)
  const crank=[-.036,0,.329],seat=[-.154,0,.89],front=[.412,0,.843]
  for(const [a,b,w,col] of [[[-.543,0,axle],seat,.051,paint],[[-.543,0,axle],crank,.055,iron],
    [crank,seat,.063,rail],[crank,front,.113,paint],[[-.097,0,.619],[.416,0,.71],.086,paint],
    [[.586,0,axle],front,.059,paint],[front,[.39,0,1.107],.046,rail],
    [[.39,-.297,1.1],[.39,.297,1.1],.051,dark]])beam(a,b,w,w,col)
  box(-.15,0,.916,.243,.171,.097,dark,'dark')
  box(.588,0,.9,.275,.356,.162,iron,'dark')
  box(.714,0,.961,.042,.21,.034,cream)
  box(-.817,0,.48,.043,.08,.046,0xb74c35)
}

function rental(ctx,s,e) {
  const g=roadside(ctx,s,e*5.61,1.05)
  if(!g)return
  const {box,at,clear,reserve,floor}=g
  let count=0
  for(let j=-4;j<=4;j++){
    const x=.914*j,z=floor(x,.1*e)
    if(z==null||!clear(x,0,.96))continue
    reserve(x,-.32*e,.88,2.02)
    box(x,0,z+.019,.9,.79,.185,0x6d706e)
    box(x,.21*e,z+.43,.32,.42,.73,0x545d61,'metal')
    box(x,.21*e,z+.792,.36,.44,.112,zinc,'metal')
    box(x,-.013*e,z+.689,.21,.05,.18,0x142831,'glass')
    if(hash(s+j)>.35&&count<4) {
      const h=floor(x,-.52*e)
      if(h!=null){
        parkedBike(at(x,-.534*e,h+.044,e*Math.PI*.5),j+4)
        count++
      }
    }
  }
  if(clear(-5.1,0,.76)){
    const z=floor(-5.1,0)
    if(z==null)return
    reserve(-5.1,0,.8,.88)
    box(-5.1,0,z+.918,.51,.42,2.07,iron,'metal')
    box(-5.1,-.22*e,z+1.44,.424,.067,.61,0x355060,'glass')
    box(-5.1,-.221*e,z+1.8,.54,.071,.146,0x7cb8aa)
    box(-5.1,0,z+1.99,.65,.628,.107,cream,'metal')
  }
}

function service(ctx) {
  for(const [s,side,name] of [[178,1,'COLUMBIA ST'],[841,-1,'ATLANTIC AV'],
    [2478,1,'OLD FULTON ST'],[2620,-1,'FRONT ST'],[2841,1,'MAIN ST'],
    [2991,1,'PLYMOUTH ST'],[3337,-1,'JAY ST'],[3587,1,'YORK ST']]){
    const pole=roadside(ctx,s,4.27*side,1.14)
    if(pole)signal(pole,name)
  }
  for(const [s,e] of [[52,1],[146,-1],[244,1],[349,-1],[449,1],[547,-1],[633,1],[785,-1],
    [941,1],[2416,1],[2548,-1],[2652,1],[2739,-1],[2822,1],[2927,-1],[3024,-1],[3136,1],
    [3207,-1],[3298,1],[3382,-1],[3472,1],[3551,-1],[3634,1],[3703,-1]]){
    // Jay Street has enough space behind the footway for the hydrant.
    const g=roadside(ctx,s,e*(s===3382?5.89:3.688),.54)
    if(g)hydrant(g)
  }
  for(const [s,e] of [[101,-1],[710,-1],[1011,-1],[2073,1],[2432,-1],[2777,1],[2898,-1],[3103,-1],[3453,1]])rental(ctx,s,e)
}

// Dark fences of the working waterfront on the other side of Columbia.
function yards(ctx) {
  for(const [a,b] of [[11,54],[81,143],[218,281],[306,371],[391,425],[673,724],[738,808]]) {
    const n=Math.ceil((b-a)/3.4)
    const l=-6.85
    for(let j=0;j<n;j++){
      const s=mix(a,b,(j+.5)/n),g=roadside(ctx,s,l,2.06)
      if(!g)continue
      const {floor,beam,face,box,reserve}=g
      const r=(b-a)*.5/n
      const z=floor(-r,0),u=floor(r,0)
      if(z==null||u==null)continue
      reserve(0,0,r*2,.46)
      beam([-r,0,z-.126],[-r,0,z+1.93],.105,.116,iron)
      beam([-r,0,z+.109],[r,0,u+.109],.382,.41,0x817d72,'stone')
      for(const h of [.41,1.61,1.76])beam([-r,0,z+h],[r,0,u+h],.071,.067,rail)
      for(let i=1;i<=11;i++){
        const x=mix(-r,r,i/11.7),h=mix(z,u,i/11.7)
        face([x,0,h+.25],[x+.053,0,h+.25],[x+.053,0,h+1.846],[x,0,h+1.846],dark,'metal')
      }
      if(j%6===3){
        box(-.52,.106,1.21,.74,.051,.52,0xb5b29e)
        box(-.52,.138,1.32,.66,.021,.163,0x9b4f37)
        box(-.52,.14,1.088,.51,.022,.034,iron)
      }
    }
  }
}

// The open steel bents use the pale blue of the park's salvaged pier sheds.
function portal(g,name,w) {
  if(!g)return
  const {beam,box,face,label,reserve,floor}=g
  const roof=(x,y)=>[x,y,5.95+1.72*(1-Math.abs(x/w))]
  for(const y of [0,-6.38]){
    for(const e of both){
      const x=e*w,h=floor(x,y)??-.4
      reserve(x,y,.86,.86)
      box(x,y,h+.23,.91,.96,.89,0xaca399)
      beam([x,y,h+.4],[x,y,6],.39,.43,pierBlue)
      for(const j of both)beam([x,y+j*.228,h+.47],[x,y+j*.228,5.91],.48,.066,0x8cb9c6)
      beam([x,y,3.7],[.71*x,y,5.51],.196,.16,0x588699)
      beam([x,y,5.46],[0,y,5.46],.26,.31,pierBlue)
      beam(roof(x,y),roof(0,y),.33,.32,0x8bb5bf)
      for(let i=0;i<6;i++){
        const a=i*x/6,b=(i+1)*x/6
        const k=i%2?a:b
        beam(roof(k,y),[a+b-k,y,5.46],.115,.139,pierBlue)
        if(i%2)beam([k,y,5.46],roof(k,y),.135,.118,salt)
      }
      const t=x*.7
      face([x,y+.17,4.99],[x,y+.17,5.74],[t,y+.17,5.74],null,pierBlue,'metal')
      box(t,y,5.26,1.25,.22,.14,0xffd299,'light')
    }
  }
  for(let j=-2;j<=2;j++)beam(roof(w*j/2,0),roof(w*j/2,-6.38),.23,.23,pierBlue)
  for(const e of both){
    beam([w*e,0,4.42],[w*e,-1.44,5.95],.16,.19,pierBlue)
    beam([w*e,0,5.59],[w*e,-6.38,5.59],.23,.26,pierBlue)
  }
  box(0,.17,6.056,4.62,.32,1.41,navy,'metal')
  label(name,0,.355,6.04,0,1,4.43,1.256,0xf2ead6,0x336783)
}

function picnic(g,shadeColor) {
  if(!g)return
  const {box,beam,tube,face,reserve}=g
  reserve(0,0,2.46,1.89)
  for(const e of both){
    beam([e*.79,-.64,-.22],[e*.79,.44,.77],.104,.12,rail)
    beam([e*.79,.64,-.22],[e*.79,-.44,.77],.104,.12,rail)
    beam([e*.79,-.86,.341],[e*.79,.86,.341],.074,.127,iron)
    box(0,e*.732,.454,2.32,.316,.114,0xa37956)
  }
  for(let j=-1;j<=1;j++)box(0,j*.25,.819,2.34,.237,.121,j?0xb78b67:oak)
  if(!shadeColor)return
  tube([0,0,.31],[0,0,3.02],.05,rail)
  const rim=(i,h)=>[1.79*Math.cos(i*tau/10),1.79*Math.sin(i*tau/10),h]
  for(let j=0;j<10;j++) {
    face([0,0,2.97],rim(j,2.26),rim(j+1,2.26),null,j%3?shadeColor:0xd9caaf,'dark')
    face(rim(j,2.26),rim(j+1,2.26),rim(j+1,2.118),rim(j,2.118),shadeColor,'dark')
  }
  tube([0,0,2.93],[0,0,3.034],.102,rail,6,.056)
}

function volleyball(g) {
  if(!g)return
  const {beam,box,reserve,strip,face,floor}=g
  reserve(0,0,18,10)
  const pt=(x,y,h)=>[x,y,(floor(x,y)??-.1)+h]
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    const a=(i-3)*3,b=(j-2)*2.5
    face(pt(a,b,.15),pt(a+3,b,.15),pt(a+3,b+2.5,.15),pt(a,b+2.5,.15),0xd7c6a7)
  }
  for(const e of both) {
    const g=e*4.8,u=pt(0,g,-.26)
    beam(u,[0,g,2.81],.137,.14,pierBlue)
    box(0,g,.715,.23,.24,1.49,0x477386,'dark')
    beam(pt(-8.88,g,.153),pt(8.88,g,.153),.074,.095,cream,'stone')
    beam(pt(8.88*e,-4.8,.153),pt(8.88*e,4.8,.153),.074,.095,cream,'stone')
  }
  for(let j=0;j<7;j++){
    const h=1.568+j*.16
    strip([0,-4.79,h],[0,4.79,h],j===6?.128:.028,j===6?cream:iron,'dark')
  }
  for(let j=1;j<48;j++){
    const y=j*.199-4.8
    face([0,y,1.56],[0,y+.027,1.56],[0,y+.027,2.54],[0,y,2.54],rail,'dark')
  }
}

function playingField(g) {
  if(!g)return
  const {beam,box,strip,face,floor,reserve}=g
  const point=(x,y,h)=>[x,y,(floor(x,y)??-.43)+h]
  reserve(0,0,36,52)
  for(let i=0;i<10;i++)for(let j=0;j<12;j++){
    const a=3.47*(i-5),b=4.12*(j-6)
    const c=point(a+3.47,b+4.12,.135)
    face(point(a,b,.135),point(a+3.47,b,.135),c,point(a,b+4.12,.135),j%2?0x436a51:0x4e745b,'dark')
  }
  for(const e of both){
    for(const b of both) {
      const x=3.71*e,y=b*23
      beam(point(x,y,.02),point(x,y,2.55),.122,.132,cream)
      beam(point(x,y,2.55),point(x,y+b*1.66,.11),.079,.084,cream)
      if(e<0)for(let j=0;j<7;j++){
        const h=2.47-j*.327,q=y+b*.233*j
        strip(point(-3.68,q,h),point(3.68,q,h),.031,0xa8b3ab,'dark')
      }
      beam(point(x,y,2.55),point(0,y,2.55),.112,.121,cream)
    }
    for(let j=0;j<8;j++){
      const x=e*17.51,y=6.1*(j-4)
      beam(point(x,y,-.27),point(x,y,5.91),.114,.118,iron)
      for(const h of [.76,2.55,5.83])strip(point(x,y,h),point(x,y+6.1,h),.066,rail)
    }
    for(let j=0;j<4;j++){
      const x=e*(18.7+j*.94),h=.356+j*.426
      box(x,0,h,1,20.21,.244,zinc,'metal')
      for(const y of [-9.41,0,9.41])beam(point(x,y,-.44),[x,y,h],.23,.23,iron)
    }
  }
}

function piers(ctx) {
  portal(roadside(ctx,1101,-12.7,6.3),'PIER 6',6.38)
  portal(roadside(ctx,1294,-13.2,5.79),'PIER 5',7.14)
  portal(roadside(ctx,1730,-17.47,6.6),'PIER 3',7.91)
  for(const [s,d] of [[1102,-38],[1125,-38],[1150,-38]])volleyball(roadside(ctx,s,d,10.1))
  playingField(site(ctx,-204,-586,65.45))
  for(const s of [1121,1152,1160,1165,1307,1322,1361,1367,1374,1380,1391,1397,1408,
    1427,1446,1474,1592,1742,1751,1759,1766,1829,1839,2146,2166]){
    const g=roadside(ctx,s,-8.74,1.99)
    picnic(g,hash(s)>.37?(hash(s+1)>.5?0xb76c4c:0xe7dfc6):null)
  }
}

// Small moored craft sit between the actual marina fingers. The rolled
// canvas, rig and mast, rather than full sails, show that they are berthed.
function sloop(g,i) {
  const {face,beam,tube,strip,box}=g
  const side=[[-5.34,1.04],[-2.8,1.68],[.1,1.8],[2.82,1.46],[5.44,.26]]
  const line=(j,e,t)=>[side[j][0],side[j][1]*e*(.94+.06*t),t+(j===4 ? .22 : 0)]
  const cover=[0x324853,0xa68764,0x626660,0x1c4851][i%4]
  for(const e of both){
    for(let j=0;j<4;j++){
      face(line(j,e,-.61),line(j+1,e,-.61),line(j+1,e,.82),line(j,e,.82),cream,'metal')
      face(line(j,e,.82),line(j+1,e,.82),line(j+1,e,.97),line(j,e,.97),cover)
      if(e>0)face(line(j,1,.97),line(j+1,1,.97),line(j+1,-1,.97),line(j,-1,.97),cream)
    }
    strip([.23,e*.12,11.3],[.17,e*1.61,1.01],.16,rail)
    strip([.23,0,12.58],[5.02*e,0,1.21],.145,zinc)
    face([-2,e*1.25,1.15],[1.86,e*1.25,1.15],[1.54,e*1.25,1.49],[-1.62,e*1.25,1.49],navy,'glass')
    beam([-5.17,e*1.07,.59],[-5.17,e*1.07,1.51],.085,.096,zinc)
  }
  face(line(0,-1,-.6),line(0,1,-.6),line(0,1,.97),line(0,-1,.97),cream)
  face(line(4,-1,-.6),line(4,1,-.6),line(4,1,.97),line(4,-1,.97),cream)
  box(-.14,0,1.229,4.29,2.44,.614,cream)
  box(-2.94,0,1.83,2.79,2.74,.26,cover,'dark')
  const high=12.46+.53*(i%4)
  tube([.23,0,1.49],[.23,0,high],.097,cream,6,.065)
  beam([.23,-1.13,7.36],[.23,1.13,7.36],.088,.091,zinc)
  beam([.23,0,2.42],[-4.06,0,2.72],.348,.31,cover,'dark')
  tube([.23,0,high],[.23,0,high+.164],.11,amber,5,.073,'light')
}

function tide(ctx) {
  for(const [i,[x,y]] of [[-62,-430],[-81,-448],[-79,-467],[-103,-451],
    [-103,-510],[-140,-474],[-141,-456],[-160,-457],[-180,-494]].entries())
    sloop(block(ctx,x,y,0,(-24+180*(i%2))*tau/360),i)
  // The former working pier's pile field is deliberately porous. Keep
  // isolated fenders outside the approach to the simulated ferry channel.
  const g=block(ctx,145,23,0,-.418)
  for(let i=0;i<11;i++)for(let j=0;j<8;j++){
    const key=71*i+j
    if(hash(key)<.158)continue
    const u=-4.76*i,v=-4.68*j
    const p=g.p(u,v)
    if(ctx.ground(...p)!=null)continue
    const h=.74+hash(key+491)*1.19+(j===0 ? .54 : 0)
    g.tube([u,v,-.6],[u,v,h],.322,0x493c32,7,.289,'dark')
    g.tube([u,v,h-.08],[u,v,h+.071],.302,0x796f61,7,.291,'dark')
    if(j%3===1)g.tube([u,v,.06],[u,v,.42],.343,0x555443,7,.338,'dark')
  }
}

function rescue(g) {
  if(!g)return
  const {face,box,beam,reserve}=g
  reserve(0,0,.91,.44)
  box(0,0,.84,.124,.161,1.95,rail,'metal')
  box(0,0,1.33,.896,.133,.89,0xe6ddc9,'metal')
  box(0,0,1.97,.917,.105,.289,0xb85d43,'metal')
  const ring=(i,r,z)=>[r*Math.cos(i*tau/16),z,1.34+r*Math.sin(i*tau/16)]
  for(let i=0;i<16;i++){
    const c=i%4?0xd45a27:cream
    face(ring(i,.39,.24),ring(i+1,.39,.24),ring(i+1,.23,.24),ring(i,.23,.24),c,'dark')
    face(ring(i,.39,.07),ring(i+1,.39,.07),ring(i+1,.39,.24),ring(i,.39,.24),c,'dark')
  }
  beam([-.19,.072,1.32],[.19,.072,1.32],.039,.043,rail)
}

function viewer(g) {
  if(!g)return
  const {reserve,box,tube,beam}=g
  reserve(0,0,.86,.93)
  tube([0,0,-.23],[0,0,.26],.373,dark,8,.285)
  tube([0,0,.22],[0,0,1.32],.13,iron,8,.105)
  tube([0,0,1.18],[0,0,1.48],.176,zinc,8,.158)
  box(0,-.025,1.573,.387,.46,.25,0x9e9d92,'metal')
  for(const e of both){
    tube([e*.101,.27,1.61],[e*.101,-.344,1.64],.084,0xb1aaa0,6,.124)
    tube([e*.101,-.352,1.64],[e*.101,-.357,1.64],.102,navy,6,.089,'glass')
    beam([e*.244,.223,1.51],[e*.282,-.139,1.47],.066,.076,dark)
  }
}

function quay(ctx) {
  const {k}=ctx
  for(const s of [1085,1211,1374,1512,1722,1927,2123,2278,2369,2458]){
    const g=roadside(ctx,s,-5.97,.79)
    if(g)rescue(g.at(0,0,0,-.63))
  }
  for(const s of [1170,1232,1441,1570,1816,2024,2070,2133,2216,2254,2302,2378,2380])viewer(roadside(ctx,s,-6.14,.77))
  // A sequence of low mooring bitts and timber seats along Pier 1. The
  // gaps preserve the long sight line toward the suspension spans.
  for(const [s,b] of [[2140,2156],[2236,2250],[2308,2321],[2359,2365]]){
    for(let t=s;t<=b;t+=2.65){
      const g=roadside(ctx,t,-6.27,.77)
      if(!g)continue
      const {box,tube,reserve}=g
      reserve(0,0,.89,.65)
      box(0,0,.034,.81,.65,.29,0x776555)
      tube([0,0,.119],[0,0,.455],.155,iron,7,.166)
      tube([-.347,0,.433],[.347,0,.433],.135,dark,7)
      for(const e of both)box(e*.289,0,.547,.109,.26,.088,0x65645a,'metal')
    }
    const g=roadside(ctx,(s+b)*.5,-8.44,2.18)
    if(!g)continue
    const {box,reserve}=g
    reserve(0,0,4.29,1.04)
    box(0,0,.103,4.17,.85,.57,0x9a9184)
    for(let j=-2;j<=2;j++)box(0,.16*j,.455,4.28,.144,.143,0x916a46)
  }
  for(const [a,b] of [[1191,1268],[1460,1490],[1602,1643],[1880,1901],[2080,2115],[2178,2204],[2289,2303],[2327,2348]]){
    let prev
    for(let s=a;s<b;s+=2.73){
      const g=roadside(ctx,s,-5.28,.26)
      if(!g){prev=null;continue}
      const at=g.p(0,0)
      g.reserve(0,0,.34,.34)
      g.tube([0,0,-.34],[0,0,.64],.113,0x625242,6,.107,'dark')
      g.tube([0,0,.603],[0,0,.681],.121,rail,6)
      if(prev){
        const rise=([x,y,h],z)=>[x,y,h+z]
        const mid=at.map((v,i)=>mix(v,prev[i],.5))
        for(const p of [prev,at])k.beam(rise(p,.56),rise(mid,.313),.046,.047,rail)
      }
      prev=at
    }
  }
}

// Floating landing, low gangway sides and the covered waiting area at
// the foot of Old Fulton Street. Use the pier's own orientation.
function landing(ctx) {
  const g=site(ctx,330,363,-.595*180/Math.PI)
  if(!g)return
  const {box,beam,tube,face,reserve}=g
  reserve(0,0,21.6,7.1)
  box(0,0,-.16,21.59,7.18,.68,0x918c7e)
  for(let i=-3;i<=3;i++)for(const e of both){
    const x=3.35*i,y=e*2.72
    tube([x,y,.14],[x,y,4.11],.107,0x526770,7)
    beam([x,y,3.17],[x,y*.11,4.36],.18,.12,iron)
    beam([x,y,3.81],[x,0,4.51],.15,.13,rail)
    if(i===3)continue
    face([x,y*1.2,3.86],[x+3.35,y*1.2,3.86],[x+3.35,0,4.52],[x,0,4.52],i%2?0xc3c7bb:0xb2bbb5,'metal')
    beam([x,y*1.2,3.84],[x+3.35,y*1.2,3.84],.24,.24,teal)
    if(i%2)box(x+1.63,y,3.717,1.93,.16,.077,amber,'light')
    if(e<0){
      face([x,y,.69],[x+3.35,y,.69],[x+3.35,y,2.55],[x,y,2.55],0x596e74,'glass')
      box(x+1.66,y,.441,3.35,.17,.56,iron,'metal')
    }
  }
  box(0,3.31,3.19,9.27,.228,1.05,navy,'metal')
  g.label('FULTON FERRY',0,3.448,3.19,0,1,9.12,.941,0xf3eddf,0x214652)
  for(let j=-4;j<=4;j++)post(g,j*2.46,4.16,0,j%3===0)
  const landing=site(ctx,280.6,404.1,-.619*180/Math.PI)
  if(!landing)return
  landing.reserve(0,0,30.57,7.46)
  landing.box(0,0,-.95,30.61,7.42,2.23,0x4a575a,'metal')
  for(const e of both)for(let i=-2;i<=2;i++){
    const x=6.7*i
    landing.tube([x,e*3.35,-2.86],[x,e*3.35,3.31],.44,0x575044,7,.4)
    landing.tube([x,e*3.35,3.23],[x,e*3.35,3.69],.442,cream,7,.1)
    if(i!==2)landing.beam([x,e*3.34,.99],[x+6.7,e*3.34,.99],.088,.067,rail)
  }
}

// Select surveyed elevations by their wall midpoints in EN metres. Neither
// the building order nor a polygon's first vertex needs to stay constant.
function frontages(ctx) {
  const edges=new Map(),k=ctx.k
  const key=(x,y)=>Math.round(x)*16384+Math.round(y)
  for(let i=0;i<k.data.buildings.length;i++){
    const [height,ring]=k.data.buildings[i]
    if(!ring.length||k.omitted.has(i))continue
    if(ring[0][0]<-620||ring[0][0]>1350||ring[0][1]<-1880||ring[0][1]>692)continue
    for(let j=0;j<ring.length;j++){
      const [x,n]=ring[j],[u,v]=ring[(j+1)%ring.length]
      const w=Math.hypot(u-x,v-n)
      if(w<4.31)continue
      const m=(x+u)/2,b=(n+v)/2
      edges.set(key(m,b),{x:m,n:b,a:Math.atan2(v-n,u-x),w,i,height})
    }
  }
  return (x,n)=>{
    let f=edges.get(key(x,n))
    if(!f){
      for(const u of [-1,0,1])for(const v of [-1,0,1]){
        const test=edges.get(key(x+u,n+v))
        if(test&&Math.hypot(test.x-x,test.n-n)<.744)f=test
      }
      if(!f)return
    }
    const z=ctx.ground(f.x,f.n)
    if(z==null)return
    const g=block(ctx,f.x,f.n,z,f.a)
    const top=k.ground(f.i)+f.height
    return {...g,width:f.w-.37,h:top-z,index:f.i}
  }
}

function awning(g,w,paint,reach,stripe) {
  const {face,strip,beam}=g
  const n=stripe?9:1,r=w/2
  const hem=reach<1 ? .24 : .39
  for(let j=0;j<n;j++){
    const a=mix(-r,r,j/n),b=mix(-r,r,(j+1)/n),col=j%2?0xd9c7ab:paint
    face([a,.32,3.46],[b,.32,3.46],[b,reach,2.86],[a,reach,2.86],col,'dark')
    strip([a,reach,2.86-hem],[b,reach,2.86-hem],hem,col,'dark')
  }
  for(const e of both){
    const u=r*e
    face([u,.32,3.45],[u,reach,2.86],[u,.32,2.86],null,paint,'dark')
    beam([u,.31,2.76],[u,reach,2.86],.053,.062,iron)
  }
}

function stoop(g,w) {
  const {box,beam,face,reserve}=g
  const x=-.21*w
  reserve(x,1.25,2.08,2.46)
  for(let i=0;i<5;i++){
    const top=1.02-.197*i
    box(x,.93+i*.329,top*.5-.226,1.94,i?.349:1.21,top+.452,i%2?0x947663:0x907360)
  }
  for(const e of both){
    const q=x+.868*e
    box(q,.34,2.37,.252,.52,2.92,0xa28777)
    beam([q,.65,2.01],[q,1.34,2.01],.064,.083,dark)
    beam([q,1.34,2.01],[q,2.29,1.213],.067,.079,dark)
    for(let i=0;i<6;i++){
      const y=1.31+.187*i,h=1.999-i*.156
      face([q,y,h],[q,y+.043,h],[q,y+.043,h-1.12],[q,y,h-1.12],iron,'metal')
    }
    const l=x+.705*e
    box(l,.569,1.998,.19,.24,1.946,0x705748)
    face([x,.455,3.24],[l,.455,3.24],[l,.47,2.97],[x,.47,2.97],glass,'glass')
  }
  box(x,.385,2.012,1.389,.183,1.972,0x3c3933,'dark')
  for(const e of both){
    const v=x+e*.343
    face([v-.26,.508,1.97],[v+.26,.508,1.97],[v+.26,.508,2.79],[v-.26,.508,2.79],glass,'glass')
  }
  box(x,.537,3.425,2.27,.76,.272,0x9f856f)
  box(x,.564,3.627,2.45,.797,.112,0xb89981)
  box(x+.17,.514,2.074,.061,.089,.262,0xb89663,'metal')
}

function storefront(g,w,i,type,paint,reach) {
  const {box,strip,face,beam,reserve}=g
  const r=w/2,frame=type===1?0x897567:0x384646
  const side=i%2?1:-1
  const door=(r-.791)*side,post=(r-1.57)*side,far=-r*side
  const col=[0x3d4c53,0x344b4e,0x31404a,0x545b58][i%4]
  reserve(0,.31,w,.69)
  box(0,.129,1.46,w,.249,4.09,frame)
  face([post,.266,.52],[far,.266,.52],[far,.266,2.86],[post,.266,2.86],col,'glass')
  face([post,.266,2.89],[far,.266,2.89],[far,.266,3.27],[post,.266,3.27],glass,'glass')
  box(door,.27,1.331,1.193,.09,2.851,paint,'dark')
  strip([door-.452,.35,.868],[door+.452,.35,.868],1.708,0x405463,'glass')
  const u=door-.451*side
  strip([u-.042,.394,1.079],[u+.042,.394,1.079],.662,0xa68d6b)
  const n=Math.max(2,Math.round((w-1.56)/1.34))
  for(let j=0;j<=n;j++) {
    const p=mix(post,far,j/n)
    face([p-.052,.319,.413],[p+.052,.319,.413],[p+.052,.319,3.337],[p-.052,.319,3.337],frame,'metal')
    if(j===n)continue
    const a=mix(post,far,(j+.12)/n),b=mix(post,far,(j+.88)/n)
    const h=1.02+.15*Math.cos(i*2.4+j)
    strip([a,.289,h],[b,.289,h],.144,0x6a645a)
    if((i+j)%4!==1)strip([a,.282,2.46],[b,.282,2.46],.048,0xf2c18c,'light')
  }
  for(const h of [.539,2.17,2.829])strip([post,.321,h],[far,.321,h],.076,frame)
  box(0,.32,3.53,w+.039,.48,.24,paint,'metal')
  if(reach>.74)awning(g,w-.17,paint,reach,i%5===1)
  else{
    beam([-r,.318,3.12],[r,.318,3.12],.087,.121,frame)
    strip([door-.42,.399,2.99],[door+.42,.399,2.99],.046,amber,'light')
  }
}

function shops(f,style,seed) {
  if(!f||f.h<3.8)return
  const {width:w,h:height,box,beam,floor,clear,at}=f
  const count=style===1?1:Math.max(1,Math.floor(w/5.68))
  const width=w/count
  const stone=[0x947864,0x9a7664,0x8b6757,0x866b5f,0xa2816d]
  const paint=[0x3f6154,0x863f31,0x3c4e5a,0x764833,0x967455,0x555f48]
  const finish=style===2?0xa29c8f:stone[seed%stone.length]
  for(let j=0;j<count;j++){
    const x=-w/2+(j+.5)*width,z=floor(x,.25)
    if(z==null)continue
    const g=at(x,0,z),col=paint[(j*5+seed)%paint.length]
    if(style===1&&clear(x-.21*width,1.47,1.56)){
      stoop(g,width)
    }else{
      const reach=style!==2&&clear(x,1.04,.98)&&hash(j+seed)>.257?1.391:.5
      storefront(g,width-.061,j+seed,style,col,reach)
    }
    if(j>0)box(x-width/2,.24,1.693,.346,.48,4.24,finish)
  }
  box(0,.262,3.875,w+.34,.69,.282,finish)
  for(const e of both) {
    const x=w/2*e
    box(x,.19,1.637,.346,.57,4.17,finish)
    if(style!==2&&height>8){
      beam([x,.174,3.81],[x,.174,height+.073],.211,.337,finish,'stone')
      box(x,.126,height-.58,.48,.562,.241,chalk)
    }
  }
  if(height>6&&style!==2){
    box(0,.18,height-.26,w+.288,.586,.36,finish)
    box(0,.336,height+.02,w+.33,.84,.201,0x75645a)
  }
}

// A few different scales of shopfront make the transition from Columbia's
// short blocks, through Old Fulton, to taller office lobbies on Jay Street.
function localShops(ctx) {
  const {find}=ctx
  const rows=[[-455,-1531],[-449,-1534],[-364,-1566],[-359,-1567],[-354,-1569],
    [-349,-1572],[-265,-1564],[-263,-1558],[-251,-1523],[-249,-1518],
    [-244,-1507],[-242,-1501],[-240,-1495],[-232,-1474],[-228,-1462],
    [-218,-1440],[-217,-1435],[-215,-1430],[-213,-1425],[-207,-1405],
    [-188,-1351],[-184,-1345],[-126,-1184],[-124,-1177],[448,313],[454,309]]
  const retail=[[-430,-1540],[-412,-1546],[-257,-1551],[-230,-1468],[-212,-1418],
    [-203,-1393],[-171,-1308],[-158,-1273],[-143,-1236],[-132,-1202],
    [-217,-789],[-138,-607],[276,261],[356,302],[368,312],[376,295],[418,288],
    [460,304],[453,271],[492,286],[500,290],[525,297],[653,295],[679,294],
    [694,303],[710,309],[695,311],[711,339],[1052,331],[1052,316],[1051,305],
    [1050,282],[1044,151],[1025,149]]
  const lobby=[[254,199],[584,298],[688,261],[696,337],[720,396],[739,427],[1047,219],[1027,214]]
  for(const [list,kind] of [[rows,1],[retail,0],[lobby,2]]){
    list.forEach(([x,y],i)=>shops(find(x,y),kind,59+i))
  }
}

// Iron stair flights and slatted landings sit in front of the window bays.
// Faces keep the railings light enough for the long views down Plymouth.
function escape(g,step,count) {
  const {beam,box,strip,face}=g
  const w=2.54
  for(let j=0;j<count;j++){
    const h=4.95+j*step
    box(0,.833,h,w*2,1.38,.14,dark,'metal')
    for(const e of both){
      const x=e*w
      beam([x,.23,h],[x,1.51,h],.112,.182,iron)
      strip([x,.24,h+.937],[x,1.48,h+.937],.068,iron)
      strip([x,.33,h-1.04],[x,1.42,h],.126,dark)
      strip([x-.17*e,.33,h-.77],[x-.17*e,1.27,h],.079,rail)
    }
    for(let k=0;k<=23;k++){
      const x=w*(k/11.5-1)
      strip([x-.021,1.492,h],[x+.021,1.492,h],1.023,iron)
    }
    strip([-w,1.48,h+.938],[w,1.48,h+.938],.078,iron)
    if(j+1===count)continue
    const x=j%2?-1.79:1.79
    for(const y of [.49,1.33]){
      strip([x,y,h],[-x,y,h+step],.165,dark)
      strip([x,y,h+.95],[-x,y,h+step+.95],.086,rail)
    }
    for(let i=0;i<16;i++){
      const a=mix(x,-x,i/16),b=mix(x,-x,(i+1)/16),z=h+step*(i+.52)/16
      face([a,.461,z],[b,.461,z],[b,1.364,z],[a,1.364,z],rail,'metal')
      if(!(i%3))strip([a-.027,1.33,z-.16],[a+.027,1.33,z-.16],1.05,iron)
    }
  }
  for(const x of [1.69,2.28])beam([x,1.56,2.67],[x,1.56,5.92],.071,.071,iron)
  for(let i=0;i<12;i++)strip([1.66,1.572,2.74+i*.257],[2.31,1.572,2.74+i*.257],.059,iron)
}

function loading(g,w,tag,depth,canopy=tag%3!==0) {
  const {strip,box,face,beam,reserve}=g
  const r=w/2
  const paint=[0x586362,0x795d49,0x4c575f,0x9e9a8d,0x596363][tag%5]
  reserve(0,depth/2,w,depth)
  strip([-r,.233,.04],[r,.233,.04],3.86,dark,'dark')
  if(tag%4){
    strip([.31-r,.25,.42],[r-.31,.25,.42],3.32,paint)
    for(let j=0;j<14;j++) {
      const z=.62+j*.214
      strip([.31-r,.267,z],[r-.31,.267,z],.031,tag%3?iron:salt)
    }
    for(let j=-1;j<=1;j++){
      const x=j*w*.232
      strip([x-.395,.273,2.63],[x+.395,.273,2.63],.385,glass,'glass')
    }
    box(0,.389,3.813,w-.34,.524,.391,rail,'metal')
  }else{
    strip([.21-r,.269,.28],[r-.21,.269,.28],3.32,glass,'glass')
    for(let i=-2;i<=2;i++){
      const x=i*w*.19
      strip([x-.054,.29,.24],[x+.054,.29,.24],3.45,rail)
    }
    for(let i=1;i<=4;i++)strip([.23-r,.29,.722*i],[r-.23,.29,.722*i],.075,iron)
  }
  box(0,(depth+.17)/2,-.053,w,depth-.17,.973,0x8b8780)
  box(0,depth,.317,w,.137,.219,0x474944,'dark')
  if(canopy) {
    const hi=depth+.379
    face([-r,.21,4.19],[r,.21,4.19],[r,hi,4.012],[-r,hi,4.012],0x5d7576,'metal')
    strip([-r,hi,3.82],[r,hi,3.82],.23,0x4c5b59)
    strip([-.886,hi-.11,3.772],[.886,hi-.11,3.772],.059,amber,'light')
    for(const e of both){
      const x=e*.8*r
      beam([x,.31,4.999],[x,hi,4.038],.039,.045,iron)
      strip([e*r,.238,.688],[e*r,.464,.688],.72,0xafa46a)
    }
  }
  for(const e of both){
    const x=(r-.318)*e
    box(x,depth+.056,.289,.29,.212,.468,dark,'dark')
    if(!(tag%3))box(x,depth-.192,.733,.139,.161,1.07,0xd5a553,'metal')
  }
}

// A conversion on Plymouth. The blade letters use flat brass inlay so
// even the projecting sign remains in the existing street batch.
function bakeryBlade(g,x) {
  const {box,beam,face}=g
  const green=0x20433b
  box(x,1.201,3.286,.089,1.982,.083,iron,'metal')
  box(x,1.286,2.856,.148,1.667,.553,green,'metal')
  for(const y of [.56,2.01]){
    beam([x,y,3.302],[x,y,3.096],.05,.049,rail)
    box(x,y,3.288,.104,.134,.084,0xa5814f,'metal')
  }
  for(const z of [2.614,3.096])box(x,1.286,z,.162,1.663,.017,0xc19554,'metal')
  // The horizontal strokes run along the normal to the shop front.
  const letters=[
    [[0,0,0,1,.74,1,1,.86,1,.65,.74,.5,0,.5],[.74,.5,1,.36,1,.14,.74,0,0,0]],
    [[0,0,.5,1,1,0],[.21,.36,.79,.36]],
    [[0,0,0,1],[1,1,0,.43],[.366,.64,1,0]],
    [[1,0,0,0,0,1,1,1],[0,.5,.87,.5]],
    [[0,0,0,1,.73,1,1,.85,1,.62,.73,.466,0,.466],[.53,.466,1,0]],
    [[0,1,.5,.49,1,1],[.5,.49,.5,0]]
  ]
  for(const [i,paths] of letters.entries())for(const path of paths){
    for(let j=0;j+3<path.length;j+=2){
      const y=.574+.251*i+.173*path[j],z=2.716+.281*path[j+1]
      const dy=.173*(path[j+2]-path[j]),dz=.281*(path[j+3]-path[j+1])
      const d=.016/Math.hypot(dy,dz)
      const p=(a,b)=>[x-.078,y+dy*a-dz*d*b,z+dz*a+dy*d*b]
      face(p(-.39*d,-1),p(1+.39*d,-1),p(1+.39*d,1),p(-.39*d,1),0xe7a965,'light')
    }
  }
}

// Small relief behind the cast-iron shop window. The visible opening is
// left clear between the counter, lintel and the glazed transom above.
function windowBox(g,x,y,z,seed) {
  const {face,box,tube}=g
  box(x,y,z+.17,.76,.35,.34,0x805237,'dark')
  box(x,y,z+.362,.804,.403,.067,0xab7552)
  box(x,y,z+.397,.722,.319,.021,0x3b3024,'dark')
  for(let j=0;j<37;j++){
    const r=seed+43*j,a=hash(r)*tau
    const h=.128+.624*hash(r+17),base=x+.59*(hash(r+1)-.5)
    const p=(q,t)=>[base+.294*q*Math.cos(a)-t*Math.sin(a),
      y+.217*q*Math.sin(a)+t*Math.cos(a),z+.391+h*q*(1.43-.43*q)]
    const leaf=[0x687239,0x455c2e,0x587447,0x6f8a51,0x3a532d][j%5]
    face(p(0,0),p(.711,-.082),p(1,0),p(.42,.078),leaf,'dark')
    if(j%6===2){
      const tip=p(1,0)
      tube(tip,[tip[0],tip[1],tip[2]+.071],.052,j%2?0xc17046:0xe3c4a4,4,.018,'dark')
    }
  }
}

function pendant(g,x,y,z,top,r) {
  const {beam,tube}=g
  beam([x,y,z+.07],[x,y,top],.026,.03,iron)
  tube([x,y,z],[x,y,z+.15],r,0x394642,8,r*.342)
  tube([x,y,z-.026],[x,y,z+.005],r*.9,0xd6aa74,8,r,'light')
  tube([x,y,z-.101],[x,y,z-.02],.04,0xffcf9a,6,.067,'light')
}

function bakery(g,w,entry) {
  const {box,beam,strip,face,tube,reserve}=g
  const r=w/2,pine=0x285045,brass=0xb18a52,timber=0x8a5230
  reserve(0,.451,w,.902)
  // The stone doorstep and a painted cast iron frame sit inside the
  // former loading platform. Distinct back and front planes give parallax.
  box(0,.418,-.024,w,.868,.346,0xa8a196)
  strip([-r,.027,.116],[r,.027,.116],3.89,0x3d2a21,'dark')
  for(const end of both)box(end*(r-.081),.288,2.013,.153,.592,3.794,pine,'metal')
  const lo=-r+.164,hi=entry?r-1.56:r-.164
  const span=hi-lo,mid=(hi+lo)*.5,bays=entry?3:4
  // Recessed wood panels in different pools of light. The bread and
  // glass storage jars cast independent silhouettes against the back.
  const panels=entry?5:7
  for(let i=0;i<panels;i++){
    const a=lo+span*i/panels,b=lo+span*(i+1)/panels
    const col=[0x472716,0x592e1c,0x6d371c,0x65351c,0x351d12][(i*3+panels)%5]
    strip([a,.049,.84],[b,.049,.84],1.838,col,'light')
    strip([a,.054,.923],[a+.041,.054,.923],1.75,0x4e3825)
  }
  const board=entry?lo+span*.39:lo+span*.797
  box(board,.133,1.861,1.137,.052,1.226,0x624629,'dark')
  strip([board-.514,.164,1.312],[board+.514,.164,1.312],1.099,0x242b25,'dark')
  for(let j=0;j<8;j++){
    const z=2.306-j*.121,d=j?hash(j+52)*.241:.171
    strip([board-.418,.173,z],[board-.126+d*.568,.173,z],j?.018:.041,j?0x625848:0x99754e,'light')
    if(j){
      strip([board-.066+d*.568,.173,z],[board+.166,.173,z],.018,0x544739,'light')
      strip([board+.264,.173,z],[board+.401,.173,z],.021,0x72604b,'light')
    }
  }
  for(let i=0;i<3;i++){
    const z=1.224+.439*i
    for(const [u,v] of [[lo,board-.57],[board+.57,hi]]){
      if(v-u<.196)continue
      box((u+v)/2,.139,z,v-u,.172,.064,0x633b27,'dark')
      if(i>0)strip([u,.19,z-.043],[v,.19,z-.043],.029,0x995b2e,'light')
      const n=Math.floor((v-u)/.291)
      for(let j=0;j<n;j++){
        const q=hash(61*j+19*i+panels),x=mix(u,v,(j+.5)/n)
        if(q<.116)continue
        if(i===1&&q>.32){
          const col=q>.57?0x795133:0xb98749
          tube([x,.136,z+.042],[x+.057,.13,z+.317],.071,col,5,.045,'dark')
          tube([x-.061,.136,z+.042],[x-.102,.16,z+.259],.059,0xaa6933,5,.032,'dark')
        }else if(i===2&&q<.64){
          const h=z+.162+.093*q
          tube([x,.147,z+.034],[x,.147,h],.077,0x553d29,5,.074,'glass')
          tube([x,.147,h],[x,.147,h+.031],.082,brass,5)
          strip([x-.064,.218,h-.086],[x+.062,.218,h-.086],.052,0xcca870)
        }else{
          const d=.069+.049*q
          face([x-d,.18,z+.03],[x+d,.18,z+.03],[x+d*.717,.175,z+.212],[x-d*.726,.176,z+.211],0xb28759,'dark')
          strip([x-d*.782,.191,z+.192],[x+d*.757,.191,z+.192],.028,0x78512c)
          strip([x-.043,.195,z+.078],[x+.043,.195,z+.078],.076,0xdab989)
        }
      }
    }
  }
  box(mid,.295,.576,span,.462,.876,timber,'dark')
  for(let k=0;k<=12;k++){
    const u=mix(lo+.047,hi-.047,k/12)
    strip([u-.014,.534,.231],[u+.014,.534,.231],.685,0x5f402e)
  }
  box(mid,.356,1.006,span,.604,.091,0xc5ae89)
  for(let k=0;k<bays;k++){
    const a=lo+span*k/bays,b=a+span/bays,x=(a+b)*.5
    pendant(g,x,.294,2.334-.211*(k%2),2.814,.187)
    box(x,.361,1.079,b-a-.134,.368,.072,0x78472a,'dark')
    // A tiered display of round loaves and scored batons.
    for(let j=-1;j<=1;j++){
      const px=x+.317*j,z=1.146+.012*hash(71*k+j),col=hash(j+13*k)>.5?0xa4521a:0xd18b42
      if((j+k)%2){
        tube([px,.362,z-.03],[px,.362,z+.071],.139,col,7,.096,'dark')
        tube([px,.362,z+.071],[px,.362,z+.101],.097,0xbb7432,7,.037,'dark')
        strip([px-.083,.462,z+.037],[px+.083,.462,z+.043],.026,0xe0b17a)
      }else{
        tube([px-.159,.417,z],[px+.141,.404,z+.061],.087,col,6,.062,'dark')
        for(const q of [-1,1])beam([px+q*.052-.026,.491,z+.033],[px+q*.052+.028,.417,z+.106],.02,.017,0xf3d5a7,'stone')
      }
    }
    strip([x-.147,.579,1.031],[x+.113,.579,1.031],.092,0x35302a)
    strip([x-.102,.584,1.084],[x+.061,.584,1.084],.022,0xb29f83)
    strip([a,.312,2.81],[b,.312,2.81],.57,0x3c4c4b,'glass')
    strip([a,.487,2.68],[b,.487,2.68],.033,0x9e6334,'light')
    box(a,.526,1.889,.074,.113,3.365,pine,'metal')
    box(x,.509,3.088,.038,.058,.594,pine,'metal')
  }
  box(hi,.526,1.899,.091,.13,3.38,pine,'metal')
  for(const z of [.204,1.514,2.787,3.416])box(mid,.555,z,span,.128,.079,pine,'metal')
  if(entry){
    const x=r-.828
    box(x,.24,1.862,1.32,.391,3.422,pine,'dark')
    strip([x-.532,.448,.627],[x+.532,.448,.627],1.915,0x36433f,'glass')
    strip([x-.532,.463,2.789],[x+.532,.463,2.789],.578,0x683a22,'light')
    for(const z of [.228,2.649])box(x,.456,z,1.221,.038,.071,brass,'metal')
    box(x-.467,.516,1.504,.047,.046,.72,brass,'metal')
    for(const z of [1.19,1.819])box(x-.467,.484,z,.041,.076,.051,brass,'metal')
    bakeryBlade(g.at(0,.189),.743)
  }
  // Folded fabric canopy with piped hems and a striped leading edge.
  const roof=r+.275
  face([-roof,.161,4.133],[roof,.161,4.133],[roof,1.649,3.569],[-roof,1.649,3.569],pine,'dark')
  strip([-roof,1.649,3.31],[roof,1.649,3.31],.279,pine,'dark')
  for(const e of both){
    const u=e*roof
    face([u,.19,4.131],[u,.19,3.566],[u,1.644,3.566],null,pine,'dark')
    const b=e*(roof-.367)
    beam([b,.204,3.082],[b,1.628,3.54],.042,.049,brass)
    beam([b,.205,4.031],[b,1.628,3.54],.054,.051,dark)
    if(entry||e===1)windowBox(g,e*(r-.517),.658,.151,entry?29:38)
  }
  for(let j=0;j<5;j++){
    const x=mix(-roof,roof,(j+.5)/5)
    beam([x,.163,4.123],[x,1.645,3.586],.031,.024,0x487463)
  }
  for(const z of [3.34,3.415])strip([-roof,1.654,z],[roof,1.654,z],.021,0xd6b784)
  beam([-roof,.562,3.562],[roof,.562,3.562],.13,.146,dark)
}

// Original joints, vent housings and service hardware on the former
// loading bays. All wall equipment below head height stays on the apron.
function services(g,w,left,variant) {
  const {box,strip,beam,tube}=g
  const x=(w*.5-.167)*(left?-1:1),shade=variant?0x643d2c:0x4a5050
  beam([x,.347,4.43],[x,.482,4.193],.084,.092,shade)
  tube([x,.482,.214],[x,.482,4.253],.076,shade,6)
  for(const z of [.507,1.74,2.791,4.02]){
    box(x,.439,z,.211,.13,.107,iron,'metal')
    tube([x,.482,z-.045],[x,.482,z+.048],.096,rail,6)
  }
  if(variant){
    const rusty=0x972f24
    tube([x,.457,1.179],[x,.664,1.179],.116,rusty,6,.104)
    for(const e of both){
      const q=x+.145*e
      tube([x,.595,1.179],[q,.64,1.179],.082,rusty,6)
      tube([q,.626,1.179],[q,.699,1.179],.082,0xae8756,8)
      box(q,.706,1.179,.067,.03,.072,iron,'metal')
    }
    box(x,.412,1.551,.345,.061,.144,0xc45440,'metal')
    strip([x-.114,.446,1.514],[x+.114,.446,1.514],.067,cream)
  }
}

function vent(g,x,z,w,h) {
  const {box,strip,face}=g
  box(x,.381,z,w,.286,h,0x4e575a,'metal')
  strip([x-w*.455,.529,z-h*.43],[x+w*.455,.529,z-h*.43],h*.86,0x232524,'dark')
  const n=Math.ceil(h/.105)
  for(let j=0;j<n;j++){
    const u=z+h*((j+.5)/n-.5)*.86,a=x-w*.441,b=x+w*.441
    face([a,.531,u],[b,.531,u],[b,.582,u-.038],[a,.582,u-.038],0x879392,'metal')
  }
  for(const y of [-1,1])box(x,.488,z+h*.48*y,w+.045,.233,.046,zinc,'metal')
}

function gooseneck(g,x,z,paint) {
  const {beam,tube}=g
  const point=(q,h)=>[x,q,z+h]
  const arm=[point(.199,-.038),point(.403,.21),point(.689,.311),point(.918,.253),point(1.04,.068)]
  for(let j=1;j<arm.length;j++)beam(arm[j-1],arm[j],.044,.048,iron)
  tube(point(1.04,-.039),point(1.04,.106),.223,paint,9,.079)
  tube(point(1.04,-.063),point(1.04,-.039),.212,0xdba363,9,.22,'light')
  tube(point(1.04,-.124),point(1.04,-.054),.047,amber,5,.074,'light')
}

function freightBeam(g,x,z) {
  const {box,beam,tube,strip}=g
  const brown=0x513931
  box(x,1.031,z,.096,1.829,.304,brown,'metal')
  for(const h of [-.147,.147])box(x,1.039,z+h,.265,1.892,.052,iron,'metal')
  beam([x,.169,z+1.896],[x,1.803,z+.144],.052,.062,brown)
  box(x,.242,z+1.862,.316,.252,.287,dark,'metal')
  box(x,1.672,z-.255,.232,.271,.164,dark,'metal')
  tube([x-.143,1.663,z-.29],[x+.142,1.663,z-.29],.128,0x8a6743,8)
  for(const y of [1.57,1.744])beam([x,y,z-.345],[x,1.656,z-1.023],.031,.033,dark)
  strip([x,1.571,z-1.105],[x,1.739,z-1.105],.16,iron)
}

// A road frame held by the seat post. The two wheels, chain, paired
// fork blades, thin rails and drop bars leave open silhouettes.
function repairStand(g) {
  const {box,tube,beam,face,strip}=g
  const enamel=0xd15a2e,hubs=0xa99e8d,chainring=[-.063,0,.287]
  const seat=[-.172,0,.771],stem=[.338,0,.756],toe=[.41,0,.561]
  const rear=[-.507,0,.339],front=[.529,0,.339]
  for(const [x] of [rear,front]){
    const point=(i,r,y)=>[x+r*Math.cos(tau*i/24),y,.339+r*Math.sin(tau*i/24)]
    for(let i=0;i<24;i++){
      const annulus=(r,w,y,col)=>face(point(i,r,y),point(i+1,r,y),
        point(i+1,r-w,y),point(i,r-w,y),col,'metal')
      annulus(.339,.037,0,0x222221)
      annulus(.303,.013,.005,0xb5aca3)
      face(point(i,.33,-.016),point(i+1,.33,-.016),point(i+1,.33,.017),point(i,.33,.017),0x242727,'dark')
      if(i%2===0)strip(point(i-2,.039,.025),point(i,.297,0),.008,zinc)
    }
    tube([x,-.073,.339],[x,.076,.339],.037,hubs,6)
  }
  for(const [a,b,d] of [[seat,stem,.041],[stem,toe,.052],[toe,chainring,.052],[seat,chainring,.038]]){
    beam(a,b,d,d,enamel)
  }
  for(const e of both){
    const hub=p=>[p[0],.061*e,p[2]]
    beam(hub(rear),seat,.02,.021,enamel)
    beam(hub(rear),chainring,.019,.027,enamel)
    beam(hub(front),toe,.026,.034,dark)
    const bar=(x,z)=>[x,.19*e,z]
    beam(bar(.486,.902),bar(.552,.871),.033,.037,dark)
    beam(bar(.552,.871),bar(.575,.784),.033,.037,dark)
    beam(bar(.575,.784),bar(.473,.749),.033,.037,dark)
  }
  tube([-.063,-.022,.287],[-.063,.066,.287],.095,0x31393b,10)
  beam([-.063,.076,.287],[.041,.081,.174],.029,.046,hubs)
  box(.039,.098,.164,.063,.117,.02,dark,'metal')
  for(const e of both)strip([-.505,.07,.335+.03*e],[-.061,.07,.281+.091*e],.011,rail)
  beam([.487,-.195,.902],[.487,.195,.902],.036,.036,dark)
  beam([.316,0,.878],[.49,0,.901],.04,.044,rail)
  beam(stem,[.316,0,.878],.043,.042,dark)
  beam(seat,[-.214,0,.933],.026,.029,rail)
  beam([-.363,0,.964],[-.078,0,.948],.113,.044,0x27272a)
  beam([-.188,-.179,-.841],[-.188,-.179,.833],.069,.068,0x366578)
  beam([-.188,-.179,.83],[-.188,.032,.83],.06,.055,iron)
}

// A shallow repair shop occupies a single recessed industrial entrance.
// The inner face stays in front of the source footprint. The raised door,
// counter, bicycle and lamps sit on distinct planes.
function workshop(g,w,repair) {
  const {box,strip,face,beam,tube,at,reserve}=g
  const r=w*.5,steel=0x465c60,red=0x864536
  reserve(0,.36,w,.72)
  box(0,.305,-.047,w,.728,.377,0x978d7f)
  strip([-r,.04,.112],[r,.04,.112],3.944,0x292928,'dark')
  for(const e of both){
    box(e*(r-.118),.224,2.011,.216,.449,3.836,steel,'metal')
    box(e*(r-.238),.465,1.793,.07,.097,3.31,rail,'metal')
  }
  if(repair){
    // The wall is darker in the corners than above the lit workstand.
    const warm=[0x2c231b,0x4d4030,0x473826,0x3f3525,0x251f19]
    for(let i=0;i<5;i++){
      const a=mix(-r+.256,r-.256,i/5),b=mix(-r+.256,r-.256,(i+1)/5)
      strip([a,.049,.186],[b,.049,.186],2.374,warm[i],'light')
      strip([a,.062,.178],[a+.028,.062,.178],2.354,0x454537)
    }
    strip([.071,.073,1.09],[1.388,.073,1.09],.979,0x38403e,'dark')
    strip([-2.518,.071,.184],[.03,.071,.184],.606,0x223538,'dark')
    for(const h of [.267,.828,2.116])box(0,.105,h,w-.562,.064,.049,0x4d4841,'metal')
    for(const h of [.311,.592]){
      strip([-2.479,.086,h],[-.066,.086,h],.015,0x6f7a79)
      for(const x of [-2.157,-1.41,-.558])strip([x-.112,.093,h+.04],[x+.112,.093,h+.04],.033,zinc)
    }
    // Two spare hanging wheelsets. The spokes cross in opposite pairs.
    for(const x of [-2.019,1.932]){
      const rim=(t,r)=>[x+Math.cos(t)*r,.183,1.756+Math.sin(t)*r]
      for(let i=0;i<20;i++){
        const a=i*tau/20,b=(i+1)*tau/20
        face(rim(a,.33),rim(b,.33),rim(b,.28),rim(a,.28),0x222827,'dark')
        if(i%2===0)strip(rim(a+.26,.041),rim(a,.286),.012,0xbbad8b)
      }
      tube([x,.08,1.756],[x,.251,1.756],.053,zinc,5)
      beam([x,.137,2.227],[x,.199,2.061],.042,.044,rail)
    }
    // Pegboard tools and a red rolling chest with steel pulls.
    box(1.104,.299,.544,1.861,.414,.759,0x7a3629,'dark')
    for(let j=0;j<4;j++){
      const z=.198+.182*j
      strip([.209,.523,z],[1.99,.523,z],.146,j%2?0x80342a:0x8e382a)
      strip([.406,.536,z+.077],[1.803,.536,z+.077],.021,0xaaa08c)
    }
    box(1.133,.328,.943,2.102,.544,.076,0xa17046,'dark')
    for(let j=0;j<7;j++){
      const x=.196+.164*j,h=.116+.301*hash(j+76)
      beam([x,.157,1.924],[x,.166,1.924-h],.054,.06,j%3?0xb8ad94:0xb8462a)
      tube([x,.135,1.927],[x,.216,1.927],.061,0x636b6e,6)
      const y=1.927-h
      if(j%2===0){
        strip([x-.021,.207,y-.031],[x+.027,.207,y],.073,0xb7a382)
        for(const e of both)strip([x+e*.027,.209,y],[x+e*.054,.209,y-.053],.028,zinc)
      }else{
        tube([x,.172,y],[x,.215,y],.056,0xbb8149,6)
        tube([x,.218,y],[x,.224,y],.026,0x2c2d2a,6)
      }
    }
    for(const x of [.72,1.38,1.57,1.79]){
      const z=1.043+.206*hash(19*x)
      tube([x,.31,.987],[x,.31,z],.069,steel,6,.066)
      tube([x,.31,z],[x,.31,z+.06],.066,x>1.6?red:cream,6,.027)
      tube([x,.31,z+.064],[x,.31,z+.121],.029,dark,5,.018)
      strip([x-.05,.377,z-.076],[x+.05,.377,z-.076],.047,x>1.6?0xb59059:0xaaa8a1)
    }
    beam([-.854,.326,2.372],[2.039,.326,2.372],.073,.096,0x515459)
    strip([-.763,.382,2.352],[1.972,.382,2.352],.041,0xdeb992,'light')
    // A clamp holds the bicycle above the counter lip, with enough
    // depth for a transverse handlebar in front of the wall.
    repairStand(at(-.637,.373,1.003))
    strip([-r+.231,.293,2.567],[r-.231,.293,2.567],1.239,0x506764)
    for(let i=0;i<8;i++){
      const z=2.609+i*.151
      strip([-r+.203,.314,z],[r-.203,.314,z],.031,0x86958e)
    }
    box(0,.322,2.575,w-.421,.172,.149,steel,'metal')
    box(0,.327,3.977,w-.063,.463,.321,steel,'metal')
    for(const e of both)gooseneck(g,1.894*e,3.818,red)
  }else{
    const mid=1.385
    for(let i=0;i<4;i++){
      const a=mix(-r+.256,mid,i/4),b=mix(-r+.256,mid,(i+1)/4)
      strip([a,.199,.27],[b,.199,.27],2.684,i%3===2?0x334843:0x455057,'glass')
      box(a,.271,1.701,.069,.117,2.973,dark,'metal')
      if(i%2)strip([a+.066,.243,2.536],[b-.061,.243,2.536],.047,0xe6be96,'light')
    }
    for(const z of [.268,1.063,2.208,2.941])box((mid-r+.256)*.5,.3,z,mid+r-.256,.128,.076,dark,'metal')
    box(2.032,.25,1.59,1.259,.306,2.967,red,'dark')
    strip([1.547,.41,.913],[2.498,.41,.913],1.806,0x354348,'glass')
    box(1.64,.505,1.451,.056,.091,.513,0x967545,'metal')
    vent(g,0,3.543,w-.717,.798)
    gooseneck(g,2.16,3.233,steel)
  }
}

// Partial arched brick reveals on a converted metal-framed loft entrance.
function archBay(g,w,service) {
  const {face,strip,box,reserve}=g
  const col=service?0x5f695e:0x344a49,r=w*.5
  reserve(0,.303,w,.606)
  box(0,.346,-.019,w,.634,.331,0x93887b)
  strip([-r,.112,.119],[r,.112,.119],4.223,0x432f26,'dark')
  const n=5,lo=.297-r,hi=r-.297
  for(let j=0;j<n;j++){
    const a=mix(lo,hi,j/n),b=mix(lo,hi,(j+1)/n)
    strip([a,.152,.216],[b,.152,.216],3.764,j===3?0x473e33:glass,'glass')
    box(a,.205,2.058,.092,.113,3.873,col,'metal')
    if(j!==2)strip([a+.046,.194,2.616],[b-.035,.194,2.616],.061,service?0x986532:0xd49c6b,'light')
  }
  for(const h of [.276,1.146,2.816,3.381]){
    box(0,.221,h,w-.506,.131,.093,col,'metal')
  }
  for(const e of both){
    box(e*(r-.198),.24,1.813,.279,.493,3.432,0x835038)
    box(.57*e,.284,1.607,.117,.152,2.522,col,'metal')
    box(.132*e,.294,1.483,.049,.118,.536,0xb08854,'metal')
    box(e*1.13,.244,.642,.047,.061,.788,col,'metal')
  }
  // A two-colour voussoir course follows each segment of the opening.
  const arc=(j,y,outer=0)=>{
    const a=j*.081-.729
    return [Math.sin(a)*(r-.244+outer)/.666,y,3.29+(Math.cos(a)-.745)*1.997+outer]
  }
  for(let j=0;j<18;j++){
    const a=(y,h)=>arc(j,y,h),b=(y,h)=>arc(j+1,y,h)
    face(a(.413,0),b(.413,0),b(.413,.278),a(.413,.278),[0x8a4934,0x754432,0x995539][j%3])
    face(a(.186,0),b(.186,0),b(.412,0),a(.412,0),0x5e392d)
    face(a(.405,.278),b(.405,.278),[b(.405,.28)[0],.405,4.423],[a(.405,.28)[0],.405,4.423],0x814933)
  }
  strip([-.537,.173,.256],[.537,.173,.256],2.498,0x40301e,'light')
  box(0,.277,1.571,.051,.115,2.571,col,'metal')
  for(const e of both){
    strip([.026*e,.194,.317],[.532*e,.194,.317],1.897,0x333c3d,'glass')
    strip([.056*e,.199,2.456],[.481*e,.199,2.456],.201,0x936734,'light')
    strip([e*.686,.193,.297],[e*(r-.451),.193,.297],.319,col)
  }
  box(0,.446,3.986,.226,.208,.478,0xbaa387)
  if(!service){
    for(const e of both)gooseneck(g,e*(r-.164),3.32,col)
  }
}

// Three adjacent warehouse fronts meet at the bend from Plymouth to
// Jay. The street side is determined by the surveyed wall, so e.g. the
// south frontage is numbered from the corner back towards the bridge.
function plymouth(g,front,j,w) {
  if(front==='north'){
    if(j===7||j===8) bakery(g,w,j===7)
    else if(j===2||j===9) archBay(g,w,j===2)
    else if(j===4) workshop(g,w,false)
    else {
      loading(g,w,j+10,.726,j===0||j===5)
      if(j===6||j===1)services(g,w,true,j===6)
      if(j===6)vent(g,0,3.723,2.921,.531)
      if(j===3)gooseneck(g,.526,3.913,iron)
    }
  }else if(front==='south'){
    if(j===2||j===4) workshop(g,w,j===2)
    else if(j===1) archBay(g,w,true)
    else {
      loading(g,w,j+11,.475,j===3)
      services(g,w,false,j===3)
      if(j===0)gooseneck(g,-.955,3.955,iron)
    }
  }else if(front==='jay'){
    if(j===0||j===2||j===7)archBay(g,w,j===2)
    else if(j===1||j===5)workshop(g,w,false)
    else return false
  }else return false
  return true
}

function warehouse(f,seed,depth,stairs,front) {
  if(!f)return
  const {box,beam,wall,strip,width:w,h,at,clear,floor}=f
  const brick=[0x855141,0x956346,0x734838,0x806258,0x915841][seed%5]
  const trim=seed%2?0xbb9c82:0xa67758
  const n=Math.max(1,Math.round(w/6.47)),bay=w/n
  const stories=Math.max(1,Math.round((h-5.07)/3.89))
  const floorH=(h-4.85)/stories
  const r=w/2
  if(h>7){
    wall([-r,.129,4.51],[r,.129,4.51],[r,.129,h-.19],[-r,.129,h-.19],brick,
      {bay:bay*.5,floor:floorH,style:2,offsetZ:f.p(0,0,4.64)[2]})
    box(0,.234,h-.18,w+.36,.782,.343,0x79665b)
    box(0,.246,h-.69,w+.23,.58,.254,trim)
    for(let j=1;j<stories;j++){
      const z=4.65+j*floorH
      strip([-r,.172,z],[r,.172,z],.226,trim,'stone')
    }
  }
  for(let j=0;j<=n;j++){
    const x=bay*j-r
    box(x,.199,1.731,.587,.627,5.82,brick)
    box(x,.336,.611,.608,.59,.99,0x978170)
    box(x,.331,4.46,.826,.583,.24,chalk)
    if(h>7) {
      beam([x,.181,4.635],[x,.181,h-.31],.411,.467,brick,'stone')
      for(let i=1;i<Math.min(stories,4);i++){
        const z=4.55+i*floorH
        strip([x-.17,.431,z-.163],[x+.17,.431,z+.105],.09,iron)
        strip([x-.17,.431,z+.105],[x+.17,.431,z-.163],.09,iron)
      }
    }
    if(j===n)continue
    const u=x+bay*.5,z=floor(u,.48)
    if(z===null)continue
    const free=[-.4,-.2,0,.2,.4].every(q=>clear(u+bay*q,1.57,1.04))
    const g=at(u,0,z)
    if(front&&free&&plymouth(g,front,j,bay-.566))continue
    loading(g,bay-.566,seed+j,free?depth:.827)
    if(h>7&&j%2===seed%2) {
      const cx=u+bay*.21
      beam([cx,.48,h-.61],[cx,.48,.19],.099,.139,0x665d55)
      for(let m=0;m<Math.min(3,stories);m++)
        box(cx,.476,2.63+m*floorH,.258,.228,.127,rail,'metal')
    }
  }
  if(stairs&&stories>1)escape(at(0,0),floorH,Math.min(stories,6))
  if(front==='north'&&stories>1)freightBeam(at(bay*3.06,0),0,5.46)
  if(front==='south'&&stories>1){
    escape(at(-bay,0),floorH,Math.min(stories,5))
    freightBeam(at(.358,0),0,5.073)
  }
  box(0,.314,4.694,w+.22,.642,.242,trim)
}

function cistern(g,size) {
  const {beam,face,tube,box,strip}=g
  const r=size,base=3.31,h=base+2.11*r
  for(const e of both){
    const y=e*.66*r
    for(const a of both){
      const x=a*.66*r
      beam([x,y,-.281],[x,y,base],.184,.182,dark)
      strip([x,y,.133],[-x,y,base-.31],.154,iron)
      strip([x,y,.133],[x,-y,base-.31],.154,iron)
    }
    beam([-r,y,3.144],[r,y,3.144],.241,.347,iron)
  }
  const point=(i,r,z)=>[Math.cos(tau*i/17)*r,Math.sin(tau*i/17)*r,z]
  for(let i=0;i<17;i++){
    const a=z=>point(i,r,z),b=z=>point(i+1,r,z)
    face(a(base),b(base),b(h),a(h),[0x977256,0x76563e,0x865f46,0x7a5940][i%4],'dark')
    for(const v of [.056,.22,.398,.64,.896]){
      const z=mix(base,h,v)
      strip(point(i,r+.027,z),point(i+1,r+.027,z),.079,dark)
    }
  }
  tube([0,0,h-.083],[0,0,h+r*.578],r+.229,rail,17,.047)
  box(0,0,h+r*.596,.351,.339,.323,dark,'metal')
  for(const x of [-.284,.284])beam([x,r+.128,-.22],[x,r+.128,h+.51],.064,.07,iron)
  for(let j=0;j<h;j+=.39)strip([-.313,r+.15,j],[.313,r+.15,j],.073,iron)
}

function factories(ctx) {
  const {find}=ctx
  const plots=[[-209,-1308,1.73],[-187,-1249,1.56],[773,424,1.16],
    [826,422,.794,1],[929,430,1.72,1],[938,416,1.38],
    [989,415,1.077,1],[1007,425,1.27,1,'north'],[1022,413,1.11,0,'south'],[1055,381,1.9,1,'jay'],
    [1033,309,1.47,1],[1036,386,1.46]]
  for(const [i,[x,y,depth,stairs,front]] of plots.entries())warehouse(find(x,y),i+3,depth,stairs,front)
  for(const [x,y,u,v,size] of [[525,297,527,350,1.94],[653,295,653,303,2.16],
    [826,422,817,409,2.22],[938,416,929,402,2.09],[1007,425,990,437,2.29],
    [1055,381,1063,397,1.87],[1033,309,1023,299,2.37]]){
    const f=find(x,y)
    if(f)cistern(block(ctx,u,v,f.p(0,0,f.h)[2],-.046),size)
  }
}

// Parked local delivery vans and small hatchbacks, each on a short inset
// apron. Fit the two axles to the actual crossfall of the adjacent bank.
function vehicle(g,van,paint,estate) {
  const {face,tube,reserve,floor,strip}=g
  const length=van?2.529:estate?2.339:2.18,r=van ? .348 : .309,axle=van?1.55:1.348
  const w=van ? .971 : .88,sill=van?1.067:.909,roof=van?2.19:estate?1.597:1.436
  const a=floor(-axle,0),b=floor(axle,0),l=floor(0,-w),t=floor(0,w)
  if([a,b,l,t].some(x=>x==null)||Math.abs(a-b)>.27)return
  const floorH=(x,y)=>mix(a,b,.5+.5*x/axle)+y*(t-l)/(2*w)
  const h=(x,y,z)=>[x,y,z+.072+floorH(x,y)]
  const coat=(level,west,east,u,clip)=>[
    h(west,-u*.79,level),h(west+clip,-u,level),h(east-clip,-u,level),h(east,-u*.81,level),
    h(east,u*.81,level),h(east-clip,u,level),h(west+clip,u,level),h(west,u*.79,level)]
  const web=(a,b,col,kind='metal')=>{
    for(let j=0;j<8;j++)face(a[j],a[(j+1)%8],b[(j+1)%8],b[j],col,kind)
  }
  const cover=(poly,col)=>{
    for(let j=1;j<poly.length-1;j++)face(poly[0],poly[j],poly[j+1],null,col,'metal')
  }
  const bumper=coat(.31,-length,length,w-.091,.21)
  const belt=coat(.538,-length-.041,length+.032,w,.175)
  const hood=coat(sill,-length+.047,length-.074,w-.028,.213)
  const screen=coat(sill+.055,-length+.089,length-.543,w-.053,.209)
  const high=coat(roof-.077,-length+(van ? .19 : estate ? .26 : .83),van?1.134:.645,w-.166,.27)
  const cap=coat(roof,-length+(van ? .211 : estate ? .29 : .885),van?1.08:.589,w-.204,.234)
  const tyre=0x242528
  web(bumper,belt,dark,'dark')
  web(belt,hood,paint)
  web(hood,screen,paint)
  web(screen,high,0x283741,'glass')
  web(high,cap,paint)
  cover(cap,paint)
  reserve(0,0,2*length+.7,2*w+.324)
  const pad=(x,y)=>[x,y,(floor(x,y)??-.55)+.058]
  for(let j=0;j<3;j++){
    const x=2*j-3
    face(pad(x,-1.344),pad(x+2,-1.344),pad(x+2,1.344),pad(x,1.344),0x625f59,'dark')
  }
  // Sill, grille, lamp insets and hatch weather strip.
  const nose=(z,y)=>h(length+.038-.13*(z-.54),y,z)
  const tail=(z,y)=>h(-length-.044+.095*(z-.55),y,z)
  face(nose(.564,-.43),nose(.564,.43),nose(.787,.335),nose(.787,-.335),0x252b31,'dark')
  for(let j=0;j<3;j++)strip(nose(.588+.063*j,-.354),nose(.588+.063*j,.354),.016,rail)
  face(tail(.552,-.46),tail(.552,.46),tail(.647,.46),tail(.647,-.46),dark,'metal')
  strip(tail(.756,-.119),tail(.756,.119),.052,iron)
  for(const e of both){
    const u=w*e
    const shell=(t,z)=>h(t,e*(w+.013),z)
    strip(shell(-.935,.366),shell(.916,.366),.044,dark)
    face(shell(-.29,.409),shell(-.274,.409),shell(-.236,sill-.073),shell(-.255,sill-.073),iron)
    for(const j of both){
      const x=j*axle,z=(floor(x,u)??0)+r+.044
      tube([x,.74*u,z],[x,u+e*.062,z],r,tyre,12,r,'dark')
      tube([x,u+e*.064,z],[x,u+e*.083,z],r*.613,rail,8)
      const wheel=(q,r)=>[x+r*Math.cos(q*tau/8),u+e*.093,z+r*Math.sin(q*tau/8)]
      for(let p=0;p<8;p+=2)face(wheel(p,.068),wheel(p,.154),wheel(p+1,.154),wheel(p+1,.068),0x3b3938)
    }
    const back=-length+.151,sash=van ? .298 : -.272
    const glaze=(x,v)=>h(x,e*(w-.047-.108*v),mix(sill+.053,roof-.072,v))
    if(van) {
      face(glaze(back,.001),glaze(sash,.001),glaze(sash,.998),glaze(back+.08,.998),paint,'metal')
      for(const z of [.12,.82])strip(glaze(back+.291,z),glaze(sash-.122,z),.037,zinc)
    }else{
      face(glaze(sash-.12,.001),glaze(sash+.016,.001),glaze(sash-.109,.998),glaze(sash-.242,.998),dark,'metal')
    }
    const v=van?1.39:.946
    face(h(v,u,sill+.03),h(v,u+e*.192,sill+.09),h(v,u+e*.223,sill+.22),h(v,u,sill+.19),paint,'metal')
    const body=(x,y,z)=>h(x,y*e,z)
    strip(body(length+.03,.386,.676),body(length+.03,w*.754,.653),.037,0xdec593)
    strip(body(-length-.037,.488,.711),body(-length-.037,w*.724,.705),.051,0xc68b61)
    face(body(length+.027,.304,.612),body(length+.027,w*.783,.597),
      body(length-.001,w*.791,.824),body(length,.361,.778),0xd8d8bb,'glass')
    face(body(-length-.034,.466,.606),body(-length-.03,w*.76,.625),
      body(-length-.01,w*.761,.871),body(-length-.01,.403,.796),0x9c3431,'glass')
    if(estate||van) {
      const a=h(-length+.712,.58*e,roof+.047),b=h(.233,.58*e,roof+.047)
      g.beam(a,b,.077,.099,rail)
    }
    const grip=(x,z)=>h(x,u+e*.021,z)
    strip(grip(v-.816,sill-.131),grip(v-.603,sill-.131),.039,rail)
  }
  for(const e of both){
    const x=(length+.031)*e
    strip(h(x,-.217,.427),h(x,.217,.427),.14,e<0?0xbebbab:0x42484b)
  }
}

// The old industrial street continues beyond the turned cycleway.
// Its inset pair of disused rails stops at the pedestrian plaza. The
// side street and loading pads are scenery, separate from the course.
function jayCorner(ctx) {
  const lane=site(ctx,1052.8,417.881,-2.43)
  if(!lane)return
  const {at,face,floor,clear,reserve}=lane
  reserve(27,0,57.8,12.62)
  for(let i=0;i<23;i++){
    const u=i*2.39,v=u+2.39
    // Use the same transverse slope for the pavers and both rails.
    // Sampling the uneven bank again under a rail can bury it in the slab.
    const span=x=>[floor(x,-2.083),floor(x,2.083)]
    const low=span(u),high=span(v)
    if([...low,...high].includes(null))break
    const road=(x,y,h)=>{
      const [l,r]=x===u?low:x===v?high:span(x)
      return [x,y,mix(l,r,.5+y/4.166)+h]
    }
    const band=(a,b,z,color,kind='stone')=>
      face(road(u,a,z),road(v,a,z),road(v,b,z),road(u,b,z),color,kind)
    band(-2.083,2.083,.046,i%4?0x676461:0x6d6a66,'dark')
    for(const e of both){
      const center=.756*e
      band(center-.109,center+.109,.076,0x38393a,'dark')
      band(center-.041,center+.041,.097,0x908d82,'metal')
      band(e*2.086,e*2.291,.077,0x827f77)
      const pad=(x,y)=>[x,y,(floor(x,y)??-.27)+.032]
      const a=e*2.203,b=e*5.349
      face(pad(u,a),pad(v,a),pad(v,b),pad(u,b),0x605e58,'dark')
      if(i<10){
        const y=e*1.847
        for(let j=0;j<6;j++){
          const a=mix(u,v,j/6),b=mix(u,v,(j+.934)/6)
          face(road(a,y,.063),road(b,y,.063),road(b,y+e*.226,.063),
            road(a,y+e*.226,.063),j%3?0x838077:0x938c82)
        }
      }
    }
  }
  for(const [x,y,van,c] of [[9.78,-3.73,true,0xe0dcd0],[18.58,3.741,false,0x8e5144],
    [31.49,-3.71,false,0x586474],[45.26,3.63,true,0xb0aea7]]){
    const z=floor(x,y)
    if(z==null||![-2,0,2].every(d=>clear(x+d,y,1.48)))continue
    vehicle(at(x,y,z,y<0?Math.PI:0),van,c,true)
  }
  for(const [u,v] of [[6.101,3.093],[18.266,-3.437],[33.718,3.29]]){
    const z=floor(u,v)
    if(z==null||!clear(u,v,.948))continue
    const g=at(u,v,z,v>0?Math.PI:0)
    g.tube([0,0,-.19],[0,0,4.619],.093,iron,6,.051)
    g.tube([0,0,-.169],[0,0,.489],.142,iron,6,.113)
    g.beam([0,0,4.546],[0,.706,4.807],.068,.072,rail)
    g.beam([0,.706,4.807],[0,1.102,4.667],.068,.071,rail)
    g.tube([0,1.102,4.489],[0,1.102,4.698],.284,rail,7,.086)
    g.tube([0,1.102,4.397],[0,1.102,4.481],.123,0xedbc7b,7,.219,'light')
  }
  for(const y of [-1.944,-.615,.615,1.944]){
    const z=floor(.12,y)
    if(z==null)continue
    const p=at(.12,y,z)
    p.tube([0,0,-.096],[0,0,.812],.103,iron,7,.083)
    p.tube([0,0,.612],[0,0,.711],.091,0xebba68,7,.087)
    p.tube([0,0,.809],[0,0,.858],.098,rail,7,.063)
  }
  // Two short raised flower beds edge a timber bench. Neither the
  // street furniture nor the concrete platform overlaps the cycle lane.
  for(const [x,y,turn] of [[.964,3.927,0],[2.436,-3.907,Math.PI]]){
    const z=floor(x,y)
    if(z==null||!clear(x,y,2.08))continue
    const g=at(x,y,z,turn)
    g.box(0,0,.007,5.143,1.387,.31,0x898a84)
    for(const e of both){
      g.box(1.794*e,0,.389,1.32,.998,.543,0x9d9584)
      g.box(1.794*e,0,.675,1.42,1.1,.092,0xc1b7a6)
      windowBox(g,1.811*e,0,.412,18+e*4)
      g.box(.924*e,.013,.341,.154,.55,.48,dark,'metal')
    }
    for(let j=0;j<4;j++)g.box(0,-.269+.173*j,.605,2.178,.148,.071,oak,'dark')
    for(const e of both){
      g.beam([e*.924,.194,.543],[e*.924,.411,1.102],.046,.063,iron)
      g.box(e*1.794,0,.719,1.18,.896,.041,0x442f22,'dark')
    }
    for(const z of [.869,1.047])g.box(0,.364,z,2.066,.055,.142,0x93603c,'dark')
  }
  const bike=site(ctx,1052.69,406.919,-92.56)
  if(bike&&bike.clear(0,0,1.86)){
    bike.reserve(0,0,2.809,1.377)
    for(const x of [-.572,.572]){
      const z=bike.floor(x,0)
      if(z==null)continue
      bike.beam([x,0,z-.107],[x,0,z+.738],.056,.071,iron)
    }
    bike.beam([-.609,0,.722],[.609,0,.722],.061,.066,iron)
    for(const e of both){
      const z=bike.floor(e*.264,e*.311)
      if(z!=null)parkedBike(bike.at(e*.264,e*.311,z,e>0?0:Math.PI),e+1)
    }
  }
}

function parking(ctx) {
  const locations=[24,111,243,285,341,-482,490,-524,600,-901,-2542,2556,-2735,2750,
    -2806,-2949,2969,-3081,3205,3388,-3518,3532,-3574,3567,-3620]
  const colors=[0xd6d4cb,0x596571,0x873f38,0x343f44,0xbabdbb,0x365263]
  for(const [i,tag] of locations.entries()) {
    const s=Math.abs(tag),d=Math.sign(tag)
    const g=roadside(ctx,s,6.61*d,1.389)
    if(!g)continue
    let space=true
    for(let j=-2;j<=2;j++){
      const [x,y]=g.p(1.131*j,0)
      if(!g.clear(1.131*j,0,1.369)||ctx.busy(x,y,1.21))space=false
    }
    if(!space)continue
    const van=i%5===1||s===3205
    vehicle(g.at(0,0,0,d<0?Math.PI:0),van,van&&i%2?0xd8d7cd:colors[i%colors.length],i%3===2)
  }
}

// Returns occupied(east, north, padding, plants). The plant pass also
// excludes hard surfaces, which remain usable by walkers.
export function riverside(kit) {
  const ctx={k:kit,...sampleBanks(kit),...occupancy()}
  pavement(ctx)
  promenade(ctx)
  service(ctx)
  yards(ctx)
  piers(ctx)
  tide(ctx)
  quay(ctx)
  landing(ctx)
  ctx.find=frontages(ctx)
  localShops(ctx)
  factories(ctx)
  jayCorner(ctx)
  parking(ctx)
  return ctx.busy
}

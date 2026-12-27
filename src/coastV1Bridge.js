import {V} from './models.js'
import {abs,max,min,mix,mod} from './route.js'
import {finish as M} from './coastV1Kit.js'

const sides=[-1,1]
const ink=0x354042,cast=0xb8b5a9,shadow=0x484e4e
const coatings=[0xa24532,0x697383,0xc6c5bb,0x426669,0x6a756c]

// The old survey still chooses the stations and the cut beneath the
// carriageway. Fit the above-deck structure to those stations once, before
// drawing any chunks. In plan view a suspension cable should be a chord,
// not a wire that follows every turn and bank in the deck.
const plans=new WeakMap()
export function spanDesign(plan,route){
  const {centre:c,half,narrow,suspension}=plan
  const index=Math.round((c-(narrow?1733:845))/(narrow?1772:2420))
  const style=narrow?-1:suspension?[0,4,2,3,4][mod(index,5)]:1
  const kind=['suspension','causeway','stays','bow','truss'][style]||'timber'
  const rows=Array.from({length:2*half+1},(_,i)=>route.sample(c-half+i))
  const at=s=>rows[s-c+half]
  const shape={kind,at,index,paint:coatings[style],start:c-half,end:c+half}
  plans.set(plan,shape)
  if(narrow||style===1||style===4)return shape

  // Fit the tower spacing to a straight segment. Reject long chords that
  // would require an implausibly wide outrigger. Every metre checks both
  // sides against the actual variable lane and its bank.
  function width(a,b){
    let x=0
    for(let i=a;i<=b;i++){
      const row=at(i),line=mix(at(a).x,at(b).x,(i-a)/(b-a))
      x=max(x,row.width+abs(row.x-line))
    }
    return x
  }
  let score=Infinity
  for(let stride=plan.tower+2;stride>=15;stride-=3){
    for(let d=-18;d<=18;d+=3){
      const l=c+d-stride,r=c+d+stride,mid=c+d
      const spanLeft=style===2?mid:l,spanRight=style===2?mid:r
      const reach=style===2?stride+7:Math.round(stride*(style===0?.986:.72))
      const start=spanLeft-reach,end=spanRight+reach
      if(start<c-half+1||end>=c+half)continue
      let clear=style===2?0:width(l,r)
      if(style!==3)clear=max(clear,width(start,spanLeft),width(spanRight,end))
      for(const i of style===0?[l,r,start,end]:[spanLeft,spanRight]){
        const row=at(i)
        clear=max(clear,row.width+.061+1.34*abs(row.dx))
      }
      const value=clear+abs(d)*.033-stride*(style===0?.21:.131)
      if(clear>6.01||score<value)continue
      score=value
      Object.assign(shape,{l:spanLeft,r:spanRight,a:start,b:end,wing:clear+1.069})
    }
  }
  if(!Number.isFinite(score)){
    shape.kind='truss'
    return shape
  }
  const {a,b,l,r,wing}=shape
  const high=style===2?23.64:style===3?13.754:11.161+.057*(r-l)
  const top=s=>at(s).y+high
  shape.high=high
  if(style===2){
    // Cables run from paired bearing planes on the pier to individual
    // anchor shoes. Each straight stay gets a final clearance check.
    shape.fan=[]
    for(const side of sides)for(const dir of sides){
      for(let length=9;length<=l-a;length+=4){
        const station=l+dir*length
        const apron=at(station)
        const y=high-6.91+length*.165
        let foot=apron.width+.694
        for(let k=1;k<length;k++){
          const u=k/length,base=at(l+dir*k)
          const x=mix(at(l).x+side*wing,apron.x,u)
          foot=max(foot,(base.width+.41-side*(x-base.x))/u)
        }
        if(foot<apron.width+2.25)shape.fan.push({station,side,foot,y})
      }
    }
    return shape
  }
  if(style===3){
    shape.arc=i=>{
      const t=(i-l)/(r-l)
      return mix(at(l).y,at(r).y,t)+.926+4*t*(1.-t)*high
    }
    return shape
  }
  let sag=min(high-3.82,(r-l)*.162)
  for(let i=l+1;i<r;i++){
    const u=(i-l)/(r-l)
    sag=min(sag,(mix(top(l),top(r),u)-at(i).y-2.417)/(4*u*(1-u)))
  }
  shape.arc=i=>{
    if(i<l)return mix(at(a).y+1.021,top(l),(i-a)/(l-a))
    if(i>r)return mix(top(r),at(b).y+1.021,(i-r)/(b-r))
    const t=(i-l)/(r-l)
    return mix(top(l),top(r),t)-4*t*(1.-t)*sag
  }
  return shape
}

function tower(m,r,shape,z){
  const {wing,high,kind,paint}=shape
  const fan=kind==='stays',tint=fan?0xf0ead9:paint
  const x=r.x,y=r.y
  const point=(dx,h,d=0)=>V(x+dx,y+h,z+d)
  const box=(dx,h,d,w,b,t,tone,substance,shade=1)=>m.box(x+dx,y+h,z+d,w,b,t,tone,substance,shade)
  // Structural head beam, pier cap and external bearings carry the tower
  // down to two feet in the ravine even when the deck has rolled.
  const drop=max(24,.39*y)+6
  box(0,-1.88,0,2*wing+2.01,1.44,2.53,cast,M.cement)
  box(0,-1.204,0,2*wing+2.18,.193,2.719,0x898579,M.cement)
  for(const side of sides){
    const u=wing*side
    box(u,-drop*.5-1.4,0,1.853,drop,2.22,cast,M.cement)
    const hearth=r.bridge*max(21,.36*r.y)
    box(u,-hearth-.92,0,2.81,5.38,3.139,0x928e85,M.stone)
    box(u,.074,0,1.77,2.774,2.037,cast,M.cement)
    box(u,1.416,0,1.93,.224,2.164,0xd4cdbd,M.slate)
    box(u,1.611,0,1.578,.192,1.879,shadow,M.steel)
    box(u,high*.5+1.18,0,1.069,high-.43,1.226,tint,fan?M.cement:M.enamel)
    for(const d of sides){
      for(const edge of sides){
        box(u+edge*.519,high*.5+1.259,d*.637,.097,high-.67,.093,tint,M.bolt,1.17)
      }
      // A recessed vertical seam catches the thin sunlight on a tower.
      box(u+.563*d,high*.5+1.27,0,.071,high-.65,.286,tint,M.enamel,.83)
      for(const dy of [1.843,4.86,8.97,high-3.42,high-.761])
        box(u,dy,d*.626,1.056,.114,.083,tint,M.bolt,.81)
    }
    box(u,high+.772,0,1.332,1.62,1.553,tint,M.enamel)
    box(u,high+1.612,0,1.51,.157,1.754,shadow,M.steel)
    box(u,high+1.806,0,.261,.296,.257,0xdb6738,M.reflector)
    box(u,high+1.917,0,.316,.072,.309,ink,M.steel)
    if(!fan){
      box(u,high+.147,0,.783,.617,2.317,0x5e3d35,M.steel)
      box(u,2.557,.706,.421,1.379,.065,0x343632,M.enamel)
      for(let k=0;k<3;k++){
        const v=2.077+k*.442
        box(u,v,.747,.354,.192,.027,0xe9c669,M.reflector)
      }
      for(const v of [1.954,3.097])for(const off of [-.152,.152])
        box(u+off,v,.771,.039,.039,.022,0x8e8d7d,M.steel)
    }
    // Internal braces tie the underside of the main girder into the cap.
    m.beam(point(u,-5.89),point(.21*u,-2.11),.983,.868,cast,M.cement)
  }
  const upper=high+.33,lower=high-(fan?6.91:4.17)
  for(const h of [lower,upper]){
    box(0,h,0,wing*2,.628,.721,tint,M.enamel,.864)
    for(const d of sides)box(0,h+d*.348,0,wing*2,.108,.939,tint,M.bolt)
  }
  for(const side of sides){
    const x0=side*(wing-.538)
    const knee=fan?3.17:2.43
    m.beam(point(x0,lower-knee),point(x0*.571,lower-.21),.545,.343,tint,M.enamel)
    m.beam(point(x0,upper-.317),point(0,lower+.29),.234,.215,tint,M.enamel)
    m.beam(point(x0,lower+.317),point(0,upper-.29),.224,.214,tint,M.enamel)
    box(x0*.489,upper-.032,0,.209,1.104,1.035,tint,M.enamel)
    for(let i=0;i<3;i++)box(x0*.489,upper-.278+i*.263,.554,.082,.082,.069,0x776a5e,M.steel)
  }
  box(0,.5*(upper+lower),0,.241,upper-lower,.284,tint,M.enamel)
  for(let j=-2;j<=2;j++){
    const k=j*(wing-.925)*.45
    box(k,lower-.077,.412,.124,.563,.102,tint,M.bolt)
  }
  if(!fan){
    const side=r.s===shape.l?-1:1
    for(const d of sides)box(side*(wing+.772),high*.5+.942,d*.231,.073,high+.294,.051,0x664637,M.steel)
    for(let i=2;i<high+1;i+=.361)box(side*(wing+.772),i,0,.055,.036,.519,0xa3947d,M.steel)
    for(let i=2.6;i<high+.71;i+=2.8)box(side*(wing+.612),i,0,.361,.089,.571,0x6a5848,M.steel)
  }
}

function suspended(m,row,start,h){
  const {at,a,b,l,r,wing,paint,arc}=h
  const s=row.s,z=start-s,x=row.x,y=row.y
  if(s===l||s===r)tower(m,row,h,z)
  const cantilever=(u,tint)=>{
    const rim=(row.width+.171)*Math.sign(u)
    m.beam(V(x+rim,y+row.bank*rim-.644,z),V(x+u,y-.644,z),.424,.487,tint,M.enamel)
    m.beam(V(x+rim,y+row.bank*rim-1.17,z),V(x+u,y-.65,z),.225,.195,tint,M.enamel)
  }
  if(h.kind==='stays'){
    if(s!==l)return
    for(const {station,side,foot,y:rise} of h.fan){
      const road=at(station),k=side*foot
      const anchor=V(road.x+k,road.y+.431+road.bank*side*road.width,start-station)
      const crown=V(x+side*wing,y+rise,z)
      m.rod(anchor,crown,.071,0xd3d0c1,M.wire,6)
      m.rod(anchor,anchor.clone().lerp(crown,.057),.116,0x8f918d,M.steel)
      m.beam(anchor.clone().sub(V(0,1.163,0)),anchor,.443,.52,shadow,M.steel)
      m.beam(V(road.x+side*road.width,anchor.y-1.112,anchor.z),
        V(anchor.x,anchor.y-1.112,anchor.z),.48,.49,paint,M.enamel)
    }
    return
  }
  if(s<a||s>b)return
  const line=(i,side)=>{
    const p=i<l?a:i>r?r:l,q=i<l?l:i>r?b:r
    return V(mix(at(p).x,at(q).x,(i-p)/(q-p))+wing*side,arc(i),start-i)
  }
  for(const side of sides){
    const atSpan=line(s,side),u=atSpan.x-x
    if(s<b)m.rod(atSpan,line(s+1,side),.126,paint,M.wire,9)
    if(s===a||s===b){
      cantilever(u,paint)
      m.box(x+u,y+.075,z,1.3,2.9,2.115,cast,M.cement)
      m.box(x+u,y+1.566,z,1.372,.173,2.184,0xa49b90,M.slate)
      m.box(x+u,y+1.804,z,.72,.414,1.41,paint,M.enamel)
      continue
    }
    if(s===l||s===r||mod(s-l,4))continue
    const ra=side*(row.width+.712)
    const hook=V(x+ra,y+row.bank*side*row.width+.537,z)
    if(atSpan.y<hook.y+.32)continue
    const axis=line(s+1,side).sub(line(s-1,side)).normalize().multiplyScalar(.166)
    m.rod(atSpan.clone().sub(axis),atSpan.clone().add(axis),.177,0x6b5143,M.steel,8)
    for(const d of sides){
      const v=V(0,0,d*.06)
      m.rod(hook.clone().add(v),atSpan.clone().add(v),.0225,0x706f64,M.wire,4)
    }
    m.rod(hook,hook.clone().lerp(atSpan,min(.68,.642/(atSpan.y-hook.y))),.062,shadow,M.steel)
    cantilever(ra,paint)
    m.box(x+ra,y+row.bank*side*row.width-.04,z,.21,1.116,.273,paint,M.enamel)
    m.box(hook.x,hook.y,hook.z,.291,.227,.334,shadow,M.steel)
  }
}

function bow(m,row,start,h){
  const {l,r,wing,paint,arc,at}=h,s=row.s
  if(s<l||s>r)return
  const top=(i,d)=>V(mix(at(l).x,at(r).x,(i-l)/(r-l))+wing*d,arc(i),start-i)
  for(const d of sides){
    const p=top(s,d)
    if(s<r){
      const q=top(s+1,d)
      m.beam(p,q,.741,.83,paint,M.enamel,1,0)
      for(const t of sides){
        const y=V(0,t*.426,0)
        m.beam(p.clone().add(y),q.clone().add(y),.897,.086,0x88928c,M.bolt,1,0)
      }
    }
    if(s===l||s===r){
      m.box(p.x,p.y-1.076,p.z,1.682,3.24,2.47,cast,M.cement)
      m.box(row.x,row.y-1.648,p.z,wing*2+1.22,.832,2.438,cast,M.cement)
      continue
    }
    if((s-l)%4)continue
    const foot=V(row.x+d*(row.width+.541),row.y-.42,start-s)
    m.beam(foot,p,.102,.132,0xc4c4b8,M.steel)
    const first=m.pos.length
    m.box(foot.x,foot.y+.241,foot.z,.425,1.34,.587,paint,M.enamel)
    m.fitPosts(first,row,foot.z,foot.x-row.x)
    if(s-l>=10&&r-s>=10){
      if(d===1)m.beam(p,top(s,-d),.461,.393,paint,M.enamel)
      if(r-s>14)m.beam(p,top(s+4,-d),.171,.163,paint,M.enamel)
    }
  }
}

function truss(m,row,start,h){
  const {at,paint}=h,s=row.s
  const base=h.start+15,end=h.end-15
  if(s<base||s+6>end||(s-base)%6)return
  const node=(u,d,t)=>{
    const p=at(u)
    return V(p.x+d*(p.width+1.3),p.y+t,start-u)
  }
  for(const d of sides){
    const top=node(s,d,7.76)
    m.beam(top,node(s+6,d,7.76),.412,.422,paint,M.enamel)
    for(const i of [s,...(s+12>end?[s+6]:[])]){
      m.beam(node(i,d,-.833),node(i,d,7.98),.421,.317,paint,M.enamel)
      m.beam(node(i,d,-.913),node(i,d*.63,-.913),.517,.515,paint,M.enamel)
      if(d>0)m.beam(node(i,d,7.71),node(i,-d,7.71),.326,.383,paint,M.enamel)
    }
    const ray=(s-base)%12===0
    m.beam(node(s,d,ray?.372:7.65),node(s+6,d,ray?7.65:.372),.198,.186,paint,M.enamel)
    m.beam(top,node(s+6,-d,7.76),.13,.104,paint,M.enamel)
  }
}

export function landmark(m,row,start){
  const h=plans.get(row.span)
  if(!h)return
  if(h.kind==='suspension'||h.kind==='stays')suspended(m,row,start,h)
  if(h.kind==='bow')bow(m,row,start,h)
  if(h.kind==='truss')truss(m,row,start,h)
}

export function pier(m,row,z,narrow,point){
  const h=plans.get(row.span)
  if(!h)return
  const s=row.s,kind=h.kind
  const main=kind==='suspension'||kind==='bow'||kind==='stays'
  if(main){
    if(kind==='stays'&&s>=h.a&&s<=h.b)return
    if(kind==='suspension'&&s>=h.l-4&&s<=h.r+4)return
    if(kind==='bow'&&s>h.l&&s<h.r)return
  }
  const step=narrow?9:kind==='causeway'?21:18
  const seat=(kind==='bow'&&(s===h.l||s===h.r))
  if(!seat&&(mod(s-h.start,step)||row.softness>.931))return
  if(kind==='bow'&&!seat&&min(abs(s-h.l),abs(s-h.r))<8)return
  const depth=narrow?29:max(row.y*.398,23.1)+5.38
  if(narrow){
    for(const side of sides){
      const x=side*(row.width-.367)
      const foot=point(row,x*1.34,-depth)
      m.beam(foot,point(row,x,-.53),.452,.421,0x685541,M.wood)
      m.beam(point(row,-x,-7.23),point(row,x,-.77),.211,.235,0x7a6452,M.wood)
      m.beam(point(row,x,-6.07),point(row,-x,-12.04),.188,.19,0x706053,M.wood)
    }
    m.box(row.x,row.y-.826,z,2*row.width+.97,.441,.428,0x7d6044,M.wood)
    return
  }
  const w=seat?2*h.wing+.946:2*row.width+.157
  m.box(row.x,row.y-1.872,z,w,.897,1.91,cast,M.cement)
  m.box(row.x,row.y-1.397,z,w+.21,.193,2.01,0xa29f94,M.slate)
  for(const side of sides){
    const d=side*(seat?h.wing:.96)
    m.box(row.x+d,row.y-depth*.5-1.66,z,1.246,depth,1.543,cast,M.cement,.922)
    const root=V(row.x+d,row.y-5.013,z)
    m.beam(root,V(row.x+.462*w*side,row.y-2.16,z),1.432,.913,cast,M.cement)
    const bed=row.y-max(3.86,row.bridge*max(21,.36*row.y))-.122
    m.box(row.x+d,bed-.71,z,1.812,4.756,2.67,0x898378,M.stone)
    m.box(row.x+d,bed+1.338,z,1.876,.489,2.734,0x8a877d,M.cement)
    m.box(row.x+d,row.y-2.89,z,1.291,1.082,1.67,0xc6c3bb,M.cement)
  }
}

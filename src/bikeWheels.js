import {Tubing,mountPart,bikeFinish,black,gun,carbon,alloy,steel} from './tubing.js'
import {tyre,composite,machined} from './finish.js'
import {cos,sin,TAU} from './route.js'

// Tyre outer radius and hub centres stay on the contact points used by
// the pedal rig, steering, the snow ski and the hydrofoil mechanism.
export const wheels={
  aero:    {tyre:15,depth:66,spokes:20},
  summit:  {tyre:14,depth:24,spokes:28},
  gravel:  {tyre:23,depth:34,spokes:28,tan:true,tread:2},
  arch:    {tyre:16,depth:54,spokes:5},
  hardtail:{tyre:27,depth:26,spokes:28,tan:true,tread:4,trail:true},
  linkage: {tyre:31,depth:29,spokes:32,tread:6,trail:true},
  coil:    {tyre:34,depth:33,spokes:32,tread:8,trail:true}
}

function tread(m,r,w,bite){
  const n=bite===8?49:bite===2?74:54
  for(let i=0;i<n;i++){
    const a=TAU*i/n
    const side=i%2?1:-1
    const tooth=(x,angle,tilt,span,h,twist)=>{
      const d=r+h*.44
      m.block([x,d*cos(angle),d*sin(angle)],[span,h*1.12,bite>4?14:9],0x1a1c22,[angle,twist,tilt])
    }
    tooth(.162*side*w,a,0,w*(i%3?.805:1.12),bite,.246*side)
    if(bite>2)for(const s of [-1,1]){
      const e=a+s*.047,d=r-.174*w+bite*.51
      m.block([s*w*.648,d*cos(e),d*sin(e)],[w*.51,bite+1.6,i%2?15:12],i%5?0x212328:0x272b32,[e,s*.239,-s*.632])
    }
  }
}
function rotor(m,x,r){
  // Two friction tracks, open vents and six swept arms.
  m.band(x,r-6,r,2.5,steel,60)
  m.band(x,r-14,r-10,2.1,alloy,60)
  m.band(x,13,25,3.3,gun,24)
  for(let i=0;i<18;i++){
    const a=i*TAU/18
    const spoke=(t,d)=>[x,d*cos(t),d*sin(t)]
    m.rod(spoke(a,r-11),spoke(a+.045,r-4),2.4,steel,2.2,5)
    if(i%3)continue
    m.loft([[...spoke(a-.16,19),2.2,6],[...spoke(a,43),2.1,4.6],
      [...spoke(a+.085,r-11),1.57,3.4]],gun,6)
    m.hub(x-2,19*cos(a-.16),19*sin(a-.16),2.9,3,alloy,6)
  }
}
function buildWheel(name,front){
  const {tyre:w,depth,spokes,tan,tread:bite=0,trail}=wheels[name]
  const m=new Tubing(tyre)
  const radius=(trail?358:355)-bite
  const end=radius-1.67*w
  const rimWidth=Math.min(19,w*.68+4.5)
  const inner=end-depth+(name==='aero'?(front?7:-11):0)
  const tint=tan?0xa17651:0x282930
  const profile=[[-.66,end],[-.93,end+.399*w,tint],[-1,radius-.73*w,tint],
    [-.91,radius-.413*w,tint],[-.717,radius-.207*w,0x242429],[-.37,radius-.042*w],
    [0,radius],[.37,radius-.042*w],[.717,radius-.207*w,0x242429],[.91,radius-.413*w,tint],
    [1,radius-.73*w,tint],[.93,end+.399*w,tint],[.66,end]]
  m.lathe(profile.map(([u,r,c])=>[w*u,r,c]),0x1d2026,88)
  if(bite)tread(m,radius,w,bite)
  m.mark(composite)
  const edge=inner+depth*.61
  m.lathe([[-rimWidth,end+2],[rimWidth,end+2],[rimWidth,end-2,0x59616b],
    [rimWidth*.97,end-4],[rimWidth*.86,edge],[8,inner+6],[4,inner,black],
    [-4,inner,black],[-8,inner+6],[-rimWidth*.86,edge],[-rimWidth*.97,end-4],
    [-rimWidth,end-2,0x59616b]],0x1c2027,82)
  m.mark(machined)
  const axle=trail?146:front?122:138
  m.hub(0,0,0,17,axle,black,14)
  for(const s of [-1,1]){
    // A dished rear wheel frees space for the twelve sprockets.
    const flange=s>0&&!front?(trail?19:14):35
    m.hub(s*flange,0,0,26,9,carbon,16)
    m.hub(s*axle*.458,0,0,11,14,alloy,12)
    if(spokes===5)continue
    for(let i=0;i<spokes/2;i++){
      const a=2*TAU*(i+(s===1?.5:0))/spokes
      const turn=name==='aero'&&front?0:i%2?.838:-.838
      const from=[s*(flange+(i%2?-3:3)),24*cos(a+turn),24*sin(a+turn)]
      const to=[0,(inner+2)*cos(a),(inner+2)*sin(a)]
      m.rod(from,to,name==='aero'?2.1:1.33,0x464d55,1.34,4)
      m.rod([.77*s,(inner-9)*cos(a),(inner-9)*sin(a)],to,2.04,alloy,2.34,5)
    }
  }
  if(spokes===5)m.mark(composite)
  if(spokes===5)for(let i=0;i<5;i++){
    const arm=(r,a,w,d)=>[0,r*cos(a+TAU*i/5),r*sin(a+TAU*i/5),w,d]
    m.loft([arm(10,0,18,22),arm(55,.11,14,18),arm(154,.193,11,13),
      arm(inner-24,.157,8,16),arm(inner+7,.128,9,28)],0x1c2129,12,.31)
  }
  // Valve and collar interrupt the otherwise uninterrupted rim.
  m.mark(machined)
  const stem=TAU*.25+(spokes===5?.403:.097)
  const valve=r=>[0,r*cos(stem),r*sin(stem)]
  m.rod(valve(inner+2),valve(inner-18),2.9,alloy,2.9,7)
  m.rod(valve(inner-13),valve(inner-22),3.27,black,3.27,7)
  rotor(m,trail?-57:-49,trail?(name==='coil'?101:90):front?80:75)
  const g=m.finish()
  g.userData.shared=true
  return g
}

// The rear mesh is also the snow tyre's parent. Swap the immutable shell,
// never its parent, so changing a frame cannot strand the winter overlay.
const cache=new Map()
export function rimGeometry(name,front){
  const id=name+':'+Number(front)
  if(!cache.has(id))cache.set(id,buildWheel(name,front))
  return cache.get(id)
}
export function wheel(parent,name,front){
  const o=mountPart(parent,rimGeometry(name,front),bikeFinish,front?'Front rim':'Rear rim')
  if(wheels[name].trail)o.position.set(0,.358,front?-.609:.557)
  else o.position.set(0,.355,front?-.557:.538)
  return o
}

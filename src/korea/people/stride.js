// The five normalized Open Studio capture channels carry no global position,
// scale or original body. Pelagic attaches them to each club member in metres.
// Data terms and credits are in public/korea/models/people/GAIT.txt.
import {Vector3,Quaternion,Euler} from 'three'
import tracks from './gait.mjs'

const {sin,cos,tanh,sqrt,atan2,floor,max,min,PI}=Math
const TAU=PI*2
const V=(...xyz)=>new Vector3(...xyz)
const rotate=(x,y,z)=>new Quaternion().setFromEuler(new Euler(x,y,z,'YXZ'))
const wrap=(x,n)=>(x%n+n)%n
const mix=(a,b,t)=>a+(b-a)*t
function ease(a,b,x){
  const t=min(1,max(0,(x-a)/(b-a)))
  return t*t*t*(10+t*(6*t-15))
}
// Support hull from shoeGeometry(side,style,true), in micrometres, all
// three fastenings. Each pair contains local z and depth below the ankle.
// Intersections of neighbouring supports give the exact rolling integral.
export const outsole=[
  [-188000,33900],[-182000,42900],[-172419,54500],[-150731,59389],[-128824,61842],
  [-105841,63629],[-81730,65177],[-64270,65177],[48000,64000],[60629,63087],
  [71335,60485],[78488,56592],[89000,37900]
]
const boundary=outsole.map(([z,d],i)=>i?atan2(outsole[i-1][1]-d,z-outsole[i-1][0]):-PI/2)
boundary.push(PI/2)
export function contact(pitch,scale){
  const c=cos(pitch),s=sin(pitch)
  let depth=0,roll=0
  for(let j=0;j<outsole.length;j++){
    const [z,d]=outsole[j]
    depth=max(depth,c*d+s*z)
    const lo=max(boundary[j],min(0,pitch)),hi=min(boundary[j+1],max(0,pitch))
    if(hi>lo)roll+=d*(sin(hi)-sin(lo))+z*(cos(lo)-cos(hi))
  }
  return {height:depth*scale*1e-6,roll:roll*scale*1e-6*(pitch<0?-1:1)}
}
const base={
  stroll:{base:'07_04',flair:'07_01',torso:.23,arms:.34,span:1.218,stance:.637},
  commute:{base:'07_01',flair:'137_24',torso:.38,arms:.43,span:1.423,stance:.604},
  jog:{base:'16_35',span:1.956,stance:.323},
  run:{base:'16_35',span:2.232,stance:.294}
}
const curves=new Map()
function coefficients(spec){
  if(curves.has(spec))return curves.get(spec)
  const track={}
  for(const [key,table] of Object.entries(tracks[spec.base])){
    const limb=key.endsWith('arm')||key.endsWith('fore')
    const other=spec.flair?tracks[limb?'137_29':spec.flair][key]:null
    const weight=key.endsWith('foot')?0:limb?spec.arms:spec.torso
    track[key]=table.map((row,j)=>row.map((v,k)=>(other?mix(v,other[j][k],weight):v)*1e-7))
  }
  curves.set(spec,track)
  return track
}
export function stride(a,L){
  const {walkSpeed:v,walkStyle}=a.motion
  const spec=walkStyle==='commute'?base.commute:walkStyle==='run'?
    (v<3.05?base.jog:base.run):base.stroll
  const length=spec.span*L*(.913+.112*min(1,v/(walkStyle==='run'?3.4:1.57)))
  return {spec,track:coefficients(spec),length}
}
function channels(track,phase){
  const basis=new Float64Array(19);basis[0]=1
  for(let j=1;j<10;j++){basis[j]=cos(phase*j);basis[j+9]=sin(phase*j)}
  return key=>{
    const table=track[key],values=table[0].slice()
    for(let j=1;j<19;j++)for(let k=0;k<values.length;k++)values[k]+=basis[j]*table[j][k]
    return values
  }
}
function foot(g,side,phase,channel,hip){
  const u=wrap(phase/TAU+(side<0?.5:0),1)
  const {running,f,L,stride,walk}=g
  const stance=walk.spec.stance
  const roll=running?ease(.124,.325,u)-ease(.378,.639,u):ease(.375,.622,u)-ease(.654,.792,u)
  const pitch=running?.992*tanh((.85*channel[3]-.029-.19*roll)/.992):.834*tanh(.673*channel[3]-.142*roll)
  const sole=contact(pitch,f.shoe)
  const free=ease(stance,running?.557:.77,u),plant=ease(running?.804:.806,running?.99:.994,u)
  const start=stride*(u-(running?.119:.24))+sole.roll
  const air=hip.z+channel[2]*stride/(running?2.37:1.68)
  const z=mix(mix(start,air,free),start-stride,plant)
  const width=(running?.058:.064)*f.girth
  const x=side*(width+(free-plant)*((running?.04:.014)*f.girth+.28*L*(side*channel[0]-.066)))
  let lift
  if(running){
    const at=hip.y+L*channel[1]-sole.height
    lift=(ease(stance,.422,u)-ease(.904,1,u))*max(L*.052,at)*.89
  }else{
    const up=ease(stance,.725,u)-ease(.744,.934,u)
    const over=ease(.72,.877,u)-ease(.947,1,u)
    lift=L*(.064*up+.028*over)
  }
  return {side,phase:u*TAU,pin:null,ankle:V(x,sole.height+lift,z),pitch,
    grounded:u<=stance,roll:sole.roll,lift}
}
function point(g,phase){
  const {L,f,running,walk}=g
  const read=channels(walk.track,phase)
  const [x,y,z]=read('center'),[pitch,yaw,bank]=read('pelvis')
  const hip=V(L*x*(running?.85:1.2),f.shoe*.065177+L*(running?.947+.87*y:.972+.98*y),
    L*(.012+z*(running?.227:.51)))
  const pelvis=rotate(-.061+.72*pitch,.91*yaw,.82*bank)
  const legs=[]
  let ceiling=Infinity
  for(const s of [-1,1]){
    const l=foot(g,s,phase,read(s>0?'Rfoot':'Lfoot'),hip)
    const socket=V(s*f.socket,0,0).applyQuaternion(pelvis)
    const dx=hip.x+socket.x-l.ankle.x,dz=hip.z+socket.z-l.ankle.z
    const reach=sqrt(max(0,(.992*L)**2-dx*dx-dz*dz))
    ceiling=min(ceiling,l.ankle.y+reach-socket.y)
    l.offset=socket
    legs.push(l)
  }
  return {hip,pelvis,legs,ceiling,read}
}
// The pelvis must satisfy BOTH feet simultaneously. Spread a local reach
// constraint over neighbouring samples to avoid snapping as support changes.
// The result depends on geometry only; animation clocks never enter the cache.
const heights=new Map(),samples=104
function profile(g){
  const {L,f,stride}=g
  const key=[L,f.shoe,f.socket,f.girth,stride].join(',')
  if(heights.has(key))return heights.get(key)
  const ys=new Float64Array(samples),bounds=ys.slice(),weight=ys.slice()
  for(let j=0;j<samples;j++){
    const {hip,ceiling}=point(g,j*TAU/samples)
    ys[j]=hip.y;bounds[j]=ceiling
    const gap=min(j,samples-j)
    weight[j]=Math.exp(-.5*(gap/(g.running?5.5:6.8))**2)
  }
  for(let k=0;k<samples;k++){
    let excess=.000001,centre=-1
    for(let j=0;j<samples;j++){
      const v=ys[j]-bounds[j]
      if(v>excess){excess=v;centre=j}
    }
    if(centre<0)break
    for(let j=0;j<samples;j++)ys[j]-=excess*weight[wrap(j-centre,samples)]
  }
  const smooth=ys.map((v,j)=>(ys[wrap(j-2,samples)]+4*ys[wrap(j-1,samples)]+6*v+
    4*ys[wrap(j+1,samples)]+ys[wrap(j+2,samples)])/16)
  if(heights.size>=64)heights.delete(heights.keys().next().value)
  heights.set(key,smooth)
  return smooth
}
function pelvisHeight(g,phase){
  const ys=profile(g)
  const t=wrap(phase/TAU*samples,samples),i=floor(t),u=t-i
  const a=ys[wrap(i-1,samples)],b=ys[i],c=ys[(i+1)%samples],d=ys[(i+2)%samples]
  return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)-a+d)))
}
export function gait(a,g,phase){
  const {running}=g
  const {hip,pelvis,legs,ceiling,read}=point(g,phase)
  hip.y=min(pelvisHeight(g,phase),ceiling+.002)
  const [bend,turn,bank]=read('torso'),[nod,yaw,roll]=read('head')
  const torso=rotate(-(running?.124:.046)-.75*bend,turn*(running?.89:1.08),.94*bank)
  const gaze=a.motion.walkStyle==='tour'?.36*sin(phase):0
  const look=rotate((running?-.059:-.021)+.64*nod,.66*yaw+gaze,.51*roll)
  const tone=a.motion.behavior==='spirited'?1.07:a.motion.behavior==='calm'?.84:1
  for(const l of legs){
    const k=l.side>0?'R':'L'
    const [x,y,z]=read(k+'arm'),[u,v,w]=read(k+'fore')
    const clearance=running?.045+.038*ease(-.19,.48,-v):0
    l.upper=V(l.side*((running?.21:.147)+clearance)+.51*x,y,z*tone).normalize()
    l.fore=V(l.side*(running?.011+.6*clearance:.063)+u*(running?.78:.71),v,w*tone).normalize()
  }
  return {hip,pelvis,torso,look,legs}
}

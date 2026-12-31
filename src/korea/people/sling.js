// SPDX-License-Identifier: MIT
// A 44 mm commuter strap wraps the *clothed* torso in a plane rising
// from the left hip to the right shoulder. It has no camera-facing parts.
import {Color,Vector3} from 'three'
import {Shape} from './shape.js'
import {signalPhase} from './motion.js'
const {sin,cos,PI,max,abs}=Math
const weave=0x1a2430,piping=0x414858,fold=0x101b28,zip=0x687485
const dye=new Color()
const origin=.337
function wrap(b,suit,torso,person,fit){
  // Intersect support lines around the union of the clothed cross
  // sections. Discard the pose samples after building the static strap.
  const n=b.simple?28:48,step=2*PI/n
  const {position,zones,cutPoint}=suit.geometry.attributes
  const p=new Vector3(),points=[]
  const candidates=[]
  for(let i=0;i<position.count;i++){
    if(zones.getX(i)>.47||cutPoint.getY(i)<.099||cutPoint.getY(i)>.566)continue
    if(abs(.8*cutPoint.getX(i)-.6*(cutPoint.getY(i)-origin))<.088)candidates.push(i)
  }
  function sample(phase,watts,pan=0,lean){
    fit(phase,watts,pan,lean)
    torso.updateMatrix()
    const inv=torso.matrix.clone().invert()
    for(const i of candidates){
      suit.getVertexPosition(i,p).applyMatrix4(inv)
      const y=p.y-origin,w=.8*p.x-.6*y
      if(abs(w)>.031)continue
      // The live high-detail shirt also moves under the shoulder blades.
      const blade=p.z>.03&&cutPoint.getY(i)>.352
      points.push(.6*p.x+.8*y,p.z,blade&&!b.simple?.004:0)
    }
  }
  for(let t=0;t<4;t++)sample(t*PI/2,180)
  // The right arm signal has two peaks per cycle, offset from hip
  // sway. Spectators framing a shot pivot the torso over planted legs.
  if(person.fan&&['wave','flag','both'].includes(person.motion.cheer)){
    for(let t=0;t<4;t++){
      const phase=PI/4-signalPhase/2+t*PI/2
      sample(phase,180,0,-.42)
      sample(phase,180,0,.42)
    }
  }
  if(person.fan&&['photo','video'].includes(person.motion.cheer)){
    for(const sign of [-1,1])sample(sign*PI/2,180,sign)
  }
  if(person.role==='road')for(let t=0;t<4;t++)sample(t*PI/2,470)
  // Both ends of a strap seat on the satchel, even on a narrow waist.
  points.push(-.282,.065,0,-.282,-.061,0,-.268,.091,0,-.268,-.084,0)
  const support=Array.from({length:n},(_,i)=>{
    const x=sin(i*step),z=cos(i*step)
    let best=-Infinity
    for(let j=0;j<points.length;j+=3)best=max(best,points[j]*x+points[j+1]*z+points[j+2])
    return best+.006
  })
  const h=support.map((v,i)=>(support[(i+n-1)%n]+support[(i+1)%n]+2*v)/(2+2*cos(step)))
  const rows=[[-.022,fold],[-.020,piping],[-.018,weave],[.018,weave],[.020,piping],[.022,fold]]
  let loop
  for(let i=0;i<n;i++){
    const a=(i+.5)*step,x=sin(a),z=cos(a)
    const r=(h[i]+h[(i+1)%n])/(2*cos(step*.5))
    const t=(h[(i+1)%n]-h[i])/(2*sin(step*.5))
    const u=r*x+t*z,v=r*z-t*x
    if(v>0&&(!loop||abs(u-.089)<abs(loop.u-.089)))loop={u,v,x,z}
    for(let j=0;j<rows.length;j++){
      const [w,c]=rows[j]
      const lip=j===0||j===rows.length-1?-.002:0
      b.pos.push(.6*(u+x*lip)+.8*w,origin+.8*(u+x*lip)-.6*w,v+z*lip)
      b.normal.push(.6*x,.8*x,z)
      dye.set(c)
      b.color.push(dye.r,dye.g,dye.b)
      if(!j)continue
      const k=i*rows.length+j,m=(i+1)%n*rows.length+j
      b.indices.push(k-1,k,m,k-1,m,m-1)
    }
  }
  // Close the strap on the inside. The return folds (first and last
  // points of each row) still delimit the clearance measurement.
  const inner=n*rows.length
  dye.set(fold)
  for(let i=0;i<n;i++){
    for(const j of [0,rows.length-1]){
      const k=3*(i*rows.length+j)
      b.pos.push(b.pos[k],b.pos[k+1],b.pos[k+2])
      b.normal.push(-b.normal[k],-b.normal[k+1],-b.normal[k+2])
      b.color.push(dye.r,dye.g,dye.b)
    }
    const l=inner+i*2,r=inner+((i+1)%n)*2
    b.indices.push(l,r+1,l+1,l,r,r+1)
  }
  if(loop){
    const {u,v,x,z}=loop
    const axis=[.6*x,.8*x,z]
    // Rounded metal ladder lock and a matte centre bar.
    for(const dy of [-.012,.012,0]){
      const pair=[-.024,.024].map(w=>[.6*u+.8*w+.6*dy*z+.004*axis[0],
        origin+.8*u-.6*w+.8*dy*z+.004*axis[1],v-dy*x+.004*z])
      b.line(pair[0],pair[1],.0027,dy?zip:piping)
    }
  }
}
// Superelliptic, gusseted sections across the hip. One indexed mesh
// shares the strap material. The small pocket and fittings are near only.
function pouch(b){
  const co=cos(.152),si=sin(.152)
  function point(x,y,z){
    const a=si*x+co*y
    return [-.166+co*x-si*y,.126+co*a-si*z,.006+si*a+co*z]
  }
  const tape=0x344557,canvas=0x223247,cover=0x1a2739,cord=0x566272
  const n=b.simple?10:24
  // Distance outwards, height, depth, colour, vertical offset.
  const rows=[
    [.052,.007,.035,fold],[.049,.049,.099,fold],
    [.033,.062,.116,cover],[.012,.066,.121,canvas],
    ...(b.simple?[]:[
      [.006,.067,.122,tape],[.004,.067,.122,piping],
      [.003,.064,.120,fold],[-.004,.064,.120,fold],[-.005,.067,.122,cord],
      [-.007,.067,.122,tape]]),
    [-.033,.064,.119,canvas],[-.049,.057,.109,cover],
    ...(b.simple?[]:[
      [-.052,.056,.106,tape],[-.054,.055,.105,fold],
      [-.055,.05,.101,fold,-.003],[-.063,.046,.096,canvas,-.005],
      [-.071,.042,.091,canvas,-.006],[-.073,.041,.09,piping,-.006]]),
    [-.076,.038,.086,cover,-.006],[-.079,.024,.06,weave,-.006],
    [-.08,.004,.01,weave,-.006]
  ]
  const rings=rows.map(([x,h,d,c,offset=0])=>Array.from({length:n},(_,j)=>{
    const t=2*PI*j/n
    const base=v=>Math.sign(v)*abs(v)**.55
    const y=h*base(sin(t)),z=d*base(cos(t))
    return point(x+.003*(x/.08)**2*sin(44*z+13*y),offset+y+.091*z*z,z)
  }))
  const start=b.pos.length/3,v=new Vector3(),u=new Vector3(),w=new Vector3()
  for(let i=0;i<rows.length;i++){
    const row=rings[i]
    const ahead=rings[i+1]??row,behind=rings[i-1]??row
    dye.set(rows[i][3])
    for(let j=0;j<n;j++){
      const next=(j+1)%n
      v.fromArray(row[next]).sub(u.fromArray(row[(j+n-1)%n]))
      v.cross(w.fromArray(ahead[j]).sub(u.fromArray(behind[j]))).normalize()
      b.pos.push(...row[j])
      b.normal.push(v.x,v.y,v.z)
      const shade=.94+.16*sin(j*2*PI/n)+.033*sin(j*3.7)
      b.color.push(shade*dye.r,shade*dye.g,shade*dye.b)
      const a=start+i*n+j,k=start+i*n+next
      if(i)b.indices.push(a-n,k-n,a,k-n,k,a)
      if(j&&j<n-1&&(i===0||i===rows.length-1)){
        if(i)b.indices.push(a-j,a,k)
        else b.indices.push(a-j,k,a)
      }
    }
  }
  if(b.simple)return
  // Padded zipper and reflector on the end panel, below the strap.
  const turn=[.152,0,.152]
  b.box(point(-.025,-.024,.118),[.034,.016,.004],fold,turn)
  b.box(point(-.025,-.024,.121),[.025,.007,.002],0xbed2bc,turn)
  b.box(point(-.05,.038,.089),[.016,.009,.019],zip,turn)
  b.line(point(-.05,.039,.089),point(-.066,.01,.099),.0032,piping,.004,7)
  b.box(point(-.067,.004,.1),[.011,.022,.005],0x84978a,[.292,.31,-.19])
  b.tube([point(-.06,.024,-.086),point(-.074,.026,-.055),point(-.079,.028,.019),
    point(-.071,.029,.074),point(-.056,.031,.09)],.002,fold,11,5)
}
export function sling(suit,torso,simple,person,fit){
  const b=new Shape(simple)
  if(suit)wrap(b,suit,torso,person,fit)
  else{
    // One instanced silhouette outside portrait range.
    b.tube([[-.169,.128,.047],[-.086,.217,.116],[.054,.409,.143],
      [.122,.519,.025],[.096,.461,-.103],[.033,.342,-.162],
      [-.087,.208,-.122],[-.168,.129,-.052]],.021,weave,16,5)
  }
  pouch(b)
  return b
}

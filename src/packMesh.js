// A batch per moving part. All riders share tyres, frame tubes, jersey
// panels and articulated limbs. Only transforms and colours change per slot.
import * as T from 'three'
import {Model} from './models.js'
import {dimensions,kits,paints,tones,tints,pedal,limitHip,reachBar} from './fit.js'
import {onWater} from './breaker.js'
import {clamp,smooth,sin,cos} from './route.js'
import {sameCourse,clearLane} from './formation.js'

const white=0xffffff,coal=0x17202e,dark=0x212b38,ink=0x10151e
const pi=Math.PI,axis=new T.Vector3(0,1,0),eye=new T.Quaternion()
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const one=v(1,1,1)
const rot=(a=0,b=0,c=0)=>new T.Quaternion().setFromEuler(new T.Euler(a,b,c,'YXZ'))

function bicycle(){
  const m=new Model(),bearing=[0,0,pi/2]
  for(const d of [-1,1]){
    const pivot=[d*.053,.721,.177],rear=[d*.065,.35,.548],front=[d*.061,.35,-.565]
    m.line(rear,pivot,.011,.016,white)
    m.line(rear,[d*.04,.321,.094],.013,.018,white)
    m.line(front,[d*.024,.717,-.438],.015,.021,white)
    m.line([d*.208,.955,-.53],[d*.208,1.018,-.596],.023,.027,coal)
    m.line([d*.208,.955,-.53],[d*.212,.846,-.557],.019,.02,coal)
    m.line([d*.212,.846,-.557],[d*.212,.812,-.443],.02,.017,coal)
  }
  m.line([0,.321,.094],[0,.803,-.462],.041,.036,white,9)
  m.line([0,.321,.094],[0,.85,.203],.028,.026,white)
  m.line([0,.76,.172],[0,.861,-.469],.022,.033,white)
  m.line([0,.681,-.439],[0,.926,-.512],.04,.029,white)
  m.line([0,.917,-.512],[0,.96,-.55],.028,.029,dark)
  m.line([-.212,.959,-.55],[.212,.959,-.55],.017,.019,coal)
  m.cyl([.061,.321,.094],.099,.099,.012,coal,22,bearing)
  m.cyl([.074,.35,.548],.064,.064,.02,dark,15,bearing)
  for(const h of [-1,1])m.line([.075,.321+h*.097,.094],[.073,.35+h*.06,.548],.003,.003,0x657077,4)
  return m
}
function wheel(){
  const m=new Model()
  m.put(new T.TorusGeometry(.334,.016,6,36),ink,[0,0,0],[0,pi/2,0])
  m.put(new T.TorusGeometry(.302,.022,5,36),0x283343,[0,0,0],[0,pi/2,0])
  for(let i=0;i<14;i++){
    const a=i*2*pi/14
    m.line([(i%2-.5)*.047,0,0],[0,.287*sin(a),.287*cos(a)],.0018,.0017,0x525c69,3)
  }
  m.cyl([0,0,0],.023,.023,.128,dark,10,[0,0,pi/2])
  for(const n of [0,pi])m.put(new T.TorusGeometry(.31,.023,4,4,.24),0xafb5bb,[0,0,0],[0,pi/2,n])
  return m
}
function fairing(){
  const m=new Model()
  m.ball([0,.109,0],[.107,.093,1.01],white,[-.015,0,0])
  m.ball([0,.093,.04],[.124,.046,.89],dark)
  m.box([0,-.089,.054],[.036,.429,.104],coal,[.11,0,0])
  m.ball([0,-.29,.05],[.544,.026,.136],white)
  return m
}
function sail(){
  const m=new Model()
  for(const d of [-1,1]){
    m.ball([d*1.02,1.048,.266],[1.116,.067,.51],white,[.09,d*.278,d*.075])
    m.line([0,.951,-.438],[d*2.051,1.13,.021],.043,.015,ink)
    m.line([d*.126,.44,.112],[d*1.43,1.167,.28],.011,.006,0x85939d)
  }
  return m
}
function shell(rows){
  const m=new Model()
  for(let i=1;i<rows.length;i++){
    const [y,x,z,col]=rows[i-1],[end,w,d]=rows[i]
    const geo=new T.CylinderGeometry(w,x,end-y,16,1,true)
    const a=geo.attributes.position
    for(let j=0;j<a.count;j++)a.setZ(j,a.getZ(j)*(a.getY(j)>0?d/w:z/x))
    geo.computeVertexNormals()
    m.put(geo,col||white,[0,(y+end)*.5,0])
  }
  return m
}
function jersey(){
  const m=shell([[-.012,.139,.094,dark],[.074,.161,.115],[.18,.146,.105],[.24,.151,.111,0xa5bec4],
    [.255,.154,.113],[.33,.178,.128],[.409,.204,.121],[.467,.209,.108],[.528,.121,.078],[.549,.078,.067]])
  m.line([0,.185,.108],[0,.449,.123],.0024,.003,coal)
  for(const x of [-1,0,1])m.box([x*.091,.148,.097-.024*Math.abs(x)],[.086,.104,.036],0xa9bfcd,[0,x*.48,0])
  return m
}
function bib(){
  const m=new Model()
  m.ball([0,.002,.013],[.164,.112,.124],dark)
  m.ball([0,-.091,-.014],[.081,.023,.139],ink)
  m.line([0,-.095,.002],[0,-.263,-.036],.018,.021,coal)
  return m
}
function head(){
  const m=new Model()
  m.ball([0,0,0],[.085,.113,.097],white)
  m.ball([0,-.027,-.043],[.073,.084,.069],white)
  m.line([0,-.053,0],[0,-.161,.038],.054,.056,white)
  return m
}
function lid(){
  const m=new Model()
  m.ball([0,.056,.012],[.103,.079,.153],0x172130,[-.184,0,0])
  for(let i=-2;i<=2;i++)m.ball([.041*i,.069-.008*i*i,.012],[.025,.072,.16-.008*i*i],white,[-.16,0,-i*.19])
  m.ball([0,.002,-.085],[.094,.032,.05],0x162734,[0,0,0])
  m.line([-.065,0,-.119],[.065,0,-.119],.005,.005,0x75c1ce,4)
  return m
}
function segment(rows){
  const m=shell(rows.map(([y,r,c])=>[y,r,r,c]))
  m.ball([0,1,0],[rows.at(-1)[1],.082,rows.at(-1)[1]],rows.at(-1)[2]||white)
  return m
}
function boot(){
  const m=new Model()
  m.ball([0,-.037,-.06],[.048,.054,.128],white)
  m.box([0,-.031,-.076],[.096,.043,.016],coal)
  m.box([0,-.083,-.06],[.088,.017,.206],coal)
  m.line([0,-.06,0],[0,-.044,-.139],.045,.026,white)
  return m
}
function badge(){
  const m=new Model()
  for(const side of [-1,1]){
    const tilt=side>0?.044:-.044
    m.line([-.139,.303+tilt,side*.078],[0,.305,side*.134],.012,.012,white,5)
    m.line([0,.305,side*.134],[.139,.31-tilt,side*.079],.012,.012,white,5)
    m.line([-.139,.272+tilt,side*.079],[0,.279,side*.125],.003,.003,white,5)
  }
  return m
}
function stem(){
  const m=new Model()
  m.line([0,0,0],[0,1,0],.012,.011,0x222737,5)
  return m
}
// Two rigid links with a perpendicular pole keep knees facing into the
// course and elbows out from the chest throughout a pedal revolution.
function joint(a,b,upper,lower,pole){
  const delta=b.clone().sub(a)
  const dist=Math.max(1e-5,delta.length())
  delta.divideScalar(dist)
  const mid=(upper*upper-lower*lower+dist*dist)/(2*dist)
  const h=Math.sqrt(Math.max(0,upper*upper-mid*mid))
  return pole.addScaledVector(delta,-pole.dot(delta)).normalize().multiplyScalar(h).add(a).addScaledVector(delta,mid)
}

const spec={
  frame:bicycle,rim:wheel,board:fairing,wings:sail,body:jersey,mark:badge,seat:bib,head,lid,
  hair:()=>segment([[0,.026],[.25,.044],[.6,.032],[1,.013]]),
  leg:()=>segment([[0,.067],[.22,.079],[.46,.074],[.71,.06],[.91,.051],[1,.049]]),
  calf:()=>segment([[0,.048],[.236,.056],[.616,.034],[.96,.03],[1,.032]]),
  arm:()=>segment([[0,.057],[.16,.052],[.42,.054],[.71,.043],[1,.037]]),
  wrist:()=>segment([[0,.037],[.29,.043],[.82,.027],[1,.029]]),
  glove:()=>{const m=new Model();m.ball([0,0,0],[.046,.052,.067],coal);return m},
  shoe:boot,crank:stem
}
export class PackMesh{
  constructor(scene){
    this.root=new T.Group()
    this.root.name='Pelagic · pack'
    scene.add(this.root)
    this.anchor=new T.Object3D()
    const mat=new T.MeshStandardMaterial({roughness:.6,metalness:.075,vertexColors:true})
    this.parts={}
    for(const [key,make] of Object.entries(spec)){
      const mesh=new T.InstancedMesh(make().build(),mat,16)
      mesh.name='Pack · '+key
      mesh.count=0
      mesh.setColorAt(0,new T.Color(white))
      mesh.frustumCulled=false
      mesh.castShadow=!['mark','crank','glove','board','wings'].includes(key)
      mesh.receiveShadow=true
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.instanceColor.setUsage(T.DynamicDrawUsage)
      this.parts[key]=mesh
      this.root.add(mesh)
    }
    this.temp=new T.Matrix4()
    this.dye=new T.Color()
    this.visible=[]
  }
  put(name,col,start,angle=eye,scale=one){
    const m=this.parts[name],i=m.count++
    if(i>=m.instanceMatrix.count)throw Error('Group capacity exceeded')
    this.temp.compose(start,angle,scale).premultiply(this.anchor.matrix)
    m.setMatrixAt(i,this.temp)
    m.setColorAt(i,this.dye.setHex(col))
  }
  link(name,c,a,b,width=1){
    const dir=b.clone().sub(a),scale=v(width,dir.length(),width)
    this.put(name,c,a,new T.Quaternion().setFromUnitVectors(axis,dir.normalize()),scale)
  }
  // Ski and jump routes call their normal mounting helpers. This adapter
  // receives the same bank and corrected ground height as a close rider.
  pose(sample,state,time,origin){
    const {lane,flying=0,lean=0,flyV=0}=state
    const r=onWater(sample,time,lane,state),air=r.air||0,wet=r.surf||0
    const anchor=this.anchor
    anchor.position.set(r.x+lane*(r.dn??1),r.y+r.bank*lane+flying+.26*air+.13*air*sin(time*1.8),
      r.alpine?r.z+lane*r.dx:origin-r.s)
    anchor.rotation.set(r.pitch+flyV*.022,r.yaw,r.bank+lean+.041*wet*sin(time*2.5),'YXZ')
    this.local=state
    return anchor
  }
  rider(p,r,time){
    const f=dimensions(p),{crank,wheel,lean,speed}=this.local
    const t=tones[p.skin],[main,shadow,flash]=kits[p.jersey]
    const ankles=[-1,1].map(d=>pedal(crank,d,f.shoe))
    const hip=v(.021*sin(crank),1.026+f.lift+.009*cos(2*crank),.21+f.setback)
    hip.y=limitHip(hip,ankles,f)
    const tuck=-.85-.157*smooth(7,23,speed)+.02*cos(2*crank)
    const angle=rot(tuck,.053*sin(crank),-.119*lean)
    const width=(f.female?.878:1)*f.girth*(1+.034*f.power)
    const scale=v(width,f.chest,f.girth)
    const head=v(0,.656*f.chest,0).applyQuaternion(angle).add(hip)
    const look=rot(-.081,-.29*lean,.069*lean)
    const size=v(f.head,f.head,f.head)
    this.put('frame',paints[p.paint][0],v())
    this.put('seat',white,hip,angleForSeat, v(f.girth,f.girth,f.girth))
    this.put('body',main,hip,angle,scale)
    this.put('mark',flash,hip,angle,scale)
    this.put('head',t,head,look,size)
    this.put('lid',p.model==='female'?0xf7fcfc:flash,head,look,size)
    const style=p.hair
    if(!['crop','swell','bob','signature'].includes(style)){
      const a=head.clone().add(v(0,.021,.108)),tie=style==='knot'?.09:style==='braid'?.392:.294
      const trail=a.clone().add(v(.019*sin(7.15*time+crank*.2),-.12+.04*sin(3.4*time),tie))
      this.link('hair',tints[p.tint],a,trail,style==='braid'?.76:1.04)
    }
    for(const d of [-1,1]){
      const sock=v(d*f.socket,0,0).add(hip),pdl=ankles[d<0?0:1]
      const foot=v(pdl.x,pdl.y,pdl.z)
      const knee=joint(sock,foot,f.thigh,f.shin,v(d*.12,0,-1))
      this.link('leg',coal,sock,knee,f.quad)
      this.link('calf',r.snow?shadow:t,knee,foot,f.calf)
      this.put('shoe',0xeaecee,foot,rot(pdl.pitch),v(f.shoe,f.shoe,f.shoe))
      this.link('crank',white,v(d*.08,.321,.094),v(d*.086,.321+.17*sin(pdl.phase),.094+.17*cos(pdl.phase)))
      const shoulder=v(d*f.shoulder,.446*f.chest,0).applyQuaternion(angle).add(hip)
      const wrist=v(d*.204,.993,-.563)
      reachBar(shoulder,wrist,f)
      const elbow=joint(shoulder,wrist,f.humerus,f.radius,v(.51*d,-.735,.95))
      this.link('arm',main,shoulder,elbow,f.armWidth)
      this.link('wrist',r.snow?shadow:t,elbow,wrist,f.armWidth)
      this.put('glove',white,wrist)
    }
    const w=smooth(.26,.83,r.surf||0),a=r.air||0
    const shrink=v(1,1-.52*w,1-.52*w)
    this.put('rim',white,v(0,.35,.548),rot(-wheel),shrink)
    if(!r.powder)this.put('rim',white,v(0,.35,-.565),rot(-wheel),shrink)
    if(r.powder)this.put('board',flash,v(0,.038,-.56),eye,v(.61,.21,.68))
    if(w>.02)this.put('board',flash,v(),eye,v(w,w,w))
    if(a>.02)this.put('wings',flash,v(),eye,v(a,a,a))
  }
  update(g,ride,members){
    this.visible.length=0
    const {clock,freeride,powder}=g,{route,s}=ride
    for(const mesh of this.root.children)mesh.count=0
    const origin=ride.extreme&&!ride.powder?route.sample(Math.floor(s/90)*90):null
    for(const m of members){
      const delta=m.s-ride.s
      if(Math.abs(delta)>95||this.visible.length>=6)continue
      const r=route.sample(m.s)
      if(!sameCourse(ride,r,delta))continue
      const bound=clearLane(route,r)
      const state={...m,lane:clamp(m.lane,-bound,bound)}
      if(ride.powder)powder.cyclist(this,state,r,clock,false)
      else if(ride.extreme)freeride.cyclist(this,state,r,origin,clock)
      else this.pose(r,state,clock,Math.floor(s/72)*72)
      this.anchor.updateMatrix()
      this.rider(m.fit,r,clock)
      this.visible.push(m)
    }
    for(const mesh of this.root.children){
      mesh.visible=mesh.count>0
      if(!mesh.visible)continue
      mesh.instanceMatrix.needsUpdate=true
      mesh.instanceColor.needsUpdate=true
    }
    this.root.visible=this.visible.length>0
  }
}
const angleForSeat=rot(-.154)

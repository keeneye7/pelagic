import * as T from 'three'
import {Tubing,mountPart,bikeFinish,black,carbon,alloy,gun,steel,fastener} from './tubing.js'
import {TAU,sin,cos,clamp} from './route.js'

import {machined} from './finish.js'

const pitch=12.7
const bbY=321,bbZ=94
const radius=teeth=>teeth*pitch/TAU
const circles=(trail,gravel)=>({
  chainring:trail?32:gravel?42:50,
  cassette:trail?[50,43,37,32,28,24,21,18,16,14,12,10]:[34,30,27,24,21,19,17,16,15,14,12,11],
  gear:6, line:trail?50:44.5
})

// Indexed tooth profiles. The angle of a roller is an integer pitch,
// the tooth crest is halfway between pins. Inset the web so the guide
// rollers can pass through each valley instead of skimming a solid rim.
function stamped(m,x,n,tint,web,thickness){
  const r=radius(n),count=n*4
  const outline=[[.106,-3.49],[.33,2.59],[.674,2.59],[.894,-3.49]]
  const rings=[]
  for(const [depth,offset,teeth,metal] of [[-.5,0,true,tint],[.5,0,true,steel],
    [.5,-4.71,false,tint],[.5,-web,false,tint],[-.5,-web,false,gun],[-.5,-4.71,false,tint]]){
    rings.push(m.p.length/3)
    const dye=new T.Color(metal)
    for(let i=0;i<n;i++)for(const [f,h] of outline){
      const theta=-(i+f)*TAU/n
      const radius=r+(teeth?h:offset)
      m.p.push(x+depth*thickness,radius*sin(theta),radius*cos(theta))
      m.rgb.push(dye.r,dye.g,dye.b)
    }
  }
  for(let i=0;i<rings.length;i++)m.bridge(rings[i],rings[(i+1)%rings.length],count)
}

// Only the spider and chainrings rotate with the cranks. The cassette
// freewheels with the chain rather than following the tyre on a descent.
function spider(name,teeth,line){
  const n=teeth,r=radius(n),m=new Tubing(machined)
  const point=(a,d,x=line)=>[x,d*sin(a),d*cos(a)]
  m.hub(0,0,0,19,173,carbon,18)
  stamped(m,line,n,carbon,name==='aero'?27:14,2.72)
  m.band(line,r-10.1,r-8.9,2.96,alloy,n*2)
  if(n===50)stamped(m,line-7,34,gun,10,2.02)
  for(let k=0;k<4;k++){
    const a=k*TAU/4+.62
    m.loft([[...point(a,13,line+6),9,13],[...point(a+.16,r*.55,line+3),7,9],
      [...point(a+.1,r-9,line),4,14]],black,8)
    fastener(m,line+7,(r-14)*sin(a+.1),(r-14)*cos(a+.1),4.9)
  }
  return m
}
function cluster(gears,selected,line,trail){
  const m=new Tubing(machined),big=radius(gears[0])
  const start=line-selected*3.61
  const hanger=trail?84:76
  // Freehub and hanger support on the drive side of the rear hub.
  m.hub((start+hanger)*.5,0,0,12,hanger-start,gun,14)
  // Six swept ribs carry the full stack. Successive rings meet the
  // stepped carrier on the inside of their web, below the tooth valleys.
  for(let j=0;j<6;j++){
    const a=j*TAU/6+.14
    const ribs=gears.map((n,k)=>{
      const theta=a+.215*Math.sin(k*.29),r=radius(n)-9.2
      return [start+3.61*k,r*sin(theta),r*cos(theta),1.9,5.9-.21*k]
    })
    m.loft(ribs,j%2?carbon:0x303744,7)
    m.loft([[start+2,6*sin(a),6*cos(a),2.6,6],
      [start,big*.43*sin(a-.226),big*.43*cos(a-.226),2.1,5.6],
      [start,(big-8)*sin(a),(big-8)*cos(a),1.83,8]],black,8)
    if(trail)fastener(m,start+1.8,(big-13.1)*sin(a),(big-13.1)*cos(a),3.26)
  }
  for(let i=0;i<gears.length;i++){
    const x=start+i*3.61
    stamped(m,x,gears[i],i%3?0x67707d:alloy,11.7,1.84)
  }
  m.band(start+41.2,10.5,14.5,3.8,gun,28)
  return m
}
function pulleys(m,guide,reach,line,trail){
  const x=trail?87:79
  m.loft([[x,0,0,9],[x,-33,13,12,13],[x-2,guide.y+13,guide.z,12,13],
    [x-3,guide.y,guide.z,11,14]],carbon,10)
  m.hub((x+line)*.5,guide.y,guide.z,8,x-line,gun,12)
  fastener(m,x+8,guide.y+12,guide.z,8)
  const cage=new Tubing(machined)
  for(const s of [-1,1]){
    const edge=line+8*s
    cage.loft([[edge,0,0,2.3,9],[edge,-27,-9,2.3,6],
      [edge,-reach+16,-9,2,4.7],[edge,-reach,0,2,8]],carbon,8)
  }
  for(const y of [0,-reach]){
    cage.band(line,10,21,6,black,16,y)
    cage.hub(line,y,0,13,12,carbon)
    fastener(cage,line+10,y,0,6.4)
  }
  return cage
}

// Directed circles in the YZ plane. Negative radii wrap the opposite way
// around the upper guide pulley. A straight span is tangent at *both* ends.
export function chainPath(wheels){
  const count=wheels.length
  const spans=wheels.map(()=>({angle:0,length:0}))
  let length=0
  function fit(){
    length=0
    for(let i=0;i<count;i++){
      const a=wheels[i],b=wheels[(i+1)%count],s=spans[i]
      const dy=b.y-a.y,dz=b.z-a.z,k=a.r-b.r
      const d=Math.sqrt(dy*dy+dz*dz)
      s.angle=Math.atan2(dy,dz)-Math.acos(k/d)
      s.y=a.y+a.r*sin(s.angle);s.z=a.z+a.r*cos(s.angle)
      s.length=Math.sqrt(d*d-k*k)
    }
    for(let i=0;i<count;i++){
      const s=spans[i],r=wheels[i].r
      s.begin=spans[(i+count-1)%count].angle
      s.arc=((s.angle-s.begin)*Math.sign(r)+TAU)%TAU*Math.abs(r)
      s.start=length
      length+=s.arc+s.length
    }
    return length
  }
  function at(t,out){
    t=(t%length+length)%length
    for(let j=count-1;j>=0;j--){
      const s=spans[j]
      if(t<s.start)continue
      const d=t-s.start
      if(d<s.arc){
        const w=wheels[j],a=s.begin+d/w.r
        out.y=w.y+w.r*sin(a);out.z=w.z+w.r*cos(a)
      }else{
        out.y=s.y+(d-s.arc)*cos(s.angle)
        out.z=s.z-(d-s.arc)*sin(s.angle)
      }
      return out
    }
  }
  return {fit,at,spans}
}

let link
function chainLink(){
  if(link)return link
  const m=new Tubing(machined)
  // Die-stamped side plates. Inner and outer links share this
  // indexed section. Their lateral scales differ per instance.
  for(const s of [-1,1]){
    const center=s*3.14
    const rows=[[-8.96,.71],[-8.01,2.11],[-6.34,2.73],[-4.9,2.47],[0,1.689],
      [4.9,2.47],[6.34,2.73],[8.01,2.11],[8.96,.71]]
    m.loft(rows.map(([z,w])=>[center,0,z,.54,w]),alloy,4)
  }
  for(const z of [-pitch/2,pitch/2])m.hub(0,0,z,2.29,7.5,gun,8)
  link=m.finish();link.userData.shared=true
  return link
}
// Both detail levels use the identical axles, pitch, link count and
// transforms. Geometry is shared across paints, the partner and the club.
// A subpixel side plate does not need two machined pins and 12 tooth rings.
const pieces=new Map()
function piece(key,make){
  if(!pieces.has(key)){
    const geometry=make().finish()
    geometry.userData.shared=true
    pieces.set(key,geometry)
  }
  return pieces.get(key)
}
function smallCluster(gears,selected,line,trail){
  const m=new Tubing(machined),start=line-selected*3.61,end=trail?84:76
  m.hub((start+end)*.5,0,0,12,end-start,gun,12)
  for(let i=0;i<gears.length;i++){
    const r=radius(gears[i])
    m.band(start+i*3.61,Math.max(8,r-12),r,2.14,i%3?gun:alloy,Math.max(15,gears[i]))
  }
  for(let i=0;i<6;i++){
    const a=i*TAU/6,reach=radius(gears[0])-6
    m.rod([start+34,0,0],[start,reach*sin(a),reach*cos(a)],4.5,black,4.5,5)
  }
  return m
}
function smallRing(n,line){
  const r=radius(n),m=new Tubing(machined)
  m.hub(0,0,0,19,173,carbon,12)
  m.band(line,r-14,r,4.1,carbon,n)
  for(let i=0;i<4;i++){
    const a=i*TAU/4+.62
    m.rod([line+6,0,0],[line,(r-7)*sin(a+.1),(r-7)*cos(a+.1)],9,black,7.2,6)
  }
  return m
}
function smallLink(){
  const m=new Tubing(machined)
  m.block([0,0,0],[6.3,5.4,pitch+.21],alloy)
  m.hub(0,0,-pitch/2,2.26,7.1,gun,5)
  return m
}

export function transmission(frame,name,rear){
  const trail=rear.y===.358
  const {chainring,cassette,gear,line}=circles(trail,name==='gravel')
  const guide={y:trail?-88:-74,z:trail?-29:-32,r:-21},reach=trail?98:86
  const crank={y:bbY,z:bbZ,r:radius(chainring)}
  const wheel={y:0,z:0,r:radius(cassette[gear])}
  const idler={...guide},tail={r:21}
  const path=chainPath([crank,tail,idler,wheel])
  const big='ring'+chainring+(name==='aero'?'.deep':'')
  const exactRing=piece(big,()=>spider(name,chainring,line))
  const exactFree=piece('free'+line,()=>cluster(cassette,gear,line,trail))
  const ring=mountPart(frame,exactRing,bikeFinish,'Chainring')
  const free=mountPart(frame,exactFree,bikeFinish,'Cassette')
  const mount=new Tubing(machined)
  const cage=mountPart(frame,pulleys(mount,guide,reach,line,trail),bikeFinish,'Derailleur')
  // Carry the stationary hanger on the axle, independent of the freehub.
  const hanger=mountPart(frame,mount,bikeFinish,'Hanger')
  ring.position.set(0,bbY*.001,bbZ*.001)
  function follow(){
    wheel.y=1000*rear.y;wheel.z=1000*rear.z
    idler.y=wheel.y+guide.y;idler.z=wheel.z+guide.z
    hanger.position.copy(rear);free.position.copy(rear)
    cage.position.set(0,idler.y*.001,idler.z*.001)
  }
  function wrap(angle){
    tail.y=idler.y-reach*cos(angle);tail.z=idler.z-reach*sin(angle)
    return path.fit()
  }
  follow()
  const n=2*Math.floor(wrap(0)/(2*pitch))
  function takeUp(){
    // Only the lower pulley moves. The length gradient is its angular
    // velocity dotted with the incoming minus outgoing tangent. Solve
    // once per axle movement and reuse the previous angle as a seed.
    let a=cage.rotation.x
    for(let i=0;i<5;i++){
      const error=wrap(a)-n*pitch
      if(Math.abs(error)<.00001)break
      const u=path.spans[0].angle,v=path.spans[1].angle
      const gradient=(cos(u)-cos(v))*(idler.z-tail.z)+(sin(v)-sin(u))*(tail.y-idler.y)
      a=clamp(a-error/gradient,-.36,.83)
    }
    cage.rotation.x=a
  }
  takeUp()
  let last=NaN
  const chain=new T.InstancedMesh(chainLink(),bikeFinish,n)
  for(let i=0;i<n;i++)chain.instanceMatrix.array[i*16]=i%2?.651:1
  chain.name='Roller chain'
  chain.castShadow=false;chain.receiveShadow=true
  chain.instanceMatrix.setUsage(T.DynamicDrawUsage)
  chain.boundingSphere=new T.Sphere(new T.Vector3(.054,.333,.326),.54)
  frame.add(chain)
  function detail(near){
    if((ring.geometry===exactRing)===near)return
    ring.geometry=near?exactRing:piece('rim'+chainring,()=>smallRing(chainring,line))
    free.geometry=near?exactFree:piece('stack'+line,()=>smallCluster(cassette,gear,line,trail))
    chain.geometry=near?chainLink():piece('link',smallLink)
  }
  const a={},b={}
  const centre=path.spans[0],sprocket=path.spans[3]
  function update(angle){
    if(free.position.y!==rear.y||free.position.z!==rear.z){follow();takeUp()}
    else if(angle===last)return
    last=angle
    ring.rotation.x=-angle
    // Moving the axle changes both tangent points. Phase the chain
    // against the crank, then read the roller phase back at the sprocket.
    const distance=(angle-centre.begin)*crank.r
    free.rotation.x=-sprocket.begin-(distance-sprocket.start)/wheel.r
    // Two pitches preserve the alternating inner/outer phase across a repeat.
    const step=pitch,travel=distance%(pitch*2)
    const matrix=chain.instanceMatrix.array
    path.at(travel,a)
    for(let i=0;i<n;i++){
      path.at(travel+(i+1)*step,b)
      const y=(b.y-a.y)/step,z=(b.z-a.z)/step,k=i*16
      matrix[k+5]=z;matrix[k+6]=-y;matrix[k+9]=y;matrix[k+10]=z
      matrix[k+12]=line*.001;matrix[k+13]=(a.y+b.y)*.0005;matrix[k+14]=(a.z+b.z)*.0005
      a.y=b.y;a.z=b.z
    }
    chain.instanceMatrix.needsUpdate=true
  }
  update(0)
  return {ring,free,cage,chain,detail,update,path,chainring,teeth:cassette[gear],line}
}

// Keep the two circular machined ends rigid. Only the bridge changes
// length. The pedal is a child of a rotating arm, never of a scaled mesh.
export function pedalAssembly(parent,side,road){
  const crank=new Tubing(machined),plate=new Tubing(machined)
  crank.loft([[90*side,0,-16,9,11],[91*side,0,1,12,21],
    [92*side,0,37,9.5,17],[95*side,0,115,8,13],[96*side,0,160,8,14],
    [96*side,0,177,8,12],[96*side,0,183,6,8]],carbon,13,.19)
  crank.loft([[101*side,4,24,1,6],[102*side,0,56,1.7,8],
    [103*side,-3,110,1.7,4],[103*side,-5,141,.7,.8]],black,7)
  crank.hub(90*side,0,0,22,22,black,18)
  fastener(crank,101*side,0,0,12)
  crank.hub(96*side,0,170,13,18,gun)
  fastener(crank,88*side,0,170,7)
  crank.hub(122*side,0,170,6.1,48,steel)
  plate.hub(127*side,0,0,10,39,black,16)
  if(road){
    // Recessed axle with a sprung cleat hook and stainless contact plate.
    plate.loft([[side*125,1,-45,9,4],[side*125,0,-36,19,7],
      [side*125,0,-12,22,6],[side*125,0,5,27,7.4],[side*125,0,25,19,6],
      [side*125,0,29,14,4]],0x242a30,10)
    plate.block([side*125,6,-3],[38,2.6,29],alloy)
    for(const z of [-35,22]){
      plate.hub(side*125,2,z,8,31,carbon,10)
      plate.hub(side*125,2,z,4.8,34,alloy,10)
    }
  }else{
    // Open, chamfered trail platform. The pins sit under the outsole.
    for(const end of [-1,1]){
      const x=n=>(131+end*n)*side
      plate.loft([[x(9),0,-44,6,6],[x(19),0,-39,5.3,6],
        [x(22),0,-23,4,6],[x(22),0,26,4,6],
        [x(19),0,39,4,6],[x(11),0,42,4,6]],carbon,9)
      plate.block([131*side,0,end*42],[24,11,9],gun)
      plate.rod([115*side,0,0],[147*side,0,end*38],4,black)
      for(const z of [-34,-17,18,35]){
        const t=x(Math.abs(z)>21?20:22)
        plate.rod([t,4,z],[t,9,z],2.3,alloy,2.1,6)
      }
    }
  }
  const link=mountPart(parent,crank,bikeFinish,'Crank arm')
  link.position.set(0,bbY*.001,bbZ*.001)
  const pedalBody=mountPart(link,plate,bikeFinish,road?'Cleat':'Platform')
  pedalBody.position.z=.17
  let rest=null
  function length(metres){
    if(pedalBody.position.z===metres)return
    const g=link.geometry,p=g.attributes.position
    rest??=Float32Array.from({length:p.count},(_,i)=>p.getZ(i))
    for(let i=0;i<p.count;i++){
      const z=rest[i],t=clamp((z-.034)/.112)
      p.setZ(i,z+(metres-.17)*t)
    }
    p.needsUpdate=true
    g.computeVertexNormals()
    g.computeBoundingSphere()
    pedalBody.position.z=metres
  }
  return {link,pedalBody,length}
}

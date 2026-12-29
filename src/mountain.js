import * as T from 'three'
import {Tubing,mountPart,removeParts,fastener,bikeFinish,black,carbon,gun,alloy,steel} from './tubing.js'
import {paintwork,machined,brushed,composite} from './finish.js'
import {rimGeometry} from './bikeWheels.js'
import {transmission} from './transmission.js'
import {rigs,suspension,compress,axleHeight,frontZ,rearZ} from './suspension.js'
import {paints} from './fit.js'
import {sin,cos,TAU} from './route.js'

function axlePlate(m,x,y,z,hi,r=17){
  for(const s of [-1,1]){
    m.hub(s*x,y,z,r,10,hi,14)
    fastener(m,s*(x+5),y,z,r*.68)
  }
}

function chassis(m,name,body,hi,trim){
  const rigid=name==='hardtail',coil=name==='coil'
  // The raised lower edge of the downtube leaves room for the real
  // swept volume of the front tyre on full compression.
  m.loft([[0,313,100,37,41],[0,372,28,rigid?23:34,coil?43:32],
    [0,470,-57,rigid?21:31,coil?47:34],
    [0,rigid?703:coil?686:665,rigid?-243:coil?-167:-186,rigid?21:30,coil?42:37],
    [0,rigid?835:coil?829:815,rigid?-388:-303,rigid?28:34,coil?36:33],
    [0,891,-427,34,41],[0,914,-424,33,37]],body,16,.16)
  m.hub(0,321,94,43,76,black,16)
  m.hub(0,321,94,45,67,body,18)
  m.loft([[0,322,92,25,26],[0,433,116,24,28],[0,615,152,21,22],
    [0,716,162,22,23,hi],[0,753,169,21,21]],body,13)
  m.rod([0,745,168],[0,766,173],25,black,24,14)
  fastener(m,-23,757,175,6)
  m.loft([[0,873,-441,34,34],[0,888,-437,35,38],
    [0,959,-414,28,31],[0,971,-410,26,28,black]],body,16)
  if(rigid){
    m.loft([[0,676,158,17,21],[0,755,-23,15,16],
      [0,874,-344,18,19,hi],[0,913,-429,25,24]],body,13)
    m.rod([0,691,159],[0,706,162],24,trim,24,16)
    // Bottle and cage sit on the sloping tube of the cross-country frame.
    m.loft([[0,441,44,26],[0,448,37,33],[0,524,-35,34],
      [0,532,-43,33,33,hi],[0,546,-56,29,29,hi],[0,551,-61,30,30,hi],
      [0,565,-74,34],[0,576,-85,34],[0,583,-92,28,28,gun],
      [0,595,-103,28,28,black],[0,601,-109,12,12,black],[0,615,-121,10,10,gun]],0x849199,12)
    for(const s of [-1,1])m.loft([[22*s,437,29,4],[38*s,488,-4,5],[34*s,531,-35,4],
      [31*s,550,-44,4],[21*s,560,-40,4],[6*s,565,-35,4]],carbon,7)
  }else if(coil){
    // Split clevises straddle the shock eyes, leaving room for its
    // swept volume at full rear travel.
    for(const s of [-1,1]){
      m.loft([[s*18,507,-63,12,23],[s*23,500,-38,8,18],[s*24,499,-7,8,16]],body,10)
      m.loft([[s*21,433,114,12,15],[s*27,460,148,12,22],[s*18,497,129,10,14]],body,12)
    }
    m.loft([[0,587,145,22,30],[0,742,29,20,26],[0,771,-154,23,24],
      [0,828,-285,31,28,hi],[0,913,-426,34,37]],body,14)
    // A separate bash guard protects the underside of the low cradle.
    m.loft([[0,294,103,36,15],[0,319,32,38,13],[0,418,-61,32,15],
      [0,486,-125,22,9]],carbon,11)
    for(let i=0;i<4;i++){
      const y=340+23*i
      m.rod([-33,y,11-21*i],[33,y,11-21*i],5,gun,5,6)
    }
  }else{
    m.loft([[0,686,163,19,22],[0,707,114,21,24],[0,769,-119,22,19],
      [0,865,-313,26,22,hi],[0,911,-422,30,33]],body,14,.18)
    for(const s of [-1,1]){
      m.loft([[s*22,631,-169,11,24],[s*22,640,-149,9,21],[s*24,642,-126,8,16]],body,11)
    }
    m.loft([[0,591,144,13,18],[0,665,119,17,18],[0,719,58,17,13]],body,11)
  }
  for(const s of [-1,1]){
    // Two short guides feed internal channels in the hydroformed tube.
    const width=rigid?24:34,y=rigid?790:coil?826:812,z=rigid?-337:-295
    m.loft([[s*24,940,-417,3],[s*44,886,-365,3],[s*(width+7),y+12,z-12,3],
      [s*width,y,z,3]],black,7)
    m.hub(s*width,y,z,7.2,10,carbon,12)
    m.hub(s*(width+5),y,z,4,2,gun,10)
  }
}

// One steering parent, one translating slider. Neither hands, hoses
// nor the winter ski acquire a second, independent steering angle.
function fork(upper,lower,name,hi,trim){
  const enduro=name==='coil',rigid=name==='hardtail'
  const leg=enduro?19:rigid?15:17
  const finish=enduro?0xc89359:rigid?0x44484f:0x997659
  upper.rod([0,975,-410],[0,1002,-512],23,black,21,12)
  for(const s of [-1,1]){
    const x=72*s
    upper.mark(brushed).rod([x,614,-527],[x,905,-434],leg,finish,leg,16)
    upper.mark(composite).loft([[x,884,-440,24],[s*49,892,-438,21,19],
      [s*24,896,-434,21,22],[0,896,-434,20,24]],carbon,12)
    upper.rod([x,897,-437],[x,906,-434],20,black,19,12)
    upper.rod([x,905,-434],[x,915,-431],14,s<0?hi:0x357fbc,11,10)
    lower.mark(paintwork).loft([[75*s,342,-614,15,14],[75*s,359,-609,18,22],
      [x,406,-594,18,20],[x,536,-552,20,22],[x,618,-526,leg+6,leg+6,trim],
      [x,635,-520,leg+7,leg+7],[x,653,-515,leg+6,leg+7]],black,13)
    lower.mark(machined).rod([x,651,-516],[x,664,-512],leg+8,gun,leg+8,14)
    lower.rod([x,664,-512],[x,672,-509],leg+6,black,leg+7,13)
    lower.rod([x,494,-566],[x,503,-563],21,hi,21,13)
    if(enduro)lower.rod([x,479,-571],[x,485,-569],21,trim,21,13)
  }
  lower.loft([[-72,606,-537,16],[-62,692,-553,11,13],[-42,735,-576,10,14],
    [0,741,-598,9,12],[42,735,-576,10,14],[62,692,-553,11,13],[72,606,-537,16]],carbon,11)
  axlePlate(lower,87,358,-609,gun)
  lower.loft([[-60,424,-576,13,16],[-61,444,-563,16,21],[-70,471,-562,12,17]],black,8)
  fastener(lower,-78,441,-565,6)
  // Hydraulic hose, two clips and the inlet on the sliding lower.
  lower.loft([[-64,451,-556,3],[-83,487,-545,3],[-91,547,-539,3],
    [-90,602,-521,3],[-86,639,-516,3]],black,7)
  for(const [y,z] of [[546,-539],[603,-521]]){
    lower.rod([-74,y,z-7],[-91,y,z],4.5,gun,4.5,8)
  }
  lower.hub(-86,639,-516,6.5,8,carbon,10)
}

function triangle(m,rig,name,body,hi,trim){
  const rigid=!rig.hinge,coil=name==='coil'
  const [y,z]=rig.hinge?.map(x=>x*1000)??[321,94]
  for(const s of [-1,1]){
    const x=s>0?84:-79
    // The right-hand yoke drops below the loaded run of the chain.
    // Its narrow nose clears the ring, then flares round the tyre.
    const yoke=s>0?[[coil?59:55,rigid?337:322,226,9,17],
      [coil?40:38,rigid?333:328,174,coil?6.3:7,13],[31,rigid?327:360,coil?152:141,8,15],
      [26,y,z,rigid?11:13,rigid?16:20]]:
      [[s*(coil?48:44),rigid?338:y-26,171,10,rigid?15:24],
       [s*(coil?37:34),y,z,15,rigid?15:21]]
    m.loft([[x,358,557,11,15],[s>0?80:-72,355,507,10,15],
      [s*62,rigid?347:351,302,10,rigid?12:18],...yoke],rigid?body:carbon,12)
    const join=rigid?[s*16,673,158,9,13]:coil?[s*47,579,202,14,24]:[s*42,624,192,11,18]
    // A single tapered shell from the dropout to the shock eye.
    // Keep the shoulder tangent continuous through the triangular brace.
    const stay=[[x,354,557,11,12,trim],[x,398,502,10,13],
      [s*59,rigid?554:531,rigid?318:293,10,rigid?11:17,hi]]
    if(rigid)m.loft([...stay,join],body,11)
    else{
      const [ey,ez]=rig.lug.map(v=>v*1000)
      const [ax,ay,az]=join
      const finish=coil?hi:gun
      m.loft([...stay,[ax+s*4,ay-16,az+26,12,19,hi],[...join,finish],
        [ax-s,ay+(coil?16:6),az-22,13,22,finish],[s*41,ey-(coil?22:9),116,12,19,finish],
        [s*39,ey-(coil?13:8),97,12,18,finish],[s*36,ey-5,79,12,16,finish],
        [s*29,ey,ez,12,17,finish]],body,14,.081)
      m.loft([[s*29,y,z,12,21],[s*42,y+73,z+41,12,23],
        [ax-s*2,ay-16,az+4,13,21],[ax-s*3,ay+2,az,11,18,finish]],coil?body:carbon,13)
      // A replaceable rub plate, flush against the outer web.
      m.mark(composite).hub(ax+s*13,ay-3,az,17,5,carbon,21)
      m.mark(machined).hub(ax+s*16,ay-3,az,13,2,gun,20)
      fastener(m,ax+s*17,ay-3,az,9.1)
      m.mark(paintwork)
    }
    m.hub(x,358,557,18,16,carbon,14)
    fastener(m,x+10*s,358,557)
  }
  if(!rigid){
    axlePlate(m,44,y,z,gun,21)
    axlePlate(m,42,rig.lug[0]*1000,rig.lug[1]*1000,black,13)
  }
  m.loft([[-63,415,522,13,15],[-60,429,504,13,18],[-63,443,488,11,12]],black,9)
  fastener(m,-78,427,510,5)
}


// The shaft slides into the can. Only the spring changes length, and
// both pivot eyes stay round at any compression.
function shock(frame,rig,hi){
  const coil=rig===rigs.coil
  const rest=suspension(rig,0,0).length*1000
  const mount=new T.Group()
  mount.name=coil?'Coil shock':'Air shock'
  frame.add(mount)
  mount.position.set(0,...rig.socket)
  const body=new Tubing(machined),piston=new Tubing(machined),spring=new Tubing()
  const eye=(m,y)=>{
    m.hub(0,y,0,16,74,gun,12)
    axlePlate(m,39,y,0,black,13)
  }
  eye(body,0);eye(piston,0)
  body.rod([0,0,0],[0,rest*.57,0],17,black,17,18)
  piston.mark(brushed).rod([0,0,0],[0,-rest*.59,0],10,alloy,10,16).mark(machined)
  if(coil){
    for(const [part,d] of [[body,24],[piston,-24]])part.rod([0,d-5,0],[0,d+5,0],31,gun,31,20)
    const wound=[]
    for(let j=0;j<=124;j++){
      const u=j/124,a=7.3*u*TAU
      wound.push([26*cos(a),(rest-52)*u,26*sin(a),4.7])
    }
    spring.loft(wound,hi,6)
    body.rod([0,17,0],[0,37,50],10,gun,13,12)
    body.loft([[0,28,50,11],[0,35,50,14],[0,83,50,14],
      [0,89,50,14.4,14.4,black],[0,92,50,14.7,14.7,hi],
      [0,101,50,14.7,14.7,hi],[0,103,50,12,12,hi]],carbon,16)
    body.rod([0,103,50],[0,107,50],7,black,7,14)
    for(const b of [body,piston]){
      const f=b===body?1:-1
      for(let j=0;j<3;j++)b.rod([0,f*(21+j*2.4),0],[0,f*(22+j*2.4),0],31.6,black,31.6,20)
    }
  }else{
    body.rod([0,21,0],[0,96,0],27,carbon,26,16)
    body.rod([0,71,0],[0,83,0],27.5,hi,27.5,16)
    body.rod([0,91,0],[0,99,0],28,black,28,16)
    piston.rod([0,-29,0],[0,-16,0],18,gun,22,14)
    piston.rod([0,-35,0],[0,-28,0],19,hi,19,14)
  }
  mountPart(mount,body,bikeFinish,'Damper')
  const rod=mountPart(mount,piston,bikeFinish,'Sliding shaft')
  const helix=coil&&mountPart(mount,spring,undefined,'Spring')
  if(helix)helix.position.y=.026
  return state=>{
    mount.rotation.x=state.tilt
    rod.position.y=state.length
    if(helix)helix.scale.y=(state.length*1000-52)/(rest-52)
  }
}

export function mountainFrame(parent,steer,wheels,profile,guide){
  const name=profile.mtb,rig=rigs[name]
  const paint=guide?[0x13242f,0x8bced5,0xdfefff]:paints[profile.paint]
  const frame=new T.Group(),front=new T.Group()
  frame.name='MTB · '+name
  parent.add(frame);steer.add(front)
  const shell=new Tubing(),arm=new Tubing(),upper=new Tubing(),lower=new Tubing()
  chassis(shell,name,...paint);triangle(arm,rig,name,...paint)
  fork(upper,lower,name,paint[1],paint[2])
  for(let i=0;i<2;i++){
    wheels[i].geometry=rimGeometry(name,!!i)
    wheels[i].position.set(0,axleHeight,i?frontZ:rearZ)
  }
  mountPart(frame,shell,undefined,'Front triangle')
  mountPart(front,upper,undefined,'Fork crown')
  const slider=mountPart(front,lower,undefined,'Slider')
  const lever=new T.Group()
  frame.add(lever)
  const back=mountPart(lever,arm,undefined,rig.hinge?'Swingarm':'Rigid stays')
  if(rig.hinge){
    lever.position.set(0,...rig.hinge)
    back.position.copy(lever.position).negate()
  }
  const damper=rig.hinge&&shock(frame,rig,paint[1])
  const drive=transmission(frame,name,wheels[0].position)
  const pose=suspension(rig,0,0)
  function articulate(kit,crank){
    parent.rotation.x=pose.pitch
    parent.position.y=pose.drop
    if(kit){
      kit.rotation.x=pose.pitch
      kit.position.y=pose.drop
    }
    lever.rotation.x=pose.angle
    slider.position.set(0,pose.frontY-axleHeight,pose.frontZ-frontZ)
    wheels[0].position.set(0,pose.rearY,pose.rearZ)
    wheels[1].position.set(0,pose.frontY,pose.frontZ)
    if(damper)damper(pose)
    if(crank!==undefined)drive.update(crank)
  }
  articulate()
  function update(state,r,pressure,locked,kit,road=!!r.alpine){
    compress(rig,state,r,pressure,locked,pose,road)
    articulate(kit,road?undefined:state.crank)
  }
  // Only the showroom calls this. Use the ride's exact dropout, fork,
  // chain and shock geometry, with the hand-set stroke in millimetres.
  function inspect(mm,kit,crank){
    suspension(rig,mm.fork*.001,mm.rear*.001,pose)
    articulate(kit,crank)
  }
  return {frame,front,drive,lever,pose,slider,articulate,update,inspect,dispose(){
    removeParts(frame);removeParts(front)
  }}
}

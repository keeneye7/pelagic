import * as T from 'three'
import {Model,V} from './models.js'
import {paints} from './fit.js'
import {PI} from './route.js'
import {Tubing,mountPart,fastener,gun,black,steel,removeParts} from './tubing.js'
import {canvas,paintwork,machined} from './finish.js'
import {wheel} from './bikeWheels.js'
import {transmission} from './transmission.js'

export {removeParts as retireFrame}

const matte=0x14191e,carbon=0x252b35,alloy=0x979fa4
const kit=new T.MeshStandardMaterial({roughness:.49,metalness:.22,vertexColors:true})
const rot=[0,0,PI/2]
function mount(parent,m,material=kit){
  const o=new T.Mesh(m.build(),material)
  o.castShadow=o.receiveShadow=true;parent.add(o)
  return o
}
// Keep the seat tube, extension and saddle distinct. The rails travel with
// the seat while the bottom of the post stays inside the seat tube.
export function saddle(parent,road){
  const m=new Model(),post=new Model()
  const anchor=V(0,.734,road?.175:.164),top=V()
  const origin=V(0,road?.895:.891,road?.207:.21)
  post.cyl([0,.5,0],.014,.016,1,matte,18)
  const extension=mount(parent,post)
  m.cyl([0,0,0],.019,.019,.064,carbon,12,rot)
  for(const s of [-1,1]){
    m.line([.02*s,0,0],[.016*s,.037,-.093],.0045,.0045,alloy)
    m.line([.02*s,0,0],[.041*s,.037,.072],.0045,.0045,alloy)
    m.ball([s*.033,.051,.044],[.048,.018,.087],matte,[-.039,s*.11,0])
    m.ball([s*.033,.039,.04],[.046,.009,.084],carbon)
  }
  m.ball([0,.05,-.041],[.037,.016,.101],matte)
  m.box([0,.006,.037],[.041,.028,.028],matte)
  m.box([0,.006,.052],[.034,.014,.004],0xff3c18)
  const seat=mount(parent,m)
  const up=V(0,1,0)
  return ({lift,setback})=>{
    top.copy(origin);top.y+=lift;top.z+=setback
    seat.position.copy(top)
    extension.position.copy(anchor)
    top.sub(anchor)
    extension.scale.y=top.length()
    extension.quaternion.setFromUnitVectors(up,top.normalize())
  }
}

// The fork and head tube share the bar hardware's axis. Deep blades
// finish in narrow, solid tips instead of scaling cylindrical stays.
function fork(m,name,base,hi,trim){
  const wide=name==='arch',light=name==='summit',gravel=name==='gravel'
  const depth=wide?34:light?16:gravel?22:31
  for(const s of [-1,1]){
    const leg=x=>s*x
    m.loft([
      [leg(59),349,-558,11,13,carbon],[leg(59),367,-554,11,15,trim],
      [leg(55),434,light?-545:-532,11,depth*.69],
      [leg(gravel?55:47),561,gravel?-512:-491,12,depth*.79],
      [leg(gravel?52:44),655,-470,14,depth,hi],
      [leg(gravel?50:42),662,-468,14,depth,hi],
      [leg(gravel?46:39),706,-452,16,depth*1.18],
      [leg(gravel?25:20),gravel?742:737,-442,19,depth*1.15],
      [leg(13),749,-438,19,depth*.93]
    ],base,14,light?0:.234)
    fastener(m,s*70,355,-557,10)
    if(gravel){
      for(let k=0;k<3;k++)fastener(m,s*67,509+k*54,-523+16*k,4.8)
    }
  }
  m.loft([[0,728,-444,34,depth+6],[0,741,-440,36,depth+6],
    [0,745,-439,34,depth+4,black],[0,750,-437,34,depth+4,black],
    [0,754,-436,35,depth+5],[0,803,-420,31,depth+8],
    [0,887,-392,29,depth+6],[0,935,-377,25,depth+1]],base,18,light?0:.26)
  m.rod([0,932,-378],[0,946,-374],26,black,25,14)
  m.rod([0,946,-374],[0,993,-363],21,carbon,19,14)
  // The caliper straddles the left disc, in line with the brake hose.
  m.loft([[-51,410,-530,13,16],[-51,430,-524,14,17],[-51,445,-515,13,12]],black)
  fastener(m,-66,431,-523,5)
}

function cage(m,base,hi){
  // Two moulded arms and a recessed waist behind the lid.
  m.loft([[0,405,69,31],[0,412,71,36],[0,522,98,36],
    [0,535,101,35,35,base],[0,544,103,32,32,base],
    [0,553,105,36,36,base],[0,568,109,36,36,hi],[0,573,110,36],
    [0,588,114,36],[0,601,117,28],[0,613,120,25]],0xe0e2da,18)
  m.rod([0,612,120],[0,624,123],28,black,24,16)
  m.rod([0,621,123],[0,638,126],10,alloy,11,12)
  for(const s of [-1,1]){
    m.loft([[s*11,406,108,3,7],[s*27,421,99,4,7],[s*39,485,87,4,6],
      [s*29,536,82,3,7],[s*13,554,79,3,6]],carbon,7)
    fastener(m,s*24,483,124,4)
  }
}

function rearTriangle(m,name,base,hi,trim){
  const aero=name==='aero',arch=name==='arch',gravel=name==='gravel'
  const y=aero?568:gravel?636:arch?675:741
  const z=aero?137:gravel?155:arch?159:172
  for(const s of [-1,1]){
    const drop=gravel&&s===1
    // Dish the drive-side dropout around the smallest cog. A shallow
    // yoke then passes between the tyre and the inner chainring.
    const axle=s===1?76:-69
    const yoke=s===1?[[drop?38:34,drop?304:332,229,6.5,arch?19:14],
      [drop?35:33,drop?294:325,194,drop?5.6:6.3,arch?18:13],[drop?30:29,drop?296:323,143,8,19],
      [22,321,92,11,25]]:[[s*47,332,201,8,arch?23:14],[s*38,323,137,11,20],[s*27,321,91,15,27]]
    m.loft([[axle,355,538,9,12,carbon],[axle,352,501,8,12,trim],
      [s*53,339,313,8,arch?24:14],...yoke],base,10,.16)
    m.loft([[axle,355,538,9,11,trim],[s>0?73:-65,386,arch?513:499,7,12],
      [s>0?61:-56,412,arch?486:454,7,arch?15:10],
      [s*(gravel?44:40),355+(y-355)*.66,538+(z-538)*.66-(aero?11:0),7,arch?19:10],
      [s*(gravel?28:25),y-19,z+32,8,arch?18:12,hi],[s*15,y,z,9,arch?17:12]],base,10,.11)
    fastener(m,axle+s*8,355,538)
  }
  m.loft([[-50,399,493,14,14],[-49,408,478,13,17],[-49,421,467,12,10]],black,8)
  fastener(m,-64,411,480,5)
}

// Work in the top tube's inclined coordinates so webbing turns all
// the way around the spar. A rounded rectangle keeps the zip flush.
function fieldBag(m,hi){
  const angle=Math.atan2(122,356),s=Math.sin(angle),c=Math.cos(angle)
  const at=(x,t,v)=>[x,684+s*t+c*v,-25-c*t+s*v]
  const rolls=[[0,22,29],[3,32,40],[11,40,47],[22,43,49],[34,43,48],
    [50,44,48],[116,44,49],[181,44,48],[204,43,48],[220,42,49],[234,37,45],[242,22,32]]
  m.mark(canvas).loft(rolls.map(([t,x,v])=>[...at(0,t,0),x,v]),0x3b3e45,24,0,true,.52)
  const loop=[[0,83],[12,78],[29,48],[40,40],[44,27],[44,0],[43,-28],[38,-41],[28,-48],[0,-49]]
  for(const side of [-1,1]){
    for(const t of [34,204]){
      for(let i=1;i<loop.length;i++){
        const [x,v]=loop[i-1],[u,y]=loop[i],dx=side*(u-x),dy=y-v
        m.block(at(side*(u+x)/2,t,(y+v)/2),[Math.hypot(dx,dy)+.65,2.8,16],
          black,[angle,0,Math.atan2(dy,dx)])
      }
      m.block(at(45*side,t,-4),[2.8,13,19],gun,[angle,0,0])
      m.block(at(46.5*side,t,-4),[1,6,13],black,[angle,0,0])
    }
    m.block(at(43.6*side,119,16),[2.4,9,149],black,[angle,0,0])
    m.rod(at(45*side,47,16),at(45*side,192,16),.97,alloy,.97,6)
    m.mark(machined).block(at(46*side,63,16),[4,6,11],gun,[angle,0,0])
    m.rod(at(47*side,63,16),at(49*side,57,8),1.7,steel)
    m.rod(at(49*side,57,8),at(46*side,53,-7),2.7,hi)
    m.mark(canvas)
  }
  m.mark(paintwork)
}

function roadShell(m,name,base,hi,trim){
  fork(m,name,base,hi,trim)
  rearTriangle(m,name,base,hi,trim)
  m.hub(0,321,94,41,75,black,20)
  m.hub(0,321,94,43,72,base,20)
  if(name==='arch'){
    // Two continuous spars frame an open arch. They separate vertically
    // around the upper window and converge well before the head tube.
    m.loft([[0,318,95,35,38],[0,373,28,34,46],[0,502,-84,31,44],[0,638,-234,27,36],
      [0,785,-401,33,52,hi],[0,819,-414,33,46]],base,18,.28)
    for(const s of [-1,1]){
      m.loft([[s*17,657,179,10,21],[s*17,694,131,11,25],[s*23,782,-31,12,21],
        [s*25,846,-199,10,17,hi],[s*17,878,-368,14,23],[s*10,888,-391,13,28]],base,12,.17)
    }
    m.loft([[0,659,155,18,18],[0,676,106,15,14],[0,703,1,12,11],
      [0,742,-145,12,12],[0,789,-243,17,14],[0,855,-318,26,22],
      [0,877,-332,24,17]],trim,14,.13)
    m.loft([[0,319,99,29,34],[0,435,117,26,41],[0,608,139,22,29],[0,704,167,21,27],
      [0,754,180,20,24,hi]],base,16,.143)
  }else if(name==='aero'){
    // Broad, cambered leading edge. The cut-out seat mast clears the
    // tyre below the dropped junction and rejoins a thin upper post.
    m.loft([[0,319,89,34,43],[0,392,12,34,47],[0,518,-103,27,43],
      [0,708,-331,30,45],[0,775,-414,34,54],[0,806,-411,34,48]],base,18,.22)
    m.loft([[0,315,94,33,46],[0,415,113,27,51],[0,525,124,25,55],
      [0,579,138,23,42,hi],[0,619,150,22,33],[0,744,176,20,29],[0,760,181,18,28]],base,18,.29)
    m.loft([[0,745,175,16,17],[0,756,137,15,18],[0,825,-172,17,17],
      [0,869,-351,23,29],[0,885,-391,28,33]],base,14,.16)
    cage(m,base,hi)
  }else{
    const bag=name==='gravel'
    const y=bag?690:742
    m.loft([[0,320,94,24,28],[0,433,-20,23,bag?31:23],[0,708,-345,22,bag?30:22],
      [0,773,-423,26,34]],base,14)
    m.loft([[0,321,94,24,26],[0,401,109,20,21],[0,y,bag?166:176,17,18],
      [0,757,179,17,18]],base,14)
    m.loft([[0,y,bag?166:176,16,15],[0,y+(bag?54:37),6,14,14],
      [0,866,-350,17,17],[0,879,-397,22,21]],base,14)
    cage(m,base,hi)
    if(bag)fieldBag(m,hi)
    else{
      m.rod([0,672,161],[0,705,168],18,trim,18,12)
      m.rod([0,704,168],[0,714,170],18,hi,18,12)
    }
  }
  m.rod([0,749,176],[0,766,180],21,carbon,20,14)
  fastener(m,21,758,180,4.3)
}
export function roadFrame(parent,guide,{bike,paint}){
  const frame=new T.Group()
  frame.name='Road · '+bike
  parent.add(frame)
  const shell=new Tubing()
  roadShell(shell,bike,...(guide?[0x13242f,0x8bced5,0xdfefff]:paints[paint]))
  mountPart(frame,shell,undefined,'Road chassis')
  const wheels=[wheel(frame,bike,false),wheel(frame,bike,true)]
  const drive=transmission(frame,bike,wheels[0].position)
  return {frame,wheels,drive}
}

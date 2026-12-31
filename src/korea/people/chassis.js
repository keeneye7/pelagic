// The detailed road view shares Pelagic's own chassis, gearing, chain,
// stitched gloves, lever travel and controls with the original Cyclist.
// Low-detail background clips remain independent, with the same contacts.
import {roadFrame,saddle} from '../../frames.js'
import {wheel} from '../../bikeWheels.js'
import {grip} from '../../barHands.js'
import {computer} from '../../barDisplay.js'
import {pedalAssembly} from '../../transmission.js'
import {Shape,mount,trimMaterial} from './shape.js'
import {rig} from './motion.js'

const studioLight={}

function contact(parent,g,side,light,drop){
  const anchor=mount(parent,side<0?'Grip_L':'Grip_R')
  const control=grip(anchor,side,light)
  control.squeeze(0,true,drop)
  anchor.position.copy(g.grip);anchor.position.x*=side
  anchor.children[0].position.copy(anchor.position).negate()
  // barHands owns its cached geometry. Each actor owns its transforms.
  anchor.traverse(o=>{if(o.geometry)o.userData.shared=true})
  return control
}
export function pelagicRoad(root,a,lighting){
  const g=rig(a),bike=mount(root,'Cycle_road')
  const {frame,wheels:[rear,front],drive}=roadFrame(bike,false,a.fit)
  const setSaddle=saddle(bike,true)
  setSaddle({lift:g.saddle.y-.945,setback:g.saddle.z-.207})
  const drop=a.motion.posture!=='relaxed'
  const light=lighting??studioLight
  const hands=[-1,1].map(side=>contact(bike,g,side,light,drop))
  const headless=typeof document==='undefined'||!lighting
  const display=computer(bike,headless,light)
  const meter=bike.getObjectByName('GPS, stem clamps and mount')
  if(meter)meter.userData.shared=true
  const screen=bike.getObjectByName('GPS screen')
  const pedals=[],cranks=[]
  for(const side of [-1,1]){
    const {link,pedalBody,length}=pedalAssembly(bike,side,true)
    length(g.arm)
    // A direct pedal node is compatible with the three bike roles and
    // keeps the axle available for visual alignment and diagnostics.
    pedalBody.geometry.translate(-side*g.axle,0,0)
    bike.add(pedalBody)
    pedals.push(pedalBody)
    cranks.push(link)
  }
  let first=false,last=-1,brake=0
  function pose(p){
    rear.rotation.x=p.rearAngle;front.rotation.x=p.frontAngle
    drive.update(p.phase)
    const dt=p.time-last
    brake+=((p.braking?1:0)-brake)*(dt<0||dt>.4?1:1-Math.exp(-dt*14))
    for(const [i,l] of p.legs.entries()){
      cranks[i].rotation.x=-l.phase
      pedals[i].position.copy(l.pin)
      pedals[i].rotation.x=l.pitch
      hands[i].squeeze(brake,true,drop)
    }
    if(first&&display)display(p,{grade:p.grade})
    last=p.time
  }
  function setFirst(value){
    first=!!value
    if(screen)screen.visible=first
  }
  function dispose(){
    screen?.material.uniforms.face.value.dispose()
    screen?.material.dispose()
  }
  return {bike,frame,front,rear,drive,crank:cranks[0],pedals,pose,setFirst,dispose}
}

// Keep lateral hub and brake dimensions when fitting smaller rims. Only
// the radial axes change. The road parts cache retains the original meshes.
export function streetWheel(bike,a,axis,front){
  const model=a.city?'summit':front?'arch':'aero'
  const wrap=mount(bike,front?'Front':'Rear')
  const rim=wheel(wrap,model,front)
  rim.position.set(0,0,0)
  rim.scale.set(1,axis.y/.355,axis.y/.355)
  if(a.city){
    const b=new Shape()
    for(const side of [-1,1]){
      b.hoop([side*.014,0,0],axis.y-.019,.0049,0xe7e9cf,70,5)
      b.hoop([side*.014,0,0],axis.y-.029,.0029,0x40b292,70,5)
      b.box([side*.006,axis.y*.72,0],[.012,.045,.09],0xe09332)
      b.box([side*.012,axis.y*.72,0],[.002,.031,.073],0xffbd51)
      for(let i=-2;i<=2;i++)b.box([side*.014,axis.y*.72,.013*i],[.001,.027,.002],0xe49436)
    }
    b.add(wrap,'City sidewalls and reflectors',trimMaterial)
  }
  return wrap
}

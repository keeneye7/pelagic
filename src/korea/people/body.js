import {patina} from './patina.js'
import {portraitFit} from './identity.js'
import {helmetStyle} from '../../fit.js'
import {Color,Group,Quaternion,ShaderMaterial,Vector3} from 'three'
import {assemble} from '../../assembly.js'
import {athleteSteps} from '../../athlete.js'
import {PedalDynamics} from '../../pedalDynamics.js'
import {garmentBank} from './garment.js'
import {portraitSteps} from '../../portrait.js'
import {faceSteps} from '../../face.js'
import {groomSteps} from '../../groom.js'
import {hairLight} from './hairLight.js'
import {drops} from '../../jewellery.js'
import {shoeGeometry} from '../../shoes.js'
import {surfaces} from '../../riderData.js'
import {Shape,mount,sprite} from './shape.js'
import {dress,personalItems,walkingLayer} from './attire.js'
import {rig,solve} from './motion.js'
import {sling} from './sling.js'
import {cheerRig} from './cheer.js'
import {outsole} from './stride.js'

const black=0x17202a,ice=0xedf1ed
// Hide the wearer's helmet, neck and loose hair in the main eye pass but
// keep the original silhouette in shadow maps and all other riders intact.
const shadowOnly=new ShaderMaterial({
  vertexShader:'void main(){gl_Position=vec4(2.,2.,2.,1.);}',
  fragmentShader:'void main(){gl_FragColor=vec4(0.);}',
  depthWrite:false,colorWrite:false
})
export function ready(){
  return !!(surfaces['kit.tri']&&surfaces['face.index']&&surfaces['female.surface']&&
    surfaces['female.bind']&&surfaces['male.chest']&&surfaces['male.jersey']&&
    surfaces['smile.step']&&surfaces['inhale.strain'])
}
function silver(a){
  return Math.max(0,a.options.age-36)/56
}
// Sculpt the cheek pad and mandibular edge once in neutral head space.
// Preserve the lash driver, mouth seam, goggles, ear and collar anchors.
// Role switches always start with a clean copy of the GNM rest positions.
function agePortrait(mesh,age){
  const {position:p,color:c}=mesh.geometry.attributes
  const bell=t=>Math.exp(-t*t)
  const strength=Math.min(1,Math.max(0,(age-32)/42))
  if(!strength||!c)return
  const {liveVertices}=mesh.geometry.userData
  const gate=(x,a,b)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
  for(let i=0;i<p.count;i++){
    const x=Math.abs(p.getX(i)),y=p.getY(i),z=-p.getZ(i)
    if(z<.039||x>.079)continue
    const temple=bell((x-.06)/.013)*bell((y+.002)/.011)
    const laugh=bell((x-.013+.43*(y+.031))/.003)*bell((y+.053)/.023)
    const under=bell((x-.035)/.021)*bell((y+.014-.09*(x-.034))/.004)
    const brow=bell((y-.041+.96*x*x)/.009)*bell(x/.043)
    const tone=strength*Math.min(1,(z-.039)/.014)*(
      .061*temple*(1+Math.cos(y*1670-x*355))+.096*laugh+.124*under+
      .036*brow*(1+Math.cos((y+.96*x*x)*902)))
    c.setXYZ(i,c.getX(i)*(1-tone*.84),c.getY(i)*(1-tone),c.getZ(i)*(1-tone*.88))
    if(liveVertices?.[i]||y>-.009||y<-.102||x<.018)continue
    const amount=strength*gate(z,.039,.063)*gate(x,.018,.035)*(1-gate(x,.054,.073))*
      gate(-y,.009,.019)*(1-gate(-y,.084,.102))
    const rim=bell((x-.032)/.015)*bell((y+.017)/.005)
    const apple=bell((x-.042)/.016)*bell((y+.027)/.014)
    const smile=bell((x-.021+.34*(y+.041))/.0039)*bell((y+.054)/.014)
    const cheek=bell((x-.042)/.017)*bell((y+.056)/.023)
    const jaw=bell((x-.037)/.017)*bell((y+.076)/.013)
    p.setXYZ(i,p.getX(i)+amount*Math.sign(p.getX(i))*(.00283*jaw-.00148*apple),
      y-amount*(.0034*cheek+.00413*jaw+.00128*apple),
      p.getZ(i)+amount*(.0019*rim+.0027*apple+.00164*smile-.0025*cheek))
  }
  mesh.geometry.computeVertexNormals()
}
function grey(obj,amount){
  const rgb=new Color(),steel=new Color(0xb2b3b8)
  obj.traverse(m=>{
    const c=m.geometry?.attributes.color
    if(!c)return
    for(let i=0;i<c.count;i++){
      rgb.fromBufferAttribute(c,i).lerp(steel,amount*(.29+.29*Math.cos(i*.127)))
      c.setXYZ(i,rgb.r,rgb.g,rgb.b)
    }
  })
}
function urbanHelmet(gear,a){
  // Use the stock fitted shell and vent walls. Distinguish its real openings
  // from the rider's hair by changing only the vinyl on this instance.
  const shell=gear.children[0]
  const {position:p,color:c}=shell.geometry.attributes
  const paint=new Color(0x2a2632),stripe=new Color(0xfff8e6)
  const shellDye=new Color(a.city&&a.gear.clothes!=='windbreaker'?0x7bdaca:0xe6edf1)
  const shade=new Color()
  for(let i=0;i<c.count;i++){
    const x=Math.abs(p.getX(i))
    const y=p.getY(i),z=p.getZ(i)
    const signal=x<.011&&y>.045
    shade.fromBufferAttribute(c,i)
    const face=Math.abs(shade.r-paint.r)+Math.abs(shade.g-paint.g)+Math.abs(shade.b-paint.b)
    if(face>.0003&&!signal)continue
    shade.copy(signal||x>.08&&z>.027?stripe:shellDye)
    c.setXYZ(i,shade.r,shade.g,shade.b)
  }
  shell.name='Urban helmet'
  const tabs=new Shape(false)
  tabs.oval([0,.026,.147],[.041,.011,.007],0x2d4c4d,[-.162,0,0])
  tabs.oval([0,.026,.153],[.03,.006,.0024],0xf66746,[-.162,0,0])
  for(const sign of [-1,1])tabs.box([sign*.102,.038,.028],[.004,.006,.038],0xffedd5,[.13,-.133*sign,0])
  tabs.add(gear,'Helmet reflectors')
}
function* streetFace(kit,fit){
  const head=mount(kit,'Portrait'),hairdo=mount(head,'Hair')
  const facial=yield* faceSteps(head,fit)
  facial.jewel=drops(head,facial.face,fit)
  return {head,hairdo,facial}
}
// Compact hair, glasses and headwear for the exchange models. The sculpt
// itself comes from the exact same Pelagic face used by the full rider.
function portableHead(head,a){
  const b=new Shape(true)
  const {gear,palette}=a
  const cut=gear.helmet==='none'?gear.hair:helmetStyle(a.fit)
  const age=silver(a)
  const hair=new Color(palette.hair).lerp(new Color(0xb2b3b8),age*.25)
  b.loft([[.037,.087,.112,hair,.005],[.071,.086,.106,hair,.005],[.097,.071,.092,hair,.004],
    [.122,.041,.062,hair,.008],[.13,.001,.001,hair,.014]],16)
  b.oval([0,.009,.059],[.082,.085,.076],hair)
  if(cut==='knot')b.oval([0,-.011,.143],[.041,.039,.044],hair)
  if(cut==='bob')b.oval([0,-.05,.075],[.092,.103,.076],hair)
  for(const s of [-1,1]){
    b.oval([s*.077,.026,-.014],[.018,.059,.039],hair,[.27,.238*s,-s*.19])
    b.oval([s*.031,.019,-.087],[.023,.003,.005],0x3e2928,[0,-s*.263,0])
  }
  if(cut==='swell'){
    for(let i=-2;i<=2;i++)b.oval([i*.029,.084,-.05],[.036,.053,.068],hair,[.18,-.13,.49])
  }
  if(gear.helmet!=='none'){
    const shell=gear.helmet==='urban'?(a.city?0x7bdaca:ice):palette.top
    b.oval([0,.071,.011],[.111,.083,.159],shell,[-.119,0,0],12)
    for(let i=-2;i<=2;i++)b.oval([i*.033,.121-.006*i*i,.01],[.015,.036,.116],i===0?palette.accent:black,[-.118,0,0])
    for(const s of [-1,1]){
      b.line([.082*s,.041,.023],[.049*s,-.083,-.041],.007,black)
      b.line([.049*s,-.083,-.041],[0,-.098,-.054],.006,black)
    }
  }
  if(gear.visor==='shade'||gear.visor==='autoLens'&&gear.helmet==='vent'){
    b.oval([0,.002,-.091],[.093,.025,.035],0x263d53)
    b.oval([0,.018,-.103],[.083,.005,.026],palette.accent)
  }
  b.add(head,'Headwear')
  if(['tail','sideTail','twins','wave','cascade','braid','long','half'].includes(cut)){
    const pony=new Shape(true)
    const length=cut==='braid'?.32:.245
    const parts=cut==='twins'?[-1,1]:[0]
    for(const s of parts){
      const width=cut==='braid'?.019:cut==='wave'?.039:.027
      const x=cut==='sideTail'?.051:s*.044
      pony.tube([[x,0,0],[x,-.035,.045],[x*1.42,-.121,.071],[x*1.53,-length,.093]],width,hair)
      pony.oval([x,0,.008],[.032,.032,.03],palette.accent)
    }
    const tail=pony.add(head,'Tail')
    tail.position.set(0,-.011,.1)
    return tail
  }
  return null
}
function compactShoe(a,side){
  const b=new Shape(true),top=a.city?a.palette.trim:a.foot?a.palette.top:ice
  const widths=[.003,.026,.038,.049,.051,.052,.051,.049,.043,.039,.035,.023,.003]
  const uppers=[-.031,-.014,-.004,.002,.009,.017,.026,.036,.051,.043,.031,.016,-.025]
  const flat=a.foot||a.city
  // Longitudinal rings have an exact vertex on the support envelope used
  // for foot contact. A small toe spring prevents a rigid plank silhouette.
  const layers=outsole.map(([z,d],j)=>{
    const depth=d*1e-6+(flat?0:.011),u=uppers[j]
    return [z*1e-6,widths[j],(depth+u)*.5,top,(depth-u)*.5]
  })
  const tread=outsole.map(([z,d],j)=>[z*1e-6,widths[j]*1.027,.006,
    a.foot?ice:black,d*1e-6+(flat?0:.011)-.006])
  for(const rows of [layers,tread]){
    const shape=new Shape(true).loft(rows,8).geometry()
    b.put(shape,0xffffff,[0,0,0],[Math.PI/2,0,0])
  }
  for(const z of [-.094,-.069])b.box([0,z<-.08?.017:.026,z],[.079,.008,.014],a.palette.accent,[.26,.091*side,0])
  b.oval([0,.031,.004],[.043,.024,.064],top)
  if(!flat)b.box([0,-.075,-.069],[.066,.012,.059],black)
  return b.geometry()
}

// The 121 points coincide geometrically. The chest bone also has different
// width, height and depth scales. A rotation alone leaves a dark outline as
// the rider looks over a shoulder. Match the skinning shader's direction
// (skinMatrix * vec4(n,0)), then return to head space for the face buffer.
function matchNeck(model,suit,head,face){
  const pairs=surfaces[model+'.seam']
  const from=suit.mesh.geometry.attributes.normal,to=face.geometry.attributes.normal
  const inverse=new Quaternion(),n=new Vector3()
  return ()=>{
    inverse.copy(head.quaternion).invert()
    for(let i=0;i<pairs.length;i+=2){
      n.fromBufferAttribute(from,pairs[i+1]).transformDirection(suit.collar).applyQuaternion(inverse)
      to.setXYZ(pairs[i],n.x,n.y,n.z)
    }
    // neckPose has already marked the same ring dirty for this frame.
  }
}

export function body(root,a,portable=false,live=false,close=false){
  return assemble(bodySteps(root,a,portable,live,close))
}
export function* bodySteps(root,a,portable=false,live=false,close=false){
  // A neighbouring rider can borrow the detailed groom and vented
  // shell without enabling cloth simulation or the full bicycle rig.
  const detailed=!portable||close
  const kit=mount(root,'Athlete')
  const f=rig(a).f
  const torso=mount(kit,'Spine'),pelvis=new Group()
  const suit=yield* athleteSteps(kit,a.fit)
  yield
  const cotton=dress(suit.mesh,a,portable,close)
  yield
  const cheers=a.fan?cheerRig(suit.mesh,a):null
  if(cheers?.fit){
    const initial=solve(a,{phase:cheers.phase,bindPhone:true})
    for(const l of initial.legs)suit.arm(l.side,l.shoulder,l.elbow,l.hand,f)
    cheers.fit(initial)
  }
  yield
  const skirt=walkingLayer(suit.mesh,a)
  yield
  const animated=!portable&&a.fit.studioDynamic!==false
  const fabric=animated?garmentBank(suit.mesh,a):null
  const dynamics=animated&&!a.foot&&a.gear.clothes==='sport'?new PedalDynamics():null
  const helmet=a.gear.helmet!=='none'
  const shade=a.gear.visor==='shade'
  const look=portraitFit(a)
  const style={...look}
  if(a.gear.helmet==='urban')style.outfit='contour'
  else if(a.gear.helmet==='vent')style.outfit='raceKit'
  if(!helmet&&shade)style.visor='shade'
  const {head,hairdo,gear,facial,moveHair}=yield* (!detailed||!helmet&&!shade?
    streetFace(kit,look):portraitSteps(kit,torso,style,false,false,false))
  yield
  head.name='Head';head.scale.setScalar(f.head)
  agePortrait(facial.face,a.options.age)
  yield
  const alignNeck=live&&detailed?matchNeck(a.fit.model,suit,head,facial.face):null
  const brim=facial.face.material.userData.helmet
  if(!portable||live)patina(facial.face.material,a.options.age,a.id)
  const age=silver(a)
  let freeHair,tail
  if(!detailed)tail=portableHead(head,a)
  else if(!helmet){
    if(gear){
      // The third and fourth children are the actual Pelagic shield and rim.
      gear.visible=false
      if(shade)head.add(...gear.children.slice(2,4))
    }
    hairdo.visible=true
    freeHair=yield* groomSteps(hairdo,a.fit,live&&!portable,suit.frontPanel)
    if(live&&!portable)hairLight(hairdo,f.female)
    for(const child of torso.children)if(child.name==='tail')child.visible=false
    if(age>0)grey(hairdo,age)
  }else if(age>0){
    for(const child of gear.children.slice(2+(shade||style.visor==='autoLens'&&style.outfit==='raceKit'?2:0)))grey(child,age)
    for(const child of torso.children)if(child.name==='tail')grey(child,age)
  }
  if(gear&&a.gear.helmet==='urban')urbanHelmet(gear,a)
  yield
  const shoes=[-1,1].map(side=>{
    const geometry=portable?compactShoe(a,side):shoeGeometry(side,a.fit.footwear,a.foot||a.city)
    const mesh=sprite(kit,geometry,'Foot_'+(side<0?'L':'R'))
    mesh.scale.setScalar(f.shoe)
    return mesh
  })
  if(a.gear.accessory==='sling'){
    // Sweep the shoulder and hip extremes once, in torso space. A late
    // LOD promotion and a fresh studio visit must fit the same band.
    torso.scale.set(f.girth,f.chest,f.girth)
    const fitStrap=(phase,watts,pan,lean=.36*Math.sin(phase))=>{
      const rider=pan?new Vector3(5*pan,1.4,-1.5):null
      const pose=solve(a,{phase,lean,watts,rpm:84,rider})
      torso.position.copy(pose.hip);torso.quaternion.copy(pose.torso)
      pelvis.quaternion.copy(pose.pelvis)
      suit.spine(torso,pelvis,f,a.foot)
      for(const l of pose.legs){
        suit.arm(l.side,l.shoulder,l.elbow,l.hand,f)
        suit.leg(l.side,l.socket,l.knee,l.ankle,f)
      }
      cheers?.adjust(pose)
    }
    sling(suit.mesh,torso,portable,a,fitStrap).add(torso,'Sling')
  }
  yield
  const accessories=personalItems(a,kit,torso,head,portable,suit.mesh)
  const occluders=[]
  for(const node of [head,...torso.children.filter(n=>n.name==='tail')]){
    node.traverse(n=>{if(n.isMesh||n.isPoints)occluders.push([n,n.material])})
  }
  let first=false
  function setFirst(value){
    if(first===value)return
    first=value
    for(const [n,mat] of occluders)n.material=value?shadowOnly:mat
  }
  function pose(p){
    const effort=a.foot?(a.walk?p.speed/4:0):p.watts/180
    torso.position.copy(p.hip);torso.quaternion.copy(p.torso)
    torso.scale.set(f.girth,f.chest,f.girth)
    pelvis.position.copy(p.hip);pelvis.quaternion.copy(p.pelvis)
    suit.spine(torso,pelvis,f,a.foot)
    head.position.copy(p.head);head.quaternion.copy(p.look)
    facial.neckPose(head,torso,a.foot,suit.collar)
    const bend=Math.max(0,-torso.rotation.x)
    if(!portable||live){
      // A bystander follows the real rider, never a side or chase camera.
      // In the fitting room retain eye contact with the portrait camera.
      const cue=p.attention,k=cue?.strength??0
      const rest=a.fan?.3:0
      facial.gaze.set((a.fan?.023*Math.sin(p.phase)*(1-k):0)+(cue?.irisX??0),cue?.irisY??0,Number(!!p.crowd))
      facial.express(p.time,effort,p.speed,false,false,false,rest*(1-k)+(cue?.smile??0)*k)
      alignNeck?.()
      if(!helmet)brim.value=0
      facial.jewel?.(p.time,p.lean,Math.min(1,p.speed/16))
    }
    if(tail)tail.rotation.z=.121*Math.sin(p.phase)
    for(const [i,l] of p.legs.entries()){
      suit.leg(l.side,l.socket,l.knee,l.ankle,f)
      suit.arm(l.side,l.shoulder,l.elbow,l.hand,f)
      dynamics?.joint(l.side,l.shoulder,l.elbow,l.hand,l.socket,l.knee,l.ankle,l.pitch)
      const shoe=shoes[i]
      shoe.position.copy(l.ankle)
      shoe.rotation.set(l.pitch,a.foot?-l.side*.058:0,0,'YXZ')
    }
    if(cotton){
      // Sample after both arms, including reversed leg iteration. These
      // are local to the actor and shared with the vertex deformation.
      const weights=suit.mesh.morphTargetInfluences
      cotton.userData.elbows.value.set(weights[1],weights[3])
    }
    cheers?.adjust(p)
    if(!portable){
      dynamics?.step(p.time,p,p,torso,head,bend,0,p.lean,p)
      if(dynamics)fabric.beforeDynamics()
      if(a.gear.clothes==='sport')suit.textile(p.phase,p.time,p.speed,p.lean,effort,bend,0,a.foot,false,dynamics)
      fabric?.apply(p)
    }
    freeHair?.(p.time,bend,head,torso,f)
    if(helmet)moveHair?.(p.time,Math.min(1,p.speed/16),p.lean,f,p.phase,p.rise,dynamics)
    if(skirt)skirt.morphTargetInfluences[0]=.44*Math.sin(p.phase-.37)+.16*Math.cos(2*p.phase)
    accessories(p)
  }
  return {kit,torso,pelvis,profile:look,suit,head,facial,shoes,pose,setFirst,fabric,dynamics,dispose(){
    setFirst(false);cotton?.dispose();suit.dispose();facial.dispose()}}
}

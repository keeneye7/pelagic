import * as T from 'three'
import {V} from './models.js'
import {applyTake} from './wardrobe.js'

// All panels use the live rider in the studio's WebGL context. Draw the
// frame into a 2D sheet before the browser releases the drawing buffer.
function paper(w,h){
  const canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  return canvas
}
const pi=Math.PI
const neutral=.36

// A solid wig stand and a jointed drawing figure. Both use the rider's
// current skeleton. No biometric data or reference photograph is needed.
function displayStand(hero,hair,joints){
  const group=new T.Group()
  const {fit,head}=hero
  const mat=new T.MeshStandardMaterial({color:hair?0xe7e0d3:0xaab2b6,roughness:.76})
  const joint=new T.MeshStandardMaterial({color:0x7e898d,roughness:.66})
  const ball=new T.SphereGeometry(1,48,32)
  function add(parent,geometry,position,material){
    const mesh=new T.Mesh(geometry,material)
    mesh.castShadow=mesh.receiveShadow=true
    mesh.position.copy(position)
    parent.add(mesh)
    return mesh
  }
  function oval(parent,x,y,z,w,h,d,material=mat){
    const mesh=add(parent,ball,V(x,y,z),material)
    mesh.scale.set(w,h,d)
    return mesh
  }
  function segment(a,b,w,d,taper=1,material=mat){
    const axis=b.clone().sub(a)
    const shape=new T.CylinderGeometry(taper,1,axis.length(),36)
    const mesh=add(group,shape,a.clone().lerp(b,.5),material)
    mesh.quaternion.setFromUnitVectors(V(0,1,0),axis.normalize())
    mesh.scale.set(w,1,d)
    return mesh
  }
  const mask=new T.Group()
  mask.position.copy(head.position);mask.quaternion.copy(head.quaternion)
  mask.scale.copy(head.scale);group.add(mask)
  oval(mask,0,.01,.003,.071,.092,.087)
  oval(mask,0,-.038,-.034,.057,.07,.057)
  if(hair){
    oval(mask,0,-.122,.005,.045,.11,.047)
    oval(mask,0,-.225,.005,.159,.052,.1)
  }else{
    const {torso}=hero
    const size=fit.girth
    const centre=(y,z=0)=>V(0,y*fit.chest,z).applyQuaternion(torso.quaternion).add(torso.position)
    const hip=torso.position
    const chest=oval(group,0,0,0,.184*size,.181*fit.chest,.12*size)
    chest.quaternion.copy(torso.quaternion);chest.position.copy(centre(.344))
    segment(centre(.061),centre(.32),.113*size,.085*size,1.07)
    oval(group,hip.x,hip.y+.055,hip.z,.165*size,.146*size,.117*size)
    segment(centre(.407),head.position,.056*size,.061*size,.72)
    for(const side of [-1,1]){
      const [shoulder,elbow,wrist,socket,knee,ankle]=joints.get(side)
      const hand=wrist.clone().lerp(elbow,-.271)
      segment(shoulder,elbow,.049*size,.049*size,.74)
      segment(elbow,wrist,.04*size,.04*size,.61)
      segment(socket,knee,.079*size,.079*size,.662)
      segment(knee,ankle,.053*size,.053*size,.62)
      for(const [pt,r] of [[shoulder,.061],[elbow,.044],[wrist,.03],[socket,.069],[knee,.06],[ankle,.039]]){
        const radius=r*size
        oval(group,pt.x,pt.y,pt.z,radius,radius,radius,joint)
      }
      const palm=oval(group,hand.x,hand.y,hand.z,.025*size,.075*size,.039*size)
      palm.quaternion.setFromUnitVectors(V(0,1,0),elbow.clone().sub(wrist).normalize())
      const foot=hero.limbs.find(l=>l.side===side).foot
      const sole=oval(group,ankle.x,ankle.y-.035*fit.shoe,ankle.z-.05,.049*fit.shoe,.048*fit.shoe,.127*fit.shoe)
      sole.rotation.copy(foot.rotation)
    }
  }
  hero.kit.add(group)
  return {group,dispose(){
    group.removeFromParent()
    group.traverse(o=>{if(o.geometry&&o.geometry!==ball)o.geometry.dispose()})
    mat.dispose();joint.dispose();ball.dispose()
  }}
}

export function capture(room,render){
  const {g,bg,scene,camera,target}=room
  const {hero,ren,canvas}=g
  const saved={}
  for(const key of ['time','spin','cadence','moving','angle','goal','pitch','portrait','standing','exercise','detail','bikeOnly','zoom','kind','clearance','inset','rig','azimuth','study','expression'])
    saved[key]=room[key]
  const light=room.daylight,aspect=camera.aspect,oldSize=ren.getSize(new T.Vector2())
  const tw=target.width,th=target.height
  const ground=scene.children.filter(o=>o.material?.isMeshBasicMaterial||o===room.ground||o===room.marks)
  const background=bg.material.uniforms.paper.value
  const resume=hero.holdDynamics?.()
  const power=room.state.watts
  const prevBackground=background.clone()
  const visible=ground.map(o=>o.visible)
  function photograph(type,angle,w,h,paperTone='warm',scale=1,take=null){
    const head=type==='head',hair=type==='hair',kit=type==='outfit',shoes=type==='shoe',dummy=type==='pose'
    const bike=type==='bike'||type==='mtb',still=type==='still'||type==='study'
    Object.assign(room,{study:type==='study',expression:'rest',rig:'soft',azimuth:0,standing:!bike,bikeOnly:bike,exercise:false,kind:type==='mtb'?'trail':'road',clearance:1.16})
    room.light(false)
    room.angle=room.goal=angle
    room.portrait=head||hair
    room.pitch=bike?.107:shoes?.58:hair?.094:head?.018:kit?.028:.014
    room.time=neutral;room.spin=null;room.cadence=null
    if(take){
      applyTake(room,take)
      room.clearance=1.173
      if(dummy){
        room.portrait=false;room.rig='soft';room.azimuth=0
        room.light(false)
      }
    }
    ground.forEach((o,i)=>{o.visible=still&&visible[i]})
    room.zoom=0
    if(paperTone==='white')background.setScalar(9)
    else if(paperTone==='grey')background.set(.782,.794,.789)
    else if(paperTone==='live')background.setScalar(-1)
    else background.set(.978,.948,.894)
    const cw=Math.round(scale*w),ch=Math.round(scale*h)
    camera.aspect=cw/ch
    camera.updateProjectionMatrix()
    ren.setSize(cw,ch,false)
    target.setSize(cw,ch)
    let mannequin,cloth,cast
    const prior=hero.recordPose
    const joints=new Map()
    if(dummy)hero.recordPose=(side,...targets)=>joints.set(side,targets)
    try{
      room.frame(0,still?null:(aim,hidden)=>{
        const {fit,head:skull,suit,limbs}=hero
        const hide=o=>{if(o.visible){hidden.push(o);o.visible=false}}
        if(type==='cycling'){
          aim.copy(skull.position).add(V(0,-.189,.149))
          return Math.max(1.,1.13/camera.aspect)
        }
        if(bike){
          aim.set(0,.59,-.017)
          return Math.max(1.27,(type==='mtb'?2.244:2.179)/camera.aspect)
        }
        if(dummy){
          for(const child of hero.root.children)if(child!==hero.kit)hide(child)
          for(const child of hero.kit.children)hide(child)
          mannequin=displayStand(hero,false,joints)
          const box=new T.Box3().setFromObject(mannequin.group)
          const size=box.getSize(V())
          box.getCenter(aim)
          return Math.max(1.128*size.y,(1.12*size.x+.79*Math.abs(Math.sin(room.angle))*size.z)/camera.aspect)
        }
        cloth=suit
        cast=cloth.mesh.castShadow
        cloth.proofMode.value=kit?2:1
        if(!head&&!kit&&!hair&&!shoes){
          const feet=limbs.map(l=>l.foot.position.x)
          aim.set((Math.min(...feet)+Math.max(...feet))*.5,(skull.position.y+.121*fit.head)*.5,-.012)
        }
        if(kit||shoes)hide(skull)
        if(hair||shoes)hide(suit.mesh)
        if(kit||hair)for(const {foot} of limbs)hide(foot)
        if(hair){
          for(const child of skull.children)if(child!==hero.hairdo)hide(child)
          mannequin=displayStand(hero,true)
          const long=['wave','cascade'].includes(hero.profile.hair)
          aim.copy(skull.position).add(V(0,long?-.202:-.124,.042).multiplyScalar(fit.head))
          return Math.max(long?.824:.636,.537/camera.aspect)*fit.head
        }
        if(shoes){
          for(const {foot,side} of limbs){
            foot.rotation.set(0,-side*.129,0)
            foot.position.set(side*.076*fit.shoe,.081*fit.shoe,side*.044*fit.shoe)
          }
          aim.set(0,.066*fit.shoe,-.056*fit.shoe)
          return Math.max(.353,.489/camera.aspect)*fit.shoe
        }
        if(kit){
          cloth.mesh.castShadow=false
          aim.set(hero.torso.position.x,hero.torso.position.y+.123*fit.chest,0)
          return Math.max(1.16*fit.chest,.843*fit.girth/camera.aspect)
        }
        if(head){
          aim.copy(skull.position).add(V(0,-.061,.011).multiplyScalar(fit.head))
          const long=['wave','cascade'].includes(hero.profile.hair)
          return Math.max(long?.449:hero.profile.hair==='swell'?.453:.419,.269/camera.aspect)*fit.head
        }
        return Math.max((skull.position.y+.17*fit.head)*1.093,(Math.abs(Math.sin(angle))>.94?.653:fit.female?.644:.746)*fit.girth/camera.aspect)
      })
      const print=paper(w,h),ctx=print.getContext('2d',{alpha:false})
      ctx.imageSmoothingQuality='high'
      // An atlas saves multiple views synchronously, before the normal
      // presentation microtask. Submit this view before the canvas is
      // copied and resized for the next camera. No mapAsync or GL flush.
      const context=ren.getContext?.()
      if(context?.pelagicGPU){
        if(context.lost)throw context.error??Error('WebGPU unavailable')
        context.flush()
      }
      ctx.drawImage(canvas,0,0,w,h)
      return print
    }finally{
      mannequin?.dispose()
      hero.recordPose=prior
      if(cloth){
        cloth.proofMode.value=0
        cloth.mesh.castShadow=cast
      }
    }
  }
  try{
    Object.assign(room,{moving:false,inset:0,standing:true,exercise:false,detail:false,bikeOnly:false,kind:'road'})
    room.light(false)
    for(const o of ground)o.visible=false
    return render(photograph)
  }finally{
    resume?.()
    Object.assign(room,saved)
    room.state.watts=power
    background.copy(prevBackground)
    ground.forEach((o,i)=>{o.visible=visible[i]})
    camera.aspect=aspect
    camera.updateProjectionMatrix()
    ren.setSize(oldSize.x,oldSize.y,false)
    target.setSize(tw,th)
    room.light(light)
    room.dirty=true
    room.frame()
  }
}

function arrange(photo,layout){
  const lineup=layout==='lineup'
  const card=paper(lineup?3072:2304,lineup?1728:1536)
  const ctx=card.getContext('2d',{alpha:false})
  const plan=lineup?
    [['body',pi],['body',pi/2],['body',0],['head',pi],['head',pi*.765],['head',0]]:
    [['head',pi*.902],['body',pi],['body',pi/2],['body',0]]
  let x=0
  for(const [i,[type,angle]] of plan.entries()){
    const w=lineup?(i<3?556:468):i===0?852:484
    const panel=photo(type,angle,w,card.height,lineup?'white':'grey')
    ctx.drawImage(panel,x,0)
    x+=w
  }
  return card
}
// An additional frame follows the saved camera and actual pedal or
// warm-up phase. The identity sheet always uses the same neutral stance.
export const actionView=(room,pose)=>capture(room,photo=>photo('still',0,1440,1200,'live',1,pose))
export const makeSheet=(room,layout='studio')=>capture(room,photo=>arrange(photo,layout))
export const makeThumb=(room,w=160,h=184)=>capture(room,photo=>photo('head',pi*.88,w,h,'live',2))
export const assetViews=(room,pose)=>capture(room,photo=>({
  hair:photo('hair',pi*.25,768,1024),outfit:photo('outfit',pi*.966,768,1024),
  shoe:photo('shoe',pi*.732,768,1024),pose:photo('pose',pi,768,1024,'warm',1,pose)
}))
export const frameViews=room=>capture(room,photo=>({
  road:photo('bike',pi/2,1280,800,'warm',1.25),
  mtb:photo('mtb',pi/2,1280,800,'warm',1.25)
}))
export const riderViews=(room,pose)=>capture(room,photo=>({
  front:photo('body',pi,768,1024),side:photo('body',pi/2,768,1024),
  back:photo('body',0,768,1024),render:photo('body',pi*.8,768,1024),
  pose:pose?.scene==='portrait'?photo('still',0,768,1024,'live',1,{...pose,scene:'stand'}):null
}))

export const partStrip=(room,pose,w=148)=>capture(room,photo=>{
  const strip=paper(w*5,w)
  const ctx=strip.getContext('2d',{alpha:false})
  ctx.imageSmoothingQuality='high'
  for(const [i,[type,angle]] of [['hair',pi*.25],['outfit',pi*.966],['shoe',pi*.732],['pose',pi],[['trail','powder'].includes(pose?.scene)?'mtb':'bike',pi/2]].entries()){
    const tile=photo(type,angle,w,w,'warm',1.5,type==='pose'?pose:null)
    ctx.drawImage(tile,i*w,0)
  }
  return strip
})

// Render every tile from the same absolute time, power, light rig and
// crank state. These stay in memory until the next review or close.
const reviewAngles=[pi,pi*.75,pi*.5,0,-pi*.5,-pi*.75]
export function reviewPose(pose,index){
  // The rear view checks helmet and hair clearance on the bike. In a
  // facial study, use that slot for the underside of the nose and jaw.
  const angle=reviewAngles[index]
  if(pose.scene!=='portrait')return {...pose,angle}
  return index===3?{...pose,angle:pi,pitch:-.305}:{...pose,angle,pitch:.026}
}
export function reviewViews(room,pose){
  const mode=room.study?'study':'still'
  return capture(room,photo=>reviewAngles.map((_,index)=>
    photo(mode,0,220,262,'live',1,reviewPose(pose,index))))
}

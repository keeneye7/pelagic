// SPDX-License-Identifier: MIT
import * as T from 'three/webgpu'
import {attribute,vec2,vec3,float,mix,color,uniform,texture,uv,positionLocal} from 'three/tsl'
import {surfaces,unpack} from '../../src/riderData.js'
import {Cyclist} from '../../src/rider.js'
import {kits,tones,hem} from '../../src/fit.js'
import {partners,sameCourse} from '../../src/formation.js'
import {pairCamera,followCamera,riderCamera,driveCamera} from '../../src/riderCamera.js'
import {exchange,response} from '../../src/riderGaze.js'
import {streams} from './streams.js'
import {director} from '../../src/atlas/camera.js'
import {point} from '../../src/descent.js'
import {load,picture} from './assets.js'

// Port the racing pattern onto the existing bind surface. All coordinates
// follow the tailoring, even when the knee passes the down tube.
function dyes(first){
  let current=first
  const shades=kits[first].map(c=>uniform(new T.Color(c)))
  const ribbon=uniform(first==='eclipse'?0:1)
  return {shades,ribbon,choose(id){
    if(current===id)return
    current=id
    shades.forEach((u,i)=>u.value.setHex(kits[id][i]))
    ribbon.value=id==='eclipse'?0:1
  }}
}

function tailor(profile,{label,team}){
  const [main,dark,flash,print]=team.shades
  const pigment=color(new T.Color(tones[profile.skin]))
  const zone=attribute('zones','vec4'),fabric=attribute('fabric','vec2')
  const p=attribute('cutPoint','vec3'),x=p.x.abs(),y=p.y
  const arm=zone.x.smoothstep(.03,.49),sleeve=fabric.x
  const band=(point,at,width=.003)=>point.sub(at).abs().smoothstep(width*.69,width*1.14).oneMinus()
  const back=p.z.smoothstep(-.021,.029),navy=vec3(.012,.017,.031)
  const collar=x.smoothstep(.003,.058).mul(.012).add(.532).add(back.mul(.007))
    .add(x.smoothstep(.054,.081).mul(.044))
  const waist=x.smoothstep(.018,.165).mul(.026).add(back.mul(.022)).add(.104)
  const end=x.smoothstep(.082,.181).mul(.014).add(hem(profile))
  const legs=y.sub(end).min(waist.sub(y)).smoothstep(-.002,.002).mul(arm.oneMinus())
  const jersey=y.sub(.069).min(collar.sub(y)).min(mix(.21,float(.186).sub(sleeve),arm)).smoothstep(-.002,.002)
  const seam=x.sub(.129).add(y.sub(.176).mul(9).sin().mul(.064))
  const side=x.sub(.138).sub(y.mul(16).sub(.3).sin().mul(.022))
  let bib=mix(navy,dark,.14)
  bib=mix(bib,mix(navy,main,.24),side.smoothstep(-.001,.001))
  bib=mix(bib,flash,band(y,end.add(.017),.0032))
  let top=mix(dark,main,y.smoothstep(.23,.399).mul(.52).add(.48))
  top=mix(top,mix(main,dark,.64),seam.smoothstep(-.002,.002))
  top=mix(top,flash,band(seam,0,.0021).mul(y.smoothstep(.25,.35)))
  top=mix(top,dark,sleeve.smoothstep(.141,.145).mul(arm))
  top=mix(top,flash,band(sleeve,.155,.004).mul(arm))
  top=mix(top,print,band(sleeve,.173,.009).mul(arm))
  const panel=arm.oneMinus()
  {
    const stripe=mix(top,dark,band(y,.157,.044).mul(back).mul(panel))
    const ribbon=y.add(p.x.mul(.35)).sub(.245).add(p.x.mul(17).sub(1.05).sin().mul(.019))
    top=mix(top,dark,ribbon.smoothstep(-.052,-.044).oneMinus().mul(.87).mul(panel))
    top=mix(top,flash,band(ribbon,0,.029).mul(panel))
    top=mix(top,print,band(ribbon,.049,.006).add(band(ribbon,-.042,.002)).mul(panel))
    top=mix(mix(stripe,flash,band(y,.201,.004).mul(back).mul(panel)),top,team.ribbon)
  }
  // The same physical size and placement as the WebGL racing top.
  const tag=vec2(p.x.div(.211),y.sub(.385).div(.051)).add(.5)
  const badge=vec2(p.x.add(.064).div(-.068),y.sub(.383).div(.016)).add(.5)
  const mark=t=>texture(label,t).a.mul(t.x.sub(.5).abs().max(t.y.sub(.5).abs()).smoothstep(.46,.502).oneMinus())
  top=mix(top,print,mix(mark(badge),mark(tag),back).mul(panel))
  top=mix(top,navy,band(x,0).mul(back.oneMinus()))
  const socks=y.smoothstep(-.704,-.691).oneMinus()
  const trims=zone.w.smoothstep(.3,.54).add(arm.mul(sleeve.smoothstep(.46,.481))).min(1)
  let base=mix(pigment,mix(print,main,band(y,-.727,.008)),socks)
  base=mix(mix(mix(base,top,jersey),bib,legs),navy,trims)
  const m=new T.MeshStandardNodeMaterial({roughness:.624})
  m.colorNode=base.mul(fabric.y.mul(.73).add(.27))
  m.emissiveNode=m.colorNode.mul(mix(float(.086),float(.224),jersey.max(legs)))
  return m
}

// Pigment remains attached to the unposed UV atlas during eye and mouth
// motion. Eyes, lashes and the neck retain their own colour and occlusion.
function portrait(profile,ink,hasMap){
  const woman=profile.model==='female'
  const detail=attribute('cosmetics','vec3'),eye=detail.x.smoothstep(.6,.9)
  const lip=detail.y.smoothstep(.61,.82).mul(eye.oneMinus())
  const base=attribute('color','vec3')
  let skin=base
  if(hasMap){
    const x=uv().x.mul(1254).sub(woman?627:634).abs(),y=uv().y.oneMinus().mul(1254)
    const area=(p,a,b,c,d)=>p.smoothstep(a,b).mul(p.smoothstep(c,d).oneMinus())
    const weight=eye.oneMinus().mul(positionLocal.z.negate().smoothstep(woman?.048:.054,woman?.083:.086))
    const ratio=texture(ink,uv()).rgb.div(woman?vec3(.721,.469,.392):vec3(.591,.338,.216)).clamp(.014,1.5)
    let mask
    if(woman){
      const frame=x.smoothstep(308,408).oneMinus().mul(area(y,126,271,1032,1150))
      const lids=area(x,73,135,275,353).mul(area(y,374,417,552,632))
      mask=frame.mul(lids.mul(.42).add(lip.mul(.32)).add(.66))
    }else{
      const sockets=area(x,55,86,226,259)
      const lid=sockets.mul(y.sub(516).abs().smoothstep(29,53).oneMinus())
      const arch=sockets.mul(y.sub(441).abs().smoothstep(22,53).oneMinus())
      const frame=x.smoothstep(245,352).oneMinus().mul(area(y,193,298,977,1094))
      mask=frame.mul(lid.oneMinus()).mul(arch.mul(.435).add(lip.mul(.15)).add(.56))
    }
    skin=base.mul(mix(vec3(1),ratio,weight.mul(mask).min(1)))
  }
  const q=detail.yz,r=q.length()
  const pupil=r.smoothstep(.373,.446).mul(r.smoothstep(.795,1).oneMinus())
  const iris=mix(vec3(.004),base,pupil)
  const highlight=q.sub(vec2(.367,.392)).length().smoothstep(.038,.156).oneMinus()
  const sclera=vec3(.606,.478,.429).mul(q.y.abs().smoothstep(.275,.8).mul(-.625).add(1))
  const result=mix(skin,mix(iris,sclera,r.smoothstep(.95,1.06)).add(highlight),eye)
  const material=new T.MeshStandardNodeMaterial()
  material.colorNode=result
  material.roughnessNode=mix(float(.607).sub(lip.mul(.192)),float(.174),eye)
  material.emissiveNode=result.mul(.109)
  return material
}

function patch(rider,transfer,textures){
  const kit=tailor(rider.profile,textures)
  const moving=[]
  let count=0,triangles=0
  rider.root.visible=true
  rider.root.traverseVisible(obj=>{
    if(!obj.isMesh)return
    if(obj.geometry.attributes.zones||obj.geometry.attributes.cosmetics)moving.push(obj)
    obj.userData.threeRTMeshlets=false
    if(obj.isSkinnedMesh&&obj.geometry.attributes.zones)obj.material=kit
    else if(obj.geometry.attributes.cosmetics){
      const ink=rider.profile.model==='female'?textures.yuna:textures.san
      obj.material=portrait(rider.profile,ink,!!obj.geometry.attributes.uv)
    }else if(obj.material.isShaderMaterial){
      obj.material=new T.MeshStandardMaterial({color:0x26343e,roughness:.33})
    }
    count++
    triangles+=Math.floor(Math.min(obj.geometry.drawRange.count,
      obj.geometry.index?.count??obj.geometry.attributes.position.count)/3)
  })
  for(const part of moving)transfer.bind(part)
  console.log('Cyclist',rider.profile.model,count,triangles)
}

export async function cyclists(scene,ride,cam,renderer,own,signal){
  const transfer=streams(renderer)
  const portraits=Promise.all([picture('pelagic.png',false),picture('camellia.jpg'),picture('san.jpg')])
  await Promise.all(['heads','body','surface','expressions','forms','cloth'].map(async name=>{
    const buf=await load(name+'.bin','arrayBuffer',signal)
    Object.assign(surfaces,unpack(buf))
  }))
  const [label,yuna,san]=await portraits
  const textures={label,yuna,san,team:dyes(ride.formation.config.kit)}
  const {hero,partner}=partners(ride.formation.config,own)
  // Construct the two bind poses in separate browser tasks. The WebGL
  // ride and trainer events must keep getting frames while WebGPU warms up.
  const breathe=async()=>{
    if(!signal)return
    if(globalThis.scheduler?.yield)await globalThis.scheduler.yield()
    else await new Promise(done=>setTimeout(done,0))
    signal.throwIfAborted()
  }
  await breathe()
  let self=new Cyclist(scene,false,{},hero,ride.r)
  await breathe()
  let other=new Cyclist(scene,false,{},partner,ride.r)
  await breathe()
  const cue=response(),reply=response()
  function pose(state=ride,reduced=false,view=0){
    textures.team.choose(state.formation.config.kit)
    self.reduced=other.reduced=reduced
    self.close=view>=3
    other.close=view===3
    exchange(cue,reply,state,!reduced&&view!==5)
    self.pose(state.r,state,state.time,0,false,false,cue)
    const g=state.guide,r=state.route.sample(g.s)
    other.pose(r,g,state.time,0,false,false,reply)
    transfer.update()
    other.root.visible=sameCourse(state,r,g.s-state.s)
  }
  pose()
  patch(self,transfer,textures)
  await breathe()
  patch(other,transfer,textures)
  if(__CHECK_POSE__){
    for(const dt of [.125,.226,.315]){
      ride.step(dt,{watts:226,cadence:92});pose()
      await transfer.check()
    }
  }
  let selected=ride.formation.config.who
  const ahead=new T.Vector3()
  function camera(state,view,who,reduced=false){
    if(selected!==who){
      const temp=self
      self=other
      other=temp
      selected=who
    }
    pose(state,reduced,view)
    const {r,route,lane,time}=state
    const pair=other.root.visible
    cam.near=.085
    if(view===5){
      other.root.visible=false
      driveCamera(cam,self,state,time,reduced)
    }else if(view===1){
      // From just in front of the stem. Keep both complete riders in the sun pass.
      const p=route.sample(r.p+.83,true,true)
      const q=route.sample(r.p+12,true,true)
      cam.position.fromArray(point(p,lane,1.39+.008*Math.sin(2*state.crank)))
      ahead.fromArray(point(q,.46*lane,1.14))
      if(q.p-p.p<7)ahead.addScaledVector(new T.Vector3(q.dx,q.dy,-q.dn),12-q.p+p.p)
      cam.lookAt(ahead)
      cam.rotateZ(state.lean*-.24)
      cam.fov=68
    }else if(view===2){
      // Stay behind whoever has the second wheel on the rail camera.
      const g=state.guide
      const tail=pair&&g.s<state.s?{...state,lane:g.lane,r:route.sample(g.s)}:state
      director(cam,tail,time,false,reduced)
    }else if(view===3){
      if(pair)pairCamera(cam,self,other,time,reduced,state)
      else riderCamera(cam,self,time,reduced)
    }else if(view===4||!pair){
      const useOther=pair&&state.guide.s<state.s
      const target=useOther?other:self
      const trail=useOther?{...state,r:route.sample(state.guide.s),lane:state.guide.lane}:state
      followCamera(cam,target,trail,reduced)
    }else pairCamera(cam,self,other,time,reduced,state,true)
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
  }
  return {camera}
}

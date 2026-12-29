// SPDX-License-Identifier: MIT
import {picture} from './assets.js'
import * as T from 'three/webgpu'
import {atan,texture,cameraPosition,positionWorld,uniform,vec2,vec3,vec4,mix,
  dot,cameraViewMatrix,normalize,exp2} from 'three/tsl'

export async function map(name,colour=false){
  const t=await picture(name+'.jpg',colour)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.anisotropy=8
  return t
}

export async function river(scene,cam,web){
  const [day,evening,noise]=await Promise.all([map('sky-midday'),map('sky-dusk'),map('grass_path_3_Diffuse')])
  day.wrapT=evening.wrapT=T.ClampToEdgeWrapping
  const time=uniform(0),dusk=uniform(.13),fog=uniform(0)
  const blue=new T.Color(.109,.286,.58),haze=new T.Color(.737,.825,.955)
  const sun=new T.DirectionalLight(),sky=new T.HemisphereLight()
  sun.castShadow=true
  if(web){
    const r=17
    sun.shadow.mapSize.set(2048,2048)
    Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:62,far:342})
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.normalBias=.027
    sun.shadow.bias=-.000082
  }
  scene.add(sun,sun.target,sky)
  const dir=uniform(new T.Vector3())
  const forward=new T.Color(.49,.294,.143)
  scene.userData.threeRTEnvironmentTint=blue
  scene.userData.threeRTEnvironmentGradient={horizon:haze,falloff:6,forward,
    direction:dir.value,exponent:14}
  scene.fog=new T.FogExp2(haze,.00142)
  const material=new T.MeshBasicNodeMaterial({side:T.BackSide,depthWrite:false,fog:false})
  // Decode Pelagic's log-radiance hemisphere. Keep the solar disk registered
  // with the key light as clouds drift. Camera movement never slides the sky.
  const ray=positionWorld.sub(cameraPosition).normalize()
  const up=ray.y.clamp(0,1),sunDot=dot(ray,dir).max(0)
  const wind=time.mul(.00072).mul(up).mul(sunDot.smoothstep(.82,1).oneMinus())
  const v=ray.xz.add(vec2(wind,wind.mul(.45)))
  const x=atan(v.y.mul(dir.x).sub(v.x.mul(dir.z)),dot(v,dir.xz).add(.00001)).mul(.159154943).add(.5)
  const y=atan(up.mul(1.52),v.length()).mul(.6366198)
  const flat=vec2(x,y)
  const rgb=exp2(texture(day,flat).rgb.mul(9)).sub(1).mul(vec3(.029,.035,.042))
  const late=exp2(texture(evening,flat).rgb.mul(9)).sub(1).mul(vec3(.042,.03,.024))
  const lobes=sunDot.pow(17).mul(.16).add(sunDot.pow(650).mul(.51)).add(sunDot.smoothstep(.99996,.999989).mul(7))
  const horizon=mix(vec3(.71,.82,1),vec3(1.38,.704,.415),dusk)
  const grad=mix(horizon,vec3(.084,.238,.583),up.mul(-6.4).exp().oneMinus())
  const clouds=mix(rgb,late,dusk)
  material.colorNode=mix(grad,clouds,up.smoothstep(0,.19).mul(.76))
    .add(vec3(1,.766,.47).mul(lobes))
  material.colorNode=mix(material.colorNode,vec3(.799,.862,.947),fog.mul(.71))
  const dome=new T.Mesh(new T.SphereGeometry(2570,48,24),material)
  dome.renderOrder=990
  dome.userData.threeRTTraced=false
  dome.userData.threeRTMeshlets=false
  scene.add(dome)

  // Capillary waves ride on low swells. Evaluate both slopes in world space
  // so the light breaks into glints across the moving face of the river.
  const plane=new T.PlaneGeometry(6600,6600)
  plane.rotateX(-Math.PI/2)
  const steel=new T.MeshStandardNodeMaterial({roughness:.145,metalness:.26})
  const p=positionWorld.xz
  const windLine=dot(p,vec2(-.755,.656))
  const glide=dot(p,vec2(.656,.755))
  const area=vec2(windLine.mul(.046),glide.mul(.017))
  const current=texture(noise,area.add(vec2(time.mul(.016),time.mul(.014)))).rg.sub(.466)
  const warp=windLine.mul(.72).add(time.mul(.364)).sin().mul(.413)
    .add(current.x.mul(2.84)).add(glide.mul(.183).sub(time.mul(.613)).cos().mul(.71))
  const fetch=p.add(vec2(warp,warp.mul(.624)))
  let tilt=current.mul(.132)
  // World-space prop wash. Both crests spread from the stern, breaking
  // the reflection before decaying into patches of foam downstream.
  const vessel=uniform(new T.Vector4(0,0,1,0))
  const behind=p.sub(vessel.xy)
  const distance=cameraPosition.sub(positionWorld).length()
  const tail=dot(behind,vessel.zw)
  const across=behind.x.mul(vessel.w).sub(behind.y.mul(vessel.z))
  const cross=across.add(current.y.mul(.76)).abs()
  const wake=tail.smoothstep(-1,1.4).mul(tail.smoothstep(12,45).oneMinus())
    .mul(distance.smoothstep(254,610).oneMinus())
  const lead=tail.mul(.298).add(1.19).sub(cross)
  const curl=lead.smoothstep(-.82,1.46).mul(wake)
  const comb=lead.mul(4.39).sub(time.mul(1.83)).add(current.x.mul(12)).sin()
  const white=comb.smoothstep(.1,.97).mul(lead.smoothstep(0,6.3).oneMinus()).mul(.59)
    .add(cross.smoothstep(.81,3.69).oneMinus().mul(.53))
  const foam=white.mul(curl).mul(current.r.add(.125).mul(3.42).clamp(0,1))
  tilt=tilt.add(vec2(vessel.w,vessel.z.negate()).mul(across.sign()).mul(comb).mul(curl).mul(.16))
  for(const [e,n,h,speed] of [[1.2,.46,.021,.95],[-.83,4.76,.044,-1.8],
    [5.6,8.14,.052,3.1],[9.16,-3.4,.017,4.03],[16.4,26.16,.038,4.48],[37.11,-7.23,.027,6.11]]){
    const bend=warp.mul(Math.sign(e)*2)
    const wave=dot(fetch,vec2(e,n)).add(time.mul(speed)).add(bend)
    tilt=tilt.add(vec2(e,n).normalize().mul(wave.sin()).mul(h))
  }
  const normal=normalize(vec3(tilt.x,1,tilt.y))
  const reflect=dot(normal,ray).abs().clamp(0,1).oneMinus().pow(3)
  const reflected=ray.sub(normal.mul(dot(normal,ray).mul(2)))
  const glitter=dot(reflected,dir).max(0).pow(371).mul(.83)
  const chop=mix(vec3(.011,.081,.088),vec3(.044,.134,.157),current.y.add(.486))
  steel.roughnessNode=distance.smoothstep(40,660).mul(.118).add(.119).add(foam.mul(.51))
  steel.colorNode=mix(mix(chop,vec3(.051,.13,.188),reflect),vec3(.563,.695,.72),foam)
  steel.normalNode=cameraViewMatrix.mul(vec4(normal,0)).xyz.normalize()
  steel.emissiveNode=mix(vec3(.084,.143,.211),vec3(.264,.146,.121),dusk).mul(reflect)
    .add(mix(vec3(1,.85,.603),vec3(1,.43,.133),dusk).mul(glitter))
  const sheet=new T.Mesh(plane,steel)
  sheet.receiveShadow=true
  sheet.userData.threeRTMeshlets=false
  scene.add(sheet)
  const update=(clock,late,mist=0)=>{
    fog.value=mist
    scene.fog.density=.00142+mist*.0048
    time.value=clock
    dusk.value=late
    const d=dir.value.set(.939,.736-.574*late,.076-.431*late).normalize()
    dome.position.copy(cam.position)
    sun.position.copy(cam.position).addScaledVector(d,211)
    sun.target.position.copy(cam.position)
    sun.color.setRGB(1.07,1-.35*late,.857-.54*late)
    sun.intensity=3.95-1.47*late-2.64*mist
    sky.color.setRGB(.49+.08*late,.69-.13*late,1.09-.24*late)
    sky.groundColor.setRGB(.39,.29,.23)
    sky.intensity=1.32-.43*late
    haze.setRGB(.68+.118*late,.781-.207*late,.937-.429*late)
    scene.fog.color.copy(haze)
    scene.background=haze
    blue.setRGB(.104-.027*late,.29-.14*late,.56-.23*late)
  }
  update.current=vessel.value
  return update
}

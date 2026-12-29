// SPDX-License-Identifier: MIT
import * as T from 'three/webgpu'
import {vec2,vec3,mix,texture,uv,positionWorld,normalMap,dot,fwidth} from 'three/tsl'
import {spring} from './spring.js'
import {map} from './river.js'

function joints(st,brick){
  const v=st.y
  const u=brick?st.x.add(v.floor().mod(2).mul(.5)):st.x
  const cell=vec2(u,v),face=cell.fract().sub(.5).abs()
  const aa=fwidth(st)
  const distant=aa.x.max(aa.y).smoothstep(.14,.59)
  const a=aa.mul(.44).add(.006)
  const lines=face.smoothstep(a.oneMinus().sub(.515),a.add(.488))
  const seam=lines.x.max(lines.y)
  const dust=dot(cell.floor(),vec2(17.77,3.252)).sin().mul(543).fract()
  return mix(dust.mul(.157).add(.924).sub(seam.mul(.335)),1,distant)
}

export async function paving(load){
  const [asphalt,slope,soil,wear,turf,finish]=await Promise.all([map('asphalt_01_Diffuse',true),
    map('asphalt_01_nor_gl'),map('grass_path_3_Diffuse',true),map('paving'),map('grass_ground_Diffuse',true),spring(load)])
  const road=new T.MeshStandardNodeMaterial({side:T.DoubleSide})
  const p=uv(),x=p.x.abs(),z=p.y,st=p.mul(.226)
  const grain=texture(asphalt,st).g,speck=texture(soil,st.mul(.72)).r
  const broad=texture(soil,st.mul(.126)).g
  const shift=z.mul(.183).sin().mul(.21)
  const ageing=texture(wear,p.add(shift).mul(vec2(.092,.0096)).add(.5))
  const marks=ageing.r.mul(.492).add(ageing.b.mul(.084))
  const tire=x.sub(.994).add(shift.mul(.17)).abs().smoothstep(.051,.47).oneMinus()
  const wash=broad.mul(.87).add(.868).sub(tire.mul(.069)).sub(marks)
  const solids=grain.mul(1.39).add(.096).add(speck.mul(.335)).mul(wash)
  const sides=x.smoothstep(1.822,1.836)
  const clay=mix(vec3(1.125,1.023,.934),vec3(.55,.332,.227),sides)
  const rain=broad.add(speck.mul(.47)).smoothstep(.188,.324)
  const tile=joints(p.mul(vec2(1/.483,1/.29)),true)
  road.colorNode=finish(clay.mul(solids).mul(tile),x)
  road.roughnessNode=mix(.78,.257,rain)
  road.normalNode=normalMap(texture(slope,st),vec2(.28))
  const bank=new T.MeshStandardNodeMaterial({side:T.DoubleSide,roughness:.92})
  const w=positionWorld.xz,b=w.mul(.184)
  const tone=texture(asphalt,b).g,sand=texture(soil,b.mul(.73)).r
  const path=uv().x,margin=uv().y
  const urban=path.add(margin.mul(.44)).smoothstep(39,139)
  const vegetation=path.smoothstep(6.63,7.08).mul(urban.oneMinus()).mul(margin.smoothstep(.38,1.4))
  const blades=texture(turf,b).g.mul(1.42).add(texture(turf,b.mul(2.4)).g.mul(.76)).sub(.086).max(.039)
  const rotation=vec2(dot(w,vec2(.75,.6614)),dot(w,vec2(-.6614,.75)))
  const pavement=vec3(1.051,1,.887).mul(joints(rotation.mul(vec2(1.4,2.54)),false))
    .mul(tone.mul(1.052).add(.15).add(sand.mul(.32)))
  const growth=texture(soil,b.mul(.083)).g.smoothstep(.076,.244)
  const green=mix(vec3(.831,1.046,.399),vec3(.37,.96,.316),growth).mul(blades)
  bank.colorNode=finish(mix(pavement,green,vegetation),path)
  bank.roughnessNode=mix(.744,.947,vegetation)
  return {road,bank}
}

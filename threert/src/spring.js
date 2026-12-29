// SPDX-License-Identifier: MIT
import * as T from 'three/webgpu'
import {texture,vec2,vec3,mix,dot,positionWorld} from 'three/tsl'

export async function spring(load){
  const [cover,beds]=await Promise.all(['cover.bin','petals.bin'].map(s=>load(s,'arrayBuffer')))
  const drift=new T.DataTexture(new Uint8Array(cover),256,2048)
  drift.magFilter=drift.minFilter=T.LinearFilter
  drift.needsUpdate=true
  const petals=new T.DataTexture(new Uint8Array(beds),768,768)
  petals.wrapS=petals.wrapT=T.RepeatWrapping
  petals.generateMipmaps=true
  petals.minFilter=T.LinearMipmapLinearFilter
  petals.magFilter=T.LinearFilter
  petals.anisotropy=4
  petals.needsUpdate=true
  const c=Math.cos(.45),s=Math.sin(.45)
  const flow=vec2(dot(positionWorld.xz,vec2(c,s)),dot(positionWorld.xz,vec2(s,-c)))
  const trees=texture(drift,flow.add(vec2(368,1984)).div(vec2(512,4480)))
  const dust=texture(petals,flow.mul(.2577)),speck=dust.a
  const pool=texture(petals,flow.mul(vec2(.0833,.0568))).a
  const swirl=mix(pool,speck,.62).smoothstep(.335,.627)
  return (tile,x)=>{
    const edge=x.sub(2.216).abs().smoothstep(.05,swirl.mul(.81).add(.25)).oneMinus()
    const wall=x.sub(4.86).abs().smoothstep(.046,.698).oneMinus()
    const wind=trees.a.mul(.083).add(x.smoothstep(1.008,1.984).mul(.087)).add(.034)
      .add(edge.mul(.527)).add(wall.mul(.357)).add(trees.b.mul(.37))
    const mass=trees.r.mul(wind.mul(swirl.mul(1.407).add(.11))
      .mul(pool.smoothstep(.337,.591).mul(.946).add(.29)).add(trees.a.mul(.087)).add(swirl.mul(.13)))
    const coverage=dot(vec3(mass).smoothstep(vec3(.078,.219,.53),vec3(.176,.483,.92)),dust.rgb).min(1)
    const dye=mix(vec3(.989,.833,.841),vec3(.68,.28,.38),dust.b.mul(.59).add(.19))
    const shaded=tile.mul(trees.g.mul(.264).add(edge.mul(.105)).add(wall.mul(.139)).oneMinus())
    const moss=trees.b.mul(speck.smoothstep(.27,.67)).mul(.84)
    return mix(mix(shaded,vec3(.092,.076,.038).mul(speck.add(.37)),moss),dye.mul(speck.mul(.35).add(.82)),coverage)
  }
}

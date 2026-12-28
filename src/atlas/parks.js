import * as T from 'three'
import {binaryAsset} from '../binary.js'
import {asset} from '../assets.js'
import {Heights,landscapeTiles} from './relief.js'
import {formation} from './stone.js'
import {streams} from './cascade.js'

function mountainShade(kit,ground,horizon){
  const treated=new Set()
  const [w,h,cell]=kit.data.grid
  kit.root.traverse(obj=>{
    const m=obj.material
    if(!m||m===ground||!m.isMeshStandardMaterial||treated.has(m))return
    treated.add(m)
    const compiler=m.onBeforeCompile
    const key=m.customProgramCacheKey()
    m.customProgramCacheKey=()=>key+'/canyon'
    m.onBeforeCompile=function(s,ren){
      compiler.call(this,s,ren)
      s.uniforms.surveyLight={value:horizon}
      s.uniforms.bounds={value:new T.Vector2(1/(w*cell),1/(h*cell))}
      s.uniforms.solarAxis=kit.U.sun
      const uniform='varying vec2 atlasCoord;\n'
      s.vertexShader=uniform+'uniform vec2 bounds;\n'+s.vertexShader
        .replace('#include <project_vertex>',`
          #include <project_vertex>
          vec4 atHill=vec4(transformed,1.);
          #ifdef USE_INSTANCING
            atHill=instanceMatrix*atHill;
          #endif
          atlasCoord=.5+(modelMatrix*atHill).xz*bounds;
        `)
      s.fragmentShader=uniform+'uniform sampler2D surveyLight;uniform vec3 solarAxis;\n'+s.fragmentShader
        .replace('#include <opaque_fragment>',`
          vec2 skyView=texture2D(surveyLight,atlasCoord).rg;
          float passSun=smoothstep(skyView.x-.052,skyView.x+.052,solarAxis.y);
          outgoingLight*=mix(vec3(.27,.346,.443),vec3(1.),passSun)*(.81+.19*skyView.y);
          #include <opaque_fragment>
        `)
    }
  })
}

export async function landscape(kit,art,own){
  const {data,route}=kit
  const path='atlas/'+data.id+'-'
  const map=async (name,rgb)=>{
    const texture=own(await new T.TextureLoader().loadAsync(asset(path+name+'.jpg')))
    texture.flipY=false;texture.anisotropy=4
    if(rgb)texture.colorSpace=T.SRGBColorSpace
    return texture
  }
  const repeat=m=>{
    const tex=own(m.clone())
    tex.anisotropy=1;tex.needsUpdate=true
    return tex
  }
  const tile=async (name,linear=false)=>{
    const m=own(await new T.TextureLoader().loadAsync(asset('art/'+name+'.jpg')))
    m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=2
    if(!linear)m.colorSpace=T.SRGBColorSpace
    return m
  }
  const [topography,forest,surface,horizon,talus]=await Promise.all([
    binaryAsset(path+'height.bin'),binaryAsset(path+'trees.bin'),map('surface',true),map('sky',false),
    tile('gray_rocks_Diffuse')
  ])
  const heights=new Heights(data,route,topography)
  const mat=formation(kit,own(heights.texture()),surface,horizon,{...art,
    rock:repeat(art.rock),joints:repeat(art.basalt.face),scars:repeat(art.basalt.relief),talus})
  const tiles=landscapeTiles(kit,heights,mat)
  const trees=new Int16Array(forest)
  streams(kit,art,heights)
  return {trees,heights,
    finish(){mountainShade(kit,mat,horizon)},
    update(clock,level,s,cam){tiles(cam,level)}
  }
}

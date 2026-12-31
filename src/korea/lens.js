// SPDX-License-Identifier: MIT
import {HalfFloatType,Mesh,ShaderMaterial,Vector2} from 'three'
import {woodlandPrint} from '../landscape/daylight.js'
import {skinTransfer} from '../skinDiffusion.js'
import {riderShutter} from '../shutter.js'
import {bicycleShutter,bikeUniforms,trackWheels} from './shutter.js'

// Apply after exposure and the common film curve. Leave the coloured light
// of sunset intact. Hue separation is weaker on warm skin and in fog.
// No framebuffer copy and no third-party LUT or imagery.
const meter=`
  // Small exposure and warm reflected pavement bounce under the deck.
  // The sensor follows the opening over distance, without a history image.
  if(krMeter.x>.001){
    float penumbra=krMeter.y;
    color*=1.+krMeter.x*(.046+.249*penumbra);
    float floorGlow=1.-smoothstep(.091,.396,dot(color,vec3(.2126,.7152,.0722)));
    color+=krMeter.x*floorGlow*vec3(.0041,.0032,.0027)*(.82+.67*penumbra);
  }
`
const pass=`
  float krY=dot(color,vec3(.2126,.7152,.0722));
  float krShade=(1.-smoothstep(.12,.66,krY))*smoothstep(.012,.24,krY);
  float krClear=(1.-.74*marine)*(1.-.64*evening)*(1.-.82*krMeter.x);
  float krSky=smoothstep(.028,.298,color.b-color.r)*smoothstep(.37,.94,krY);
  float krWarm=smoothstep(-.015,.12,color.r-color.b);
  color+=vec3(-.029,.019,.021)*krShade*krClear*(1.-.66*krWarm);
  color+=vec3(-.052,.016,-.004)*krSky*krClear;
  color+=vec3(.012,.003,-.017)*smoothstep(.55,.93,krY)*(1.-krSky)*krClear;
  color=clamp(color+(.5-abs(krY-.5))*(krY-.48)*.078,0.,1.);
`
// The opaque input survives temporal reconstruction. Read tags only from
// that input. The history target carries signed depth in its alpha channel.
const diffusion=`
  float distanceToEye(vec2 uv){ return rangeOf(texture2D(zbuf,uv).x); }
  ${skinTransfer.replace('vec2 px=sweepPixel/z;', 'vec2 px=.5/(lens*z);')}
`
const cheek=`
  if(depth<4.8 && .00225*screen.y/(2.*lens.y*depth)>.35){
    float tag=texture2D(opaqueTex,uv).a;
    if(tag>8.01 && tag<10.25)color*=relight(opaqueTex,uv,tag);
  }
`
export function skinTag(g,ride,rig){
  if(!ride.korea.film||ride.korea.view!==3||g.level<1||
     g.optics.main.texture.type!==HalfFloatType)return null
  return rig?.facial?.stage??null
}
export function coat(optics,world,ride){
  if(!optics.koreaFinish)createFinish(optics)
  const {material}=optics.koreaFinish
  const track=world?.g.level>=2&&!world.g.reduced
  if(track!==!!material.defines.TRACK_RIDERS){
    if(track)material.defines.TRACK_RIDERS=1
    else delete material.defines.TRACK_RIDERS
    material.needsUpdate=true
  }
  material.uniforms.krMeter.value.set(world?.daylight??0,world?.ambient??0)
  material.uniforms.landLight.value.set(world?.printAmount??0,world?.veil??0)
  if(track)trackWheels(material.uniforms,world,ride)
}
function createFinish(optics){
  const {geometry,material}=optics.finish
  // Compact clients may supply just the exposure and lift transition.
  // Place the Korea curve ahead of the shared colour pass when present.
  const end=material.fragmentShader.includes(woodlandPrint)?woodlandPrint:
    'color=mix(color,vec3(.814,.851,.902),liftFade);'
  if(!material.fragmentShader.includes(end))throw Error('Missing film response')
  const start='vec3 base(vec2 uv){'
  const light='color=expose(color,uv);'
  if(!material.fragmentShader.includes(end)||!material.fragmentShader.includes(start)||!material.fragmentShader.includes(light))
    throw Error('Missing Korea light inputs')
  const fragmentShader=material.fragmentShader.replace(riderShutter,bicycleShutter)
    .replace(start,'uniform vec2 krMeter;\n'+diffusion+start)
    .replace(light,cheek+meter+light).replace(end,pass+end)
  const next=optics.koreaFinish=new Mesh(geometry,new ShaderMaterial({
    vertexShader:material.vertexShader,fragmentShader,uniforms:{...optics.U,...bikeUniforms(),krMeter:{value:new Vector2()},landLight:{value:new Vector2()}},
    depthWrite:false,depthTest:false
  }))
  next.frustumCulled=false
}
export function removeCoat(optics){
  optics.koreaFinish?.material.dispose()
  optics.koreaFinish=null
}

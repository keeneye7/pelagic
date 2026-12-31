// SPDX-License-Identifier: MIT
import {Vector3,Color} from 'three'

const up=new Vector3(0,1,0),horizontal=new Vector3(),vertical=new Vector3()
export const ridgeLight=new Vector3(-.55,1.11,-.81).normalize()

// Hold the two axes of the orthographic shadow map on a texel lattice in
// *light* space. The scene, camera and ride always retain sub-pixel motion.
export function snapSun(anchor,shadow,direction=ridgeLight){
  const {camera,mapSize}=shadow
  const texel=(camera.right-camera.left)/mapSize.x
  const dy=(camera.top-camera.bottom)/mapSize.y
  horizontal.crossVectors(up,direction).normalize()
  vertical.crossVectors(direction,horizontal).normalize()
  const x=anchor.dot(horizontal),y=anchor.dot(vertical)
  anchor.addScaledVector(horizontal,Math.round(x/texel)*texel-x)
  return anchor.addScaledVector(vertical,Math.round(y/dy)*dy-y)
}

const sunTone=new Color(1.14,1.018,.837),skyTone=new Color(.818,.827,.947)
const reflected=new Color(.54,.474,.369),air=new Color(.542,.684,.842)
// Apply only in clear weather, before the rain/tunnel and rider exposure
// modifiers. Do not add another light or post-processing target.
export function slopeLight(g,amount){
  if(!(amount>0))return
  const {light:l,sky,sun,scene}=g
  const direction=l.sun.value.lerp(ridgeLight,amount).normalize()
  l.lightTint.value.lerp(sunTone,amount)
  sun.color.copy(l.lightTint.value)
  sky.color.lerp(skyTone,amount)
  sky.groundColor.lerp(reflected,amount)
  scene.fog.color.lerp(air,amount)
  scene.fog.density+=(.000482-scene.fog.density)*amount
  l.hazeVisibility.value+=(.53-l.hazeVisibility.value)*amount
  const anchor=snapSun(sun.target.position,sun.shadow,direction)
  sun.position.copy(anchor).addScaledVector(direction,132)
}

// Applied in the existing output transform. The distance term is per
// pixel and does not move across the frame with the close rider.
export const woodlandPrint=`
  if(landLight.x>.001){
    vec3 graded=color;
    float leaf=smoothstep(.012,.138,color.g-max(color.r,color.b)*.99);
    float lightness=dot(color,vec3(.235,.655,.11));
    graded=mix(graded,vec3(lightness),.068+.118*leaf);
    float warm=smoothstep(.35,.86,lightness);
    graded*=mix(vec3(1.026,.99,.976),vec3(1.035,.999,.954),warm);
    float mist=1.-exp(-.00231*max(0.,depth-7.));
    graded=mix(graded,vec3(.815,.876,.932),min(.136,mist)*.91*landLight.y);
    graded+=vec3(.009,.006,.002)*(1.-warm);
    color=mix(color,graded,landLight.x);
  }
`

// Clear-sky balance and distance separation for the other rides. The
// measured sun of each atlas, snow, bridge lights and weather stay put.
// Selection is by the CURRENT route even in multi-world tours.
const looks=Object.freeze({
  tokyo:[.51,.21],seoul:[.43,.28],nyc:[.35,.23],
  zion:[.57,.41],yosemite:[.79,.64],bernard:[.68,.48],
  coast:[.58,.26],voyage:[.57,.31],trail:[.86,.54],freeride:[.72,.56],
  powder:[.11,.1]
})
const shift=new Vector3(),sunRay=new Vector3()
export function selectLand(optics,key,route,sample){
  const look=key&&looks[route.mode]
  optics.landKey=null
  const grade=optics.U.landLight.value
  if(!look||route.korea){grade.set(0,0);return}
  const sky=optics.light
  const surface=1-Math.min(1,Math.max(0,(sample.surf||0)+(sample.air||0)))
  const fair=(1-sky.rain.value)*(1-.92*sky.marine.value)*(1-.87*sky.gold.value)
  const weight=surface*fair*(route.snow?.24:1)*(1-(sample.cover||0))
  grade.set(look[0]*weight,look[1])
  if(surface>0)optics.landKey=key
}

// Correct the travelling base before snapping. Align the actual light
// and its target by the same sub-texel offset. Preserve its heading even
// on a trail that recentres all three axes at once.
export function settleShadow(key,origin){
  const centre=key.target.position
  const forward=sunRay.subVectors(key.position,centre)
  const span=forward.length()
  if(span<.01)return
  forward.multiplyScalar(1/span)
  if(typeof origin==='number')shift.set(0,0,origin)
  else shift.copy(origin)
  snapSun(centre.add(shift),key.shadow,forward).sub(shift)
  key.position.copy(centre).addScaledVector(forward,span)
}

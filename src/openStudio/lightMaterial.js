// SPDX-License-Identifier: MIT
import * as T from 'three'
import {buildToneTable,width} from './spectral.js'
import {microField,size} from './micro.js'
import {smooth} from '../route.js'

// The low, broad reflection is under the existing lid mask. Its position
// follows the corneal normal and its intensity follows the key. Leave the
// existing pupil stroke, iris fibres, upper light and tear duct in place.
const bounce=`
  vec2 cardSt=shell.xy-.54*eyeRay.xy-vec2(-.164+.141*keyRay.x,.042+.047*keyRay.y);
  vec2 cardUV=mat2(.976,-.218,.218,.976)*cardSt;
  float cardEdge=length(max(abs(cardUV)-vec2(.025,.018),vec2(0.)));
  float catchMask=apertureAA*(1.-smoothstep(.44,.94,corner))*smoothstep(.02,.77,lidMM.y);
  float catchPower=(.09+.53*faceDaylight.x)*(1.-smoothstep(.004,.036+.36*aa,cardEdge))
    +.06*exp(-92.*dot(cardUV,cardUV));
  float waterline=lowerEdge*(1.-smoothstep(.03,.96,corner));
  float rimDot=.55+.45*cos(lateral*13.+.5*sin(920.*cheek.x));
  reflection+=yunaDetail.x*(catchMask*catchPower+.113*waterline*rimDot*(.3+faceDaylight.x));
  diffuseColor.rgb*=1.-yunaDetail.x*(.179*upperShadow+.082*boundary);
  diffuseColor.rgb+=yunaDetail.x*faceDaylight.x*vec3(.04,.018,.006)
    *edge*smoothstep(.38,.73,r)*smoothstep(.06,.69,-d.y)*shade;
`

// Pigment, perfusion, surface oil and small folds in Yuna's rest frame.
// No time noise or offsets in screen coordinates.
const tone=`
  float velvet=0.,stipple=0.,fibre=0.,pearl=0.;
  vec2 faceTilt=vec2(0.);
  velvetFace=0.;
  oilSheen=0.;
  if(yunaDetail.y>0.){
    vec2 dermalUV=vec2(cheek.x+.23*cheek.z,cheek.y-.069*cheek.z);
    vec4 fleck=texture2D(poreTile,dermalUV*5.312+vec2(.17,.63));
    vec4 pulse=texture2D(poreTile,mat2(6.4,3.72,-5.1,6.2)*dermalUV);
    vec4 islands=texture2D(microRelief,mat2(39.,7.,-4.,45.)*dermalUV);
    float perfused=clamp(.83*blush+.19*underEye+.36*nasal+.31*wing+.15*high,0.,1.);
    float heat=clamp(flush/.57,0.,1.);
    velvet=yunaDetail.y*skinDepth*templeMask*(1.-clamp(brow+roots+cavity+.78*auricle,0.,1.));
    float cheekPlane=clamp(.72*blush+.25*high+.33*nasal,0.,1.);
    float mark=(fleck.a*1.36+.65*grain.a+.37*pulse.a)*cheekPlane*fade;
    float pigmentDelta=.164+.44*(grain.b-.5)+.62*(fleck.g-.5)+.29*(pulse.b-.5)+mark;
    float vascularDelta=(.74*perfused+.34)*(.56*(grain.g-.5)+.75*(pulse.g-.5));
    vascularDelta+=.128*wing+.185*perfused+heat*(.05+.395*perfused);
    vec2 relativeTone=clamp(vec2(pigmentDelta,vascularDelta),-1.,1.);
    vec3 bandRatio=texture2D(toneTable,.5+(16./33.)*relativeTone).rgb*(255./128.);
    float lum=dot(bandRatio,vec3(.2126,.7152,.0722));
    bandRatio/=mix(1.,max(.78,lum),.41*perfused);
    diffuseColor.rgb*=mix(vec3(1.),bandRatio,velvet);
    float fineSkin=velvet*fade;
    float follicleMix=clamp(.29+.47*high+.26*wing+.36*nasal,0.,1.);
    stipple=.42*(fleck.b-.5)+.71*(pulse.b-.5)+.19*(reliefMap.g-.51);
    fibre=(islands.r-.515)*(.74+.37*expression)+.13*(islands.g-.5);
    float filmMask=clamp(.23+.68*tzone+.61*high+.79*browBand+.19*wing-.59*underEye,0.,1.);
    float damp=heat*filmMask*fineSkin;
    pearl=damp*islands.a;
    // Filter the droplet slope in texture space. Screen-space derivatives
    // of sub-millimetre beads otherwise break up into visible 2x2 blocks.
    vec2 shiftUV=mat2(39.,7.,-4.,45.)*dermalUV;
    vec2 ds=vec2(1./384.,0.);
    vec2 peelX=texture2D(microRelief,shiftUV+ds.xy).rb-texture2D(microRelief,shiftUV-ds.xy).rb;
    vec2 peelY=texture2D(microRelief,shiftUV+ds.yx).rb-texture2D(microRelief,shiftUV-ds.yx).rb;
    faceTilt=vec2(peelX.x,peelY.x)*fineSkin*.208+vec2(peelX.y,peelY.y)*vec2(.88,.72)*damp;
    diffuseColor.rgb*=1.+fineSkin*(.129*stipple-.163*pores*follicleMix+.115*fibre)-.052*pearl;
    velvetFace=velvet;
    oilSheen=clamp((.24+.66*heat)*filmMask+(.32+.19*heat)*stipple,0.,1.)*velvet;
  }
`
const gloss=`
  float skinGloss=roughnessFactor+.062-.107*oilSheen+.124*stipple+.146*fibre+.081*pores;
  roughnessFactor=mix(roughnessFactor,clamp(skinGloss,.222,.79),velvet);
  roughnessFactor=mix(roughnessFactor,.151,pearl);
`
const height=`
  // The base film uses neighbouring fragments for its slope. Ease that
  // contribution under oil and replace it with the continuous texel slope.
  grad=grad*(1.-.41*oilSheen)+faceTilt.x*eyeRight+faceTilt.y*eyeUp;
`
// The existing light sample already contains the cast shadow. Use that
// value for both lobes to avoid a second, unshadowed shine below bangs.
const film=`
  vec3 studioHalf=normalize(v+l);
  float frontLight=clamp(dot(broadNormal,l),0.,1.);
  float skim=pow(clamp(dot(n,studioHalf),0.,1.),102.);
  float suede=pow(clamp(dot(broadNormal,studioHalf),0.,1.),16.);
  vec3 layers=vec3(.96,.86,.83)*suede*.0034*velvetFace+vec3(1.)*skim*oilSheen*.109;
  light.directSpecular+=incident.color*frontLight*layers;
`
function inject(source,anchor,text){
  const parts=source.split(anchor)
  if(parts.length!==2)throw Error('Studio face shader changed at '+anchor)
  return parts[0]+text+anchor+parts[1]
}
export function layerShader(source){
  let s='uniform sampler2D toneTable; uniform sampler2D microRelief; uniform vec2 yunaDetail;\n'+
    'float velvetFace; float oilSheen;\n'+source
  s=inject(s,'float causticMask=',bounce)
  s=inject(s,'float oilMap=',tone)
  s=inject(s,'if(sculptView>.5)roughnessFactor=.75;',gloss)
  s=inject(s,'vec3 baseNormal=normal;',height)
  return inject(s,'float nl=dot(broadNormal,l);',film)
}
// Construct the two read-only data textures lazily. The three bicycle
// cells, riding kits and the high-resolution portrait can share them.
// Three owns the per-context uploads. A released kit must not dispose
// the texture of a second, still visible Yuna.
let maps
function skinMaps(){
  if(maps)return maps
  const texture=new T.DataTexture(buildToneTable(),width,width)
  texture.magFilter=texture.minFilter=T.LinearFilter
  texture.needsUpdate=true
  const relief=new T.DataTexture(microField(),size,size)
  relief.wrapS=relief.wrapT=T.RepeatWrapping
  relief.magFilter=T.LinearFilter
  relief.minFilter=T.LinearMipmapLinearFilter
  relief.generateMipmaps=relief.needsUpdate=true
  texture.name='Yuna • relative pigment and flush'
  relief.name='Yuna • microrelief'
  return maps={toneTable:{value:texture},microRelief:{value:relief}}
}
export function lightMaterial(shader,weight){
  shader.fragmentShader=layerShader(shader.fragmentShader)
  shader.uniforms.yunaDetail=weight
  Object.assign(shader.uniforms,skinMaps())
}

// Estimate projected head height in normalized screen space. A long lens
// still gets the close-up material. Skip skin samples on distant faces and
// on the unlit sculpting study. No screen readback or extra geometry.
export function trackDetail(face,study,weight){
  face.onBeforeRender=(_ren,_scene,camera)=>{
    const a=camera.matrixWorldInverse.elements,b=face.matrixWorld.elements
    const depth=-(a[2]*b[12]+a[6]*b[13]+a[10]*b[14]+a[14])
    const coverage=study.value?0:.11*camera.projectionMatrix.elements[5]/Math.max(.01,depth)
    weight.value.set(smooth(.012,.033,coverage),smooth(.023,.052,coverage))
  }
}

// SPDX-License-Identifier: MIT
import * as T from 'three'
import {Ink,color} from '../paint.js'
import {civilFinish,civilNormal,causeway} from './civil.js'
import {frontage,frontageUniforms} from './frontage.js'

// Instance boxes, arches and columns. Keep exceptional curved shells as
// a small number of smooth surfaces sharing one finish. Nothing here owns
// the engine's day/night uniforms or the shared Pelagic primitive meshes.
const vertexPreamble=`
varying vec3 vFaPosition;
varying vec3 vFaNormal;
varying vec3 vFaLocal;
// The seed and dimensions are constant across each wall. Perspective
// interpolation right at a whole metre made neighbouring pixels disagree.
flat varying vec3 vFaScale;
flat varying float vFaKey;
`
const vertexBody=`
  #include <begin_vertex>
  #ifdef USE_INSTANCING
    vFaPosition=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
    vFaKey=fract(dot(instanceMatrix[3].xz,vec2(.31287,.15131)));
    vFaLocal=position;
    vFaScale=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    vFaNormal=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*(normal/max(vec3(.001),vFaScale*vFaScale)));
  #else
    vFaPosition=(modelMatrix*vec4(position,1.)).xyz;
    vFaNormal=normalize(mat3(modelMatrix)*normal);
    vFaKey=0.;
    vFaScale=vec3(1.);
    vFaLocal=position;
  #endif
`
const surfaceFunctions=`
uniform float krDusk,krCivil;
uniform vec3 krSun;
float roomHash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
vec2 inset(vec2 p,vec2 frame){
  vec2 f=abs(fract(p)-.5),aa=max(fwidth(p)*.5,vec2(.003));
  return 1.-smoothstep(.5-frame-aa,.5-frame+aa,f);
}
`
const panel=`
  vec3 face=normalize(vFaNormal);
  vec3 viewer=normalize(cameraPosition-vFaPosition);
  vec3 ray=reflect(-viewer,face);
  vec3 haze=mix(vec3(.55,.71,.75),vec3(.96,.52,.275),krDusk);
  vec3 sky=mix(haze,vec3(.111,.319,.555),smoothstep(.0,.79,ray.y));
  float gleam=pow(max(.0,dot(ray,krSun)),74.);
  float above=smoothstep(-.047,.38,ray.y+.125);
  vec3 mirror=mix(vec3(.072,.104,.117),sky,above);
  vec3 glassAdd=vec3(0.);
  vec3 colour=diffuseColor.rgb;
  float span=length(cameraPosition-vFaPosition);
`
const walls=`
  if(abs(face.y)<.28){
    vec2 local=vFaLocal.xy+.5;
    vec2 size=vFaScale.xy;
    float style=roomHash(floor(size*1.7)+floor(vFaKey*183.));
    float flats=step(.334,style)*(1.-step(.721,style));
    float curtain=step(.721,style);
    float bayWidth=mix(3.49+style,2.41,curtain);
    vec2 divisions=max(vec2(1.),floor(size/vec2(bayWidth,mix(3.49,2.999,flats))+.5));
    vec2 at=divisions*local;
    vec2 cell=floor(at);
    vec2 inner=fract(at);
    vec2 frame=mix(vec2(.133,.183),vec2(.041,.117),flats);
    vec2 inside=inset(at,mix(frame,vec2(.027,.052),curtain));
    float lit=roomHash(cell+floor(size+.002)+floor(231.*vFaKey));
    float atten=smoothstep(.051,1.14,max(fwidth(at.x),fwidth(at.y)));
    float sidewall=flats*step(.721,local.x)*step(.825,vFaKey);
    float strip=flats*inset(vec2(at.x*.186+.234,at.y),vec2(.429,0.)).x;
    float clear=inside.x*inside.y*(1.-max(sidewall,strip*.812));
    float glass=mix(clear,mix(.389,.862,style),atten);
    float blinds=smoothstep(.537,.568,inner.y+.63*(lit-.527))*step(.41,lit)*flats;
    float rail=inset(at+vec2(0.,.362),vec2(0.,.454)).y;
    float mullion=1.-inset(at+.5,vec2(.018,.018)).x;
    float bevel=1.-inset(at,vec2(.031,.043)).y;
    float vertical=.72+.28*smoothstep(.013,.637,local.y);
    vec3 darkGlass=vec3(.067,.116,.155)*(.567+lit*.37);
    vec3 reflected=mix(darkGlass,mirror*(.51+.23*style),.263+.449*curtain+.167*lit+.116*local.y);
    reflected=mix(reflected,vec3(.377,.379,.349)*(.673+.384*lit),blinds*.828*(1.-atten));
    vec3 stone=mix(colour,colour*vec3(.713,.732,.758),vFaKey*.512);
    float belt=max(rail*.219,bevel*.238)*(1.-atten);
    vec3 solid=stone*(1.-belt-.191*strip);
    diffuseColor.rgb=mix(solid,reflected,glass);
    diffuseColor.rgb=mix(diffuseColor.rgb,stone*.831,mullion*(1.-atten)*glass*(1.-.761*curtain));
    float emission=smoothstep(.796,.863,lit)*(1.-atten);
    glassAdd=glass*(.261*reflected+vec3(.486,.322,.155)*gleam+
      vec3(.761,.388,.116)*krDusk*krDusk*emission);
    diffuseColor.rgb*=vertical*(1.-.114*flats*rail*(1.-atten));
    #ifdef KR_SURVEY
      ${frontage}
    #endif
  }
`
const shapes=`
  float blueGlass=step(colour.r*1.19,colour.b)*step(.26,colour.b)*step(abs(face.y),.4);
  float brass=step(.456,colour.r)*step(.21,colour.g)*step(.84*colour.g,colour.r)*
     step(colour.g,.77*colour.r)*step(colour.b,.45*colour.g);
  float goldGlass=brass*step(8.,vFaScale.x)*step(2.,vFaScale.y)*step(abs(face.y),.4);
  float sheen=max(blueGlass,goldGlass);
  vec3 skyTone=mix(mirror,mirror*vec3(1.28,.85,.36),goldGlass);
  diffuseColor.rgb=mix(colour,skyTone*.48+colour*.34,sheen);
  glassAdd=sheen*(skyTone*.18+gleam*vec3(1.21,.91,.59));
  if(min(vFaScale.x,vFaScale.z)>1.2&&abs(face.y)<.12&&
     colour.g>.48&&abs(colour.r-colour.g)<.21&&colour.b<colour.g){
    vec2 p=vec2(abs(vFaLocal.x)>.4998?vFaLocal.z*vFaScale.z:vFaLocal.x*vFaScale.x,
      vFaLocal.y*vFaScale.y)/vec2(1.19,.468);
    p.x+=.5*mod(floor(p.y),2.);
    vec2 stone=inset(p,vec2(.017,.036));
    float mortar=mix(.585,.917+.131*roomHash(floor(p)),stone.x*stone.y);
    diffuseColor.rgb*=mix(mortar,1.,smoothstep(126.,317.,span));
  }
  float ashlar=step(.337,colour.g)*step(.82*colour.g,colour.r)*step(colour.b,1.039*colour.g);
  if(ashlar>.5){
    // Ground dirt, leaching and course-to-course variation are aligned
    // with the physical stone, independent of the view direction.
    float baseKr=smoothstep(.0,.632,(vFaLocal.y+.5)*vFaScale.y);
    float occlusion=mix(.794,1.,baseKr);
    if(abs(face.y)>.69&&min(vFaScale.x,vFaScale.z)>2.4){
      vec2 joints=vFaLocal.xz*vFaScale.xz/vec2(1.761,.913);
      joints.x+=.5*mod(floor(joints.y),2.);
      vec2 slabs=inset(joints,vec2(.007,.012));
      occlusion*=mix(.56,.892+.154*roomHash(floor(joints)),slabs.x*slabs.y);
      occlusion=mix(occlusion,.961,smoothstep(81.,189.,span));
    }
    diffuseColor.rgb*=occlusion;
  }
`
const tiling=`
  vec3 tilePoint=vFaLocal*vFaScale;
  float slats=abs(face.z)>abs(face.x)?tilePoint.x:tilePoint.z;
  float waveKr=slats/.346;
  float legible=1.-smoothstep(.26,1.11,fwidth(waveKr));
  float tile=sin(waveKr*6.28319)*.244+.097;
  float moss=roomHash(floor(vec2(waveKr,tilePoint.y*2.333)));
  float row=1.-.216*inset(vec2(waveKr,tilePoint.y*2.33),vec2(0.,.444)).y;
  diffuseColor.rgb*=mix(1.12,(.917+tile+.321*moss)*row,legible);
  glassAdd+=vec3(.011,.017,.024)*(.63+legible*max(.0,tile)*3.);
`
const skins=`
  vec2 at=vUv;
  vec2 edge=inset(at,vec2(.015,.022));
  float visible=1.-smoothstep(.41,.87,max(fwidth(at.x),fwidth(at.y)));
  float seam=(1.-edge.x*edge.y)*visible;
  float shift=roomHash(floor(at))-.5;
  diffuseColor.rgb=colour*(.71+.065*shift*visible-.26*seam);
  glassAdd=(mirror*.17+.64*gleam*vec3(.99,.92,.81))*(1.-seam);
`
// Powder-coated steel rails, galvanised fittings, exposed concrete and
// recessed light strips. At grazing angles a narrow dielectric gleam replaces
// a flat strip of white and keeps the profile legible against a bright sky.
function roadside(uniforms){
  const m=new T.MeshStandardMaterial({roughness:.622})
  const local=!!uniforms.krCauseway
  m.customProgramCacheKey=()=>'kr-roadside'+(uniforms.krWeather?'-grit':'')+(local?'-south':'')
  m.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms)
    shader.vertexShader=vertexPreamble+shader.vertexShader.replace('#include <begin_vertex>',vertexBody)
    shader.fragmentShader=vertexPreamble+surfaceFunctions+(local?'uniform vec4 krCauseway;\n':'')+
      'uniform sampler2D krWeather;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 coating=diffuseColor.rgb;
        float enamel=step(.47,coating.b)*step(.49,coating.g)*step(.55,coating.r);
        float led=step(.993,coating.r)*step(.486,coating.g)*step(coating.b,.738);
        float facing=abs(normalize(vFaNormal).y);
        vec2 pKr=vec2(vFaPosition.x*.623+vFaPosition.z*.369,vFaPosition.y*.97);
        pKr+=facing*vec2(vFaPosition.z*.45,vFaPosition.x*.61);
        float gritKr=${uniforms.krWeather?'texture2D(krWeather,pKr*.474).g':'.174'};
        float soilKr=1.-smoothstep(.005,.486,(vFaLocal.y+.5)*vFaScale.y);
        float streakKr=clamp((gritKr-.159)*1.242,-.18,.16);
        float agedKr=1.+streakKr-.144*soilKr;
        diffuseColor.rgb*=mix(agedKr,.886+agedKr*.123,led);
        ${civilFinish}
        ${local?causeway:''}
      `)
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+civilNormal)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(.684-.364*enamel+streakKr+.105*soilKr,.21,.89);'+
        (local?'roughnessFactor=max(.233,roughnessFactor-.213*krLacquer-.081*krAnodized);':''))
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=.084+.169*enamel;'+
        (local?'metalnessFactor+=.19*krAnodized+.044*krLacquer;':''))
      .replace('#include <opaque_fragment>',(local?'outgoingLight+=krReturn;':'')+
        'outgoingLight+=led*coating*(.59+1.87*krDusk);\n#include <opaque_fragment>')
  }
  return m
}
function material(style,uniforms){
  const skin=style==='skin'
  const mat=new T.MeshLambertMaterial({vertexColors:skin,side:style==='roof'||skin?T.DoubleSide:T.FrontSide})
  const block=style==='block'||style==='survey'
  if(skin)mat.defines={USE_UV:''}
  if(style==='survey')mat.defines={KR_SURVEY:''}
  mat.customProgramCacheKey=()=>'pelagic-kr-'+style+(uniforms.krWeather?'-grit':'')
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms)
    const v=block?vertexBody+`
      // Use the normal at each corner to avoid flipping the UV near edges.
      vFaLocal.x=position.x*normal.z-position.z*normal.x;
      if(abs(normal.x)>.5)vFaScale.x=vFaScale.z;
    `:vertexBody
    shader.vertexShader=vertexPreamble+shader.vertexShader.replace('#include <begin_vertex>',v)
    const paint=block?walls:style==='roof'?tiling:skin?skins:shapes
    const grit=uniforms.krWeather?`
      vec2 stainKr=vec2(vFaPosition.x+vFaPosition.z,vFaPosition.y);
      stainKr=mix(stainKr,vFaPosition.xz,smoothstep(.26,.8,abs(face.y)));
      float dirtKr=texture2D(krWeather,stainKr*.312).g;
      diffuseColor.rgb*=clamp(.89+.637*dirtKr,.84,1.117);
    `:''
    shader.fragmentShader=vertexPreamble+surfaceFunctions+(style==='survey'?frontageUniforms:'')+'uniform sampler2D krWeather;\n'+shader.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n'+panel+paint+grit)
      .replace('#include <opaque_fragment>','outgoingLight+=glassAdd;\n#include <opaque_fragment>')
  }
  return mat
}
export class Finishes{
  constructor(light,clock,art){
    this.uniforms={
      krDusk:light?.evening??{value:0},krWetRoad:light?.wetRoad??{value:0},
      krSun:light?.sun??{value:new T.Vector3(-.7,.6,.23).normalize()},
      krTime:clock,krCivil:{value:0}
    }
    if(art?.dirt)this.uniforms.krWeather={value:art.dirt}
    this.cache=new Map()
  }
  get(style){
    if(!this.cache.has(style))this.cache.set(style,style==='street'?roadside(this.uniforms):material(style,this.uniforms))
    return this.cache.get(style)
  }
  dispose(){for(const m of this.cache.values())m.dispose();this.cache.clear()}
}

const pt=new T.Vector3()
export class Batch extends Ink{
  constructor(root,casts=true,finishes=null,style=null){
    super(root,casts)
    this.finishes=finishes
    this.style=style
    this.patches=[]
    this.coarse=false
  }
  patch(name,nx,ny,surface,tint,repeat=[nx,ny]){
    const points=[],colors=[],uv=[],indices=[]
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/ny
      const [x,y,z]=surface(u,v)
      pt.set(x,y,z).applyMatrix4(this.T)
      const c=color(typeof tint==='function'?tint(u,v):tint)
      points.push(pt.x,pt.y,pt.z)
      uv.push(u*repeat[0],v*repeat[1])
      colors.push(c.r,c.g,c.b)
      if(i&&j){
        const p=i+j*(nx+1)
        indices.push(p-nx-2,p-nx-1,p,p-nx-2,p,p-1)
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(indices)
    g.computeVertexNormals()
    const mat=this.finishes?.get('skin')??new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
    const mesh=new T.Mesh(g,mat)
    mesh.name=name;mesh.castShadow=this.casts;mesh.receiveShadow=true
    this.scene.add(mesh)
    this.patches.push(mesh)
  }
  reset(){
    super.reset()
    for(const m of this.patches){
      m.removeFromParent()
      m.geometry.dispose()
      if(!this.finishes)m.material.dispose()
    }
    this.patches=[]
  }
  finish(){
    super.finish()
    for(const [k,{mesh,n}] of Object.entries(this.buckets)){
      if(!n)continue
      if(this.finishes&&k!=='shadow'){
        const finish=k==='block'&&this.survey?'survey':k==='block'||k==='roof'?k:'solid'
        mesh.material=this.finishes.get(this.style??finish)
      }
      mesh.name='Korea • '+k
      mesh.frustumCulled=true
      mesh.computeBoundingSphere()
    }
    this.batches+=this.patches.length
  }
  dispose(){this.reset();super.dispose()}
}

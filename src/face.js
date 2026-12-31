import * as T from 'three'
import {assemble} from './assembly.js'
import {portraitKey} from './portraitKey.js'
import {irradianceTag} from './skinDiffusion.js'
import {expressionLines} from './facialLines.js'
import {cartilage} from './auricle.js'
import {follicleMap,skinLight,complexion,grainNormals,grainRoughness,skinFinish} from './complexion.js'
import {cornea} from './optic.js'
import {refineHead,pigment} from './camellia.js'
import {refineSan,sanPigment} from './san.js'
import {incisors} from './dentition.js'
import {fitCollar} from './collar.js'
import {Performance,fitPerformance} from './facialMotion.js'
import {timing,blinkAt} from './portraitMotion.js'
import {isYuna} from './openStudio/look.js'
import {addExpression,enrich} from './openStudio/expression.js'
import {studioPortrait} from './openStudio/portrait.js'
import {lightMaterial,trackDetail} from './openStudio/lightMaterial.js'
import {LightResponse} from './openStudio/lightResponse.js'
import {V,paint} from './models.js'
import {relief,apertures,orbitCoordinates,lidMargin} from './orbit.js'
import {dermis,skinTile} from './dermis.js'
import {surfaces} from './riderData.js'
import {tones,tints,headForm,irises,haircut} from './fit.js'
import {bindForm} from './form.js'
import {clamp,smooth} from './route.js'

const lashes=new T.MeshStandardMaterial({vertexColors:true,roughness:.63})
// Give each face its own gaze uniform. Terrain variants share the same
// shader program but cannot leave their eye direction on a portrait.
function skinMaterial(map,gaze,study,margin,neckBuild,centres,yuna){
  const camellia=map==='camellia'
  const m=new T.MeshStandardMaterial({roughness:camellia?.54:.579,vertexColors:true})
  m.customProgramCacheKey=()=>'rider-portrait-v5-'+(map||'base')+(yuna?'-studio4':'')
  if(yuna)m.userData.lightDetail={value:new T.Vector2(1,1)}
  m.userData.daylight={value:new T.Vector3(1,1,0)}
  m.userData.stage={value:0};m.userData.helmet={value:0};m.userData.closure={value:0}
  const drive=m.userData.cue=new T.Vector4()
  m.onBeforeCompile=s=>{
    composeSkin(s,map,gaze,study)
    if(yuna){
      s.fragmentShader=studioPortrait(s.fragmentShader)
      lightMaterial(s,m.userData.lightDetail)
    }
    s.uniforms.neckBuild={value:neckBuild}
    s.uniforms.helmetMode=m.userData.helmet
    s.uniforms.lidClosure=m.userData.closure
    s.uniforms.orbitLeft={value:centres[0]};s.uniforms.orbitRight={value:centres[1]}
    s.uniforms.skinStage=m.userData.stage
    s.uniforms.faceDaylight=m.userData.daylight
    s.uniforms.performanceCue={value:drive}
    s.uniforms.vermilion={value:margin}
  }
  return m
}
function composeSkin(s,map,gaze,study){
  const camellia=map==='camellia'
  s.uniforms.roadLook={value:gaze}
  s.uniforms.sculptView=study
  const attrs=(map?'varying vec2 camelliaUV; ':'')+'varying vec2 compression; varying vec3 lidSpace; varying vec3 cheek; varying vec3 detail; varying vec3 eyeRay; varying vec3 eyeRight; varying vec3 eyeUp; varying vec4 neckTexture;\n'
  s.vertexShader=attrs+'uniform vec3 orbitLeft; uniform vec3 orbitRight; attribute vec3 strainX; attribute vec3 strainY; attribute vec3 aperture; attribute vec3 cosmetics; attribute vec4 skinRest;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    ${map?'camelliaUV=uv;':''}
    lidSpace=aperture*vec3(20.,20.,2.);
    compression=vec2(0.);
    #ifdef USE_MORPHTARGETS
      vec3 shapes=vec3(morphTargetInfluences[0],morphTargetInfluences[1],morphTargetInfluences[2]);
      compression=vec2(dot(strainX*255.-128.,shapes),dot(strainY*255.-128.,shapes))/640.;
    #endif
    cheek=position;
    detail=cosmetics;
    neckTexture=skinRest;
    eyeRight=normalize(normalMatrix[0]);
    eyeUp=normalize(normalMatrix[1]);
    // Separate ocular axes converge at the lens even at portrait distance.
    vec3 pupilCentre=mix(orbitLeft,orbitRight,step(0.,position.x));
    vec3 viewer=cameraPosition-(modelMatrix*vec4(pupilCentre,1.)).xyz;
    eyeRay=normalize(vec3(dot(viewer,modelMatrix[0].xyz),dot(viewer,modelMatrix[1].xyz),dot(viewer,modelMatrix[2].xyz)));
  `)
  s.uniforms.pinnaMap={value:cartilage()}
  s.uniforms.lineProfiles={value:expressionLines()}
  s.uniforms.follicles={value:follicleMap()}
  s.uniforms.poreTile={value:skinTile()}
  if(map)s.uniforms.makeupMap={value:surfaces[map]}
  s.fragmentShader='uniform float lidClosure; uniform float skinStage; uniform vec2 vermilion; uniform vec4 performanceCue; uniform float sculptView; uniform vec3 roadLook; '+(map?'uniform sampler2D makeupMap; ':'')+attrs+dermis+s.fragmentShader
    .replace('#include <shadowmap_pars_fragment>',portraitKey)
    .replace('#include <lights_physical_pars_fragment>','#include <lights_physical_pars_fragment>\n'+skinLight)
    .replace('#include <color_fragment>',`
      #include <color_fragment>
      float eye=step(.49,detail.x);
      float brow=max(0.,detail.z)*(1.-eye);
      float roots=max(-detail.z,0.)*(1.-eye);
      float auricle=max(-detail.y,0.)*(1.-eye);
      float cavity=max(-detail.x,0.)*(1.-.74*sculptView);
      vec4 grain=textureAtRest(mix(cheek,neckTexture.xyz,neckTexture.w));
      float reflection=0.;
      ${cornea}
      float freckle=(1.-smoothstep(.01,.023,abs(cheek.y+.025)))*smoothstep(.058,.088,-cheek.z);
      float fade=1.-smoothstep(.0003,.0017,length(fwidth(cheek)));
      float lipMask=(1.-eye)*max(0.,detail.y);
      float edgeTone=max(neckTexture.w,smoothstep(.09,.13,-cheek.y));
      float skin=(1.-eye)*(1.-lipMask);
      diffuseColor.rgb=mix(diffuseColor.rgb,tissue(diffuseColor.rgb,grain,mix(.129+freckle*.83,.43,edgeTone)),skin);
      ${camellia?pigment:map==='san'?sanPigment:''}
      ${complexion}
      ${map?`
        // Recover fine pigment without baking in the portrait light.
        vec3 patchTone=texture2D(makeupMap,atlas,2.95).rgb;
        vec3 textureContrast=clamp((texture2D(makeupMap,atlas).rgb+.037)/(patchTone+.037),vec3(.67),vec3(1.29));
        float clearSkin=fade*skinDepth*min(1.,weight)*(.33+.63*high+.36*wing);
        diffuseColor.rgb*=mix(vec3(1.),textureContrast,clearSkin);
      `:''}
      ${camellia?`
        diffuseColor.rgb*=1.+vec3(.022,-.008,-.033)*skinDepth;
      `:''}
      ${map==='san'?`
        float chin=smoothstep(38.,77.,-point.y)*(1.-smoothstep(84.,101.,-point.y));
        float stubble=chin*(1.-smoothstep(47.,57.,point.x))*skinDepth*ridge;
        diffuseColor.rgb*=1.-stubble*(vec3(.071,.042,.036)+.439*reliefMap.a);
        diffuseColor.rgb*=1.+vec3(.011,-.067,-.047)*lip;
      `:''}
      if(sculptView>.5){
        float etch=1.-smoothstep(.89,.99,length(detail.yz-roadLook.xy));
        diffuseColor.rgb=vec3(mix(.43,.351-.087*etch,eye));
        reflection=0.;
      }
      diffuseColor.rgb*=1.-vec3(.708,.773,.788)*cavity;
    `)
    .replace('#include <opaque_fragment>',irradianceTag)
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+grainNormals)
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+grainRoughness)
    .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+skinFinish)
}

const bell=(x,c,w)=>Math.exp(-(((x-c)/w)**2))
export function gnmFace(parent,profile){
  return assemble(faceSteps(parent,profile))
}
export function* faceSteps(parent,profile){
  const edition=profile.face==='five',six=profile.face==='six'
  const index=edition||six?3:['one','two','three','four'].indexOf(profile.face)
  const key=profile.model+'.'+index
  const female=profile.model==='female',natural=index===3
  const camellia=female&&edition,san=!female&&six
  const map=camellia?'camellia':san?'san':null
  const shape=six?profile.model+'.5':edition?profile.model+'.4':key
  const source=surfaces[key+'.face'],p=new Float32Array(source.length)
  for(let i=0;i<p.length;i+=3){
    if(i&&i%3072===0)yield
    p[i]=source[i]*.00001
    p[i+1]=source[i+1]*.00001
    p[i+2]=source[i+2]*.00001
    const a=Math.abs(p[i]),y=p[i+1],z=p[i+2]
    const eye=bell(y,-.001,.019)*bell(a,.032,.025)*smooth(.051,.082,-z)
    const neck=smooth(.071,.149,-y)*smooth(-.092,-.037,z)
    p[i]*=1-neck*(female?.299:.215)
    p[i+2]-=neck*(z-.006)*.23
    // Keep the inner orbit away from the centreline. Extending the same
    // horizontal warp through the bridge would fold the nose over itself.
    const socket=eye*smooth(.005,.024,a)
    p[i]+=Math.sign(p[i])*(a-.031)*socket*(natural?.128:female?.277:.142)
    p[i+1]+=socket*(y+.002)*(natural?.132:female?.327:.18)
    const corner=bell(a,.021,.011)*bell(y,-.068,.02)*smooth(.048,.086,-z)
    p[i+1]+=corner*(female?.00165:.00128)
    if(female){
      const ear=bell(a,.087,.017)*bell(y,-.021,.037)*smooth(-.048,-.008,z)
      p[i]*=1-.079*ear
      p[i+2]+=.0041*ear
      const front=smooth(-.012,.081,-z)
      const bridge=bell(a,0,.014)*bell(y,-.017,.039)*front
      p[i]*=1-(natural?.036:.079)*bell(y,-.042,.069)*smooth(.042,.071,a)*smooth(-.021,.064,-z)
      p[i]*=1-(natural?.139:.157)*bell(y,-.091,.047)*smooth(-.015,.066,-z)
      p[i]*=1-.213*bell(y,-.039,.021)*bell(a,.009,.016)*front
      p[i+1]+=(natural?.003:.006)*smooth(.052,.111,-y)+.0057*smooth(.071,.109,-y)*smooth(.019,.082,-z)
      p[i+1]-=.003*bell(y,-.035,.018)*bell(a,.007,.016)*front
      p[i+2]-=.0029*bridge
      p[i+2]+=(natural?-.0007:.0013)*bell(y,-.065,.018)*front
      p[i+2]-=.002*bell(y,-.104,.02)*smooth(.042,.089,-z)
      if(natural){
        p[i+2]-=.0024*bell(y,-.04,.037)*bell(a,.027,.027)*front
        p[i]+=.00135*Math.sign(p[i])*bell(y,-.067,.014)*bell(a,.021,.008)*front
        p[i+1]+=.00046*corner
      }
      // Soften the philtrum and let the middle of the upper lip meet
      // the corners along a shallower arc at rest.
      const lip=bell(y,-.059,.016)*bell(a,.017,.021)*front
      p[i+1]+=lip*((-.059-y)*.123+.00018)
      p[i+2]+=.0018*lip
    }else{
      const front=smooth(-.021,.086,-z)
      const jaw=bell(y,-.078,.061)*smooth(.016,.067,a)
      p[i]*=1-(.106+.035*front)*jaw
      p[i]*=1-.111*bell(y,-.021,.039)*smooth(.063,.086,a)
      p[i+1]+=.0085*smooth(.031,.123,-y)+.0016*bell(y,.001,.021)*front
      p[i+2]+=.0032*bell(y,-.101,.033)*front
      const lip=bell(y,-.071,.018)*front
      p[i+1]+=lip*(-.071-y)*.186
      p[i+2]+=.0027*lip
      p[i]*=1-.157*bell(y,-.042,.021)*bell(a,.009,.017)*front
    }
  }
  const uv=six?refineSan(p,female):edition&&refineHead(p,female)
  const ao=surfaces[key+'.ao'],mask=surfaces['face.mask']
  for(let i=0;i<p.length;i+=3072){
    yield
    relief(p,female,camellia,san,natural,mask,i,Math.min(i+3072,p.length))
  }
  yield
  const geo=new T.BufferGeometry()
  if(map)geo.setAttribute('uv',new T.BufferAttribute(uv,2))
  geo.setAttribute('position',new T.BufferAttribute(p,3))
  geo.setIndex(new T.BufferAttribute(surfaces['face.index'],1))
  const aperture=apertures(p,mask,geo.index.array)
  const {limits}=aperture
  const base=paint(tones[profile.skin])
  const blood=base.clone().multiply(paint(0xff8584))
  const lips=base.clone().multiply(paint(female?(natural?0xf1b6bc:0xe8a7b3):0xe8bebc))
  const style=haircut(profile),sideburn=style==='swell'
  const rootColor=paint(tints[profile.tint])
  const brows=paint(tints[profile.tint]).lerp(paint(0x372323),.78)
  const iris=paint(camellia?0x513433:[(female?0x625f49:0x865539),(female?0x51635c:0x645239),0x754630,0x5a392a][index])
  const rgb=new Float32Array(p.length),extra=new Float32Array(p.length)
  const centres=[V(),V()],samples=[0,0]
  for(let i=0;i<mask.length;i++)if(mask[i]&8){
    const side=+(p[i*3]>0)
    centres[side].add(V().fromArray(p,3*i));samples[side]++
  }
  const lift=[]
  for(let i=0;i<2;i++){
    const c=centres[i].divideScalar(samples[i])
    const [lo,hi]=limits(c.x)
    const height=lo+.596*(hi-lo)
    lift.push(height-c.y)
    c.y=height
  }
  for(let i=0;i<mask.length;i++){
    if(i%1024===0)yield
    const x=p[i*3],a=Math.abs(x),y=p[i*3+1],z=-p[i*3+2]
    const bits=mask[i],occlusion=ao[i]/255,c=base.clone()
    const eye=centres[+(x>0)]
    const inner=a-Math.abs(eye.x)
    const front=smooth(.049,.086,z)
    const height=(female?.0165:.015)+(female?.0043:.0057)*bell(inner,.008,.014)-.32*Math.max(0,inner-.011)
    const arch=bell(y,height,female?.00267:.0041)*smooth(-.021,-.013,inner)*(1-smooth(.015,.025,inner))*front
    const orbit=bell(inner,0,.022)*bell(y,.003,.013)*front
    if(bits&16){
      const height=p[i*3+1]+=lift[+(x>0)]
      c.copy(iris)
      const radius=camellia?.00636:female?.00624:.00608
      extra[i*3]=1
      extra[i*3+1]=(x-eye.x)/radius
      extra[i*3+2]=(height-eye.y)/radius
    }else{
      c.lerp(blood,(camellia?.071:female?.245:.121)*bell(a,.042,.019)*bell(y,-.031,.018)*front)
      c.lerp(blood,.164*bell(a,0,.017)*bell(y,-.042,.013)*front)
      if(bits&64){
        c.lerp(blood,.16)
        extra[i*3+1]=-1
      }
      if(bits&32){c.multiplyScalar(.039);extra[3*i]=-.96}
      if(bits&1||bits&2){
        if(camellia)c.multiply(paint(bits&1?0xe5bebe:0xffdadd))
        else if(san)c.multiply(paint(bits&1?0xf2d3cd:0xffeae0))
        else c.copy(lips).multiplyScalar(bits&1?.77:1.04)
        extra[i*3+1]=.82
      }
      const eyelid=bell(inner,.001,.021)*bell(y,.007,.0058)*front
      if(!camellia)c.multiplyScalar(1-(san?.121:.229)*orbit-(female?.252:.064)*eyelid)
      if(!female&&!san)c.lerp(paint(0x342c32),.12*smooth(-.048,-.089,y)*front)
      if(bits&128)c.multiplyScalar(camellia?.33:female?.137:.208)
      if(!map)c.lerp(brows,clamp(arch*(female?1.13:1.61)))
      extra[3*i+2]=map?0:arch
      if((style==='wave'||sideburn)&&y>.041&&z>.052){
        // Pigment below the first visible hairs. Vary the root line
        // across the temples so the part doesn't end in a solid seam.
        const edge=.0595+.002*Math.sin(172*x)-.004*(x/.05)**2+(female?0:.002)
        const covered=smooth(-.005,.016,y-edge)*smooth(.052,.078,z)
        c.lerp(rootColor,.66*covered)
        extra[3*i+2]=-.46*covered
      }
      if(sideburn&&!(bits&64)&&z<.058&&y>-.117){
        const azimuth=Math.atan2(a,z-.007)
        const line=.048-.066*smooth(1.013,1.391,azimuth)+.023*smooth(1.4,1.58,azimuth)
          -.066*smooth(1.672,2.184,azimuth)-.034*smooth(2.14,2.76,azimuth)
        const shade=smooth(-.013,.042,y-line)*smooth(.991,1.239,azimuth)
        c.lerp(rootColor,smooth(0,.57,shade)*.87+.13*shade)
        extra[3*i+2]=-shade
      }
      // Low views expose the nostril interior to the studio fill. Use the
      // local visibility bake on the bind shape so this stays attached
      // even as the nose profile moves.
      if(a<.019&&y<-.024&&y>-.058&&z>.083)
        extra[3*i]=-smooth(.019,.012,a)*smooth(-.024,-.036,y)*smooth(-.058,-.047,y)*
          smooth(.083,.101,z)*(1-smooth(.41,.763,occlusion))
    }
    if(!(bits&16)){
      c.multiplyScalar(map?.341+.659*occlusion**.79:.137+.863*occlusion**1.24)
      // The two independent GNM surfaces meet below the jaw. Fade the
      // separately baked occlusion to the same value along their overlap.
      c.lerp(base,smooth(.126,.143,-y))
    }
    c.toArray(rgb,3*i)
  }
  geo.setAttribute('color',new T.BufferAttribute(rgb,3))
  geo.setAttribute('cosmetics',new T.BufferAttribute(extra,3))
  yield
  geo.setAttribute('aperture',orbitCoordinates(p,aperture,female))
  yield
  geo.computeVertexNormals()
  fitPerformance(geo)
  const {arch,margin}=incisors(p,mask)
  const yuna=isYuna(profile)
  const study={value:0},gaze=new T.Vector3(),material=skinMaterial(map,gaze,study,margin,female?.12:1,centres,yuna)
  const face=new T.Mesh(geo,material)
  face.name='GNM · '+shape
  face.castShadow=face.receiveShadow=true;face.add(arch);parent.add(face)
  yield
  const {geo:lashStrip,roots}=lidMargin(aperture,female,timing(profile))
  const liner=new T.Mesh(lashStrip,lashes)
  parent.add(liner)
  geo.userData.liveVertices=new Uint8Array(mask.length)
  const {blink,refresh,atRest}=eyelids(geo,mask,limits,liner,roots,timing(profile),material.userData.closure)
  const neckPose=fitCollar(geo,profile.model,shape,refresh)
  const form=bindForm(geo,headForm,'',refresh)
  let current='nativeIris'
  function reshape(next){
    form.apply(next)
    if(next.iris===current)return
    current=next.iris
    const color=irises[current]==null?iris:paint(irises[current])
    for(let i=0;i<mask.length;i++)if(mask[i]&16)color.toArray(rgb,3*i)
    geo.attributes.color.needsUpdate=true
  }
  reshape(profile)
  if(yuna){
    addExpression(face)
    trackDetail(face,study,material.userData.lightDetail)
  }
  const animation=new Performance(timing(profile))
  const exposure=yuna?new LightResponse():null
  const {cue,daylight}=material.userData
  let at,neutral,squint
  // Base cue and squint come from the current performance, never from a
  // preceding render pass. A shadow pass or a second camera cannot add
  // the same pupil offset again. Leave the existing blush and smile alone.
  const adapt=yuna?(level,cut,context)=>{
    if(at===undefined)return
    const sample=exposure.sample(at,level,cut,context)
    cue.z=neutral+sample.pupil
    blink(at,squint+(1-squint)*sample.lid)
    // The river supplies separate direct and sky factors for the eyes.
    if(!daylight.value.z)daylight.value.x=.22+1.02*sample.level
  }:null
  function express(t,effort,speed,reduced,studio,trail=false,smile=0){
    material.userData.helmet.value=studio?0:trail?2:1
    const amount=animation.sample(t,material.userData.cue,face.morphTargetInfluences,effort,speed,reduced,studio)
    if(smile>0&&!studio&&!reduced)face.morphTargetInfluences[0]+=smile*(1-animation.load)
    if(yuna){
      at=t;neutral=cue.z;squint=amount
      daylight.value.set(1,1,0)
    }
    blink(t,amount)
    if(yuna)enrich(face.morphTargetInfluences,'ride',animation.load>.5?1:0,
      animation.seed,reduced?0:t/4,face.morphTargetInfluences?.[0]??0,material.userData.closure.value)
  }
  return {face,study,stage:material.userData.stage,daylight:material.userData.daylight.value,centres,neckPose,blink,gaze,reshape,animation,express,exposure,adapt,atRest:yuna?atRest:null,dispose:()=>material.dispose()}
}

// Intersect each eye loop at the vertex abscissa. The upper eyelid travels
// farther than the lower one. The liner rides the same surface as the lid.
function eyelids(face,mask,limits,liner,roots,seed,closure){
  const targets=[]
  for(const geometry of [face,liner.geometry]){
    const position=geometry.attributes.position,rest=position.array
    const changes=[],lashes=[]
    for(let i=0;i<rest.length;i+=3){
      const root=geometry!==face&&roots[i/3]
      const x=root?root.x:rest[i],y=root?root.y:rest[i+1],z=root?root.z:rest[i+2]
      const glass=geometry===face&&(mask[i/3]&16)
      if(glass){changes.push([i,0,.0039,true]);continue}
      if(y<-.022||y>.027||z>-.075)continue
      const [lo,hi]=limits(x)
      if(hi<=lo)continue
      const span=hi-lo
      const upper=y>(lo+hi)*.5
      const weight=geometry===face?1-smooth(.0002,.014,Math.max(0,y-hi,lo-y)):1
      if(!weight)continue
      const dy=span*(upper?-.798:.213)
      changes.push([i,dy*weight,-(upper?.00049:.00081)*weight,false])
      // The dyed lid rim follows the skin. Each upper lash also sweeps
      // down around its own root, so it cannot stay upright on a blink.
      if(root&&upper&&Math.abs(rest[i+2]-z)>.0006)
        lashes.push([i,rest[i+1]-y,rest[i+2]-z])
    }
    if(geometry===face)for(const [i] of changes)face.userData.liveVertices[i/3]=1
    const normal=geometry.attributes.normal
    targets.push({position,changes,open:rest.slice(),lashes,normal,base:lashes.length?normal.array.slice():null})
  }
  let previous=0
  function pose(amount){
    if(previous===amount)return
    previous=closure.value=amount
    const c=Math.cos(-amount*.849),s=Math.sin(-amount*.849)
    for(const {position,changes,open,lashes,normal,base} of targets){
      for(const [i,y,z,glass] of changes){
        position.array[i+1]=open[i+1]+y*amount
        position.array[i+2]=open[i+2]+z*amount*(glass?.37+.63*amount:1)
      }
      for(const [i,y,z] of lashes){
        position.array[i+1]+=y*(c-1)-s*z
        position.array[i+2]+=z*(c-1)+s*y
        normal.array[i+1]=c*base[i+1]-s*base[i+2]
        normal.array[i+2]=c*base[i+2]+s*base[i+1]
      }
      if(lashes.length)normal.needsUpdate=true
      position.clearUpdateRanges()
      position.needsUpdate=true
    }
  }
  // Sculpting or switching a pose in the middle of a blink must not
  // leave the shading of closed lids on the next open-eyed frame.
  function atRest(build){
    const amount=previous
    pose(0)
    try{return build()}finally{pose(amount)}
  }
  function refresh(){
    atRest(()=>{
      face.attributes.normal.clearUpdateRanges()
      face.computeVertexNormals()
    })
  }
  return {blink:(time,squint=0)=>pose(squint+(1-squint)*blinkAt(time,seed)),refresh,atRest}
}

// SPDX-License-Identifier: MIT
import * as T from 'three'
import {mix} from '../../route.js'
import {southBed,southShade} from './seongsu-surface.js'
import {seongsuStation,pavementWeight} from './seongsu.js'
import {wearingOrigin,roadWear} from './asphalt.js'
import {groundShader} from './sunprint.js'
import {walkway,kerb,verge} from './walkway.js'
import {at,extend} from './station.js'
import {underBridge,shadeAt} from './crossings.js'
import {footLevel} from './roadside.js'
import {finishColour,routeLook} from './provinces.js'
import {crossFinish} from './cross-section.js'
import {Littoral,skirt} from './littoral.js'
import {Cuttings} from './cuttings.js'
import {RoadBatches} from './road-batches.js'
import {roadMix} from './landscape.js'
import {landInputs,countrySeal} from './wearing.js'

// The wheel strip and both pavements share a sampled axis. Draw lane paint
// in the material, never floating as a second almost-coplanar strip.
const preamble=`
  ${landInputs}
  uniform float krDusk,krRegion,krSeed,krWetRoad,krRainClock,krSection;
  #ifdef KR_BEDS
    uniform sampler2D krBinder,krGrit,krSward,krLedge;
  #endif
  varying vec4 vKrRoad;
  varying float vKrType;
  varying vec4 vKrSpan;
  uniform vec3 krSun;
  varying vec4 vKrBank;
  uniform vec4 krLook;
  varying vec4 vKrPaint;
  varying vec4 vKrStyle;
  uniform float krZebra,krAnchor;
  uniform sampler2D krShadow;
  #ifdef KR_POV
    uniform sampler2D krSlow;
    uniform vec4 krSlowAt;
    uniform float krSouth;
  #endif
  float band(float x,float radius,float aa){
    return 1.-smoothstep(radius-aa,radius+aa,abs(x));
  }
  float stroke(vec2 p,vec2 a,vec2 b,float aa){
    vec2 e=b-a;
    float t=clamp(dot(p-a,e)/dot(e,e),0.,1.);
    return band(length(p-(a+t*e)),.031,aa);
  }
  float mark(vec2 p,float aa){
    float left=band(length(p-vec2(-.26,-.19))-.176,.025,aa);
    float right=band(length(p-vec2(.26,-.19))-.176,.025,aa);
    float wheels=max(left,right);
    float frame=stroke(p,vec2(-.26,-.19),vec2(-.14,.097),aa);
    frame=max(frame,stroke(p,vec2(-.26,-.19),vec2(.041,-.19),aa));
    frame=max(frame,stroke(p,vec2(-.14,.097),vec2(.041,-.19),aa));
    frame=max(frame,stroke(p,vec2(.041,-.19),vec2(.192,.077),aa));
    frame=max(frame,stroke(p,vec2(-.14,.097),vec2(.192,.077),aa));
    frame=max(frame,stroke(p,vec2(.26,-.19),vec2(.15,.239),aa));
    frame=max(frame,stroke(p,vec2(.15,.239),vec2(.257,.239),aa));
    frame=max(frame,stroke(p,vec2(-.229,.128),vec2(-.079,.128),aa));
    float arrow=stroke(p,vec2(0.,.42),vec2(0.,.85),aa);
    arrow=max(arrow,stroke(p*vec2(sign(p.x),1.),vec2(.189,.619),vec2(.0,.86),aa));
    return max(max(wheels,frame),arrow);
  }
`
const pattern=`
  float s=vKrRoad.y,side=abs(vKrRoad.x);
  float aa=clamp(fwidth(vKrRoad.x),.001,.42);
  float dt=clamp(fwidth(s),.003,2.3);
  float grain=dot(diffuseColor.rgb,vec3(.338,.515,.147));
  float sediment=.5+.5*cos(.172*s+.141*side)*sin(.87*side-.025*s);
  vec3 warm=vec3(.807,.793,.678);
  float caustic=0.;
  vec3 lamp=vec3(0.);
  float coarse=clamp(.55+grain*2.6,.44,1.39);
  float wear=clamp(.61+grain*2.38,.49,1.);
  float wet=.21+.34*sediment;
  vec3 albedo;
  float depthRelief=0.;
  float metalKr=0.;
  float typeKr=mod(floor(vKrStyle.x+.5),8.);
  float lanesKr=floor(vKrStyle.x*.125);
  float pavedWalk=clamp(vKrStyle.y/255.,0.,1.);
  float vergeKr=floor(vKrStyle.z+.5);
  float surfaceKr=floor(vKrStyle.w+.5);
  float trailKr=step(.5,typeKr)*(1.-step(3.5,typeKr));
  float narrowKr=step(1.5,typeKr)*(1.-step(3.5,typeKr));
  #ifdef KR_BEDS
    // The inherited road plate supplies crack, replacement and grit channels.
    // Sample it at two incommensurate stations instead of a 64 m visible loop.
    float uKr=s+krSeed;
    float warp=1.87*sin(.0487*uKr)+.17*sin(.526*uKr);
    vec3 sealA=texture2D(krBinder,vec2(.5+vKrRoad.x/7.064,(uKr+warp)/64.)).rgb;
    vec3 sealB=texture2D(krBinder,vec2(.511-vKrRoad.x/7.333,(uKr*.713+21.3)/64.)).rgb;
    float grit=texture2D(krGrit,vMapUv.yx*vec2(.615,.811)).g;
    float moss=texture2D(krGrit,vMapUv.yx*.0831).g;
    float dry=clamp(moss*1.736+.59*sealB.b,.26,.89);
    coarse=clamp(.455+grain*3.52+grit*.42+.21*(sealA.b-.5),.392,1.42);
  #endif
  if(vKrType<.5){
    // City, river park, mountain pass, coast and open country.
    vec3 aggregate=krRegion<.5?vec3(.076,.102,.112):
      krRegion<1.5?vec3(.245,.092,.062):
      krRegion<2.5?vec3(.091,.096,.098):
      krRegion<3.5?vec3(.128,.158,.149):vec3(.105,.126,.127);
    if(typeKr==1.&&krRegion!=1.)aggregate=mix(aggregate,vec3(.184,.078,.051),.417+.393*sediment);
    if(typeKr==2.)aggregate=vec3(.224,.205,.158);
    if(typeKr==3.)aggregate=vec3(.166,.168,.151);
    if(typeKr>=4.)aggregate=vec3(.096,.108,.119);
    if(surfaceKr==1.)aggregate=mix(aggregate,vec3(.279,.261,.227),.71);
    if(surfaceKr>=2.)aggregate=mix(aggregate,vec3(.267,.219,.148),.79);
    bool journeyKr=krSection>.5&&krSection!=3.;
    if(journeyKr){
      aggregate=mix(aggregate,vec3(.098,.103,.105),.75);
      aggregate=mix(aggregate,vec3(.317,.079,.062),max(0.,vKrBank.w));
      aggregate=mix(aggregate,vec3(.355,.282,.187),max(0.,-vKrBank.w));
      // Painted envelope and bound aggregate margins retain room for
      // passing riders. Kerbs and the underlying road stay in place.
      float margin=smoothstep(2.66,2.75,side-.044*sediment)*pavedWalk;
      aggregate=mix(aggregate,vec3(.103,.118,.097),margin*.91);
    }else{
      float oxide=clamp(krLook.w+.069*sediment*step(.011,krLook.w)+max(vKrBank.w,0.),0.,1.);
      aggregate=mix(aggregate,vec3(.251,.091,.058),oxide);
      aggregate=mix(aggregate,vec3(.117,.163,.177),max(0.,-vKrBank.w));
    }
    float patina=.5+.36*sin(.0193*s)+.126*sin(.087*s);
    float slabKr=journeyKr&&vKrBank.w>.5?.23:.77;
    aggregate=mix(aggregate,vec3(.119,.135,.141),max(.12*patina,vKrRoad.w*slabKr));
    float rubber=1.-smoothstep(.02,.358,abs(side-1.578+.024*sin(.18*s)));
    float grime=clamp(.135*(1.-sediment)+.089*patina+.136*rubber,.0,.68);
    float edgeSway=.007*sin(.543*s)+.006*sin(.071*s);
    float line=band(side-3.185+edgeSway,.054,aa);
    float doubleLine=band(side-3.364+edgeSway,.023,aa);
    float divider=band(side,.049,aa)*band(mod(s+1.,6.)-3.,1.74,dt);
    float check=band(s-krStart,.395,dt)+band(s-krFinish,.395,dt);
    vec2 p=vec2((side-1.658)*.887,(mod(s+11.,48.)-24.)*.511*sign(vKrRoad.x));
    float symbol=0.;
    if(abs(p.y)<1.14&&abs(p.x)<.62)symbol=mark(p,max(aa,dt*.41))*(1.-smoothstep(.04,.39,dt));
    float checker=mod(floor((vKrRoad.x+3.48)/.39)+floor(s/.398+.5),2.);
    albedo=aggregate*coarse*(1.-grime);
    if(typeKr>0.&&krRegion!=1.){
      // Minor lanes and tracks have an unpainted shoulder; interurban
      // roads use a white edge and continuous amber centre markings.
      if(typeKr==1.){
        doubleLine=0.;
        line=band(side-2.932+edgeSway,.047,aa);
      }else if(typeKr<=3.){
        symbol*=typeKr==2.?.43:0.;
        line=0.;doubleLine=0.;
        divider*=typeKr==2.?.23:0.;
      }else{
        line=band(side-(typeKr==5.?3.051:3.186)+edgeSway,.066,aa);
        doubleLine=0.;
        divider=band(side-(lanesKr>2.?.111:0.),.052,aa);
        symbol=0.;
      }
    }
    if(krLook.x>.5){
      line=max(line,band(side-3.054,.053,aa));
      doubleLine=0.;
    }
    if(krLook.y>.5)divider=band(side,.048,aa)*mix(band(mod(s+1.,6.)-3.,1.52,dt),1.,krLook.y-1.);
    if(journeyKr){
      float stripeKr=smoothstep(128.,241.,vKrStyle.z);
      float gapKr=band(mod(s+1.,6.)-3.,1.49,dt)*(1.-smoothstep(.7,2.2,dt));
      divider=band(side,.045,aa)*mix(gapKr,1.,stripeKr)*smoothstep(0.,91.,vKrStyle.z);
      line=band(side-mix(3.123,2.604,pavedWalk)+edgeSway,.046,aa);
      line*=mix(1.,.21,pavedWalk);
      doubleLine=0.;
      symbol*=pavedWalk;
      if(vKrBank.x>.01){
        float plaza=smoothstep(1.,2.,vKrBank.x);
        float deck=min(1.,vKrBank.x)-plaza;
        float seamKr=band(mod(s,.22)-.11,.007,dt)*(1.-smoothstep(.03,.13,dt));
        float tile=max(band(mod(s,.93)-.465,.012,dt),band(mod(side,.93)-.465,.012,aa));
        vec3 planks=vec3(.245,.148,.093)*coarse*(1.-.68*seamKr);
        albedo=mix(albedo,planks,deck*.91);
        albedo=mix(albedo,vec3(.267,.242,.225)*(.69+.31*coarse)*(1.-.38*tile),plaza);
        line*=1.-plaza;
        depthRelief-=.004*deck*seamKr;
      }
      if(vKrBank.x<-.01){
        float shoulder=clamp(-1.-vKrBank.x,0.,1.);
        float rim=band(side-2.854,.55,aa)*shoulder;
        albedo=mix(albedo,vec3(.287,.062,.043)*coarse,.89*rim*wear);
        float blue=band(vKrRoad.x-2.56+edgeSway,.084,aa)*clamp(-vKrBank.x,0.,1.)*(1.-shoulder);
        albedo=mix(albedo,vec3(.033,.266,.475),blue*wear);
        line=mix(line,band(side-2.297,.051,aa),shoulder);
      }
    }
    float regionKr=floor(vKrPaint.w+.5);
    float banpo=max(band(s-krZebra,1.892,dt),vKrPaint.x);
    float zebra=banpo*band(mod(vKrRoad.x+4.,.768)-.384,.228,aa);
    float humps=vKrPaint.y*band(side,3.037,aa);
    float signStripe=band(mod(s+.647*vKrRoad.x,.947)-.4735,.222,aa+dt);
    vec2 bendKr=vec2(vKrRoad.x-1.59,vKrPaint.z*.432);
    float arrowKr=0.;
    if(abs(bendKr.x)<1.27&&abs(bendKr.y)<1.07){
      float arcKr=.792*pow(max(0.,bendKr.y+.19),2.);
      arrowKr=band(bendKr.x-arcKr,.109,aa)*band(bendKr.y+.146,.811,dt*.37);
      float headKr=stroke(bendKr,vec2(.62,.69),vec2(.578,.291),aa);
      arrowKr=max(arrowKr,max(headKr,stroke(bendKr,vec2(.62,.69),vec2(.19,.69),aa)));
    }
    if(regionKr==1.&&vKrRoad.x>0.)line*=band(mod(s+1.,3.5)-1.75,1.,dt);
    if(regionKr==2.)divider=band(side,.057,aa);
    if(regionKr==4.){
      float mergeKr=band(side-2.728,.427,aa);
      line=max(line,signStripe*mergeKr);
    }
    float slow=0.;
    #ifdef KR_POV
      float direction=sign(vKrRoad.x);
      vec2 activePair=s>krSlowAt.z-100.?krSlowAt.zw:krSlowAt.xy;
      float notice=s-mix(activePair.y,activePair.x,step(0.,direction));
      vec2 vPaint=vec2(.5+(side-1.613)*.383,.5+notice*direction*.316);
      if(abs(notice)<1.61&&abs(side-1.613)<1.285)
        slow=texture2D(krSlow,vPaint).r*(1.-smoothstep(.11,.37,dt));
    #endif
    divider*=1.-banpo;
    symbol*=1.-banpo;
    float joint=band(mod(s+.37,16.)-8.,.069,dt)*vKrRoad.w;
    float drain=band(side-3.303,.114,aa)*band(mod(s+5.,17.)-8.5,.359,dt);
    drain*=1.-smoothstep(.018,.127,dt);
    #ifdef KR_BEDS
      float age=(.27+.71*patina)*(krRegion==1.?.63:krRegion>1.5?1.03:.884);
      float seam=clamp(age*(sealA.r+.63*sealB.r),0.,1.);
      float fix=clamp(sealA.g*dry+.47*sealB.g,0.,1.);
      float fray=clamp(1.-12.*grain+.59*dry+.476*sealA.b,0.,1.);
      float gutter=smoothstep(2.897,3.443,side+.231*(moss-.174));
      albedo*=1.-fix*.359;
      albedo=mix(albedo,vec3(.032,.032,.037),.85*seam);
      albedo*=1.-.113*fray-.069*gutter;
      albedo+=vec3(.034,.024,.013)*gutter*sealB.b;
      wear*=clamp(1.-.44*fray-.33*fix-.296*seam,.29,1.);
      wet=clamp(.42*(1.-dry)-.14*seam+.14*fix+.115*rubber,.029,.56);
      depthRelief=.00147*sealA.b-.0019*seam+.00113*fix;
      ${roadWear}
      ${countrySeal}
    #endif
    if(trailKr>.5){
      float roughKr=smoothstep(2.19+narrowKr*.237,3.45,side+coarse*.076);
      albedo=mix(albedo,vec3(.184,.157,.119)*coarse,roughKr*(.342+.637*narrowKr));
      depthRelief+=.004*coarse*roughKr;
      wet*=.831-.537*roughKr;
    }
    if(surfaceKr>=2.){
      albedo*=.41+.572*coarse;
      wet*=.13;
    }
    // Route-specific paint on the existing road fragment, before markings
    // and wet highlights. Never cover the cycle glyph or edit the DEM.
    if(krSection>=21.&&krSection<=26.&&vKrBank.x==0.&&vKrRoad.w<.1){
      float guideSide=1.-smoothstep(1.19,1.23,abs(vKrRoad.x-1.727));
      float merge=band(mod(s+35.,107.)-49.,6.61,dt);
      float red=guideSide*merge*wear;
      albedo=mix(albedo,vec3(.272,.063,.039)*coarse,.87*red);
      float track=band(vKrRoad.x-2.947+edgeSway,.048,aa);
      albedo=mix(albedo,vec3(.061,.272,.503),track*wear);
    }
    float paint=min(1.,line+doubleLine+symbol+slow+zebra+arrowKr);
    if(regionKr==3.&&vKrRoad.x>0.)albedo=mix(albedo,vec3(.037,.217,.463),band(side-1.609,.919,aa)*band(bendKr.y,1.091,dt*.391));
    albedo=mix(albedo,warm,paint*wear);
    albedo=mix(albedo,mix(vec3(.866,.475,.042),warm,signStripe),wear*humps);
    depthRelief+=.0013*paint;
    vec3 centerPigment=krLook.y==1.?warm:vec3(.955,.599,.093);
    if(journeyKr)centerPigment=mix(warm,vec3(.885,.541,.083),smoothstep(128.,229.,vKrStyle.z));
    if(!journeyKr&&krLook.x>.5)albedo=mix(albedo,krLook.x>1.5?vec3(.983,.572,.103):vec3(.098,.362,.582),line*wear);
    albedo=mix(albedo,centerPigment,divider*wear);
    float shoulderKr=1.-smoothstep(.007,.315,abs(abs(side-1.612)-.662));
    float turnKr=smoothstep(.004,.029,abs(vKrBank.z));
    albedo*=1.-.113*turnKr*shoulderKr;
    #ifdef KR_BEDS
      float damp=smoothstep(.19,.273,.457*grit+.473*moss+.106*sealA.b+.039*shoulderKr);
      damp*=krLook.z;
      albedo*=1.-damp*.255;
      wet=clamp(wet+.681*damp,0.,.867);
      lamp+=vec3(.033,.048,.063)*damp*(.58+.61*sealB.b);
    #endif
    albedo=mix(albedo,mix(vec3(.047,.058,.059),warm,checker),clamp(check,0.,1.)*wear);
    albedo*=.68+.32*smoothstep(.012,.31,3.48-side);
    float slot=band(fract(s*17.3)-.5,.219,dt*11.);
    albedo=mix(albedo,vec3(.072,.086,.091)*(.93-.868*slot),drain);
    albedo=mix(albedo,vec3(.087,.084,.071)*(.97-.78*band(mod(s+.37,16.)-8.,.021,dt)),joint);
    metalKr=.69*max(joint,drain);
    depthRelief-=.005*joint+.009*drain*slot;
    wet*=.83-.23*vKrRoad.w-.22*paint;
    vec2 bulb=vec2(side-2.07,mod(s+14.,28.)-14.);
    caustic=exp(-dot(bulb,bulb)*.077)*krDusk*krDusk*.37;
  }else if(vKrType<1.5){
    ${walkway}
  }else if(vKrType<2.5){
    ${kerb}
  }else{
    ${verge}
  }
  ${southBed}
  float tunnel=vKrRoad.z;
  float glow=exp(-pow(abs(mod(s+6.,12.)-6.)*.35,2.));
  lamp+=vec3(.699,.476,.226)*.136*caustic;
  vec3 boreLight=krSection==22.?vec3(.51,.228,.252):vec3(.699,.476,.226);
  lamp+=boreLight*(.156*tunnel*(.34+.64*glow));
  // Distinct dry shade and pools of reflected light under each measured
  // crossing. Both edges are oblique on the Cheongdam double-deck span.
  float halfSpan=abs(vKrSpan.y);
  float inSpan=step(.02,halfSpan);
  float underKr=1.-smoothstep(-1.91,3.71,abs(vKrSpan.x)-halfSpan);
  float castShift=clamp(dot(vKrSpan.zw,krSun.xz)/max(.27,krSun.y),-39.,39.);
  float selfKr=1.-smoothstep(-1.37,3.27,abs(vKrSpan.x+castShift)-halfSpan);
  vec2 fixture=vec2(side-2.18,mod(s+5.5,11.)-5.5);
  float spillKr=exp(-dot(fixture,fixture)*.072)*underKr*inSpan;
  lamp+=mix(vec3(.91,.666,.336),vec3(.579,.745,.89),step(.0,vKrSpan.y))*spillKr*.086;
  float shadeKr=max(.273*vKrBank.y,inSpan*min(.389,.237*underKr+.214*selfKr));
  shadeKr=max(shadeKr,groundShadowKr()*mix(.29,.53,smoothstep(16.,53.,length(vViewPosition))));
  float projected=(s-krAnchor)/448.;
  float veil=texture2D(krShadow,vec2(.5+vKrRoad.x/21.,projected)).r;
  veil*=smoothstep(0.,.039,projected)*(1.-smoothstep(.947,1.,projected));
  float depthKm=length(vViewPosition);
  float glancing=1.-clamp(abs(normalize(vViewPosition).z)*.96,.0,1.);
  float ramble=veil*(.27+.25*smoothstep(19.,57.,depthKm));
  #ifdef KR_BEDS
    ramble*=.74+.52*sealB.b;
  #endif
  shadeKr=1.-(1.-shadeKr)*(1.-ramble);
  // Store only the rain film in the spare HDR channel. A short screen
  // reflection ray can reuse the existing city puddle resolve. The BRDF
  // and sky reflection also work on ordinary 8-bit mobile targets.
  float filmKr=0.;
  if(krWetRoad>.001){
    float openKr=(1.-.88*underKr*inSpan)*(1.-tunnel);
    float patchKr=sin(s*.592+vKrRoad.x*2.8)+.48*sin(s*1.3-vKrRoad.x*.71);
    float flowKr=clamp(.46+.49*wet+.109*patchKr-.14*grain,0.,1.);
    filmKr=krWetRoad*(.14+.86*openKr)*flowKr;
    wet=mix(wet,.99,filmKr);
    albedo*=1.-.47*filmKr;
    // Expanding, lens-filtered impacts in the deepest patches. World
    // space P and independent cell phases avoid dragging marks with a wheel.
    vec2 Pkr=vKrRoad.xy*2.97;
    vec2 Pid=floor(Pkr);
    float hkr=fract(52.982*fract(dot(Pid,vec2(.06711,.005838))));
    float lifetime=fract(hkr*14.317+krRainClock*(1.47+.92*hkr));
    vec2 deltaKr=fract(Pkr)-.5+.27*(vec2(hkr,fract(hkr*17.91))-.5);
    float ringKr=1.-smoothstep(.012,.061+min(.3,aa+dt),abs(length(deltaKr)-.31*lifetime));
    float rippleKr=ringKr*(1.-lifetime)*smoothstep(.48,.79,flowKr)*(1.-smoothstep(.03,.15,aa+dt));
    depthRelief+=.00094*rippleKr*filmKr;
    lamp+=filmKr*vec3(.157,.201,.263)*(.68*rippleKr+.24*glancing);
  }
  diffuseColor.rgb=albedo*(1.-.26*wet)*(1.-.684*tunnel)*(1.-shadeKr);
  vec3 ambientKr=mix(vec3(.028,.049,.075),vec3(.067,.05,.03),krDusk);
  lamp+=ambientKr*(.21+.42*shadeKr+.274*glancing)*smoothstep(4.,65.,depthKm)*(1.-tunnel);
  ${southShade}
`
function surfacing(ctx){
  const {art,urban,climb,coast,han,route}=ctx
  const map=art?.pavement
  const beds=!!(map&&art.paving&&art.dirt)
  const slow=ctx.slow=ctx.river.slowMap()
  const wayside=ctx.land&&beds?art.wayside:null
  const mat=new T.MeshStandardMaterial({map:map??null,normalMap:wayside?.pebbles??art?.normal??null,roughness:.813,
    normalScale:new T.Vector2(.218,.218),side:T.DoubleSide})
  mat.customProgramCacheKey=()=>beds?'kr-paved-detail':map?'kr-paved':'kr-paved-mock'
  if(wayside){
    mat.defines.KR_LAND=''
    mat.normalScale.setScalar(.324)
  }
  if(beds)mat.defines.KR_BEDS=''
  if(slow)mat.defines.KR_POV=''
  mat.onBeforeCompile=shader=>{
    if(wayside){
      shader.uniforms.waySeal={value:wayside.gravel}
      shader.uniforms.krLitter={value:wayside.litter}
      shader.uniforms.krPatina={value:ctx.land.patina}
      shader.vertexShader='attribute vec4 krLand; varying vec4 vKrLand;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\nvKrLand=krLand;')
    }
    shader.uniforms.krDusk=ctx.finishes.uniforms.krDusk
    shader.uniforms.krWetRoad=ctx.finishes.uniforms.krWetRoad
    shader.uniforms.krRainClock=ctx.clock
    shader.uniforms.krSun=ctx.finishes.uniforms.krSun
    groundShader(shader,ctx)
    shader.uniforms.krZebra={value:ctx.river.zebra}
    shader.uniforms.krShadow=ctx.penumbra.texture
    shader.uniforms.krAnchor=ctx.penumbra.band
    if(slow){
      shader.uniforms.krSlow={value:slow}
      shader.uniforms.krSouth={value:seongsuStation(ctx.route)}
      const olympic=ctx.river.olympic
      shader.uniforms.krSlowAt={value:new T.Vector4(ctx.river.slow,ctx.river.caution,
        olympic?olympic.start-29:8e4,olympic?olympic.finish+26:9e4)}
    }
    shader.uniforms.krSeed={value:wearingOrigin(route)}
    shader.uniforms.krLook={value:new T.Vector4(...routeLook(ctx))}
    if(beds){
      shader.uniforms.krBinder={value:art.paving}
      shader.uniforms.krGrit={value:art.dirt}
      shader.uniforms.krLedge={value:art.rock??art.dirt}
      shader.uniforms.krSward={value:art.grass??art.dirt}
    }
    shader.uniforms.krRegion={value:urban?0:han?1:climb?2:coast?3:4}
    const part=ctx.region==='cross'?ctx.doc.info.n:0
    shader.uniforms.krSection={value:part}
    shader.uniforms.krStart={value:part>1?-1e4:ctx.timing[0]}
    shader.uniforms.krFinish={value:part&&part<27?-1e4:ctx.timing[1]}
    shader.vertexShader='attribute vec4 krStyle;varying vec4 vKrStyle;attribute vec4 krPaint;varying vec4 vKrPaint;attribute vec4 krBank;varying vec4 vKrBank;attribute vec4 krRoad;attribute vec4 krSpan;attribute float krType;varying vec4 vKrSpan;varying vec4 vKrRoad;varying float vKrType;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvKrRoad=krRoad;vKrType=krType;vKrSpan=krSpan;vKrBank=krBank;vKrPaint=krPaint;vKrStyle=krStyle;')
    shader.fragmentShader='uniform float krStart,krFinish;\n'+preamble+shader.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n'+(map?'':'diffuseColor.rgb=vec3(.163);')+pattern)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.843,.291,wet)-.11*metalKr;')
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=metalKr;')
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 krDPdx=dFdx(-vViewPosition),krDPdy=dFdy(-vViewPosition);
        vec3 kX=cross(krDPdy,normal),kY=cross(normal,krDPdx);
        float areaKr=dot(krDPdx,kX);
        vec3 displacementKr=sign(areaKr)*(kX*dFdx(depthRelief)+kY*dFdy(depthRelief))/max(abs(areaKr),.00000001);
        normal=normalize(normal-displacementKr*inversesqrt(1.+7.1*dot(displacementKr,displacementKr)));
      `)
      .replace('#include <opaque_fragment>','outgoingLight+=lamp;\n#include <opaque_fragment>\nif(filmKr>.025)gl_FragColor.a=-filmKr;')
  }
  return mat
}
const negative=[[-3.48,0],[-1.7,0],[0,0],[1.7,0],[3.48,0]]
function section(r,bridge,sign,lip,flush,shore){
  const max=Math.max(7.12,Math.min(17.6,.838/Math.max(.0001,Math.abs(r.curvature))))
  const verge=bridge?7.031:lip&&sign<0?Math.min(lip,max):max
  const height=footLevel(r,sign)
  const curb=1-flush
  const bank=shore&&!bridge?shore.at(r.s,sign):null
  const face=bank?.edge>0?skirt(bank,verge):
    [[7.03,0],[verge,bridge?-.11:-.32],[verge,bridge?-1.26:-5.62]]
  if(shore&&face.length===3)face.splice(1,0,[mix(7.03,verge,.41),face[1][1]*.41])
  return [
    [2,[[3.48,0],[3.48+.006*flush,height-.018*curb],[3.502,height+.005*curb],[3.73,height+.005*curb]]],
    [1,[[3.73,height],[4.95,height],[6.73,height]]],
    [2,[[6.73,height],[7.008,height],[7.03-.006*flush,height-.019*curb],[7.03,0]]],
    [3,face]
  ].map(([kind,row])=>[kind,row.map(([x,y])=>[x*sign,y])])
}
function ribbon(ctx,from,to,high){
  const {route,index}=ctx
  const p=[],uv=[],axis=[],tri=[],type=[],passage=[],bank=[],paint=[],style=[]
  const habitat=ctx.land?[]:null
  let weights
  const strip=(rows,kind,r,cover,bridge,offset,c,lip,extra,markings,roadside,accent,finish)=>{
    const path=kind===0&&finish
    const size=rows.length
    for(const [i,[x,h]] of rows.entries()){
      const j=p.length/3
      const [px,py,pz]=at(r,x,h)
      p.push(px,py,pz)
      if(habitat){
        if(kind===3){
          const bank=bridge?null:ctx.shore?.at(r.s,x<0?-1:1)
          habitat.push(-h,bank?.end??0,Number(ctx.region==='jeju'),bank?.edge??0)
        }else habitat.push(...weights)
      }
      const coastalDeck=ctx.region==='gangwon'&&['sea','sand'].includes(x<0?roadside.left:roadside.right)
      // On road faces only, the otherwise unused walkway channels carry
      // continuous paint controls. No extra texture, pass or attribute.
      bank.push(path?path.detail:lip&&x<0||coastalDeck?1:0,extra,r.curvature,path?path.colour:accent)
      if(kind===2)paint.push(h,0,0,0)
      else paint.push(...markings)
      const walk=Math.max(0,Math.min(255,Math.round((footLevel(r,x)-.032)/.113*255)))
      style.push(roadside.kind,path?path.width:walk,path?path.centre:roadside.cover[x<0?0:1],roadside.surface)
      if(c){
        const span=(px-c.x)*c.nx+(pz-c.z)*c.nz
        const delta=c.top-py
        const faded=r.s<c.start-89||r.s>c.finish+89
        passage.push(span,faded?0:c.warm?-c.half:c.half,delta*c.nx,delta*c.nz)
      }else passage.push(200,0,0,0)
      uv.push((x+(kind===2?Math.sign(x)*h:.037*h))*.332,r.s*.289)
      axis.push(x,r.s,cover,bridge)
      type.push(kind)
      if(r.s>from&&i){
        const a=j-offset-1,b=j-offset,c=j,d=j-1
        if(x<rows[i-1][0])tri.push(a,d,c,a,c,b)
        else tri.push(a,b,c,a,c,d)
      }
    }
    return size
  }
  let stride=0
  const steps=Math.ceil((to-from)*(high?2:1))
  for(let j=0;j<=steps;j++){
    const s=from+(to-from)*j/steps
    const r=extend(route,s)
    const c=underBridge(ctx.primary,s,99)
    const extra=shadeAt(ctx.corridor.extra,s)
    const lip=ctx.river.lip(s)
    const markings=ctx.street.paint(s,ctx.river.paint(s))
    const roadside=ctx.roadside.read(s)
    const cover=r.cover??0
    const support=index.on('bridge',s)
    const finish=crossFinish(ctx,s,support,cover)
    const accent=finish?0:finishColour(ctx,r)
    const bridge=cover||support?1:0
    if(habitat)weights=roadMix(ctx,r,roadside,bridge)
    const flush=pavementWeight(route,s)
    const body=[[0,negative],...section(r,bridge,-1,lip,flush,ctx.shore),...section(r,bridge,1,lip,flush,ctx.shore)]
    if(!stride)stride=body.reduce((a,row)=>a+row[1].length,0)
    for(const [kind,rows] of body)strip(rows,kind,r,cover,bridge,stride,c,lip,extra,markings,roadside,accent,finish)
  }
  const g=new T.BufferGeometry()
  if(habitat)g.setAttribute('krLand',new T.Float32BufferAttribute(habitat,4))
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('krRoad',new T.Float32BufferAttribute(axis,4))
  g.setAttribute('krType',new T.Float32BufferAttribute(type,1))
  g.setAttribute('krSpan',new T.Float32BufferAttribute(passage,4))
  g.setAttribute('krBank',new T.Float32BufferAttribute(bank,4))
  g.setAttribute('krPaint',new T.Float32BufferAttribute(paint,4))
  g.setAttribute('krStyle',new T.Uint8BufferAttribute(style,4))
  g.setIndex(tri)
  g.computeVertexNormals()
  const m=new T.Mesh(g,ctx.paving)
  m.name='Korea • wheel strip '+from
  m.receiveShadow=true
  return m
}

function gallery(ctx,from,to){
  const geom=new T.BufferGeometry(),points=[],colors=[],indexes=[]
  const shell=[[-7.18,0],[-7.18,3.4],[-6.76,4.92],[-5.52,6.04],[-3.19,6.76],[0,7.01],
    [3.19,6.76],[5.52,6.04],[6.76,4.92],[7.18,3.4],[7.18,0]]
  // The pale ceramic wall and its uninterrupted green guide stripe are
  // part of the lining. Vertex rows avoid extra draws or coplanar panels.
  const dodong=ctx.region==='cross'&&ctx.doc.info.n===22
  if(dodong)shell.splice(-1,0,[7.18,2.46],[7.18,2.44,1],[7.18,1.91,1],[7.18,1.89])
  const n=shell.length
  const span=Math.ceil((to-from)*.5)
  for(let i=0;i<=span;i++){
    const r=extend(ctx.route,from+(to-from)*i/span)
    const bulb=.083+.057*Math.abs(Math.cos(r.s/12*Math.PI))**8
    for(const [j,[x,h]] of shell.entries()){
      const k=points.length/3
      points.push(...at(r,x,h))
      if(dodong){
        const l=bulb*(.76+.53*Math.max(0,1-h/5))
        if(shell[j][2])colors.push(l*.081,l*.518,l*.321)
        else colors.push(l*.874,l*.886,l*.918)
      }else colors.push(bulb*1.18,bulb*1.047,bulb*.931)
      if(i&&j)indexes.push(k-n-1,k-n,k,k-n-1,k,k-1)
    }
  }
  geom.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geom.setIndex(indexes)
  const m=new T.Mesh(geom,ctx.tunnel)
  m.name='Korea • tunnel lining'
  return m
}

export class Paving{
  constructor(root,ctx){
    this.root=root
    this.ctx=ctx
    this.chunks=new Map()
    if(ctx.land){
      ctx.cuts=new Cuttings(ctx)
      this.batches=new RoadBatches(root)
    }
    if(ctx.land&&!ctx.urban&&!ctx.han&&!ctx.climb)ctx.shore=new Littoral(ctx)
    ctx.paving=surfacing(ctx)
    ctx.tunnel=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  }
  *build(i,high,page){
    const ctx=this.ctx
    const from=i===0?-68:i*96
    const to=(i+1)*96>ctx.route.length?ctx.route.length+72:(i+1)*96
    page.add(ribbon(ctx,from,to,high))
    yield
    if(ctx.cuts)yield* ctx.cuts.build(page,from,to,high)
    for(const [kind,a,b] of ctx.spans)if(kind==='tunnel'&&b>from&&a<to){
      page.add(gallery(ctx,Math.max(a,from),Math.min(b,to)))
    }
  }
  next(s,i,high){
    // Each call performs at most one slice. Keep unfinished pages out of
    // the scene. A jump may bypass this path and build on demand.
    const tick=Math.floor(s)
    if(this.tick===tick||tick%13===0||tick%36===0||tick%96<14||this.staged?.ready)return
    this.tick=tick
    if(i*96>this.ctx.route.length)return
    if(!this.staged){
      const page=new T.Group()
      this.staged={page,i,high,work:this.build(i,high,page)}
    }
    this.staged.ready=this.staged.work.next().done
  }
  unstage(){
    if(!this.staged)return
    const {page,i,work}=this.staged
    work.return()
    this.drop(i,page)
    this.staged=null
  }
  update(s,high){
    const here=Math.floor(s/96),k=here+'|'+Number(high)
    if(this.key===k){
      if(this.ctx.cuts)this.next(s,here+(high?7:5),high)
      return
    }
    this.key=k
    const ctx=this.ctx
    if(this.high!==high){
      this.unstage()
      for(const [i,group] of this.chunks)this.drop(i,group)
      this.high=high
    }
    const low=Math.max(0,here-(high?3:2)),upper=Math.min(Math.floor(ctx.route.length/96),here+(high?6:4))
    if(this.staged&&(this.staged.i<low||this.staged.i>upper))this.unstage()
    for(const [i,group] of this.chunks)if(i<low||i>upper)this.drop(i,group)
    for(let i=low;i<=upper;i++){
      if(this.chunks.has(i))continue
      const staged=this.staged?.i===i?this.staged:null
      const section=staged?.page??new T.Group()
      if(!staged?.ready){
        const work=staged?.work??this.build(i,high,section)
        while(!work.next().done){ /* initial load, quality change or seek */ }
      }
      if(staged)this.staged=null
      this.batches?.add(i,section)
      this.root.add(section)
      this.chunks.set(i,section)
    }
  }
  drop(i,group){
    if(this.chunks.has(i))this.batches?.drop(i)
    this.ctx.shore?.drop(i*96-4,i*96+100)
    this.ctx.cuts?.drop(i*96-8,i*96+104)
    group.removeFromParent()
    for(const o of group.children)o.geometry.dispose()
    this.chunks.delete(i)
  }
  dispose(){
    this.unstage()
    for(const [i,group] of this.chunks)this.drop(i,group)
    this.ctx.shore?.nodes.clear()
    this.ctx.cuts?.dispose()
    this.ctx.paving.dispose()
    this.ctx.slow?.dispose()
    this.ctx.tunnel.dispose()
  }
}

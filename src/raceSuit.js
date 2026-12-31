import * as T from 'three'
import {paint} from './models.js'
import {kits,tones,shortDyes,hem} from './fit.js'
import {contourPattern,contourDye,contourMotion} from './contour.js'
import {hardPattern,hardDye} from './hardtop.js'
import {limbSurface} from './limbLight.js'
import {portraitKey} from './portraitKey.js'
import {skinTile,dermis} from './dermis.js'
import {Support,pedalTone} from './exertion.js'
import {studyFor} from './openStudio/look.js'
import {StudioResponse} from './openStudio/silhouette.js'
import {surfaces} from './riderData.js'
import {smooth,TAU,sin} from './route.js'

let type
const clips=new Map()
export function label(){
  if(type)return type
  const c=document.createElement('canvas')
  c.width=512;c.height=128
  const ctx=c.getContext('2d')
  ctx.fillStyle='white'
  ctx.font='italic 900 113px "Arial Black", Arial, sans-serif'
  ctx.textAlign='center'
  ctx.fillText('PELAGIC',256,105,495)
  type=new T.CanvasTexture(c)
  type.anisotropy=4
  return type
}

// A 32 × 21 periodic cloth patch for each of 32 phases. Hardware
// interpolation covers both spatial axes. Interpolate phase in the vertex
// shader, then let skinning carry each fold through the shoulder or waist.
function displacement(profile){
  const clip=profile.model+(['duo','hardtop','contour'].includes(profile.outfit)?'.crop':['tank','noir'].includes(profile.outfit)?'.tank':'.jersey')
  if(!clips.has(clip)){
    const raw=surfaces[clip]
    const input=Uint16Array.from(raw,v=>T.DataUtils.toHalfFloat(v*.001))
    const texture=new T.DataTexture(input,32,21*32,T.RedFormat,T.HalfFloatType)
    texture.wrapS=T.RepeatWrapping
    texture.magFilter=texture.minFilter=T.LinearFilter
    texture.needsUpdate=true
    clips.set(clip,texture)
  }
  return clips.get(clip)
}

const bind=`varying vec3 patternPoint;
varying vec4 cover;
varying vec2 drapeData;
uniform float outerLayer;
uniform float shortKit;
uniform float tankKit;
uniform float cityKit;
uniform float hardKit;
uniform float contourKit;
uniform float divided;
float foldEdge(vec3 p){
  float outer=smoothstep(.054,.187,abs(p.x));
  return p.y+.053+.091*outer-.014*smoothstep(.0,.063,p.z);
}
uniform vec4 loadPose;
varying float stretch;
varying vec3 fabricFlow;
uniform vec2 physiology;
`

const transfer=`
attribute vec3 cutPoint;
attribute vec4 zones;
attribute vec4 action;
attribute vec4 living;
uniform vec4 positive;
uniform vec4 negative;
uniform vec3 support;
#ifdef YUNA_STUDIO
uniform vec4 studioNodes[2];
#endif
attribute vec2 fabric;
uniform sampler2D ripple;
uniform vec4 clockFold;
float sampleWind(float phase,vec2 uv){
  float n=mod(phase,32.);
  vec2 a=vec2(uv.x,(floor(n)+uv.y)*.03125);
  vec2 b=vec2(uv.x,(mod(floor(n)+1.,32.)+uv.y)*.03125);
  return mix(texture2D(ripple,a).r,texture2D(ripple,b).r,fract(n));
}
`
const shrink=`
  patternPoint=cutPoint;
  cover=zones;
  drapeData=fabric;
  float y=position.y;
  fabricFlow=living.yzw;
  if(physiology.x>.5){
    // Contact, skin and fibre displacements are already in position.
    // Carry their height through to the screen-space normal gradient.
    stretch=living.x;
  }else{
    vec4 effort=mix(negative,positive,step(0.,position.x));
    stretch=dot(action*effort,vec4(.0056,.0045,.0049,.0036));
    ${contourMotion}
    transformed+=normal*stretch;
  }
  if(divided>.5&&zones.x<.3){
    float d=foldEdge(cutPoint);
    float flap=smoothstep(-.012,.013,d)*(1.-smoothstep(.0,.1,position.y));
    transformed+=normal*flap*(.0025+.007*exp(-abs(d)*15.));
  }
  if(outerLayer>.5){
    // The 3–9 mm lining stops before the collar, fingers and shoes.
    // Bias relief towards the windward side of the elbow and knee.
    float armBias=smoothstep(.05,.7,zones.x);
    float limb=mix(-cutPoint.y,fabric.x,armBias);
    float sealed=mix(smoothstep(-.893,-.768,cutPoint.y)*(1.-smoothstep(.505,.555,cutPoint.y)),
                     1.-smoothstep(.47,.544,fabric.x),armBias);
    float guard=smoothstep(.055,.23,limb)*(1.-smoothstep(.39,.46,limb));
    float crease=sin(109.*limb+cutPoint.z*43.+2.*sin(22.*cutPoint.x-19.*limb));
    float insulation=(.0014+.0024*outerLayer)+.0016*guard;
    transformed+=normal*sealed*(insulation+.00086*crease*(.27+guard));
  }
  float highNeck=1.-shortKit-tankKit;
  float seamLine=.532+.012*smoothstep(.003,.058,abs(cutPoint.x))+.007*smoothstep(-.011,.048,cutPoint.z)+.044*smoothstep(.054,.081,abs(cutPoint.x));
  float welt=highNeck*smoothstep(.489,.523,cutPoint.y)*(1.-smoothstep(-.006,.003,cutPoint.y-seamLine));
  transformed+=normal*welt*(.00184+outerLayer*.00043);
  float ribcage=(1.-smoothstep(.05,.68,zones.x))*smoothstep(.219,.363,y)*(1.-smoothstep(.382,.489,y));
  float forward=smoothstep(.011,.09,-position.z);
  float tether=ribcage*forward;
  transformed.xy+=tether*support.xy;
  transformed.z-=ribcage*(support.z*(forward+.38)-.49*support.y*forward);
  #ifdef YUNA_STUDIO
    // Smoothly blend left and right upper, middle and lower modes. Apply
    // only one displacement to the common continuous body/kit surface.
    float sy0=cutPoint.y;
    float sx0=abs(cutPoint.x);
    float zone=(1.-smoothstep(.04,.5,zones.x))*smoothstep(.032,.101,-cutPoint.z)
      *smoothstep(.270,.320,sy0)*(1.-smoothstep(.427,.502,sy0))*(1.-smoothstep(.128,.186,sx0));
    if(zone>0.){
      float hi=.94*smoothstep(.351,.427,sy0),lo=.90*(1.-smoothstep(.291,.364,sy0));
      vec3 modes=mix(studioNodes[0].xyz,vec3(studioNodes[0].w,studioNodes[1].xy),.5+.5*tanh(40.*cutPoint.x));
      float level=dot(modes,vec3(hi,1.-hi-lo,lo));
      vec2 shapeUV=vec2(((sx0>=.026?sx0:.013+sx0*sx0/.052)-.063)/.080,(sy0-.355)/.090);
      float weight=zone*exp(-shapeUV.y*shapeUV.y)*(.43+.57*exp(-shapeUV.x*shapeUV.x));
      float lag=studioNodes[1].z-.5*(studioNodes[0].y+studioNodes[1].x);
      float fold=zone*exp(-pow(abs((sy0-.391)/.040),2.))*lag;
      transformed.x+=weight*studioNodes[1].w;
      transformed.y+=weight*level+.31*fold;
      transformed.z+=weight*level*.31+.16*fold;
      stretch+=.16*fold;
    }
  #endif
  float freedom=(1.-smoothstep(.05,.65,zones.x))*smoothstep(.12,.19,y)*(1.-smoothstep(.397,.482,y));
  freedom*=mix(1.,.817*smoothstep(.266,.289,y),shortKit);
  if(freedom>0.){
    float row=mix((y-.119)/.363,(y-.256)/.215,shortKit);
    vec2 uv=vec2(atan(position.x,position.z)/6.2831853+.015625,(clamp(row,0.,1.)*20.+.5)/21.);
    float w=mix(sampleWind(clockFold.x,uv),sampleWind(clockFold.y,uv),clockFold.z);
    transformed+=normal*.001*w*freedom*clockFold.w*(1.-.43*physiology.x);
    drapeData.y*=1.+freedom*.025*w;
  }
`

// Distances and panel lines are measured in the unposed bind mesh, so a
// strap crossing the shoulder can bend without sliding over the shoulder.
const panels=`
uniform vec3 inkMain;
uniform vec3 inkDark;
uniform vec3 inkFlash;
uniform vec3 inkPrint;
uniform float kitMark;
uniform vec3 shortDye;
uniform float legEdge;
uniform float matchTop;
uniform float proofMode;
uniform vec3 skinDye;
uniform float pendant;
uniform sampler2D typeMark;
float fleck(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.0973,.11369));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z)-.5;
}
float yarn(vec2 p){
  vec2 g=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(fleck(g),fleck(g+vec2(1.,0.)),f.x),
    mix(fleck(g+vec2(0.,1.)),fleck(g+vec2(1.,1.)),f.x),f.y);
}
float edgeAA(float d){
  float e=max(.00037,fwidth(d)*.64);
  return smoothstep(-e,e,d);
}
float piping(float d,float r){
  return edgeAA(r-abs(d));
}
float printName(vec2 uv){
  float inside=step(0.,uv.x)*step(0.,uv.y)*step(uv.x,1.)*step(uv.y,1.);
  return texture2D(typeMark,clamp(uv,0.,1.)).a*inside;
}
`

const dye=`
  float x=patternPoint.x,ax=abs(x),y=patternPoint.y,z=patternPoint.z;
  float backPanel=smoothstep(-.011,.048,z);
  float arm=smoothstep(.18,.82,cover.x);
  float sleeve=drapeData.x;
  float bandHeight=.264-.008*smoothstep(.02,.146,ax);
  float strapWidth=mix(.137,.044,backPanel);
  float yCurve=smoothstep(.306,.452,y);
  float armhole=mix(.188,strapWidth,yCurve)+.099*backPanel*smoothstep(.425,.555,y);
  float scoop=mix(.414,.402,tankKit)+.191*pow(min(1.,ax/.118),2.24);
  float raceY=.497+.103*smoothstep(.008,.11,ax);
  float collar=mix(scoop,raceY,backPanel);
  float outerEdge=min(armhole-ax,.117-.285*cover.x);
  float binding=min(collar-y,outerEdge);
  float baseSeam=.071-.009*backPanel+.012*smoothstep(.018,.175,ax);
  float racer=min(binding,y-mix(bandHeight,baseSeam,tankKit));
  float sleeveEdge=.186-sleeve;
  // Both ends of the folded collar stay below the 552–558 mm neck
  // ring. A raised side used to hit the edge of the body cut outright.
  float neck=.532+.012*smoothstep(.003,.058,ax)+.007*backPanel+.044*smoothstep(.054,.081,ax);
  float zipFit=min(y-.069,min(neck-y,mix(.21,sleeveEdge,smoothstep(.03,.49,cover.x))));
  float topEdge=mix(zipFit,racer,shortKit+tankKit);
  if(cityKit>.5){
    float collarY=mix(.39,.366,backPanel)+.027*smoothstep(.018,.107,ax);
    float trimX=.112-.023*smoothstep(.408,.518,y);
    float neckLine=collarY-y;
    float outer=min(.181-.066*smoothstep(.37,.415,y)-ax,.143-.37*cover.x);
    float strap=.0068-abs(ax-trimX);
    topEdge=min(y-.075,min(max(neckLine,strap),outer));
  }
  ${hardPattern}
  ${contourPattern}
  if(outerLayer>.5){
    // From the clavicle to the wrist. Follow the sleeve (not bind Y)
    // so that the underarm never cuts a hole in the jacket.
    float jacket=min(y-.046,neck-y);
    topEdge=mix(jacket,.538-sleeve,arm);
  }
  float topMask=edgeAA(topEdge);
  float waist=mix(.104,.081,shortKit)+.022*backPanel+.026*smoothstep(.018,.165,ax);
  if(hardKit>.5)waist=.125+.017*backPanel+.012*smoothstep(.021,.14,ax);
  float hem=outerLayer>.5?-.831:legEdge+.014*smoothstep(.082,.181,ax);
  float bottomEdge=min(y-hem,waist-y);
  float lowMask=edgeAA(bottomEdge)*(1.-smoothstep(.19,.74,cover.x));
  if(proofMode>1.5&&max(topMask,lowMask)<.5)discard;
  float sockEdge=mix(-.69,-.808,cityKit+.55*hardKit)-y;
  if(outerLayer>.5)sockEdge=-.804-y;
  float shins=edgeAA(sockEdge);
  float cuffs=(1.-tankKit-hardKit)*edgeAA(sleeve-.461)*smoothstep(.6,.91,cover.x)*(1.-smoothstep(.49,.94,cover.w));
  float rain=1.-shortKit-tankKit;

  vec3 navy=vec3(.010,.017,.032);
  vec3 shorts=mix(shortDye,mix(navy,inkDark,.14+.16*shortKit),matchTop);
  float sideSeam=ax-.138-.022*sin(16.*y-.3);
  vec3 facing=mix(shortDye*.51,mix(navy,inkMain,.24),matchTop);
  shorts=mix(shorts,facing,.82*edgeAA(sideSeam));
  shorts*=1.-.38*piping(sideSeam,.002);
  shorts=mix(shorts,mix(inkDark,navy,.656),piping(y-hem-.014,.014));
  shorts=mix(shorts,inkFlash,piping(y-hem-.018,.0021));
  float belt=waist-y;
  shorts=mix(shorts,mix(navy,inkDark,.58),edgeAA(.032-belt));
  shorts=mix(shorts,inkMain,piping(belt-.026,.002));
  shorts=mix(shorts,inkFlash,edgeAA(.004-belt));
  float mark=printName(vec2(.5+x/.084,.5+(y-.083)/.019))*backPanel;
  if(proofMode<.5)shorts=mix(shorts,inkPrint,mark*.94);

  vec3 cloth=mix(inkDark,inkMain,.32+.68*smoothstep(.268,.388,y));
  float spine=ax-.129+.064*sin((y-.176)*9.);
  cloth=mix(cloth,mix(inkMain,inkDark,.71),edgeAA(spine));
  cloth=mix(cloth,inkFlash,.76*piping(spine,.0021)*smoothstep(.23,.349,y));
  float band=shortKit*edgeAA(.029-y+bandHeight);
  cloth=mix(cloth,inkDark,band);
  cloth=mix(cloth,inkFlash,piping(y-bandHeight-.026,.0023)*shortKit);
  float trim=1.-edgeAA(topEdge-.005);
  cloth=mix(cloth,mix(inkDark,inkMain,.33),trim);
  cloth=mix(cloth,inkFlash,piping(topEdge-.003,.00088));
  cloth=mix(cloth,inkDark,rain*arm*edgeAA(.041-sleeveEdge));
  cloth=mix(cloth,inkFlash,rain*arm*piping(sleeveEdge-.031,.004));
  cloth=mix(cloth,navy,piping(x,.0031)*(1.-backPanel)*rain);
  // A pair of offset ice-blue lines follows the shoulder yoke, then
  // rises over the side panels. Leave the rear print and pocket clear.
  if(kitMark>1.5&&rain>.5){
    // Two rising bands share the same line across both jersey cuts.
    float ribbon=y+.35*x-.245+.019*sin(17.*x-1.05);
    float inset=edgeAA(.029-abs(ribbon));
    cloth=mix(cloth,inkDark,.87*edgeAA(-ribbon-.048));
    cloth=mix(cloth,inkFlash,inset);
    cloth=mix(cloth,inkPrint,piping(ribbon-.049,.006));
    cloth=mix(cloth,inkPrint,piping(ribbon+.042,.002));
    cloth=mix(cloth,inkPrint,arm*edgeAA(.048-sleeveEdge));
    cloth=mix(cloth,inkDark,arm*piping(sleeveEdge-.023,.004));
  }else if(kitMark>.5&&rain>.5){
    float arc=y-.292-.52*ax-.044*smoothstep(.085,.21,ax);
    float cut=1.-smoothstep(.183,.251,ax);
    float razor=piping(arc,.0023)+piping(arc+.015,.0011);
    cloth=mix(cloth,inkDark,.64*edgeAA(-arc)*cut);
    cloth=mix(cloth,inkFlash,clamp(razor*cut,0.,1.));
    cloth=mix(cloth,inkPrint,.85*piping(arc-.007,.00091)*cut);
  }
  float word=printName(vec2(.5+x/mix(.211,.091,shortKit),.5+(y-mix(.385,.334,shortKit))/mix(.051,.023,shortKit)));
  float badge=printName(vec2(.5-(x+.064)/.068,.5+(y-.383)/.016));
  if(proofMode<.5)cloth=mix(cloth,inkPrint,mix(badge,word,backPanel));
  float chevron=piping(y-.458-.56*ax,.003)*edgeAA(.022-ax)*backPanel;
  cloth=mix(cloth,inkFlash,chevron);
  // Marled knit. The base dye, cross yarn, flatlock stitches and
  // compression folds are attached to the rest pose, never screen space.
  float foldHeight=0.;
  if(outerLayer>.5){
    // Wind panels, articulated knee insert, bonded cuff and a thin
    // reflective seam. All distances are metres in the relaxed pose.
    float elbow=sleeve-.278-.21*z;
    float knee=y+.423+.024*cos(27.*(ax-.116))+.23*z;
    float guard=edgeAA(.097-abs(knee))*(1.-backPanel);
    float seam=piping(abs(knee)-.096,.003)*guard;
    float cuff=edgeAA(sleeve-.44)*arm;
    float insert=edgeAA(elbow)*arm;
    float edge=piping(elbow-.066,.0036)*arm;
    float slash=piping(elbow+.092,.0017)*arm;
    float gathers=sin(228.*sleeve+42.*z+1.4*sin(39.*x-57.*z));
    float gatherMask=arm*exp(-abs(elbow)*18.);
    float pleats=sin(196.*knee+23.*ax+1.52*sin(57.*z-32.*y))*
                 exp(-abs(knee)*17.)*smoothstep(-.082,.052,z);
    float shadowBand=piping(sleeve-.419,.021)*arm;
    vec3 facingWool=mix(inkDark,inkMain,.175);
    cloth=mix(cloth,inkMain,arm*edgeAA(sleeve-.11));
    cloth=mix(cloth,facingWool,.69*insert);
    cloth=mix(cloth,inkDark,max(cuff,shadowBand));
    cloth=mix(cloth,inkFlash,max(edge,slash));
    cloth=mix(cloth,inkPrint,.82*arm*piping(elbow-.073,.0011));
    shorts=mix(shorts,mix(navy,inkDark,.283),guard);
    shorts*=1.-.37*seam;
    shorts=mix(shorts,inkFlash,piping(knee+.122,.003)*edgeAA(ax-.115)*.69);
    float wrinkle=(gathers*gatherMask*topMask+pleats*lowMask);
    foldHeight+=.00084*wrinkle+.00053*(edge+seam)+.00087*cuff;
    cloth*=1.+.081*wrinkle;
    shorts*=1.+.067*wrinkle;
  }
  if(tankKit>.5){
    float horizontal=x+.58*z;
    float vertical=y+.013*sin(12.*x+9.*y)+.063*z;
    vec2 seed=vec2(horizontal,vertical);
    float grain=1.-smoothstep(.48,1.64,length(fwidth(seed*362.)));
    float knots=yarn(seed*vec2(72.,544.))*.159+yarn(seed*vec2(193.,978.))*.293;
    float slub=yarn(seed*vec2(36.,295.))*.099;
    float marl=1.+knots*grain+slub;
    float loop=1.-smoothstep(.001,.0038,abs(topEdge-.0095));
    float seam=1.-smoothstep(.001,.0042,abs(bottomEdge-.016));
    float doubleRow=piping(topEdge-.006,.0007)+piping(topEdge-.0106,.0007);
    float selvedge=1.-edgeAA(topEdge-.0122);
    float thread=.38+.62*smoothstep(-.37,.6,cos(1544.*(x+y+z*.7)));
    float threadLod=1.-smoothstep(.0008,.0031,length(fwidth(seed)));
    float coverstitch=doubleRow*thread*threadLod;
    float wall=sin(horizontal*2687.)*selvedge*threadLod;
    vec3 jersey=inkMain*(1.-.12*selvedge-.042*loop-.394*coverstitch+.111*wall);
    vec3 runners=mix(shortDye,inkMain*.925,matchTop);
    float gusset=abs(x)-.127+.013*cos(9.*y);
    float outerLine=piping(gusset,.0016);
    float line=piping(x,.0013)*backPanel*(1.-smoothstep(.027,.088,y));
    float shortBand=piping(bottomEdge-.012,.00088)+piping(bottomEdge-.016,.00066);
    runners*=1.-.084*outerLine-.135*line-.042*seam-.23*shortBand*thread*threadLod;
    float flex=loadPose.x;
    float bias=loadPose.y*x*8.;
    float gather=exp(-pow(abs((y-.17)/.092),2.));
    float under=exp(-pow(abs((y-.282)/.026),2.))*(1.-backPanel);
    float twist=1.7*sin(22.*x+17.*y)+.76*sin(44.*z-27.*y)+.4*sin(56.*x-52.*y);
    float seamT=y*(274.-flex*42.)+twist+3.*bias+flex*1.5;
    float wrinkle=sin(seamT)+.39*sin(seamT*1.76+25.*z+1.61*sin(12.*x));
    float masks=gather*(.39+.282*sin(47.*z+49.*y+17.*x)+.4*flex)+.27*under;
    float peak=wrinkle*masks*topMask;
    float tucked=sin((y-.29*ax)*331.+2.4*cos(31.*x+13.*y)+loadPose.z*sign(x)+2.8*sin(x*39.+y*41.));
    float lap=tucked*exp(-pow(abs((y+.048-.31*ax)/.048),2.))*(1.-backPanel)*lowMask;
    foldHeight=(.00078*peak+.00018*lap+.00031*loop*topMask+.00015*seam*lowMask);
    foldHeight+=.000122*grain*knots;
    cloth=marl*jersey*(1.+.091*peak);
    shorts=marl*runners*(1.+.022*lap);
  }
  if(cityKit>.5){
    float rib=fwidth(patternPoint.x);
    float phase=atan(x,z)*151.+.7*sin(y*54.+x*27.);
    float ridge=sin(phase)*(1.-smoothstep(.63,3.11,fwidth(phase)));
    float binding=1.-edgeAA(topEdge-.0048);
    float slub=yarn(vec2(x+.23*z,y)*vec2(247.,602.));
    float fine=1.-smoothstep(.00071,.00241,rib);
    cloth=inkMain*(.969+.094*ridge+.153*slub*fine-.32*binding);
    cloth*=1.-.23*piping(topEdge-.0047,.00061);
    shorts=mix(shortDye,inkMain*.78,matchTop)*(1.-.19*piping(y-hem-.016,.014));
    if(divided>.5){
      float flap=foldEdge(patternPoint);
      float line=piping(flap-.006,.0013);
      float catchlight=piping(flap-.009,.0006);
      vec3 wing=mix(cloth,inkDark,.21);
      wing*=1.-.27*line;
      wing=mix(wing,inkFlash,.57*catchlight*smoothstep(.136,.192,ax));
      shorts=mix(shorts*.77,wing,edgeAA(flap));
      foldHeight+=.00149*exp(-abs(flap-.004)*208.);
    }
    foldHeight+=.000105*ridge;
  }
  ${hardDye}
  ${contourDye}
  float hemShadow=(1.-smoothstep(.0,.009,abs(topEdge)))*.21+(1.-smoothstep(.0,.009,abs(bottomEdge)))*.18;
  vec3 sock=mix(vec3(.89,.915,.875),inkDark,piping(sockEdge-.026,.005));
  vec4 grainSkin=textureAtRest(patternPoint);
  vec2 anatomy=neckDetail(patternPoint);
  vec3 complexion=tissue(skinDye,grainSkin,.43)*(1.-hemShadow-anatomy.y);
  float knee=exp(-pow(abs((y+.45)/.057),2.))*cover.z;
  float elbow=exp(-pow(abs((sleeve-.259)/.048),2.))*arm;
  float wrist=exp(-pow(abs((sleeve-.51)/.038),2.))*arm;
  float joints=knee+elbow+.6*wrist;
  float kneeBack=smoothstep(.023,.053,z);
  float socket=exp(-pow(abs((y-.495)/.011),2.))*(1.-backPanel)*(1.-arm);
  float upper=1.-smoothstep(.513,.55,y);
  float line=(y+.431+.014*sin(23.*x)+.003*cos(61.*x));
  float creaseK=exp(-pow(abs(line/.0034),2.))*knee*kneeBack;
  float creaseE=exp(-pow(abs((sleeve-.246+.07*z)/.004),2.))*elbow*(1.-backPanel);
  float crease=.16*(creaseK+creaseE);
  complexion*=vec3(1.-.042*joints,1.-.127*joints,1.-.137*joints);
  complexion*=1.-crease-.055*socket*upper;
  // The collar meets the original facial material. Keep the same
  // response at that seam, then allow regional changes below the neck.
  float skinArea=1.-smoothstep(.491,.525,y);
  float sun=texture2D(poreTile,vec2(x-.41*z,y+.53*z)*.986).g-.5;
  float shoulderCap=arm*(1.-smoothstep(.054,.134,sleeve));
  float shin=cover.z*smoothstep(.46,.56,-y)*(1.-smoothstep(.663,.79,-y));
  float hollow=1.-smoothstep(.0,.045,ax);
  float belly=length(vec2(x*1.55,y-.161));
  float navel=(1.-smoothstep(.001,.009,belly))*(1.-backPanel);
  float collarBone=.472+.019*smoothstep(.014,.109,ax)-.008*exp(-pow(abs((ax-.065)/.038),2.));
  float clavicle=exp(-pow(abs((y-collarBone)/.014),2.))*(1.-backPanel)*(1.-arm);
  float highlight=clamp(.76*shoulderCap+.46*shin+.41*arm+.45*clavicle+.24*knee,0.,1.);
  float pump=fabricFlow.z*skinArea;
  float pulse=mix(smoothstep(.13,1.94,loadPose.w),physiology.y,physiology.x);
  float warmth=clamp(.29*joints+.24*shoulderCap+.17*shin+.16*pulse+.10*highlight+.14*pump,0.,1.);
  vec3 blood=vec3(.055,-.147,-.181)*warmth;
  vec3 undertone=vec3(.132,.197,.234)*sun+vec3(.063,-.103,-.139)*(grainSkin.g-.5);
  float follicle=grainSkin.a*(.29+.67*shoulderCap+.31*arm);
  vec3 flecks=vec3(.31,.42,.49)*follicle;
  float flank=exp(-pow(abs((ax-.061)/.012),2.))*exp(-pow(abs((y-.201)/.093),2.));
  float lumbar=exp(-pow(abs((y-.242)/.171),2.))*backPanel;
  float definition=.073*flank*(1.-backPanel)+.102*lumbar*hollow;
  complexion*=1.-.47*navel;
  complexion*=1.+skinArea*(vec3(-.112,-.137,-.161)+blood+undertone-flecks-definition);
  vec3 muscle=vec3(0.);
  float limbLOD=1.-smoothstep(.0007,.0028,max(fwidth(x),fwidth(y)));
  if(max(topMask,lowMask)<.999&&shins<.999){
    muscle=limbDetails(patternPoint,sleeve,arm,cover.z,pump,pulse);
    muscle.z*=limbLOD;
    complexion*=1.-muscle.y-muscle.z*vec3(.087,.024,.009);
  }
  float sheen=skinArea*(.028+.036*highlight+.017*pulse+.019*pump);
  float skinRough=.549+.122*(grainSkin.b-.5)-sheen;
  if(pendant>.5&&proofMode<1.5){
    float choker=.45+.090*pow(min(1.,ax/.067),1.43);
    float chain=piping(y-choker,.00087)*smoothstep(.019,.054,-z);
    float link=.76+.23*sin(2560.*(y+.61*x));
    vec3 metal=pendant>1.5?vec3(.96,.601,.214):vec3(.72,.706,.742);
    vec2 gem=vec2(x,(y-.44)*.637);
    float shape=length(gem)+gem.y*.29;
    float stone=edgeAA(.0057-shape)*smoothstep(.038,.06,-z);
    float facets=.83+.33*cos(6.*atan(gem.x,gem.y));
    float glint=(1.-smoothstep(.0001,.0021,length(gem-vec2(.0018,.0003))));
    float shadow=piping(y-choker+.0015,.00135)*smoothstep(.012,.052,-z);
    complexion*=1.-.43*shadow;
    complexion=mix(complexion,metal*link,chain);
    complexion=mix(complexion,metal*(.85+glint)*facets,stone);
  }
  float weltArea=rain*smoothstep(.491,.506,y);
  float welt=weltArea*piping(topEdge-.0076,.0076);
  float hemLine=weltArea*piping(topEdge-.0148,.00071);
  float zipTooth=rain*(1.-backPanel)*piping(x,.00175)*topMask;
  float rack=.5+.5*sin(y*3179.+3.*step(0.,x));
  float stop=rain*(1.-backPanel)*piping(x,.00342)*piping(topEdge-.0104,.0067);
  float pull=x-.16*(topEdge-.012);
  float tab=rain*(1.-backPanel)*edgeAA(.0025-length(vec2(pull,(topEdge-.019)*.273)));
  float slot=piping(pull,.00087)*piping(topEdge-.021,.0028);
  tab*=1.-slot;
  cloth=mix(cloth,mix(inkMain,inkDark,.56),.38*welt);
  cloth=mix(cloth,vec3(.18,.211,.237),zipTooth*(.28+.33*rack));
  cloth*=1.-.27*hemLine;
  cloth=mix(cloth,vec3(.091,.106,.122),stop);
  cloth=mix(cloth,inkPrint*(.51+92.*pull),tab);
  complexion*=1.-weltArea*(1.-smoothstep(0.,.0075,-topEdge))*.312;
  vec3 dyeColor=mix(complexion,shorts,lowMask);
  dyeColor=mix(dyeColor,cloth,topMask);
  dyeColor=mix(dyeColor,sock,shins);
  dyeColor=mix(dyeColor,navy,cuffs);
  float woven=max(max(topMask,lowMask),max(shins,cuffs));
  vec2 stitch=vec2(x+y*.33,-y+z*.3)*680.;
  float lod=1.-smoothstep(.27,1.4,length(fwidth(stitch)));
  #ifdef KR_TEXTILE
    // Warp and weft form two diagonal harmonics. A camera can resolve one
    // without resolving the other, particularly on the slope of a shoulder.
    // Reject each harmonic before it folds back into visible broad bands.
    vec2 phaseK=vec2(stitch.x-stitch.y,stitch.x+stitch.y);
    vec2 warpX=dFdx(phaseK),warpY=dFdy(phaseK);
    vec2 cycles=max(abs(warpX),abs(warpY))*textilePixel;
    vec2 passK=vec2(.5,-.5)*(1.-smoothstep(vec2(.105),vec2(.49),cycles));
    // Foreshortened threads curl into long contour bands on a dome. Keep
    // only the mottled dye there, from the existing bind-space mip chain.
    passK*=smoothstep(vec2(.07),vec2(.28),cycles/max(vec2(.001),cycles.yx));
    float yarnDye=(.144*(grainSkin.b-.5)+.061*(grainSkin.g-.5))*woven;
    dyeColor*=1.+yarnDye;
    float weave=dot(passK,cos(6.283185*phaseK));
  #else
    float weave=sin(stitch.x*6.28)*sin(stitch.y*6.28);
  #endif
  // Keep ribbing inside the bonded edge. Model height on the outside
  // of the knit and a thin contact shadow below its rolled hem.
  float edgeH=topMask*piping(topEdge-.0022,.0024)+lowMask*piping(bottomEdge-.0026,.0026);
  float pipingH=piping(sideSeam,.002)*lowMask+piping(spine,.0016)*topMask;
  float cuffH=piping(y-hem-.029,.00162)*lowMask;
  // Compression folds follow the warp and shear of the physical layer.
  // A stretched panel smooths out and darkens slightly at its seams.
  float compression=1.-smoothstep(-.022,.006,fabricFlow.x);
  float taut=smoothstep(.001,.047,fabricFlow.x);
  float warp=295.*(y-1.65*fabricFlow.y)+sign(x)*35.*x+42.*z+1.8*sin(51.*ax+29.*y);
  float creaseFold=sin(warp)+.32*sin(2.*warp+.8);
  float range=physiology.x*(topMask+lowMask)*clamp(abs(fabricFlow.x)*71.,0.,1.);
  float ridge=range*compression*creaseFold*(1.-smoothstep(.87,3.4,fwidth(warp)));
  dyeColor*=1.+.054*ridge-.041*taut;
  foldHeight=foldHeight*(1.-.41*taut)+.00068*ridge;
  float lip=stretch-.00054*crease+.00087*edgeH+.00039*(pipingH+cuffH)*(1.-tankKit-hardKit)
  #ifndef KR_TEXTILE
    +.000082*weave*lod*woven
  #endif
    +foldHeight*woven;
  lip+=.00046*welt-.00027*hemLine+.00021*zipTooth*lod*rack+.00081*stop+.00072*tab;
  float channel=max(0.,min(.294-y,y-bandHeight));
  float lines=sin((x+.26*z)*2011.)*band*lod*edgeAA(channel);
  float ribbed=1.+.098*lines;
  float stitches=sin(1551.*y+248.*x);
  float thread=1.+.24*pipingH*lod*stitches*(1.-tankKit-hardKit);
  if(proofMode<-.5)dyeColor=vec3(mix(.43,.165,woven));
  #ifdef KR_TEXTILE
    diffuseColor.rgb=dyeColor*(.162+.838*drapeData.y)*(1.+.139*weave*woven)*ribbed*thread;
  #else
    diffuseColor.rgb=dyeColor*(.162+.838*drapeData.y)*(1.+.139*weave*lod*woven)*ribbed*thread;
  #endif
  vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
  // Real-world microrelief in metres, filtered by the existing mip chain.
  float pores=.000077*(grainSkin.r-.5)+.000121*(grainSkin.b-.5);
  lip+=(1.-woven)*(skinArea*pores+anatomy.x+muscle.x);
  vec2 heightSlope=vec2(dFdx(lip),dFdy(lip));
  #ifdef KR_TEXTILE
    // Analytic gradients avoid differentiating an antialiasing weight, and
    // avoid holding the same weave slope across a two by two pixel quad.
    vec2 slopeK=-.000082*6.283185*woven*passK*sin(6.283185*phaseK);
    heightSlope+=vec2(dot(slopeK,warpX),dot(slopeK,warpY));
  #endif
  float closeUp=1.-smoothstep(.0028,.0063,max(length(sx),length(sy)));
`

export function raceMaterial(profile,outerLayer=0){
  const [main,dark,flash,print]=kits[profile.jersey].map(c=>paint(c))
  const clock=new T.Vector4(0,0,0,.25),loadPose=new T.Vector4(0,0,0,0)
  const negative=new T.Vector4(),positive=new T.Vector4()
  const contour=profile.outfit==='contour',sport=contour||profile.outfit==='hardtop'
  const study=studyFor(profile)
  const physiology=new T.Vector2(),support=new T.Vector3()
  const inertia=study?new StudioResponse(study):new Support(sport?.59:profile.outfit==='raceKit'?.66:profile.outfit==='tank'?.87:.76)
  const joint=surfaces[profile.model+'.bind']
  const jointOrigin=new T.Vector4(joint[3],joint[4],joint[12],joint[13])
  const mat=new T.MeshStandardMaterial({roughness:.59})
  if(study){
    mat.defines={...mat.defines,YUNA_STUDIO:1}
    if(study.round)mat.defines.YUNA_SCOOP=1
    if(contour&&profile.studioFabric==='marl')mat.defines.YUNA_MARL=1
    if(contour&&profile.studioFabric==='satin')mat.defines.YUNA_SATIN=1
  }
  const proofMode={value:0},divided={value:0}
  mat.customProgramCacheKey=()=> 'pelagic-fit-v3'
  mat.userData.stage={value:0}
  mat.onBeforeCompile=s=>{
    if(study)s.uniforms.studioNodes={value:inertia.nodes}
    const bindings={outerLayer,neckBuild:profile.model==='female'?.12:1,jointOrigin,poreTile:skinTile(),physiology,negative,positive,support,inkMain:main,inkDark:dark,inkFlash:flash,inkPrint:print,kitMark:['tide','coral'].includes(profile.jersey)?2:+(profile.jersey==='eclipse'),
      shortDye:paint(shortDyes[profile.shorts]),matchTop:+(profile.shorts==='matching'),legEdge:hem(profile),
      skinDye:paint(tones[profile.skin]),shortKit:+['duo','hardtop','contour'].includes(profile.outfit),hardKit:+sport,contourKit:+contour,typeMark:label(),
      tankKit:+['tank','noir'].includes(profile.outfit),cityKit:+(profile.outfit==='noir'),
      pendant:['plain','drop','golden'].indexOf(profile.jewel),loadPose,ripple:displacement(profile),clockFold:clock}
    for(const [key,value] of Object.entries(bindings))s.uniforms[key]={value}
    s.uniforms.proofMode=proofMode
    s.uniforms.skinStage=mat.userData.stage
    if(mat.userData.textilePixel)s.uniforms.textilePixel=mat.userData.textilePixel
    s.uniforms.divided=divided
    s.vertexShader=bind+transfer+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+shrink)
    s.fragmentShader='uniform float skinStage; uniform float textilePixel; '+bind+dermis+limbSurface+panels+s.fragmentShader
      .replace('#include <shadowmap_pars_fragment>',portraitKey)
      .replace('#include <color_fragment>',dye)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 gx=cross(sy,normal),gy=cross(normal,sx);
        float scale=dot(sx,gx);
        vec3 grad=(heightSlope.x*gx+heightSlope.y*gy)*sign(scale)/max(.000000017,abs(scale));
        normal=normalize(normal-closeUp*grad);
      `)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=mix(skinRough,mix(.64,.847,tankKit+hardKit*.61-contourKit*.45),woven);
        #ifdef YUNA_SATIN
          roughnessFactor=mix(roughnessFactor,.34,woven*topMask*(1.-outerLayer));
        #endif
      `)
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        vec3 sight=normalize(vViewPosition);
        float rim=pow(max(0.,1.-dot(sight,normal)),3.);
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*(1.-woven)*vec3(.118,.081,.073);
        // Approximate warm scatter at the terminator with diffuse light
        // only. Preserve the fitted fabric and leave dark skin dye intact.
        float alive=(1.-woven)*skinArea;
        vec3 lightLevel=reflectedLight.directDiffuse/max(diffuseColor.rgb,vec3(.008));
        float transition=1.-smoothstep(.03,.75,dot(lightLevel,vec3(.2126,.7152,.0722)));
        reflectedLight.indirectDiffuse*=1.-.21*alive;
        reflectedLight.indirectDiffuse+=alive*transition*diffuseColor.rgb*vec3(.108,.048,.026);
        // Soften peaks from the studio rim without flattening the
        // highlight in darker environments or tinting the cloth.
        float peakSkin=max(max(reflectedLight.directSpecular.r,reflectedLight.directSpecular.g),reflectedLight.directSpecular.b);
        reflectedLight.directSpecular*=mix(1.,.88/(1.+peakSkin*.84),alive);
        reflectedLight.directSpecular*=1.-(.52*tankKit+.27*hardKit)*woven;
        reflectedLight.indirectSpecular+=rim*mix(vec3(.073,.055,.044),vec3(.052,.064,.085),woven);
      `)
  }
  const update=(crank,time,speed,lean,effort=0,bend=.7,contact=0,upright=false,exercise=false,dynamics)=>{
    divided.value=+(profile.outfit==='noir'&&(!upright||exercise))
    physiology.set(+!!dynamics,dynamics?.heat??0)
    const air=dynamics?.breath??sin(2.31*time)
    const load=Math.min(2.5,Math.max(0,effort))
    const roll=lean+(upright?0:.071*sin(crank)*load)
    if(dynamics?.reset)inertia.time=NaN
    const motion=inertia.step(time,bend,roll,load,contact,air,dynamics)
    if(study)support.set(0,0,.00189*air)
    else support.set(motion.x-.0026*Math.tanh(.073*(dynamics?.ax??0)),motion.y-.0023*Math.tanh(.052*(dynamics?.ay??0)),.00189*air)
    if(upright){
      negative.set(bend*.69,bend*.31,bend*.24,bend*.44)
      positive.copy(negative)
    }else if(!dynamics){
      pedalTone(crank,load,negative)
      pedalTone(crank+Math.PI,load,positive)
    }
    loadPose.set(bend,roll+.056*sin(crank)*bend,sin(crank)*bend,load)
    const breeze=smooth(0,16,speed)
    const cycle=crank/TAU+.037*lean+.024*breeze*sin(time*3.42)
    clock.set(32*(cycle-Math.floor(cycle)),time*20.16+5.44*lean,.26*breeze,.24+.76*breeze)
  }
  return {mat,update,proofMode,inertia}
}

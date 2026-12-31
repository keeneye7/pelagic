import * as T from 'three'
import {rng} from './route.js'

// The repair atlas follows the road in metres, including inside a hairpin.
// R = resealed joints, G = replacement asphalt, B = hairline fractures.
// No canvas work occurs while riding. Mip filtering keeps thin lines stable.
export function repairs(){
  const tile=document.createElement('canvas')
  tile.width=512;tile.height=4096
  const c=tile.getContext('2d',{alpha:false}),random=rng(831285)
  const range=(a,b)=>a+(b-a)*random()
  c.setTransform(512/9,0,0,4096/119,256,0)
  c.lineCap='round';c.lineJoin='round'
  c.globalCompositeOperation='lighter'
  function split(ax,ay,bx,by,jitter){
    const dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)
    if(d<.092){c.lineTo(bx,by);return}
    const t=range(.34,.66),wt=range(-1,1)*jitter/Math.max(1,d*.91)
    const x=ax+t*dx+wt*dy,y=ay+t*dy-wt*dx
    split(ax,ay,x,y,jitter);split(x,y,bx,by,jitter)
  }
  function stroke(color,w,opacity){
    c.lineWidth=w;c.strokeStyle=color;c.globalAlpha=opacity;c.stroke()
  }
  function splitLine(ax,ay,bx,by,w,sealed){
    c.beginPath();c.moveTo(ax,ay)
    split(ax,ay,bx,by,sealed?.109:.24)
    if(sealed)stroke('#f00',w*1.73,.24)
    stroke(sealed?'#f00':'#00f',w,range(.49,.93))
    if(sealed)stroke('#00f',w*.39,.45)
  }
  // Thin longitudinal contraction joints, interrupted by new surfacing.
  for(let i=0;i<17;i++){
    const ax=range(-2.88,2.88),ay=range(1,106)
    const by=ay+range(1,11)
    splitLine(ax,ay,ax+range(-.21,.21),by,range(.012,.041),random()<.43)
  }
  for(let i=0;i<6;i++){
    const ay=3+19*i+range(0,12),sealed=random()<.54
    const sign=random()<.5?1:-1
    splitLine(3.7*sign,ay,range(-3.9,.55)*sign,ay+range(-.41,.41),range(.022,.075),sealed)
    if(!sealed)splitLine(2.19*sign,ay,1.02*sign,ay+range(-.95,.94),.013,false)
  }
  for(let i=0;i<7;i++){
    const w=range(.22,1.74),x=range(-2.98,2.99-w),s=range(3,113)
    const h=range(.43,4.29)
    c.beginPath();c.moveTo(x,s)
    split(x,s,x+w,s+.036,.024);split(x+w,s+.036,x+w,s+h,.032)
    split(x+w,s+h,x,s+h,.03);split(x,s+h,x,s,.027)
    c.closePath()
    c.globalAlpha=range(.32,.95);c.fillStyle='#0f0';c.fill()
    stroke('#00f',.026,.67)
  }
  // Local break-up of the aggregate along the shoulder, in clusters.
  for(const sign of [-1,1])for(let i=0;i<32;i++){
    const x=sign*range(2.64,3.13),s=range(1,116)
    for(let j=0;j<4;j++){
      splitLine(x,s,x+sign*range(-.16,.37),s+range(-.55,.55),.021,false)
    }
  }
  const map=new T.CanvasTexture(tile)
  map.flipY=false;map.wrapT=T.RepeatWrapping;map.anisotropy=6
  return map
}

export const roadUnits=`
uniform sampler2D repairMap;
// Analytically integrate the stripe across the pixel footprint. A centre
// stripe must stay the same physical width at 2 m and 70 m.
float coverage(float d,float width,float footprint){
  float radius=.5*(width+footprint);
  return clamp((radius-abs(d))/footprint,0.,min(1.,width/footprint));
}
`

export const pave=`
  vec2 st=vMapUv;
  float along=landInfo.y,lateral=landInfo.x;
  float a=abs(lateral),edge=landInfo.z-a;
  float wear=a-landInfo.z*.5;
  vec3 asphalt=texture2D(map,st).rgb;
  float luminance=dot(asphalt,vec3(.257,.636,.107));
  float dust=texture2D(talus,st*.74).g;
  float stone=texture2D(talus,st*2.64).r;
  float mottling=texture2D(talus,st.yx*vec2(.139,.37)).r;
  float pale=texture2D(map,st.yx*.149).r;
  float drift=texture2D(talus,st*.047).g;
  float tireWander=.042*sin(.094*along)+.081*sin(.018*along+1.69);
  tireWander+=snow*(.139*sin(.071*along+.227*a)+.193*(drift-.17));
  float track=abs(abs(wear+tireWander)-.71);
  float rolling=1.-smoothstep(.087,.47,track);
  float fineRoll=texture2D(map,vec2(1.56*(a+tireWander)+.133,st.y*.157)).r;
  float roadAge=.5+.28*sin(.031*along+.9)+.22*sin(.0097*along-.13);
  float station=along+3.1*sin(.046*along)+.149*sin(.374*along);
  vec3 repair=texture2D(repairMap,vec2(.5+(lateral+.11*sin(.12*along))/9.,station/119.)).rgb;
  float touch=texture2D(repairMap,vec2(.5-lateral/9.,(station*.793+46.)/119.)).b;
  float abrasion=clamp((.097-luminance)*10.+(dust-.146)*1.1+(mottling-.17)*1.69,0.,1.);
  float freshSeal=smoothstep(170.,327.,along)*(1.-smoothstep(1161.,1674.,along));
  float repairs=mix(.57,1.,roadAge)*(1.-vCover*.65)*(1.-.51*freshSeal);
  float tar=repair.r*repairs;
  float joint=coverage(lateral+.11+.04*sin(.1*along)+.223*(dust-.16),.023,max(.01,fwidth(lateral)));
  float seam=clamp(.47*(repair.b+.67*touch)+.29*joint,.0,.71)*repairs;
  // Aged granitic asphalt. Subtle warm fines at the edge give way to
  // cooler polished wheel paths; cross-road patches retain darker binder.
  vec3 mineral=mix(vec3(1.087,1.043,.911),vec3(.714,.778,.856),vCover);
  float binder=.113+1.281*luminance+.22*(pale-.101)+.086*(mottling-.172)+.11*(stone-.2);
  vec3 pavement=mineral*max(.042,binder);
  pavement*=1.+.112*(roadAge-.5)+.051*(drift-.17);
  pavement*=mix(vec3(1.),vec3(.966,.978,.992),rolling);
  pavement*=1.+rolling*clamp((fineRoll-.113)*1.53,-.114,.1);
  pavement*=1.-.32*repair.g*repairs;
  float shoulder=1.-smoothstep(.03,.81,edge+.314*(mottling-.19));
  pavement*=mix(vec3(1.),vec3(.844,.822,.768),shoulder);
  pavement=mix(pavement,vec3(.039,.039,.042),tar*.87);
  float aa=max(.005,fwidth(lateral));
  float sway=.012*sin(.55*along)+.009*sin(.23*along+1.4);
  float flake=.016*abrasion+.077*(dust-.164);
  float stripe=coverage(edge-.194+sway,.132-flake,aa);
  float lane=coverage(lateral+.61*sway,.146-flake,aa);
  float dash=coverage(mod(along+2.,8.)-4.,3.08,max(.022,fwidth(along)));
  float closed=max(smoothstep(5230.,5550.,along),smoothstep(.88,.98,sin(.0059*along+1.12)));
  float marking=max(stripe,lane*mix(dash,1.,closed));
  float chips=max(.0,.891-.329*abrasion+.414*(stone-.131));
  chips*=1.-.33*roadAge*abrasion-.41*repair.g*repairs;
  vec3 paint=vec3(.777,.771,.704)*clamp(.846+1.45*luminance+.46*(dust-.16),.34,1.32);
  #ifdef WAYSIDE_SEAL
    vec4 gradedPass=wayPaving(vec2(lateral,along),1.-smoothstep(.04,.27,fwidth(along)));
    float stonePass=clamp((gradedPass.g-.077)*5.3,-.247,.418);
    float showPass=(1.-.93*snow)*(.88-.51*freshSeal)*(1.-.43*vCover);
    pavement*=1.+stonePass*showPass;
    chips*=mix(1.,gradedPass.w,showPass);
  #endif
  pavement=mix(pavement,paint,marking*min(1.,chips));
  pavement*=1.-seam;
  // Chipped, uneven finish. The outer aggregate continues into the
  // three-dimensional gravel embankment.
  float lip=edge+.194*(stone-.177)+.492*(mottling-.176)+.063*(drift-.18);
  float edgeLoss=1.-smoothstep(.001,.114,lip);
  pavement=mix(pavement,vec3(.144,.122,.096)*(.22+2.26*dust+1.56*stone),edgeLoss);
  float cover=snow*(1.-.974*vCover);
  float rime=texture2D(ice,st*.721).r;
  float packed=texture2D(ice,vec2((a+tireWander)*1.53,st.y*.284)).g;
  float clearFilm=smoothstep(.018,.64,drift+.34*stone+.19*sin(.143*along+.84*lateral));
  float runnels=texture2D(map,vec2(2.77*(wear+tireWander),st.y*.341)).g;
  float width=.082+.105*packed+.052*clearFilm;
  float ragged=track+.218*(pale-.087)+.118*(dust-.161)+.174*(runnels-.091);
  float grooves=1.-smoothstep(.042,width+.107,ragged);
  float scuff=1.-smoothstep(.018,.115,abs(ragged-.269-.147*sin(along*.053+.71*wear)));
  float tracks=clamp(grooves*(.11+clearFilm*.51+fineRoll*1.83)+.137*rolling+.157*scuff,.0,.961);
  float ruts=clamp((1.-smoothstep(.017,.125,abs(ragged-width-.098)))*(.61+.59*packed),0.,1.);
  vec3 slush=vec3(.544,.614,.688)*(.574+.987*rime+.324*(packed-.34)+.291*stone);
  slush*=1.+.143*shoulder+.127*ruts-.221*rolling-.334*edgeLoss;
  slush*=mix(vec3(1.),vec3(.814,.791,.736),shoulder*smoothstep(.09,.359,mottling));
  float rutDepth=cover*(.021*ruts-.037*tracks+.013*rime+.019*runnels);
  vec3 glaze=mix(pavement,vec3(.228,.256,.266)*(.48+packed),.44);
  float melt=smoothstep(.366,.784,mottling*.37+drift+.127*sin(along*.183)+.091*sin(lateral*2.31));
  melt=max(melt,.71*(1.-smoothstep(.62,3.58,abs(along-748.07))));
  float damp=melt*(1.-smoothstep(.03,.68,.123*(dust-.14)+edge))*(1.-vCover);
  pavement=mix(pavement,mix(pavement*.39,vec3(.33,.469,.616),.24),damp);
  // Meltwater follows the depressed wheel tracks and accumulates by the
  // gutter. Keep the slowly varying source separate from aggregate detail.
  float thaw=smoothstep(.32,.89,.52+.341*cos(.032*along)+.22*cos(.064*along+1.26));
  float basin=.54*drift+.86*mottling+.37*pale+.038*sin(along*.361+2.28*a);
  basin+=.13*rolling+.042*roadAge+.062*shoulder+.461*(stone-.156);
  float lensWet=smoothstep(.369,.512,basin)*(.24+.73*thaw)*(.73+.27*rolling);
  lensWet=clamp(lensWet+.56*damp,0.,1.)*(1.-smoothstep(.01,.17,vCover));
  lensWet*=mix(1.,.099+.45*tracks,cover)*(1.-.63*marking);
  pavement*=1.-.537*lensWet;
  float bitumen=clamp(tar+.92*damp+cover*tracks*.68+rolling*.139+.83*lensWet,0.,1.);
  diffuseColor.rgb*=mix(pavement,mix(slush,glaze,tracks),cover);
`

export const pavedNormals=`
  #include <normal_fragment_maps>
  if(snow>0.){
    // The ruts are height differences in compacted snow. Perturb about
    // the local up vector without changing the bicycle contact plane.
    vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
    vec3 hx=cross(dy,normal),hy=cross(normal,dx);
    float area=dot(dx,hx);
    vec3 displacement=sign(area)*(hx*dFdx(rutDepth)+hy*dFdy(rutDepth))/max(.000001,abs(area));
    normal=normalize(normal-displacement*inversesqrt(1.+10.3*dot(displacement,displacement)));
  }
`

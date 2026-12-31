// SPDX-License-Identifier: MIT
// The south bank uses a flush red-brown footway and an asphalt cycle strip.
// Work in road coordinates. All paint and repairs below share the road's
// normal, depth and antialiasing, including the low quality mesh.
import {paving} from './seongsu.js'
const [begin,full,hold,fade]=paving
export const southBed=`
#ifdef KR_POV
  float southS=s-krSouth;
  float southW=smoothstep(${begin}.,${full}.,southS)*(1.-smoothstep(${hold}.,${fade}.,southS));
  float ochreKr=0.;
  if(southW>0.){
    float x=vKrRoad.x;
    float sweep=1.-smoothstep(.008,.453,abs(abs(x)-1.35));
    float faceGrit=.743+coarse*.287;
    float ageLane=.94+.04*sin(.12*southS+.519*x)-.06*sweep;
    float bleed=.0;
    float dust=.46;
    float sand=0.;
    float groove=0.;
    float scatter=0.;
    #ifdef KR_BEDS
      // Prefiltered fissures and embedded aggregate. The narrow annulus
      // on a patch is the cut edge, not a height discontinuity.
      bleed=clamp(sealA.r+.5*sealB.r,.0,.93);
      dust=clamp(.4+1.9*(grit-.18)+.71*(moss-.17),0.,1.);
      sand=clamp((.49*sealB.b+.51*sealA.b)-.45,-.381,.372);
      scatter=clamp((grain-.105)*5.12,-.186,.389);
      faceGrit*=1.-.149*bleed+.127*scatter+.165*sand-.122*sealA.g+.065*dust;
      groove=.00062*sealA.b-.0013*bleed+.00064*scatter+.00037*sand;
    #endif
    float filtered=1.-smoothstep(.123,.731,dt);
    vec3 laneInk=vec3(.683,.667,.572);
    vec3 centreInk=vec3(.685,.398,.126);
    vec3 asphalt=vec3(.262,.266,.255)*faceGrit*ageLane;
    // The narrow shoulder collects dust while the two rolling strips
    // slowly polish. Only the high grade carries the extra grit taps.
    #ifdef KR_BEDS
      float stones=clamp((grit-.201)*3.17+(moss-.161)*1.82,-.49,.67);
      float aggregate=smoothstep(.002,.012,aa)*(1.-smoothstep(.014,.053,aa));
      asphalt*=1.+aggregate*(.219*stones+.183*scatter);
      groove+=.0012*aggregate*stones;
    #endif
    // Sun-bleached, repaved segments. At this crossing the first panel
    // is only in the eastbound lane and the second spans both lanes.
    float repairA=band(southS+9.46,1.81,dt)*band(x-1.63,1.342,aa);
    float repairB=band(southS-10.17,.491,dt)*band(x,3.16,aa);
    float repairC=band(southS+43.86,2.12,dt)*band(x-1.48,1.535,aa);
    float utility=band(southS+10.11,.388,dt)*band(x-1.691,.337,aa);
    float edgeA=max(
      band(abs(southS+9.46)-1.81,.029,dt)*band(x-1.63,1.371,aa),
      band(abs(x-1.63)-1.342,.018,aa)*band(southS+9.46,1.821,dt)
    );
    asphalt*=1.+.161*repairA-.318*repairB-.118*repairC-.392*utility-.613*edgeA*filtered;
    float flank=1.-smoothstep(.007,.263,abs(x-3.06));
    asphalt*=1.-.097*flank;
    // Two pale lines separate walkers. A single edge stripe breaks at
    // the gym entrance and at the small uphill branch, as in the POV.
    float access=band(southS-18.5,5.29,dt)+band(southS-94.,8.36,dt);
    float leftKr=band(abs(x+2.898)-.109,.053,aa);
    float rightKr=band(x-3.,.057,aa)*(1.-access);
    float breakKr=band(southS-14.6,6.62,dt)*step(0.,x);
    float dashedKr=band(x-1.93,.048,aa)*band(mod(southS+1.,3.22)-1.61,.848,dt)*breakKr;
    float crossing=band(southS-18.14,1.82,dt)*band(mod(x+6.582,.829)-.4145,.24,aa);
    float across=band(southS-14.92,.159,dt)*step(0.,x);
    float chevron=band(southS-4.22,1.44,dt);
    float stripes=band(mod(x-.702*southS+5.33,1.373)-.6865,.371,aa+.7*dt);
    vec2 arrow=vec2(x-1.11,(southS-12.08)*.512);
    float pointer=band(arrow.x,.132,aa)*band(arrow.y,.862,dt);
    float head=band(arrow.x,max(.0,(.934-arrow.y)*.649),aa)*band(arrow.y-.631,.315,dt*.5);
    float glyph=0.;
    float stationKr=0.;
    if(x>0.){
      // The second stencil lies beneath the oblique east ramp. It must
      // enter the same light pool as the inspection ladder beyond it.
      stationKr=southS<0.?-30.61:329.03;
      if(abs(southS-stationKr)<1.677)
        glyph=texture2D(krSlow,vec2(.5+(x-1.55)*.462,.5+(southS-stationKr)*.313)).r;
    }else if(abs(southS-9.58)<1.45){
      glyph=texture2D(krSlow,vec2(.5-(x+1.439)*.532,.5-(southS-9.58)*.336)).b;
    }
    float twenty=0.;
    if(abs(southS-84.61)<1.58)
      twenty=texture2D(krSlow,vec2(.5+sign(x)*(side-1.51)*.503,.5+sign(x)*(southS-84.61)*.31)).g;
    float inkW=clamp(.89-.239*bleed+.24*scatter-.091*dust+.21*sand,.32,.915);
    float paintKr=max(max(max(leftKr,rightKr),dashedKr),max(crossing,across));
    paintKr=max(paintKr,max(max(pointer,head),max(.796*glyph,twenty))*filtered);
    float centreKr=band(x+.028,.064,aa)*(1.-band(southS-18.,2.06,dt));
    centreKr*=1.-.77*band(southS-94.,10.,dt)*band(mod(southS,4.24)-2.12,1.,dt);
    asphalt=mix(asphalt,laneInk,paintKr*inkW);
    asphalt=mix(asphalt,centreInk,centreKr*inkW);
    asphalt=mix(asphalt,mix(laneInk,centreInk,stripes),chevron*.848*inkW);
    // A faded give-way pictogram on the returning lane. Draw the two
    // figures with the stroke and wheel functions used by the road. Keep
    // this on the asphalt so it is worn, filtered and shaded with it.
    vec2 panel=vec2(-(x+1.492)*1.093,-(southS-40.437)*.837);
    if(abs(panel.y)<.829&&abs(panel.x)<.931){
      float a=max(aa,dt*.59);
      float edge=max(abs(panel.x)-.756,abs(panel.y)-.647);
      float weight=(1.-smoothstep(-a,a,edge))*inkW*(1.-smoothstep(.025,.192,a));
      vec2 h=panel-vec2(-.389,.05);
      float figure=band(length(h-vec2(.079,.296)),.084,a);
      figure=max(figure,stroke(h,vec2(.015,.182),vec2(-.072,-.119),a));
      figure=max(figure,stroke(h,vec2(.004,.142),vec2(.202,.018),a));
      figure=max(figure,stroke(h,vec2(.004,.142),vec2(-.198,.039),a));
      vec2 hip=vec2(-.072,-.107);
      figure=max(figure,stroke(h,hip,vec2(.103,-.359),a));
      figure=max(figure,stroke(h,hip,vec2(-.247,-.319),a));
      vec2 cycle=(panel-vec2(.294,-.057))*1.343;
      float icon=mark(cycle,a*1.34)*(1.-smoothstep(.28,.373,cycle.y));
      float border=1.-smoothstep(-.054-a,-.054+a,edge);
      vec3 red=vec3(.55,.109,.07);
      vec3 decal=mix(red,laneInk,border);
      decal=mix(decal,red,figure);
      decal=mix(decal,vec3(.029,.195,.308),icon);
      asphalt=mix(asphalt,decal,.611*weight);
    }
    // Cold aggregate, brown resilient walking surface and a drier verge
    // where the concrete footings meet the river embankment.
    float gym=band(southS-10.47,13.78,1.35);
    // Fade into the climbing maintenance spur. It does not change the
    // grade sent to the trainer or the player's steering corridor.
    float curb=band(southS-94.2-(side-3.27)*1.212,9.773-.49*max(0.,side-4.221),.71);
    vec3 footway=vec3(.148,.111,.086)*(.701+coarse*.32);
    vec3 soil=mix(vec3(.138,.117,.078),vec3(.296,.241,.159),dust)*faceGrit;
    vec3 margin=mix(soil,vec3(.193,.139,.099)*faceGrit,gym);
    // The unpaved patch ends at the first exercise stations. Under
    // shelter, pale mineral dust, compacted earth and a warmer wash
    // of bounced light replace the mossy turf along the sunlit path.
    float court=band(southS+4.14,17.78,2.891);
    float apron=smoothstep(3.069,3.317,x+.151*scatter)*court;
    float tiles=smoothstep(1.46,2.07,southS+x*.23+dust*.313);
    if(apron>0.){
      float loam=clamp(.59*dust+.61*scatter-.268*bleed+.23*sand,.0,1.);
      float polish=smoothstep(3.51,5.66,x)*(1.-smoothstep(7.15,10.42,x));
      vec3 packed=mix(vec3(.143,.098,.069),vec3(.383,.271,.19),loam);
      packed*=faceGrit*(1.+.144*polish+.109*sand);
      float seamA=band(mod(x+.217,1.02)-.51,.011,aa);
      float seamB=band(mod(southS+.313,.594)-.297,.009,dt);
      vec3 pavers=vec3(.205,.177,.154)*faceGrit*(1.-.31*max(seamA,seamB)*filtered);
      margin=mix(margin,mix(packed,pavers,tiles),apron);
      ochreKr=apron*(1.-.68*tiles)*(1.-smoothstep(12.3,16.7,x));
    }
    margin=mix(margin,asphalt*(.768+.131*scatter),curb);
    float granular=clamp(dust+.2*scatter,0.,1.);
    float merge=smoothstep(2.993,3.179,x+.113*(granular-.3));
    float path=(1.-smoothstep(-3.075,-3.001,x))*smoothstep(-5.977,-5.771,x);
    float away=1.-smoothstep(-5.94,-5.786,x+.077*(granular-.3));
    vec3 surface=mix(asphalt,footway,path);
    surface=mix(surface,margin,merge);
    surface=mix(surface,mix(soil,vec3(.071,.122,.032)*faceGrit,smoothstep(.089,.726,granular)),away);
    float border=1.-smoothstep(.0,.421,abs(x+5.754));
    surface*=1.-.216*border-.117*merge*flank;
    float joinKr=southW*max(1.-smoothstep(6.992,8.307,side),apron*(1.-smoothstep(12.3,16.7,x)));
    albedo=mix(albedo,surface,joinKr);
    metalKr*=1.-joinKr;
    caustic*=1.-joinKr;
    float enamelKr=max(chevron,max(centreKr,paintKr));
    depthRelief=mix(depthRelief,groove-.0021*edgeA+.00067*enamelKr+.0019*dust*merge,joinKr);
    wet=mix(wet,.157+.065*sweep+.082*enamelKr-.122*merge,joinKr);
    lamp*=1.-.94*joinKr;
  }
#endif
`
export const southShade=`
#ifdef KR_POV
  // Cool skylight on the underside. Use world-space coverage, including
  // the second ramp. A moving observer never brings a cyan disc along.
  float overhead=smoothstep(.12,.87,max(underKr*inSpan,vKrBank.y));
  float overlap=smoothstep(.24,.926,max(max(selfKr*inSpan,vKrBank.y),groundShadowKr()));
  float skylight=southW*.91*(1.-krDusk*.77);
  float skyScatter=skylight*max(.86*overlap,overhead);
  lamp*=1.-southW*.87;
  vec3 bounce=mix(vec3(.523,.701,.916),vec3(1.27,1.034,.858),ochreKr);
  diffuseColor.rgb*=mix(vec3(1.),bounce,skyScatter);
  lamp+=vec3(.0013,.0028,.005)*skyScatter;
#endif
`

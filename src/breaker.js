import * as T from 'three'
import {railSpray} from './railSpray.js'
import {surfLight} from './surfLight.js'
import {GroundContact,traceShader} from './traces.js'
import {clamp,max,min,sin,cos,mix,smooth,TAU,mod,floor} from './route.js'

import {swellAt} from './surfFlow.js'
export {swellAt}

export function contact(profile,lane){
  const {front,width,shift,radius,tide}=profile
  const a=Math.asin(clamp((lane-front-shift)/Math.hypot(width,shift),-.99,.925))+Math.atan2(shift,width)
  const phi=clamp(a,0,1.478)
  const y=tide+(1-cos(phi))*radius
  const bank=Math.atan2(radius*sin(phi),width*cos(phi)+shift*sin(phi))
  return {y,bank}
}
export function onWater(r,time,lane,state){
  if(!r.surf)return r
  const w=r.air?smooth(.1,.83,r.surf):smooth(.065,.68,r.surf),profile=swellAt(r.s,time,r.surf)
  const {y,bank}=contact(profile,lane)
  // Resolve a chord under the loaded portion of the board. Its projection
  // onto the station axis shortens when the channel turns across the wave.
  const slope=state?.steer?clamp(state.steer/max(7.5,state.speed),-.24,.24):0
  const yaw=(r.yaw||0)-.87*w*slope
  const reach=.776*cos(yaw),offset=-.776*sin(yaw)-reach*(r.dx||0)
  const front=contact(swellAt(r.s+reach,time,r.surf),lane+offset).y
  const rear=contact(swellAt(r.s-reach,time,r.surf),lane-offset).y
  const dy=(front-rear)/1.552
  const b=clamp(bank,-.22,.746)
  // A ripple shifts both the height and the sideways position of the water.
  // Remove its lateral component along the sloping face at the contact.
  // JS retains the full station in double precision. The water vertex
  // shader folds only after an integer number of cycles of every ripple.
  const z=-r.s
  const ripple=.055*sin(z*1.25+time*2.75+y*.93)+.009*sin(4.4*z+time*4.45-lane*2.35)
  const chop=(.12*sin(.64*lane+z*.27+time*2.16)+.066*cos(.91*z-.39*lane+time*1.9))*smooth(1,13,Math.abs(lane))
  const wet=y+.37*clamp(.5*(front+rear)-y,-.089,.089)+(.31-.2*Math.tan(b))*ripple+chop-.049
  let centre=mix(r.y,wet-lane*b,w)
  if(!r.air&&r.surf<.82){
    // At a coast entry the road narrows and sinks below the sea. Follow
    // whichever surface is supporting the bicycle to prevent floating fins.
    const road=r.y-1.86*r.surf*r.surf
    const width=r.width*(1-smooth(.045,.88,r.surf))
    const water=wet-lane*b,blend=max(0,1-Math.abs(road-water)/.126)
    const deck=mix(water,max(road,water)+.0315*blend*blend,smooth(-.16,.54,width-Math.abs(lane)))
    centre=mix(deck,centre,smooth(.68,.82,r.surf))
  }
  return {...r,y:centre,dy:mix(r.dy??0,dy,w),yaw,
    pitch:mix(r.pitch??0,Math.atan(dy)*.977,w),bank:mix(r.bank??0,b,w),spray:profile.crash,barrel:profile.curl}
}

// A strip samples these rows by index, so there is no geometry allocation
// while a breaker passes. The exterior folds over the translucent face.
const guide=`
uniform sampler2D trainTex;
uniform vec3 waterPhase;
uniform vec4 waterClock;
struct Cross{
  float x;float z;float front;float radius;
  float width;float shift;float span;float tide;
  float surf;float crash;float curl;float phase;
};
Cross readRow(int i){
  vec4 a=texelFetch(trainTex,ivec2(0,i),0);
  vec4 b=texelFetch(trainTex,ivec2(1,i),0);
  vec4 c=texelFetch(trainTex,ivec2(2,i),0);
  return Cross(a.x,a.y,a.z,a.w,b.x,b.y,b.z,b.w,c.x,c.y,c.z,c.w);
}
vec2 arc(Cross r,float phi){
  return vec2(r.front+r.width*sin(phi)+r.shift*(1.-cos(phi)),r.tide+r.radius*(1.-cos(phi)));
}
float wobble(float z,float x,float y){
  float now=waterClock.x;
  return .084*sin(z*1.25+now*2.75+y*.93)+.041*sin(4.4*z+now*4.45-x*2.35)
    +.021*cos(7.09*z-y*4.+now*7.6);
}
vec3 shape(Cross r,float u){
  float t=r.z+waterPhase.x,now=waterClock.x;
  float phi=clamp(u,0.,1.)*r.span;
  vec2 p=arc(r,phi);
  float lip=0.;
  if(u<0.){
    p.x+=u;
  }else if(u>1.){
    float v=clamp((u-1.)*2.,0.,1.);
    float feather=1.-smoothstep(1.97,3.19,r.span);
    float ridge=min(2.61,r.span-.013)-.367*feather;
    float thickness=(.719+.48*r.curl+.192*sin(.927*t+now*2.06)+.153*sin(2.04*t-3.7*now+sin(t*.6)))*r.surf;
    float a=mix(r.span,ridge,v);
    vec2 base=arc(r,a);
    vec2 norm=normalize(vec2(sin(a)*max(.1,r.radius),-cos(a)*r.width-r.shift*sin(a)));
    vec2 rim=norm*thickness*(.41+.72*v)*smoothstep(0.,.157,v);
    // Round the back of unbroken crests instead of terminating them at
    // a continuous, straight ridge above the individual foam plumes.
    p=base+rim;
    p.y-=feather*.247*v;
    if(u>1.5){
      float x=(u-1.5)*2.;
      p.x+=x;
      p.y=mix(p.y,r.tide,1.-exp(-.048*x-.0058*x*x));
    }
  }
  lip=smoothstep(.57,.999,u)*(1.-smoothstep(1.02,1.42,u));
  lip*=smoothstep(1.12,1.72,phi);
  float irregular=wobble(t,p.x,p.y);
  float chop=(.12*sin(.64*p.x+t*.27+now*2.16)+.066*cos(.91*t-.39*p.x+now*1.9))
    *smoothstep(1.,13.,abs(p.x));
  p.y+=irregular*(.31+1.84*lip)+chop+.204*lip*sin(.692*t+now*3.33+sin(t*.417));
  p.x+=irregular*(.2+lip*3.33)+lip*(.33*sin(t*.48+now*2.1)+.095*sin(t*4.6+now*5.07));
  // Side swells roll across the trough independently of the main tube.
  // Submerge the end of the strip before reaching the open-ocean grid.
  if(abs(p.x)>7.){
    float deep=.216*sin(.262*p.x+.117*t+1.71*now)+.157*cos(.174*p.x-.211*t+1.56*now);
    p.y+=smoothstep(7.,24.,abs(p.x))*deep;
  }
  p.y-=smoothstep(64.,222.,abs(p.x))*2.53;
  p.y-=1.08*(1.-smoothstep(.083,.487,r.surf));
  if(lip>0.){
    float roil=(.181*sin(.637*t-2.29*now)+.163*sin(1.261*t+1.73*now)
      +.081*sin(3.764*t-1.949*now))*(1.-r.curl)*lip;
    p.y+=roil;
    p.x-=.67*roil;
  }
  return vec3(p.x+r.x,p.y,r.z);
}
`
const vert=guide+`
varying vec3 waterAt;
varying vec3 normalOf;
varying vec4 state;
varying vec4 wave;
varying float away;
void main(){
  int i=int(position.y);
  Cross r=readRow(i);
  float u=position.x;
  vec3 p=shape(r,u);
  vec3 x=shape(r,u+.002)-shape(r,u-.002);
  vec3 z=shape(readRow(i+1),u)-shape(readRow(i-1),u);
  normalOf=normalize(cross(x,z));
  waterAt=p;
  float along=p.z+waterPhase.y;
  state=vec4(u,r.span,r.crash,r.surf);
  wave=vec4(arc(r,r.span).x+r.x,r.radius,r.curl,along);
  away=r.x;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`

const frag=traceShader+`
varying vec3 waterAt,normalOf;
varying vec4 state,wave;
varying float away;
uniform sampler2D waterMap;
uniform vec3 horizon;
uniform float velocity;
uniform vec4 entry;
uniform vec4 splash;
uniform vec3 board;
uniform vec3 pacer;
uniform float showGuide;
uniform vec2 currentLane;
${surfLight}
vec4 sampleWater(vec2 p){return texture2D(waterMap,p);}
vec2 reef(vec2 bed,vec2 low,vec2 ripple){
  float shelf=smoothstep(.071,.567,noise(bed*.019+.107*low)+.17*noise(bed*.023)-.24);
  float sand=fbm(bed*.251+.27*ripple);
  return vec2(shelf,smoothstep(.36,.61,sand-.08*noise(bed*.72)));
}
void main(){
  vec3 V=normalize(cameraPosition-waterAt);
  float dist=length(cameraPosition-waterAt);
  float s=wave.w, u=state.x, phi=u*state.y;
  float proximity=abs(waterAt.x-wave.x);
  float hit=state.z;
  float interior=smoothstep(-.13,.31,u)*(1.-smoothstep(.98,1.14,u));
  float fillet=smoothstep(.67,1.,u)*(1.-smoothstep(1.08,1.57,u));
  float seam=(1.-smoothstep(.949,1.,u))+smoothstep(1.,1.081,u);
  // Advect in arc length. Interpolating unbounded time offsets on either
  // side of the fold stretches the transition into stripes on long rides.
  float sheet=u<0.?u:phi*mix(7.7,wave.y,.61);
  float t=waterAt.z+waterPhase.x,scroll=waterClock.y;
  float drift=(.38*sin(t*.23+.79*waterClock.x)+.13*sin(t*1.19))*(.3+.7*interior);
  vec2 coord=vec2(sheet+drift,s)+waterClock.zw;
  // Two oppositely advected slope spectra plus short capillary ripples.
  vec4 low=sampleWater(coord*vec2(.019,.029)+scroll*vec2(.014,.006));
  vec4 mid=sampleWater(coord.yx*vec2(.061,.043)+vec2(scroll*-.019,.01*scroll));
  vec4 high=sampleWater(coord*vec2(.21,.276)+vec2(.04,-.068)*scroll);
  vec2 ripple=(low.xy-.5)*.65+(mid.yx-.5)*.43+(high.rg-.5)*.34;
  vec2 uv=coord+low.b*.276+mid.b*.122+.14*ripple;
  vec3 N=normalize(normalOf);
  if(dot(N,V)<0.)N=-N;
  vec3 tilt=normalize(vec3(N.y,-N.x,.0001));
  vec3 axis=normalize(cross(tilt,N));
  float strength=mix(.343,.19,interior)+fillet*.111;
  N=normalize(N+tilt*ripple.x*strength+axis*ripple.y*strength);
  float fresnel=.018+.92*pow(1.-max(.0,dot(V,N)),4.82);
  vec3 reflected=reflect(-V,N);
  vec3 above=skyBase(vec3(reflected.x,abs(reflected.y),reflected.z));
  float loopHeight=1.07+.88*smoothstep(1.54,2.91,state.y);
  float height=clamp(waterAt.y/max(.16,wave.y*loopHeight),0.,1.);
  float wrap=smoothstep(.67,2.75,phi);
  // Preserve the diagonal flow. Both axes of the drifting field must
  // land on whole texture turns over the 2,000 m interval.
  vec2 strands=vec2(uv.x*.0315+uv.y*.0405,uv.y*.0625);
  vec2 streaks=vec2(uv.x*.0815+uv.y*.1035,uv.y*.1615);
  float tendrils=sampleWater(strands+vec2(-.03*scroll,0.)).b;
  float stream=sampleWater(streaks+mid.ba*.016).b;
  float windripples=sampleWater(vec2(uv.x*.064,uv.y*.43+uv.x*.063)).b;
  float fine=high.b*.18+high.a*.21+mid.b*.31+.30*windripples;
  float fluid=.3*low.b+.2*mid.b+.22*tendrils+.171*stream+.109*fine;
  float density=clamp(fluid*.72+fine*.28,0.,1.);
  float shore=smoothstep(.23,.75,state.w);
  float hollow=smoothstep(.23,.91,wave.z);
  float glass=interior*(1.-smoothstep(.79,.997,u));
  float crestRun=sampleWater(vec2(uv.x*.021+.026*mid.y,uv.y*.147+.038*low.x)).b;
  float occlusion=interior*(.41+wave.z*.6);
  float scattered=clamp((.53*height+.47*fillet)+.61*(fluid-.51)+.135,0.,1.);
  // Short optical paths through the rolling crest transmit turquoise light.
  // The opaque core absorbs more red and the inside of the barrel is dark.
  vec3 ocean=mix(vec3(.0028,.038,.093),vec3(.012,.138,.194),fluid*.69);
  vec3 deep=vec3(.0042,.0282,.0567);
  vec3 pale=vec3(.035,.411,.385);
  vec3 volume=mix(deep,pale,pow(scattered,2.73));
  volume*=.61+.81*fluid+.18*stream;
  float backlit=smoothstep(.32,.885,height)*(1.-fillet*.73);
  volume+=backlit*vec3(.039,.154,.153)*(.41+.72*crestRun);
  volume+=vec3(.012,.054,.024)*height*max(.0,dot(sun,-N));
  float ceiling=smoothstep(.38,.95,wave.z);
  float shade=ceiling*(1.-smoothstep(1.6,7.45,abs(waterAt.x-wave.x-3.7)));
  above*=mix(1.,.091,clamp(occlusion*.96+shade*.72,0.,1.));
  vec3 face=mix(ocean,volume,interior);
  // Refracted view of submerged shelves. Shoreward sand pockets and
  // darker basalt are visible through the transparent face at low tide.
  vec2 bed=seaFloor(vec2(waterAt.x,s)+N.xz*1.64+low.rg*.66);
  vec2 rock=reef(bed,low.xy,ripple);
  float fade=overlap(bed);
  if(fade>0.)rock=mix(rock,reef(opposite(bed),low.xy,ripple),fade);
  float shelf=rock.x,stones=rock.y;
  float trough=1.-smoothstep(.098,.58,height+.217*interior);
  float depth=mix(12.4,3.12,shelf);
  vec3 iron=mix(vec3(.346,.578,.441),vec3(.023,.077,.099),stones);
  float glint=1.-smoothstep(.012,.069,abs(.52-(low.y*.69+.31*mid.x)));
  vec3 seabed=iron*exp(-vec3(.582,.186,.107)*depth);
  face+=seabed*shelf*trough*(.103+.78*max(0.,V.y))*(.59+.381*glint)*(1.-fresnel);
  face=mix(face,above*vec3(.47,.644,.89),fresnel*.49);
  face*=1.-.43*shade;
  // Cross currents make elongated optical paths and streaks of entrained
  // air, with a darker trough below the moving front.
  float streamers=smoothstep(.287,.776,.76*crestRun+.37*tendrils);
  face*=1.+glass*(.39*(streamers-.59)-.093*(1.-height)*hollow);
  face+=glass*vec3(.014,.108,.121)*streamers*backlit;
  face+=vec3(.012,.135,.137)*interior*(.27+wrap)*smoothstep(.56,.83,density);
  face*=.65+fluid*.52+fine*.28;
  float broken=fillet+(fluid-.52)*1.31+(fine-.49)*.72+.28*(stream-.44);
  float edge=smoothstep(.645,1.06,broken+.21*(crestRun-.47));
  float white=clamp((fluid-.163)*1.42,0.,1.);
  float stria=sampleWater(vec2(uv.x*.027+low.b*.08,uv.y*.262+mid.b*.041)).b;
  face+=vec3(.035,.185,.145)*interior*smoothstep(.16,.86,height)
        *smoothstep(.29,.861,.48*stria+.52*windripples);
  float beads=sampleWater(uv*vec2(.155,.24)).a;
  float foam=edge*(.251+white*.421+.177*beads);
  float spindrift=smoothstep(.883,.998,u)*(1.-smoothstep(1.04,1.38,u));
  foam+=spindrift*(.127+.283*stria+.179*windripples);
  // Uneven lace is torn from the lip and falls through the face. Use two
  // scales so distant foam reads as a streak while the near rail breaks up.
  float washline=fillet*.711+.47*stria+.27*crestRun+.12*mid.a;
  foam+=.43*smoothstep(.752,.973,washline)*smoothstep(.227,.699,height)
    *smoothstep(.293,.841,.44*beads+.34*white+.44*windripples);
  float ribbon=smoothstep(.073,.7,fillet)*smoothstep(.61,.78,density);
  foam+=ribbon*(.42+beads*.39)+.071*smoothstep(.76,.91,fine);
  float laceMask=smoothstep(.579,.76,fluid+.16*(mid.a-.4));
  foam+=.36*laceMask*(.071+beads)*smoothstep(.32,.65,mid.b);
  float smallCap=smoothstep(.34,.803,waterAt.y-.12)*smoothstep(9.,19.,abs(waterAt.x-away));
  foam+=smallCap*(.13+.55*beads)*smoothstep(.444,.704,fluid);
  foam*=shore;
  float back=waterAt.z-board.z;
  float chase=waterAt.z-pacer.z;
  float across=waterAt.x-away;
  vec4 rails=contactAt(-back);
  vec2 gap=vec2(back,chase);
  vec2 side=vec2(across)-mix(currentLane,rails.rb,smoothstep(vec2(.09),vec2(1.21),gap));
  vec2 behind=max(vec2(0.),gap);
  vec2 ridge=.338+.189*behind+(fluid-.48)*(.38+.114*behind);
  ridge+=.096*sin(2.02*behind+13.5*fluid);
  vec2 rim=abs(abs(side)-ridge);
  vec2 breaking=1.-smoothstep(vec2(.008),.223+.114*behind,rim);
  vec2 eddy=1.-smoothstep(vec2(.018),.302+.098*behind,abs(side+(.51-tendrils)*.42));
  vec2 lengthFade=smoothstep(vec2(-.47),vec2(.59),gap)*(1.-smoothstep(vec2(.72),vec2(13.2),gap));
  vec2 weight=rails.ga*lengthFade*velocity*vec2(1.,showGuide)*smoothstep(.48,.72,state.w);
  float outflow=dot(weight,breaking);
  float turbulence=dot(weight,eddy);
  float froth=smoothstep(.219,.82,fluid+.327*(beads-.361)+.129*(high.b-.37));
  float wake=(.7*outflow+.73*turbulence)*froth;
  wake*=.67+.408*mid.a+.25*high.r;
  float wash=(1.-smoothstep(.43,4.71,proximity+white*1.48))*hit;
  vec2 vertical=abs(waterAt.y-vec2(board.y,pacer.y));
  vec2 immersed=(1.-smoothstep(vec2(.055),vec2(.556),vertical))*vec2(1.,showGuide);
  vec2 ellipse=side*side*5.83+gap*gap*.792;
  vec2 hull=exp(-.863*ellipse)*immersed;
  // A fractured waterline catches sky light just outside the rail even at
  // rest. The turbulent trail separately scales with speed and load.
  vec2 wetRim=abs(ellipse-1.11+(.51-fluid)*1.44+(.5-high.z)*.55);
  vec2 lace=1.-smoothstep(vec2(.034),vec2(.51)+.58*vec2(beads),wetRim);
  float swash=dot(lace,immersed)*(.14+.56*fluid+.23*high.b);
  foam+=swash*(.84+.54*velocity);
  float shadow=dot(hull,vec2(1.,showGuide));
  face+=vec3(.018,.176,.173)*(outflow*.319+wake)*(.41+.57*white);
  foam+=wake*(.38+.603*white+.236*beads)+wash*(.09+.64*white+.27*beads)*smoothstep(.185,.545,fluid);
  // The point of entry drifts down the face after the bike has passed.
  if(splash.w>0.&&abs(waterAt.z-entry.z)<8.){
    float age=entry.w;
    vec2 delta=vec2(across-splash.y,waterAt.z-entry.z);
    delta+=vec2(.22*age,.144*age*splash.x);
    float foamFront=length(delta*vec2(1.,.443))+.273*(.48-fluid)+.13*(.44-fine);
    float pulse=1.-smoothstep(.026,.37+.273*age,abs(foamFront-.25-2.69*age));
    float boil=1.-smoothstep(.23,.92,foamFront/(1.+age*3.21));
    float laceImpact=smoothstep(.18,.816,.66*beads+.31*mid.b+.46*fluid-.16);
    foam+=(pulse*(.132+.361*laceImpact)+boil*(.149+.627*froth*laceImpact))*
      splash.w*(1.-smoothstep(.29,1.21,age))*(1.-smoothstep(.62,2.37,abs(waterAt.y-entry.y)));
  }
  float spark=max(0.,dot(reflected,sun));
  float roughness=.277+.53*fine+.226*streamers;
  face+=lightTint*(.78*pow(spark,126.)+7.31*pow(spark,2130.))*roughness
    *(1.-.93*occlusion)*(1.-.84*shade);
  vec3 whitewater=mix(vec3(.227,.477,.617),vec3(1.53,1.56,1.54),
    clamp(.43*white+.63*fine+.28*beads,0.,1.));
  whitewater*=mix(vec3(1.058,1.074,1.061),vec3(.643,.765,.863),shade*.72+hollow*interior*.179);
  // Low sun penetrates a thin rim, while the face reflects a muted sky.
  // Preserve the green-blue transmission under the curling overhang.
  float lowSun=gold*(1.-.52*air);
  if(lowSun+marine>.001){
    float flank=clamp(.56*height+.24*fillet+.35*crestRun-.13,0.,1.);
    float lit=smoothstep(-.54,.81,dot(normalize(normalOf),sun))*(1.-.72*shade);
    float rimLight=.14+.86*lit;
    vec3 rose=vec3(1.61,.551,.235);
    vec3 inky=face*vec3(.644,.427,.592);
    inky+=rose*(.009+.106*flank*flank)*rimLight*(.28+.9*streamers);
    inky+=above*(.073+.16*fresnel)*(.61+.39*lit);
    face=mix(face,inky,lowSun);
    vec3 steel=face*vec3(.676,.616,.692)+vec3(.021,.041,.074)*(.15+.63*fresnel);
    face=mix(face,steel,marine*.72);
    whitewater*=mix(vec3(1.),mix(vec3(.541,.383,.472),vec3(1.431,.712,.364),rimLight),lowSun);
    whitewater*=1.-.27*marine;
  }
  vec3 color=mix(face,whitewater,clamp(foam,0.,1.));
  color*=1.-min(.867,1.04*shadow)*(1.-.56*swash);
  color=mix(color,horizon,1.-exp(-dist*.00165*(1.+.76*smoothstep(23.,142.,dist))));
  float joinSea=max(1.-smoothstep(.34,.835,state.w),smoothstep(52.,116.,abs(across)));
  joinSea=max(joinSea,smoothstep(43.,112.,back));
  if(joinSea>0.){
    vec3 distant=surfWater(vec2(waterAt.x,s),V,dist,vec3(0.,1.,0.),-.23);
    float aboveRoll=smoothstep(.184,.71,height)*interior*smoothstep(.41,.72,state.w);
    color=mix(color,distant,joinSea*(1.-aboveRoll)*(1.-clamp(swash+wake,0.,1.)));
  }
  gl_FragColor=vec4(color,1.);
}`

// Wind tears droplets from the leading edge. Larger suspended foam plumes
// travel down with the lip, small spray arcs back off the sunlit crest.
const sprayV=guide+`
attribute vec4 seed;
uniform float pixels;
varying vec4 data;
varying vec2 offset;
void main(){
  int i=int(position.y);
  Cross r=readRow(i);
  float scale=seed.w;
  float world=r.z+waterPhase.y;
  float t=r.z+waterPhase.x,now=waterClock.x;
  float group=seed.z;
  float plume=step(.72,group);
  float wind=1.-step(.23,group);
  float mist=wind*step(.739,seed.y);
  // Each random speed spans whole cycles of the 1,000 second clock.
  float u=fract(seed.x+waterClock.y*(.61+round(scale*1450.)*.001)+world*.237);
  float a=6.283185*fract(seed.y+world*.151);
  float f=sin(a);
  vec3 start=shape(r,mix(1.,min(1.,3.15/r.span),wind));
  vec3 p=start;
  float speed=(.74+r.curl*.89);
  p.x+=speed*(u*(.31-2.*scale)+u*f*1.36)+.257*f;
  p.z+=.48*cos(a)+1.48*u*sin(3.11*a);
  p.y+=u*(2.47+wind*1.61+f*1.06+plume*.8)-u*u*(3.87+r.curl*2.3)+.27*cos(a+now);
  p.y+=.136*cos(6.*t-7.*now);
  float thick=smoothstep(.28,.91,r.curl)+r.crash*.49;
  float base=smoothstep(.26,.755,r.surf);
  float rise=(.3+.7*smoothstep(0.,.27,u))*(1.-smoothstep(.4,1.,u));
  if(plume>.5&&r.phase>.707){
    float splash=smoothstep(.71,.875,r.phase)*(1.-smoothstep(.905,.998,r.phase));
    p.x-=u*(2.3+scale*1.57)*splash;
    p.y+=u*3.25*splash;
  }
  float alpha=rise*(.18+.87*thick)*base*smoothstep(-.4,.18,p.y);
  float size=mix(.0019+.011*scale,.113+.365*scale,plume);
  if(mist>.5){
    // A sustained offshore gust shears a separate, much slower veil of mist
    // off the crest. Particle IDs are stable in world space across chunks.
    float flight=fract(seed.x+waterClock.y*(.468+round(513.*scale)*.001)+world*.091+.091*sin(t*.92));
    float gust=.63+.23*sin(t*.34+now*1.19)+.14*sin(t*.92-now*.71);
    float pulse=smoothstep(.0,.23,flight)*(1.-smoothstep(.21,1.,flight));
    p=start;
    p.x+=(.93+1.35*scale+1.32*gust)*flight;
    p.y+=flight*(2.48+f*.83+gust*2.79-3.18*flight);
    p.z+=(3.11+cos(a)*2.27+gust*2.68)*flight;
    size=.591+.59*scale+.997*flight;
    alpha=pulse*base*smoothstep(.47,.81,r.surf)*(.066+.158*gust)*(.64+.36*thick);
  }
  vec4 v=viewMatrix*vec4(p,1.);
  float dist=max(.16,-v.z);
  gl_PointSize=clamp(pixels*size/dist,1.,156.);
  gl_Position=projectionMatrix*v;
  data=vec4(alpha*(1.-smoothstep(59.,151.,dist)),plume,scale,mist);
  offset=vec2(seed.y+world*.19,seed.x+u*.2);
}`
const sprayF=`
uniform sampler2D waterMap;
uniform float gold,marine;
varying vec4 data;
varying vec2 offset;
void main(){
  float v=length(gl_PointCoord-.5);
  float foam=texture2D(waterMap,offset+gl_PointCoord*.114).b;
  float r=1.-smoothstep(.07,.495,v+data.y*.12*(.5-foam));
  float alpha=data.x*r*mix(.836,.36*foam,data.y)*(1.-smoothstep(.401,.5,v));
  if(data.w>.5){
    // The offset covers .19 * 2000 = 380 texture turns per interval.
    float strand=texture2D(waterMap,offset*(137./380.)+gl_PointCoord*vec2(.133,.235)).b;
    float falloff=1.-smoothstep(.03,.495,v);
    alpha=data.x*falloff*falloff*smoothstep(.17,.721,.66*foam+.34*strand);
  }
  if(alpha<.006)discard;
  vec3 scatter=mix(vec3(.63,.92,1.11),vec3(2.26,2.33,2.39),.63*data.z+.36*foam);
  scatter*=mix(vec3(1.),vec3(1.17,.62,.37),gold)*(1.-.32*marine);
  gl_FragColor=vec4(scatter,alpha);
}`
// The nearest 65 m get twice the longitudinal samples. Further rows
// step down at powers of two on the same world grid. Retain the far
// horizon while avoiding a high-resolution sheet beyond the visible lip.
// An aft-looking lens needs a full run-out beyond the existing 32 m wake.
// Add coarser rows behind the near field without moving any of the samples
// that the board and its particles use.
const TAIL=128,ROWS=896+TAIL
const NEAR=384,MID=576
const shift=47
const rowDistance=i=>i< -64?-43.52+(i+64)*1.36:i<0?i*.68:i<NEAR?i*.17:i<MID?65.28+(i-NEAR)*.34:130.56+(i-MID)*.68
export class Breaker{
  constructor(scene,uniforms,skyGLSL){
    const data=this.profile=new Float32Array(ROWS*12)
    const waveTex=new T.DataTexture(data,3,ROWS,T.RGBAFormat,T.FloatType)
    waveTex.needsUpdate=true
    this.contacts=new GroundContact()
    this.U={...uniforms,...this.contacts.uniforms,trainTex:{value:waveTex},pixels:{value:1024},velocity:{value:0},currentLane:{value:new T.Vector2()},
      board:{value:new T.Vector3()},pacer:{value:new T.Vector3()},showGuide:{value:0},
      entry:{value:new T.Vector4()},splash:{value:new T.Vector4(0,0,0,0)},
      firstZ:{value:0},boardSpeed:{value:new T.Vector2()},lean:{value:new T.Vector2()}}
    const coords=[]
    for(let i=33;i>0;i--)coords.push(-.19*i-248*(i/33)**3)
    for(let i=0;i<=79;i++)coords.push(i/79)
    for(let i=1;i<=26;i++)coords.push(1+i/52)
    for(let i=1;i<=38;i++)coords.push(1.5+.18*i+124*(i/38)**3)
    const cols=coords.length
    const g=new T.BufferGeometry(),v=new Float32Array((ROWS-2)*cols*3)
    const indices=new Uint32Array((ROWS-3)*(cols-1)*6)
    let id=0,tail=0
    for(let j=1;j<ROWS-1;j++){
      for(let k=0;k<cols;k++){
        v[id*3]=coords[k]
        v[id*3+1]=j
        if(k&&j>1){
          indices[tail++]=id-cols-1;indices[tail++]=id-cols;indices[tail++]=id-1
          indices[tail++]=id-1;indices[tail++]=id-cols;indices[tail++]=id
        }
        id++
      }
    }
    g.setIndex(new T.BufferAttribute(indices,1))
    g.setAttribute('position',new T.BufferAttribute(v,3))
    this.face=new T.Mesh(g,new T.ShaderMaterial({vertexShader:vert,fragmentShader:skyGLSL+frag,uniforms:this.U,side:T.DoubleSide}))
    this.face.frustumCulled=false
    const sprayGeo=new T.BufferGeometry()
    const number=460*76
    const locations=new Float32Array(3*number),seeds=new Float32Array(4*number)
    for(let i=0;i<number;i++){
      const row=floor(i/76)+2
      locations[i*3+1]=TAIL+(row<NEAR/2?2*row:row+NEAR/2)
      for(let k=0;k<4;k++)seeds[4*i+k]=mod(sin((i%76)*3.248513+k*37.47)*7283.821,1)
    }
    sprayGeo.setAttribute('position',new T.BufferAttribute(locations,3))
    sprayGeo.setAttribute('seed',new T.BufferAttribute(seeds,4))
    this.spray=new T.Points(sprayGeo,new T.ShaderMaterial({uniforms:this.U,vertexShader:sprayV,
      fragmentShader:sprayF,transparent:true,depthWrite:false}))
    this.spray.frustumCulled=false;this.spray.renderOrder=4
    this.rails=railSpray(guide,this.U,TAIL)
    scene.add(this.face,this.spray,this.rails)
    this.face.visible=this.spray.visible=this.rails.visible=false
  }
  update(cam,s,route,base,time,ride){
    const at=ride.r,front=route.sample(s+326,false)
    const active=at.surf>0||front.surf>0||route.sample(s-27,false).surf>0
    this.face.visible=this.spray.visible=active
    this.rails.visible=active&&at.surf>.43&&ride.speed>.5
    if(!active)return
    const first=(floor(s/.68)-shift)*.68
    const a=this.profile
    const aft=cam.userData.surfDolly>0
    for(let j=aft?0:TAIL;j<ROWS;j++){
      const d=first+rowDistance(j-TAIL),r=route.sample(d,false)
      const fade=smooth(56,149,s-d),envelope=r.surf*(1-fade)
      const w=swellAt(d,time,envelope)
      // An already spent lip subsides into a broken shoulder. Without this
      // the aft lens can see empty, near-circular arches receding over the
      // ocean. Leave the near contact and the pace rider's line untouched.
      const spent=max(smooth(8.,23.,s-d),smooth(29.,68.,d-s))
      if(spent>0){
        const peak=1.247+.143*sin(.497*d+time*1.56)+.127*sin(.337*d-time*1.21)
        w.span=mix(w.span,peak,spent)
        w.radius*=1.-(.382+.21*w.crash)*spent
        w.curl*=1.-.91*spent
        w.crash=mix(w.crash,.29+.228*sin(.44*d+1.83*time),spent)
      }
      const i=j*12
      a[i]=r.x;a[i+1]=base-d;a[i+2]=w.front;a[i+3]=w.radius
      a[i+4]=w.width;a[i+5]=w.shift;a[i+6]=w.span;a[i+7]=w.tide-fade*1.61
      a[i+8]=envelope;a[i+9]=w.crash;a[i+10]=w.curl;a[i+11]=w.phase
    }
    this.U.trainTex.value.needsUpdate=true
    this.U.pixels.value=clamp((cam.userData.pixels||1180)*.93,430,2260)
    this.U.velocity.value=smooth(.1,9,ride.speed)
    this.contacts.update(ride)
    const rider=onWater(at,time,ride.lane,ride),g=ride.guide,lead=onWater(route.sample(g.s),time,g.lane,g)
    this.U.board.value.set(at.x+ride.lane,rider.y+rider.bank*ride.lane+(ride.flying||0),base-s)
    this.U.pacer.value.set(lead.x+g.lane,lead.y+lead.bank*g.lane,base-g.s)
    const hit=ride.splash
    if(hit){
      const age=ride.time-hit.time
      const at=onWater(route.sample(hit.s),time-age,hit.lane)
      this.U.entry.value.set(at.x+hit.lane,at.y+hit.lane*at.bank,base-hit.s,age)
      this.U.splash.value.set(hit.speed,hit.lane,at.bank,hit.load)
    }else this.U.splash.value.w=0
    this.rails.geometry.setDrawRange(0,hit?this.rails.geometry.attributes.position.count:4800)
    this.U.firstZ.value=base-first
    this.U.currentLane.value.set(ride.lane,g.lane)
    this.U.boardSpeed.value.set(ride.speed,g.speed)
    this.U.lean.value.set(ride.lean-.086*ride.steer,g.lean)
    this.U.showGuide.value=ride.companion===false?0:lead.surf
    const step=6*176,offset=aft?0:TAIL*step
    this.face.geometry.setDrawRange(offset,Math.min(this.face.geometry.index.count,rowsToDraw(cam)*step)-offset)
  }
}
function rowsToDraw(cam){return cam.userData.low?736+TAIL:ROWS-3}

import {cloudShadow} from './atmosphere.js'
import {bedSize} from './seabed.js'

// Spatial frequencies on the chart divide the atmosphere's 92,160 m
// interval. Closer wavelets use mapped.xy, repeating over exactly 2 km.
// The crest of a wave outruns its foam. Advect the foam for a little
// longer than the front and filter both as they approach the horizon.
export const seaLight=cloudShadow+`
uniform float zTravel,coastal;
uniform sampler2D bed,reefField;
uniform float reefOrigin;

vec3 islandWater(vec2 p,vec3 V,float d){
  float t=waterClock.y;
  vec2 wind=vec2(.00034*p.x-p.y/5120.,p.y/1536.+.00029*p.x);
  vec4 gust=seaNoise(wind+vec2(.00041,-.00027)*now);
  vec4 trade=textureLod(waterMap,wind/vec2(3.,5.)+vec2(.00032,-.00017)*now,3.);
  vec4 weather=textureLod(polarMap,wind/vec2(2.,5.)+vec2(-.00016,.00014)*now,3.65);
  vec2 drift=(weather.ag-.5)*.071+(trade.rg-.5)*.013;
  vec2 wave=vec2(.00091*p.x+p.y/3072.,p.y/512.-.00058*p.x)+drift;
  vec4 w=seaNoise(wave+vec2(.001,-.003)*t);
  vec4 crossSea=seaNoise(vec2(wind.y,-wind.x)*vec2(3.,4.)+vec2(.002,.001)*t+.76*drift.yx);
  vec4 chopSea=texture2D(waterMap,wave*vec2(3.,6.)+vec2(.003,-.012)*t,-.28);
  vec2 packet=vec2(.00178*p.x+p.y/1536.,p.y/384.-.00103*p.x);
  vec4 roll=polar(packet+t*vec2(.002,-.006));
  vec2 shift=(roll.ga-.5)*.043+(w.bg-.5)*.019;
  vec4 froth=polar(wave*vec2(7.,5.)+shift+vec2(.012,-.021)*t);
  float broad=1.-smoothstep(845.,5470.,d);
  float breeze=smoothstep(.271,.683,.28*gust.b+.27*trade.r+.45*trade.b);
  float breaking=smoothstep(.05,.95,breeze+.31*marine);
  vec2 swell=(w.rg-.5)*.31+(crossSea.gr-.5)*vec2(-.135,.264);
  vec2 slope=(swell+(chopSea.rg-.5)*.312)*(.69+.52*breaking)*(.61+.39*broad);
  float nearWater=1.-smoothstep(18.,228.,d);
  if(nearWater>0.)slope+=nearWater*(chop(mapped.xy)*.406+oceanNormal.xz);
  // Near land the same cloud shadow crosses trees, road and water.
  // Offshore, softer patches and changing wind roughness dominate.
  float remote=smoothstep(127.,1086.,d);
  vec3 drifted=at+vec3(drift.x,0.,drift.y)*819.*remote;
  float localShade=cloudShade(drifted,now,zTravel);
  float overcast=smoothstep(.264,.726,.56*weather.a+.27*weather.g+.17*gust.r);
  float sunlight=mix(localShade,.63+.39*overcast,.59*remote);
  float skies=smoothstep(.223,.729,trade.b*.31+gust.b*.26+.43*weather.g);
  float light=(1.-1.39*(1.-sunlight))*(.653+.59*skies);

  // The near chart is rasterised from the actual coast geometry. Its
  // levels give local depth and the land fraction over 3, 16 and 150 m.
  const vec2 span=${bedSize};
  vec2 uv=vec2(.5,0.)+vec2(at.x,-at.z-zTravel)/span;
  float nearCoast=(1.-smoothstep(1300.,1570.,d))*(1.-smoothstep(19.,58.,at.z-cameraPosition.z));
  float origin=(-cameraPosition.z-zTravel)/span.y;
  vec2 rim=textureLod(bed,uv,0.).rg;
  float beach=textureLod(bed,uv,2.25).g;
  float shelf=textureLod(bed,uv,4.8).g;
  float bay=textureLod(bed,vec2(uv.x,max(uv.y,origin+8./span.y)),6.).g;
  float depth=max(0.,16.-31.875*rim.r+at.y);
  vec2 sandBar=(trade.gr-.5)*213.+(gust.gb-.5)*116.+(w.gb-.5)*33.;
  vec2 sandUV=uv+sandBar/span;
  sandUV.y=clamp(sandUV.y,origin-59./span.y,origin+1620./span.y);
  float sand=textureLod(bed,sandUV,4.64).r;
  float under=mix(depth,max(3.6,15.77-31.875*sand),smoothstep(1.3,5.1,depth));
  float floorLight=max(0.,exp(-under*.138)-.09);
  float reef=sat(.92*floorLight+.35*smoothstep(.02,.55,shelf)+.29*smoothstep(.01,.48,bay));

  // A continuous coast-distance chart follows both offshore island chains.
  // Its wide sampling footprint hides the 8 m terrain grid. The wave
  // slows and refracts as it crosses the bank and approaches the shore.
  vec2 atoll=vec2(at.x+2308.,reefOrigin-at.z+4.)/8192.;
  float reefs=255.*texture2D(reefField,atoll,.46).r;
  float charted=max(smoothstep(337.,544.,abs(at.x)),1.-nearCoast)
                *(1.-smoothstep(3910.,5250.,d));
  float vicinity=sat(.67*shelf+.81*bay+.41*beach);
  float sandbank=mix(255.,128.*(1.-vicinity),nearCoast*smoothstep(.003,.098,vicinity));
  float range=mix(sandbank,reefs,charted);
  float barrier=max(.03,range+(gust.g-.5)*34.+(trade.g-.5)*57.+(roll.a-.5)*23.+(w.b-.5)*8.);
  float lagoon=(1.-smoothstep(4.,161.,barrier))*(.37+.44*trade.r+.23*gust.b);
  float basis=max(reef*nearCoast,lagoon);
  float coral=.39*roll.g+.21*chopSea.b+.24*crossSea.g+.16*gust.b;
  float shallow=sat(basis*(.72+.58*coral));

  float phase=.123*barrier+6.44*(1.-exp(-barrier*.028))+1.17*waterClock.x;
  phase+=1.43*w.g+.74*roll.g;
  float width=min(3.141593,fwidth(phase));
  float visible=1.-smoothstep(.4,3.07,width);
  float pulse=cos(phase);
  float band=1.-smoothstep(33.,69.,abs(barrier-77.));
  float exposure=smoothstep(.315,.62,.39*gust.g+.29*trade.b+.32*crossSea.g);
  float energy=band*exposure*(.65+.61*breeze);
  float breaker=mix(.134,smoothstep(.811-.075*width,.986,pulse),visible)*energy;
  float remains=mix(.27,smoothstep(.095,.948,cos(phase-.869)),visible)*energy;
  float foamBody=smoothstep(.188,.782,.41*froth.r+.32*roll.g+.27*chopSea.a);
  float principal=.29+.64*foamBody+.23*froth.g;
  float lines=breaker*principal+remains*(.07+.42*foamBody);
  float tide=depth*1.42+1.71*waterClock.x+2.4*w.b+.72*roll.g;
  float washline=smoothstep(.24,.96,cos(tide));
  float fringe=sat(.72*rim.g+.87*beach+.51*exp(-depth*.82));
  float wash=(fringe+(.19+.49*washline)*shelf)*principal*nearCoast;
  float surge=(1.-smoothstep(3.,21.,range+8.*(w.g-.5)))*principal*charted;
  float crest=.64*w.g+.26*chopSea.g+.1*crossSea.b;
  float caps=smoothstep(.674,.856,crest)*smoothstep(.406,.727,chopSea.b+.24*froth.r);
  float foam=sat((.11+.51*breaking)*caps*broad+.72*wash+.84*surge+.92*lines);

  // Shade the lee of the front. Breaking foam scatters sunlight a little
  // into the nearby trough and the shallow bed focuses narrow moving rays.
  slope*=1.+.58*energy*visible*sin(phase);
  vec3 n=normalize(vec3(slope.x,1.,slope.y));
  vec3 refl=reflect(-V,n);
  float horizonView=smoothstep(-.24,.17,refl.y);
  float offshore=smoothstep(.239,.78,.35*trade.g+.22*gust.b+.43*weather.a);
  vec3 water=mix(vec3(.001,.029,.081),vec3(.004,.126,.188),offshore);
  water*=.89+.22*roll.a+.087*(crossSea.b-.5);
  float vent=smoothstep(.286,.759,.32*roll.g+.31*crossSea.b+.22*trade.a+.15*froth.g);
  vec3 coralBed=mix(vec3(.008,.185,.218),vec3(.012,.328,.347),vent);
  vec3 brightBed=mix(vec3(.026,.378,.342),vec3(.209,.626,.511),vent);
  water=mix(water,coralBed,smoothstep(.027,.651,shallow));
  water=mix(water,brightBed,smoothstep(.389,1.,shallow));
  if(seaDetail>.5&&nearWater>0.){
    vec2 bedUV=mapped.xy+refract(-V,n,.75).xz*min(8.,under);
    vec4 sunFocus=polar(bedUV*.062+vec2(.013,-.019)*t);
    float clarity=nearWater*shallow*smoothstep(.049,.68,V.y);
    water+=vec3(.107,.26,.178)*sunFocus.b*clarity*(.41+.78*vent);
  }
  water*=light*(.807+.294*dot(n,sun))*(.84+.315*coral);
  water*=1.-.216*energy*visible*(.5+.5*sin(phase-.46));
  water+=vec3(.016,.112,.077)*light*remains;
  water*=mix(vec3(1.),vec3(.782,.534,.716),gold*(1.-.5*air));
  water*=mix(vec3(1.),vec3(.726,.718,.787),marine);
  float fresnel=.022+.356*pow(1.-sat(dot(n,V)),4.67);
  vec3 sky=min(skyBase(vec3(refl.x,abs(refl.y),refl.z)),vec3(1.47));
  sky=mix(vec3(.129,.192,.276),sky,.49+.51*horizonView);
  vec3 scattered=mix(vec3(.367,.476,.611),vec3(.948,1.1,1.16),skies);
  float incidence=smoothstep(.013,.411,refl.y);
  sky=mix(sky,scattered,(.096+.312*incidence)*(1.-.72*overcast));
  sky*=.91+.08*weather.g;
  vec3 sea=mix(water,sky*vec3(.472,.611,.791),fresnel*(.261+.739*light));
  vec3 halfway=normalize(V+sun);
  float facet=sat(dot(n,halfway));
  float glitter=.176*pow(facet,58.)+2.64*pow(facet,630.)+9.23*pow(facet,2260.);
  sea+=lightTint*glitter*smoothstep(.59,1.,sunlight)*(.18+.82*broad)*(1.-.92*marine);
  vec3 spray=mix(vec3(.244,.467,.491),vec3(1.1,1.28,1.39),.21+.71*foamBody);
  spray*=light*mix(vec3(1.),vec3(1.11,.716,.472),gold)*(1.-.37*marine);
  sea=mix(sea,spray,foam);
  vec3 offshoreAir=mix(sea,horizon*vec3(.41,.638,.913),1.-exp(-d*.000106));
  if(d>4750.)offshoreAir=mix(offshoreAir,skyBase(-V),.58*smoothstep(4750.,14100.,d));
  return offshoreAir;
}
`

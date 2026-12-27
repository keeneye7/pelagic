import {cloudShadow} from './atmosphere.js'
import {bedSize} from './seabed.js'

// Wave lengths are in metres. Wind and crossed swell travel at different
// velocities. The longitudinal periods divide the atmosphere's 92,160 m
// floating-origin cycle so a long ride never resets the offshore waves.
export const seaLight=cloudShadow+`
uniform float zTravel,coastal;
uniform sampler2D bed,reefField;
uniform float reefOrigin;
vec3 islandWater(vec2 p,vec3 V,float d){
  vec2 wave=vec2(.00091*p.x+p.y/3072.,p.y/512.-.00058*p.x);
  vec2 wind=vec2(.00034*p.x-p.y/5120.,p.y/1536.+.00029*p.x);
  vec4 w=seaNoise(wave+vec2(.001,-.0031)*now);
  vec4 crossSea=seaNoise(vec2(wind.y,-wind.x)*vec2(3.,4.)+vec2(.0021,.0014)*now);
  vec4 chopSea=texture2D(waterMap,wave*vec2(3.,6.)+vec2(.003,-.012)*now,-.56);
  vec4 gust=seaNoise(wind+vec2(.00041,-.00027)*now);
  vec4 trade=textureLod(waterMap,wind/vec2(3.,5.)+vec2(.00032,-.00017)*now,3.);
  float broad=1.-smoothstep(850.,5600.,d);
  float breeze=smoothstep(.31,.67,.26*gust.b+.27*trade.r+.47*trade.b);
  float breaking=smoothstep(.003,.98,breeze);
  vec2 swell=(w.rg-.5)*.35+(crossSea.gr-.5)*vec2(-.142,.23);
  vec2 slope=(swell+(chopSea.rg-.5)*.373)*(.67+.49*breeze)*(.74+.26*broad);
  float nearWater=1.-smoothstep(18.,188.,d);
  if(nearWater>0.)slope+=nearWater*(chop(mapped.xy)*.43+oceanNormal.xz);
  vec3 n=normalize(vec3(slope.x,1.,slope.y));
  vec3 refl=reflect(-V,n);
  refl.y=abs(refl.y);
  float sunlight=cloudShade(at,now,zTravel);
  float skies=smoothstep(.33,.66,trade.b*.72+gust.b*.28);
  float light=(1.-1.32*(1.-sunlight))*(.72+.48*skies);

  // Shallow reef colour, wind-blown wash and shore breakers follow the
  // actual coast. Fade before the distant island skirt and guard strips.
  const vec2 span=${bedSize};
  vec2 uv=vec2(.5,0.)+vec2(at.x,-at.z-zTravel)/span;
  float nearCoast=(1.-smoothstep(1300.,1570.,d))*(1.-smoothstep(19.,58.,at.z-cameraPosition.z));
  float origin=(-cameraPosition.z-zTravel)/span.y;
  vec2 rim=textureLod(bed,uv,0.).rg;
  float beach=textureLod(bed,uv,2.25).g;
  float shelf=textureLod(bed,uv,4.8).g;
  float bay=textureLod(bed,vec2(uv.x,max(uv.y,origin+8./span.y)),6.).g;
  float depth=max(0.,16.-31.875*rim.r+at.y);
  // Keep the waterline sharp. Deeper sand and patch reefs scatter
  // through a wider footprint, hiding the graded road's buried retaining edge.
  vec2 sandBar=(trade.gr-.5)*267.+(gust.gb-.5)*134.+(w.gb-.5)*36.;
  vec2 sandUV=uv+sandBar/span;
  sandUV.y=clamp(sandUV.y,origin-59./span.y,origin+1620./span.y);
  float sand=textureLod(bed,sandUV,4.64).r;
  float under=mix(depth,max(3.6,15.77-31.875*sand),smoothstep(1.3,5.1,depth));
  float floorLight=max(0.,exp(-under*.142)-.105);
  float reef=sat(1.03*floorLight+.34*smoothstep(.02,.55,shelf)+.36*smoothstep(.01,.48,bay));
  float coral=.53*w.b+.28*chopSea.b+.19*crossSea.g;
  // Blend from the streamed harbour bed to the actual volcanic coastline.
  // The outer islands use a stretched section of the same topography.
  vec2 atoll=vec2(at.x+2308.,reefOrigin-at.z+4.)/8192.;
  float reefs=255.*texture2D(reefField,atoll).r;
  float charted=max(smoothstep(336.,555.,abs(at.x)),1.-nearCoast)
                *(1.-smoothstep(3910.,5250.,d));
  float vicinity=sat(.64*shelf+.85*bay+.42*beach);
  float sandbank=mix(255.,126.*(1.-vicinity),nearCoast*smoothstep(.002,.064,vicinity));
  float range=mix(sandbank,reefs,charted);
  float barrier=range+(gust.g-.5)*59.+(trade.g-.5)*53.+(w.b-.5)*18.;
  float lagoon=(1.-smoothstep(2.,149.,barrier))*(.41+.41*trade.r+.21*gust.b);
  float shallow=sat(max(reef*nearCoast,lagoon)*(.64+.7*coral));
  float offshore=smoothstep(.33,.68,.51*trade.g+.31*gust.b+.18*gust.g);
  vec3 water=mix(vec3(.001,.036,.151),vec3(.001,.127,.254),offshore);
  water=mix(water,vec3(.001,.396,.503),smoothstep(.04,.64,shallow));
  water=mix(water,vec3(.066,.734,.588),smoothstep(.42,1.,shallow));
  water*=light*(.82+.237*dot(n,sun))*(.84+.31*coral);

  // Mip-filtered, broken crests. Their bright side faces the wind and
  // their torn edge is carried forward with the shorter waves.
  float crest=.73*w.g+.27*chopSea.g;
  float caps=smoothstep(.708,.872,crest)*smoothstep(.46,.72,chopSea.b+.22*crossSea.a);
  float front=sin(depth*1.46-1.67*now+4.1*w.b);
  float fringe=sat(.56*rim.g+beach+.56*exp(-depth*.91));
  float lace=smoothstep(.32,.73,chopSea.b+.33*chopSea.a);
  float wash=(fringe+.51*shelf*smoothstep(.58,.96,front))*lace*nearCoast;
  // Sloping banks refract the swell. Broken, moving fronts form outside
  // the lagoon, with a softer remnant of white water behind each lip.
  float blur=min(12.,.49*fwidth(barrier));
  float band=1.-smoothstep(34.,61.,abs(barrier-78.));
  float wavelet=cos(barrier*.151+now*1.18+1.93*w.g);
  float breaker=smoothstep(.76-blur*.047,.974,wavelet);
  float exposure=smoothstep(.435,.631,.43*gust.g+.28*trade.b+.29*crossSea.g);
  float principal=smoothstep(.32,.65,chopSea.b+.13*chopSea.a);
  float lines=breaker*band*exposure*(.24+.94*principal);
  float surge=(1.-smoothstep(3.,18.,range+7.*(w.g-.5)))*lace*charted;
  float foam=sat((.14+.33*breaking)*caps*broad+.89*wash+surge+.95*lines);

  float fresnel=.026+.346*pow(1.-sat(dot(n,V)),4.7);
  vec3 sky=min(skyBase(refl),vec3(1.37));
  sky=mix(sky,vec3(.72,.92,1.09),skies*.134);
  vec3 sea=mix(water,sky*vec3(.47,.59,.85),fresnel*(.305+.695*light));
  vec3 halfway=normalize(V+sun);
  float facet=sat(dot(n,halfway));
  float glitter=.236*pow(facet,49.)+3.21*pow(facet,603.)+7.6*pow(facet,1610.);
  sea+=lightTint*glitter*smoothstep(.59,1.,sunlight)*(.29+.71*broad);
  sea=mix(sea,vec3(.99,1.21,1.36)*light,foam);
  vec3 offshoreAir=mix(sea,horizon*vec3(.47,.73,.95),1.-exp(-d*.000102));
  if(d>4750.)offshoreAir=mix(offshoreAir,skyBase(-V),.58*smoothstep(4750.,14100.,d));
  return offshoreAir;
}
`

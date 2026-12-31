// SPDX-License-Identifier: MIT
// Bind repairs to the route, never to the moving camera. River and the
// third crossing stage share one road surface in their overlapping extent.
// Using a nearby origin keeps the narrow fill joints stable on long legs.
export function wearingOrigin(route){
  // Midrange of the ten measured station deltas, 5,887.04–5,887.09 m.
  // Their centre lines were conditioned separately (≤25 mm residual).
  if(route.mode==='kr-cross-03')return -5887.065
  if(route.mode==='kr-river-01')return 0
  return (route.offset??0)%2029
}

// No extra draw, texture or CPU updates. The inherited sealed pavement
// provides a prefiltered relief / aggregate field. Overlay individually
// sized, staggered cold repairs with a thin bitumen edge, lifted paint and
// an exposed stony shoulder. Longitudinal brush lines follow the wheel path.
// A patch never spans a page boundary. Filter in travel and lateral units
// independently, so a narrow cut can't flash on the road to the horizon.
export const roadWear=`
  float roadFog=1.-smoothstep(.047,.55,dt);
  float xs=vKrRoad.x;
  float margin=1.-smoothstep(.016,.26,abs(side-3.18));
  float stones=clamp((grain-.081)*6.35+(grit-.145)*1.22,.0,.34);
  float freckle=clamp((.086-grain)*8.64+(.5-sealB.b)*.344,-.31,.47);
  float exposed=clamp(.64+.72*gutter+.21*margin-.46*rubber,.31,1.);
  float fresh=1.-smoothstep(.004,.031,abs(vKrBank.z));
  float repairGate=(1.-step(1.5,surfaceKr))*(1.-vKrRoad.w);
  vec3 hRoad=fract(floor(uKr/27.)*vec3(.1031,.1939,.1378)+vec3(.327,.47,.94));
  hRoad+=dot(hRoad,hRoad.yzx+19.19);
  hRoad=fract((hRoad.xxy+hRoad.yzz)*hRoad.zyx);
  float along=mod(uKr,27.)-6.7-13.5*hRoad.z;
  float across=xs-(hRoad.x-.5)*5.72;
  float offsetKr=(sealA.b-.5)*.047+(moss-.179)*.092;
  vec2 cut=vec2(abs(across+.026*along+.39*offsetKr)-(.28+.41*hRoad.z),
                abs(along-.34*across+offsetKr)-(.81+3.66*hRoad.y));
  float repairKr=step(.592,hRoad.y)*repairGate*roadFog;
  vec2 dull=1.-smoothstep(vec2(-aa,-dt),vec2(aa,dt),cut);
  float faceKr=repairKr*dull.x*dull.y;
  float rimKr=repairKr*max(band(cut.x,.013,aa)*dull.y,band(cut.y,.021,dt)*dull.x)
                 *(1.-smoothstep(.02,.123,dt));
  vec3 fillKr=mix(aggregate*.68,vec3(.048,.058,.067),.21+.63*hRoad.x);
  albedo=mix(albedo,fillKr*(.8+.14*coarse+.23*sealB.b),faceKr*.78);
  albedo=mix(albedo,vec3(.021,.024,.027),.75*rimKr);
  albedo*=1.+(stones*.38-freckle*.77)*exposed*(.36+.64*roadFog);
  // Vehicle rubber is a broad dark polish. The hairline of a crack must
  // not be a perfect mirror, even at grazing angles to the afternoon sun.
  albedo*=1.-.041*fresh*rubber*repairGate;
  wear*=clamp(1.-(.67*faceKr+.48*rimKr+.79*stones+.35*freckle)*roadFog,.22,1.);
  wet=clamp(wet+.08*faceKr+.096*rimKr-.19*stones,.02,.61);
  depthRelief+=roadFog*(.00113*faceKr-.00086*rimKr+.00068*(stones-freckle));
`

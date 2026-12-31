// SPDX-License-Identifier: MIT
import {aggregateGLSL} from '../../landscape/aggregate.js'

export const landInputs=`
#ifdef KR_LAND
  varying vec4 vKrLand;
  uniform sampler2D krLitter;
  uniform float krPatina;
  ${aggregateGLSL}
#endif
`
// Existing mapped lane colours, lumber joints, traffic islands, crossing
// paint and oil repairs remain on the same mesh. Put loose soil on the
// country verge only. Shallow cuts modulate the gravel but never the DEM.
export const countrySeal=`
#ifdef KR_LAND
  vec2 wayMetres=vec2(xs,uKr);
  float resolveKr=1.-smoothstep(.034,.297,dt);
  vec4 mineral=wayPaving(wayMetres,resolveKr);
  float summit=vKrLand.w;
  float bound=journeyKr?1.-smoothstep(.01,.64,vKrBank.x):1.;
  float layer=vKrLand.x*bound*(1.-.86*step(1.5,surfaceKr))*(1.-.68*vKrRoad.w);
  float ironKr=journeyKr?abs(vKrBank.w):krLook.w;
  float neutral=(1.-.81*min(1.,ironKr))*(1.-.81*trailKr)*(1.-.59*step(.5,surfaceKr));
  float relief=clamp((mineral.g-.075)*4.43,-.24,.47);
  float patinaKr=layer*krPatina;
  vec3 originalKr=albedo*(1.+relief*layer);
  vec3 roadbed=mix(diffuseColor.rgb,mineral.rgb,.846);
  roadbed*=1.075-.123*rubber-.142*fray-.226*seam-.19*fix-.23*faceKr;
  float shadeAsphalt=1.-.45*smoothstep(3.14,3.56,side);
  albedo=mix(originalKr,roadbed*shadeAsphalt,layer*neutral*.84);
  wear*=mix(1.,mineral.w,patinaKr);
  depthRelief+=.00109*relief*layer*resolveKr;
  // Weathered right shoulder on the pass, with a narrow unpainted left
  // lip. Preserve the blue guide on the opposite approach.
  if(summit>.001&&vKrBank.x< -1.001){
    float right=smoothstep(2.819-aa,2.819+aa,xs);
    vec3 shoulderAsphalt=roadbed*mix(vec3(1.),vec3(1.51,.692,.59),right);
    albedo=mix(albedo,shoulderAsphalt*shadeAsphalt,summit);
    line=mix(line,band(side-2.822+edgeSway*.6,.048,aa),summit);
  }
  float brushKr=xs<0.?vKrLand.y:vKrLand.z;
  vec3 detritus=texture2D(krLitter,wayMetres*.744).rgb;
  float driftKr=.16*(moss-.153)+.19*(grit-.136)+.092*(sealB.b-.5);
  float shard=1.-smoothstep(.036,.214,3.475-side+driftKr+relief*.146);
  float scatter=smoothstep(.11,.227,detritus.r)*smoothstep(2.61,3.47,side);
  float vergeLeaves=clamp(shard*.93+.73*scatter*resolveKr,0.,1.)*brushKr;
  albedo=mix(albedo,detritus*.851,vergeLeaves);
#endif
`

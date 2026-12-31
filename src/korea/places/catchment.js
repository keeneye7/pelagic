// SPDX-License-Identifier: MIT
// Broad timber and soil, sampled in the stage frame rather than centred
// on the player. Use the already-resident forest atlas under the tree line.
// No displacement of the height field and no new render target.
export const ridgeCover=`
  vec3 slopeBase=texture2D(krWoods,p*vec2(.00316,.00348)).rgb;
  vec3 slopeFold=texture2D(krWoods,vec2(p.y,-p.x)*.01391+vec2(.37,.22)).rgb;
  float crowns=clamp(.9*(slopeBase.r-.45)+.95*(slopeFold.r-.45),-.52,.59);
  float coverKr=smoothstep(.12,.61,slopeBase.g*.77+slopeFold.g*.43);
  float valleys=clamp(.71+.29*slopeBase.b+.78*crowns,.35,1.48);
  vec3 canopyBed=mix(vec3(.091,.124,.059),vec3(.024,.066,.043),coverKr)*valleys;
  canopyBed+=vec3(.024,.014,.008)*smoothstep(.53,.93,slopeFold.b);
  canopyBed=mix(canopyBed,vec3(.044,.108,.098),.46*smoothstep(286.,1310.,d));
  float protectedKr=max(max(krDistrict.x,krDistrict.w),max(krDistrict.y,krDistrict.z));
  float outsideRoad=smoothstep(43.,157.,d)*(1.-protectedKr)*(1.-rockMask*(.59-.3*coverKr));
  float bankKr=smoothstep(.004,.119,grade)+.24*krGrove.x;
  float hills=outsideRoad*clamp(krGrove.x*(.51+.36*bankKr)+.33*krGrove.y,0.,.93);
  diffuseColor.rgb=mix(diffuseColor.rgb,canopyBed,hills);
  // Scattered scree on tall cuts. Salt-dark basalt in Jeju has less of
  // the orange oxide found on inland faces.
  diffuseColor.rgb*=mix(vec3(1.),vec3(.53,.594,.667),krGrove.z*rockMask*.89);
`

// Freshwater gets a muted silt-green band, sea gets a transparent-looking
// shallow shelf and a ragged foam line driven by the moving wind spectrum.
// krWet is coverage of an actual shoreline cell, never measured bathymetry.
export const shallowWater=`
  float shallowKr=1.-smoothstep(.499,.99,krWet.x);
  float crossWave=clamp(.48+1.09*gustKr+1.66*surgeKr,.01,.99);
  float fringe=clamp(shallowKr+.14*crossWave,0.,1.);
  float horizonKr=smoothstep(-.065,.291,reflected.y);
  vec3 tide=mix(vec3(.022,.062,.063),vec3(.014,.122,.174),sea);
  vec3 riverSilt=mix(vec3(.08,.122,.062),vec3(.034,.103,.099),krBasin.x);
  vec3 shallows=mix(riverSilt,vec3(.024,.341,.266)+krBasin.y*vec3(.014,.051,.026),sea);
  float seaClarity=sea*krBasin.y;
  vec3 bankLight=mix(tide,shallows,fringe*(.64+.29*crossWave));
  deep=mix(deep,bankLight,.54+.27*seaClarity);
  vec3 airBand=mix(vec3(.419,.584,.681),vec3(.092,.284,.469),horizonKr);
  sky=mix(sky,airBand,(.16+.273*sea)*(1.-smoothstep(.13,.8,krDusk)));
  sky*=.88+.12*horizonKr+.107*crossWave;
  f=clamp(f*(.89-.16*seaClarity)+.021,0.,1.);
  float lace=sea*smoothstep(.51,.93,crossWave+.149*spray)*clamp(shallowKr*1.54,0.,1.);
  foam+=lace*(.143+.21*spray)*(1.-smoothstep(92.,211.,dist));
`

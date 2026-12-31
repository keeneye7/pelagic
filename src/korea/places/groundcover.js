// SPDX-License-Identifier: MIT
// Same orientation and world-space wavelengths on the two independent
// meshes. All three lookups reuse the ride's existing, tiled sRGB sources.
// The field photograph has a relatively narrow linear green range. Let the
// earth photograph describe worn patches and the blades supply the detail.
// Stone coursing follows one world grid over the ribbon skirt and the DEM.
export const forecourtStone=`
  vec2 slabs=mat2(.99939,-.03490,.03490,.99939)*vKrGround/vec2(1.177,.744);
  vec2 slabPx=max(fwidth(slabs),vec2(.003));
  float slabVis=1.-smoothstep(.115,.48,max(slabPx.x,slabPx.y));
  vec2 seamPx=abs(fract(slabs+.5)-.5);
  vec2 grout=1.-smoothstep(vec2(.013)-slabPx*.57,vec2(.013)+slabPx*.57,seamPx);
  float cutline=max(grout.x,grout.y)*slabVis;
  vec2 tileKey=floor(slabs);
  float aggregateKr=fract(.381*tileKey.x+.539*tileKey.y+.252*fract(.137*tileKey.x)*tileKey.y);
  vec2 course=abs(fract((slabs+.5)/vec2(6.,13.))-.5);
  vec2 coursePx=slabPx/vec2(6.,13.);
  vec2 gridLine=1.-smoothstep(vec2(.045,.035)-coursePx*.57,vec2(.045,.035)+coursePx*.57,course);
  float ribbonKr=max(gridLine.x,gridLine.y)*(1.-smoothstep(.034,.183,max(coursePx.x,coursePx.y)));
  vec3 stoneKr=mix(vec3(.298,.289,.253),vec3(.162,.183,.179),ribbonKr);
  stoneKr*=clamp(.734+sodBed.g+.783*sodMat.r,.62,1.22);
  stoneKr*=1.-.39*cutline+slabVis*.247*(aggregateKr-.5);
`
export function turf(field,earth){
  return `
    vec2 sodUV=mat2(.839,.544,-.544,.839)*vKrGround;
    vec3 sodBed=texture2D(${earth},sodUV.yx*vec2(.021,.016)).rgb;
    vec3 sodMat=texture2D(${field},vKrGround*.081+(sodBed.rb-.127)*.093).rgb;
    vec3 sodTip=texture2D(${field},sodUV*.357).rgb;
    float sodStem=dot(sodTip,vec3(2.55,2.81,.719));
    float sodLight=clamp(.224+sodStem*.726+2.13*(sodMat.r-.144),.46,1.49);
    float sodDry=smoothstep(.116,.287,sodBed.r+.53*(sodMat.r-.156));
    float sodRoot=1.-smoothstep(.053,.129,sodBed.g+.39*(sodTip.g-.119));
    vec3 sodLeaf=mix(vec3(.048,.097,.036),vec3(.141,.169,.053),sodDry);
    vec3 sodSoil=vec3(.142,.103,.056)*clamp(.544+3.05*sodBed.r,.61,1.64);
    vec3 sodField=mix(sodLeaf*sodLight,sodSoil,.53*sodRoot);
    float sodRelief=.021*sodStem+.037*sodMat.r-.013*sodRoot;
  `
}

// The two projections have fixed axes in island space. Blending by slope
// avoids any change in texel coordinates when a normal turns a corner.
// The lower frequency relief drives changes in colour, shadow and growth.
export const strata=`
  float cliffMask=archipelago*(1.-.68*blend)*smoothstep(.769,.928,bare+.12*slope+.06*cliff);
  vec2 skew=vec2(leaf.g-.5,canopy.b-.52);
  vec2 warp=vec2((folds.b-.5)*.91+(billow-.136)*3.2,.51*(leaf.b-.47)+.47*(field.g-.48));
  float horizontal=p.x*.26+p.z*.125+warp.x;
  vec2 zFace=(vec2(p.x,-p.y+horizontal)+warp*1.43)/vec2(64.,32.);
  vec2 xFace=(vec2(p.z,-p.y-horizontal*.5625)+warp.yx*1.26)/vec2(64.,32.)+vec2(.293,.46);
  vec2 sides=pow(abs(n.zx),vec2(4.));
  sides/=max(.00015,sides.x+sides.y);
  vec3 broken=texture2D(strataColor,zFace).rgb*sides.x+texture2D(strataColor,xFace).rgb*sides.y;
  vec3 cutZ=texture2D(strataSlope,zFace).rgb-vec3(.5);
  vec3 cutX=texture2D(strataSlope,xFace).rgb-vec3(.5);
  float bulge=cutZ.b*sides.x+cutX.b*sides.y;
  vec3 chipped=vec3(cutZ.r,cutZ.g,0.)*sides.x+vec3(0.,cutX.g,-cutX.r)*sides.y;
  float seep=.286*leaf.r+.19*field.g+.356*canopy.g+.38*(scar.b-.6)
    +.27*(1.-slope)-.435*bulge+.071*chipped.y;
  float vines=smoothstep(.433,.649,seep);
  vec3 lichen=mix(vec3(.051,.074,.027),vec3(.101,.147,.039),field.b);
  float detail=dot(broken,vec3(.31,.58,.11));
  vec3 coarse=mix(broken,vec3(detail),.42)*vec3(.808,1.026,.983);
  vec3 shingle=clamp((.467+3.31*l)*(.794+.858*leaf.r)*(.934+.503*bulge),.31,1.72)*coarse;
  vec3 wetrock=mix(shingle,lichen*(.384+2.15*detail+1.29*leaf.r),.79*vines);
  // Oxides collected under runoff give the otherwise uniform grey rock a
  // warm edge where the face is exposed.
  wetrock*=mix(vec3(.723,.899,.897),vec3(1.144,.963,.771),smoothstep(.17,.77,field.g+.56*skew.x));
  n=normalize(n+cliffMask*(chipped*1.582+.19*spur));
  float rugged=archipelago*(1.-blend)*smoothstep(.34,.89,bare+.246*slope-.091);
  stone=mix(stone,wetrock,.932*rugged);
  shade*=1.+rugged*(.73*bulge+.315*chipped.y);
`

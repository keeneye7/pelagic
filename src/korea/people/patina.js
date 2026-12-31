// SPDX-License-Identifier: MIT
// The expression bake stores two widths of each signed crease in bind
// space. Keep a little of the broad form when the face relaxes. Fine
// relief uses the same mip chain and footprint as the moving skin.
// This variant is only compiled for adult portraits with visible wear.
import {Vector2} from 'three'
import {random} from './identity.js'

const relief=`
  float patina=skinDepth*ridge*portraitYears.x;
  vec2 lowerOrbit=(point-vec2(33.,-11.))/vec2(18.,7.);
  float hollowEye=exp(-dot(lowerOrbit,lowerOrbit));
  float jawCrease=point.x-16.+.545*(point.y+38.)+.009*pow(abs(point.y+43.),2.);
  float laughLine=exp(-.129*jawCrease*jawCrease-.0046*(point.y+53.)*(point.y+53.));
  float arc=point.y+.00158*point.x*point.x+1.34*sin(cheek.x*152.+portraitYears.y);
  float forehead=exp(-.006*(point.y-35.)*(point.y-35.)-.00059*point.x*point.x);
  float ripple=sin(arc*.85+.26*sin(arc*1.57));
  float browEtch=forehead*smoothstep(.53,.99,ripple)*fade;
  float detailLine=dot(lines.rg,vec2(1.))*fade;
  float slack=dot(lines.ba,vec2(1.))*(.31+.42*fade);
  float etch=patina*(.42*detailLine+.83*slack-.28*browEtch-.36*laughLine-.17*hollowEye);
  furrow+=etch;
  // Warm, irregular pigment islands at the cheekbone. Never lay spots
  // across the lip, cornea or orbital margin. Coordinates are in mm.
  vec2 skinPatch=(cheek.xy+vec2(.23,-.09)*cheek.z)*185.+portraitYears.y;
  vec3 cellW=fract(floor(skinPatch).xyx*vec3(.1729,.5293,.3851));
  cellW+=dot(cellW,cellW.zxy+19.92);
  vec3 keyW=fract((cellW.zxy+cellW.xyy)*cellW.zyx);
  float spot=length((fract(skinPatch)-.22-.56*keyW.xy)*vec2(1.,1.31));
  float pigment=(1.-smoothstep(.035,.235,spot))*smoothstep(.66,.96,keyW.z)*high*fade*patina;
  diffuseColor.rgb*=1.+vec3(.26,.32,.31)*etch-vec3(.18,.312,.34)*pigment
    -patina*vec3(.062,.124,.095)*hollowEye;
`
export function patina(material,age,id){
  if(age<=30)return
  const original=material.onBeforeCompile,key=material.customProgramCacheKey()
  const years=new Vector2(Math.min(1,(age-30)/40),6.28*random(875+id))
  material.customProgramCacheKey=()=>key+'-years'
  material.onBeforeCompile=(shader,renderer)=>{
    original(shader,renderer)
    shader.uniforms.portraitYears={value:years}
    const gate='vec3 throatPos='
    if(!shader.fragmentShader.includes(gate))throw Error('Missing bind-space skin')
    shader.fragmentShader='uniform vec2 portraitYears;\n'+shader.fragmentShader
      .replace(gate,relief+gate)
      .replace('float oils=.546-','float oils=.546+.061*patina-')
  }
}

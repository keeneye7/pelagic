// SPDX-License-Identifier: MIT
// Metric interior boxes in object space and a coarse, world-space roof field.
// The extra lookups only run in the detailed tier of the Seoul window shader.
// No photographs or baked-in camera direction.
export const roofMapSize=352
export const frontageUniforms=`
  uniform vec2 krRoofOrigin;
  uniform sampler2D krRoofs;
  // Sample roof elevation above sea level, including its foundation.
  float krOccluder(vec3 point){
    vec2 uv=(point.xz-krRoofOrigin)/${roofMapSize}.;
    float border=1.-smoothstep(.385,.485,max(abs(uv.x),abs(uv.y)));
    float roof=texture2D(krRoofs,.5+uv).r*255.;
    return border*smoothstep(-2.4,2.4,roof-point.y)*smoothstep(.1,12.,roof);
  }
`
export const frontage=`
  float paneAA=max(.003,max(fwidth(at.x),fwidth(at.y)));
  float legibility=(1.-smoothstep(.069,.321,paneAA))*(1.-smoothstep(99.,166.,span));
  if(krCivil>.5&&legibility>.0){
    float ground=local.y*size.y-4.;
    float podium=step(-.89,ground)*(1.-smoothstep(3.17,3.47,ground));
    float floorLevel=1.-smoothstep(2.92,4.11,ground);
    vec3 tangentKr=vec3(face.z,0.,-face.x);
    float nv=max(.013,dot(viewer,face));
    float fres=1.-nv;
    // Trace the ray into a virtual room. Components are in fractions of a
    // room per metre. Take the first of the wall, ceiling or back plane.
    vec2 win=mix(inner,vec2(inner.x,clamp(ground/3.34,.0,.999)),podium);
    vec2 dir=-vec2(dot(viewer,tangentKr),viewer.y)*divisions/size;
    vec2 edge=abs(step(vec2(0.),dir)-win)/max(abs(dir),vec2(.0001));
    float depth=mix(2.17,4.03,lit);
    float t=min(min(edge.x,edge.y),depth/nv);
    vec2 hit=clamp(win+t*dir,vec2(0.),vec2(1.));
    float back=t*nv/depth;
    float reveal=1.-smoothstep(.053,.148,t*nv);
    float jamb=1.-smoothstep(.011,.065,abs(.5-hit.x)-.429);
    float ceiling=smoothstep(.976,.998,hit.y);
    float floorKr=1.-smoothstep(.026,.127,hit.y);
    float roomShade=.211+.568*(1.-back)+.138*jamb;
    vec3 insideKr=mix(vec3(.067,.079,.096),vec3(.239,.192,.132),lit)*roomShade;
    insideKr*=1.-.483*floorKr-.373*reveal;
    // Baffle and the vertical silhouettes of interior partitions.
    float screenKr=1.-smoothstep(.079,.092+paneAA,abs(hit.x-(.194+.51*lit)));
    insideKr*=1.-.48*screenKr*smoothstep(.71,.98,back);
    float lightLine=1.-smoothstep(.037,.049+paneAA,abs(back-.419));
    float lamps=ceiling*lightLine*step(.266,lit)*(1.-smoothstep(.251,.414,abs(hit.x-.5)));
    insideKr+=vec3(.635,.494,.341)*lamps;
    // Project several samples against nearby mapped buildings. A reflected
    // line moves with the rider while a physical mullion stays put.
    vec3 o=vFaPosition+face*.72;
    vec3 bend=ray+vec3(.013,.022,.014)*(lit-.5);
    float nearBlock=max(krOccluder(o+12.*bend),krOccluder(o+27.*bend));
    float farBlock=max(krOccluder(o+48.*bend),krOccluder(o+81.*bend));
    float roof=max(nearBlock,.743*farBlock);
    vec3 softSky=mix(vec3(.116,.149,.167),sky,smoothstep(-.087,.381,ray.y));
    vec3 rimKr=mix(softSky,vec3(.078,.098,.112)*(.619+.57*lit),roof);
    float returnKr=clamp(.221+.327*curtain+.51*fres*fres+.131*local.y,.15,.886);
    vec3 pane=mix(insideKr,rimKr,returnKr);
    float shutter=flats*step(.392,lit)*smoothstep(.66,.692,win.y+.416*(lit-.39));
    pane=mix(pane,vec3(.323,.308,.266)*(.632+.46*lit),.784*shutter);
    vec2 borderKr=abs(win-.5);
    float railing=1.-smoothstep(.011,.019+paneAA,abs(win.y-.246));
    float trim=max(1.-smoothstep(.016,.019+paneAA,borderKr.x),railing*.62);
    trim=max(trim,smoothstep(.456-.65*paneAA,.474+paneAA,borderKr.x));
    // A projecting transom and separate entrances.
    float fascia=smoothstep(2.79,2.94,ground)*(1.-smoothstep(3.46,3.62,ground));
    float glint=1.-smoothstep(.027,.067+paneAA,abs(ground-2.912));
    vec3 alloy=mix(vec3(.077,.098,.112),vec3(.396,.381,.323),style);
    vec3 detail=mix(pane,alloy,.76*trim);
    float rebate=1.-smoothstep(.019,.133,abs(inner.y-.858));
    vec3 solidKr=solid*(1.-.26*rebate-.287*floorLevel);
    float panes=max(glass*(1.-floorLevel),podium*smoothstep(.082,.218,ground));
    vec3 finishKr=mix(solidKr,detail,panes);
    finishKr=mix(finishKr,mix(vec3(.036,.083,.086),vec3(.142,.087,.062),style),fascia);
    float cleanKr=panes*(1.-trim*.86)*(1.-fascia);
    float edgeDark=mix(.57,1.,smoothstep(-.15,1.12,ground));
    vec3 filled=finishKr*(.712+.28*vertical)*edgeDark;
    diffuseColor.rgb=mix(diffuseColor.rgb,filled,legibility);
    vec3 shine=vec3(.388,.352,.252)*gleam*(1.-roof)+rimKr*.176*returnKr;
    vec3 stripKr=vec3(.62,.418,.182)*(.209+.927*krDusk);
    vec3 lampsKr=stripKr*(lamps+krDusk*emission*(.37+.61*(1.-back)));
    glassAdd=mix(glassAdd,cleanKr*(shine+lampsKr)+stripKr*glint*.74,legibility);
  }
`

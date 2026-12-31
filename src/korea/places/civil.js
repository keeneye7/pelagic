// SPDX-License-Identifier: MIT
// Finishing detail on the existing structural instances. The formwork,
// water marks and bolted seams are local to one pour or girder, in metres.
// They move neither with the viewing direction nor with the route origin.
// All new relief shares the existing depth, shadow and instance passes.
export const civilFinish=`
  float raisedKr=0.;
  if(krCivil>.5){
    vec3 krSize=vFaScale;
    vec3 krAt=vFaLocal*krSize;
    vec3 krFootprint=fwidth(krAt);
    float krFine=1.-smoothstep(46.,90.,length(cameraPosition-vFaPosition));
    float krLong=max(krSize.x,krSize.z);
    float krShort=min(krSize.x,krSize.z);
    float krSaturation=max(max(coating.r,coating.g),coating.b)-min(min(coating.r,coating.g),coating.b);
    bool pierKr=krSize.y>3.38 && krShort>.81 && krLong<6.5 && krSaturation<.152 && led<.5;
    bool webKr=krLong>3.17 && krSize.y>.15 && krSize.y<2.29 && krSaturation>.099 && led<.5;
    bool slabKr=krLong>2.2 && krShort>.339 && krSize.y>.31 && krSaturation<.139 && led<.5;
    if(krFine>.001 && (pierKr||slabKr||webKr)){
      float xFace=step(abs(vFaLocal.z),abs(vFaLocal.x));
      float across=mix(krAt.x,krAt.z,xFace);
      float reach=mix(krSize.x,krSize.z,xFace);
      float top=krSize.y*.5-krAt.y;
      float bottomKr=krSize.y-top;
      float onDeck=step(.63,facing);
      vec2 pierUv=vec2(across,top);
      vec2 faceUV=mix(pierUv,krAt.xz,onDeck);
      vec2 panelWidth=mix(vec2(reach,krSize.y),krSize.xz,onDeck);
      vec2 aa=max(mix(vec2(mix(krFootprint.x,krFootprint.z,xFace),krFootprint.y),
        krFootprint.xz,onDeck),vec2(.00046));
      // Runoff follows gravity on a vertical face. Use a skewed integral
      // of centimetre and metre streaks, averaged as the footprint widens.
      vec2 seed=vec2(vFaKey*37.21,vFaKey*6.28);
      vec2 channel=pierUv*vec2(5.42,.093)+seed;
      float xk=floor(channel.x),yk=floor(channel.y);
      vec2 curve=smoothstep(vec2(0.),vec2(1.),fract(channel));
      float flow=mix(mix(roomHash(vec2(xk,yk)),roomHash(vec2(xk+1.,yk)),curve.x),
        mix(roomHash(vec2(xk,yk+1.)),roomHash(vec2(xk+1.,yk+1.)),curve.x),curve.y);
      float grit=clamp(streakKr*2.86+.44,.03,1.);
      float water=smoothstep(.414,.94,flow+.19*grit)*(1.-onDeck)*(1.-smoothstep(.087,.27,aa.x));
      float shadeTop=1.-smoothstep(.21,1.82,top);
      float shortRun=1.-smoothstep(1.23,4.56,top+.75*(1.-flow));
      vec3 film=vec3(1.);
      if(webKr){
        // Paired flanges, splice plates and punched fasteners. Subpixel
        // bolts blend back into the mean colour of the zinc primer.
        vec2 line=krSize.x>krSize.z?krAt.xz:krAt.zx;
        vec2 width=krSize.x>krSize.z?krFootprint.xz:krFootprint.zx;
        float webAA=max(.001,max(width.x,aa.y));
        float spanShort=abs(fract((line.x+.63)*.1525)-.5)/.1525;
        float strip=1.-smoothstep(.119-webAA,.137+webAA,spanShort);
        float seam=1.-smoothstep(.006,.021+webAA,abs(spanShort-.137));
        float pitch=abs(fract(mix(krAt.y,line.y,onDeck)/.264+.27)-.5)*.264;
        float bolt=length(vec2(spanShort-.068,pitch));
        float boltMask=(1.-smoothstep(.014-webAA,.019+webAA,bolt))*(1.-smoothstep(.012,.065,webAA));
        float arch=1.-smoothstep(.0,.134+aa.y,min(top,bottomKr));
        float shade=mix(.78,1.,smoothstep(.031,.214,top))-.11*arch;
        float rivet=strip*.097-seam*.258+boltMask*.46;
        film=vec3(mix(shade,.867,onDeck)+rivet-.098*water);
        raisedKr=(.008*strip+.0061*boltMask)*krFine;
      }else{
        vec2 pour=vec2(1.113,1.518);
        vec2 joint=abs(fract((faceUV+vec2(.019,.0))/pour+.5)-.5)*pour;
        vec2 taper=1.-smoothstep(vec2(.038),vec2(.128),aa);
        vec2 reveals=(1.-smoothstep(.004-.5*aa,.011+.5*aa,joint))*taper;
        float seam=max(reveals.x,reveals.y);
        float variation=roomHash(floor((faceUV+vec2(.019,.0))/pour)+seed);
        float radius=length(joint-vec2(.263,.357));
        float tie=(1.-smoothstep(.017-aa.x,.024+aa.x,radius))*taper.x*taper.y;
        float line=1.-smoothstep(.012,.071,min(joint.x,joint.y));
        float pigment=.943+.099*variation-.181*seam-.289*tie+.021*line;
        float shadow=pierKr?(.26*shadeTop+.12*shortRun):(.134*(1.-onDeck));
        float edge=max(0.,panelWidth.x*.5-abs(faceUV.x));
        float worn=(1.-smoothstep(0.,.03+aa.x,edge))*taper.x;
        float stain=water*(.109+.146*shortRun+.071*grit);
        float wet=pierKr?.153*water*smoothstep(3.76,10.83,top):0.;
        film=vec3(pigment-shadow+.064*worn)-vec3(.834,1.,1.163)*stain-vec3(.89,.777,.78)*wet;
        raisedKr=krFine*(-.003*seam-.005*tie+.001*grit);
      }
      diffuseColor.rgb*=mix(vec3(1.),clamp(film,vec3(.404),vec3(1.43)),krFine);
    }
  }
`
export const civilNormal=`
  if(krCivil>.5){
    vec3 krDx=dFdx(-vViewPosition),krDy=dFdy(-vViewPosition);
    vec3 krTx=cross(krDy,normal),krTy=cross(normal,krDx);
    float krDet=dot(krDx,krTx);
    vec3 krH=dFdx(raisedKr)*krTx+dFdy(raisedKr)*krTy;
    normal=normalize(normal-.91*krH*sign(krDet)/max(1.e-9,abs(krDet)));
  }
`

// The reddish box beams, underside dirt and zinc rails are all in the same
// instance pass. Primary sunlight stays in three.js; the small broad lobe
// below is the cool open-river reflection on the shaded side of the web.
export const causeway=`
  float krLacquer=0.,krAnodized=0.;
  vec3 krReturn=vec3(.0);
  if(krCauseway.w>.001){
    vec3 krStep=vFaPosition-krCauseway.xyz;
    vec3 krView=cameraPosition-vFaPosition;
    vec3 krN=normalize(vFaNormal);
    float krNear=1.-smoothstep(89.,199.,length(krView));
    float krMask=krCauseway.w*krNear*(1.-smoothstep(339.,444.,length(krStep.xz)));
    float krAngle=abs(dot(krN,normalize(krView)));
    float krSkyFacing=clamp(.38+.53*krN.y-.367*krN.z,0.,1.);
    float krMinimum=min(vFaScale.x,vFaScale.z);
    float krLongest=max(max(vFaScale.x,vFaScale.z),vFaScale.y);
    float krMetal=max(coating.g,coating.b);
    float krSteel=step(.084,coating.r-krMetal)*step(.163,coating.r)*smoothstep(2.47,5.16,krStep.y);
    float krMiddle=max(krMinimum,min(vFaScale.y,max(vFaScale.x,vFaScale.z)));
    float krZinc=step(.92,krLongest)*(1.-smoothstep(.088,.255,krMiddle))*
      (1.-smoothstep(.055,.156,abs(coating.g-coating.r)))*step(.085,krMetal);
    krAnodized=krZinc*krMask;
    krLacquer=krSteel*krMask;
    // Occlusion at the web-flange joint. Fade the return along the outside
    // edge of the fascia so it does not read as a painted-on highlight.
    // Compare the solid angle of the 33 m deck above the sample with
    // the bright edge facing the river. Normal to the OSM deck centreline
    // is (0.993, 0.121) here on both courses. It is local to this crossing.
    float krAcross=abs(dot(krStep.xz,vec2(.9927,.1207)));
    float krCeiling=1.-smoothstep(10.,21.,krAcross);
    float krShelter=krCeiling*krMask*smoothstep(2.6,14.3,krStep.y)*
      (1.-smoothstep(15.37,16.52,krStep.y));
    float krLip=(.5-abs(vFaLocal.y))*vFaScale.y;
    float krOccl=(1.-smoothstep(.001,.29,krLip))*(1.-facing)*step(.41,vFaScale.y);
    float krSeam=smoothstep(.256,.759,-krN.y);
    float krBackwash=smoothstep(.61,.99,1.-krAngle);
    float krCoatRough=clamp(.761+gritKr*1.319,.681,1.283);
    vec3 krProtect=vec3(1.151,.635,.602)*krCoatRough;
    // Occlusion under the steel belly is strongest at the inner lip.
    // The outside flange still receives direct light at the open end.
    float krUndercut=(1.-.42*krOccl)*(1.-.536*krSeam);
    diffuseColor.rgb*=mix(vec3(1.),krProtect*krUndercut,krLacquer);
    float krBrushed=(.11+.72*krSkyFacing+.25*krBackwash)*(.887+.48*gritKr);
    krReturn+=krAnodized*vec3(.109,.131,.155)*krBrushed;
    krReturn+=krLacquer*krUndercut*vec3(.053,.014,.009)*
      (.109+.693*krBackwash+.177*krSeam+.526*krSkyFacing);
    // Dry mineral bloom at the foot, runoff underneath the bearing pads.
    float krMineral=step(2.81,vFaScale.y)*step(.678,krMinimum)*
      (1.-smoothstep(.052,.177,abs(coating.r-coating.b)))*(1.-facing);
    float krWaterLine=1.-smoothstep(-.1,.427,krStep.y+.639*streakKr);
    float krRains=smoothstep(4.62,9.251,krStep.y)*(.29-.78*streakKr);
    float krBounce=1.-smoothstep(1.32,5.92,krStep.y);
    diffuseColor.rgb*=mix(vec3(1.),mix(vec3(1.077,1.005,.936),vec3(.654,.912,1.113),krBounce*krCeiling)*
      (1.-krRains-.282*krWaterLine),krMineral*krMask);
    // The edge concrete below the crash barrier weathers much faster
    // than the structural web. Track this edge in deck coordinates,
    // with erosion bands in metres and a second longer runoff streak.
    float krSkirt=step(.16,krMinimum)*(1.-step(.311,krMinimum))*
      step(.74,vFaScale.y)*(1.-step(1.02,vFaScale.y))*step(2.427,krLongest)*
      step(5.27,krStep.y)*(1.-facing);
    if(krSkirt>.01){
      float sideKr=(vFaLocal.y+.5);
      float uKr=dot(vFaPosition.xz,vec2(.81,.937));
      float tideKr=.29+.119*sin(2.089*uKr)+.086*cos(6.317*uKr);
      float scaleKr=.473+.51*streakKr+.51*smoothstep(tideKr,tideKr+.27,sideKr);
      scaleKr-=.21*smoothstep(.53,.98,sideKr);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.986,1.029,1.041)*scaleKr,krMask);
    }
    float krVault=krShelter*(.389+.329*krSeam+.081*krOccl);
    diffuseColor.rgb*=1.-krVault;
    krReturn*=1.-.832*krDusk;
    krReturn*=1.-.88*krVault;
  }
`

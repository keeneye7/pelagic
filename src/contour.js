// Bind-space tailoring. The rounded V and split back straps meet at
// the shoulder. The woven panel remains opaque throughout a stroke.
export const contourPattern=`
  if(contourKit>.5){
    float v=.368+1.34*(sqrt(ax*ax+.000064)-.008);
    float strap=ax-(.074-.013*smoothstep(.434,.535,y));
    float outer=.181-.074*smoothstep(.352,.431,y)-.012*smoothstep(.434,.535,y)-ax;
    float frontCut=min(outer,mix(v-y,strap,smoothstep(.433,.462,y)));
    #ifdef YUNA_SCOOP
      float q=ax*ax;
      float scoop=.370+4.1*q+619.*q*q;
      float strapIn=.088-.011*smoothstep(.433,.529,y);
      float strapOut=.18-.069*smoothstep(.346,.440,y)-.013*smoothstep(.44,.53,y);
      float frontPanel=mix((scoop-y)/(1.+ax*19.),ax-strapIn,smoothstep(.426,.451,y));
      frontCut=min(strapOut-ax,frontPanel);
    #endif
    float spineX=.038+.043*smoothstep(.397,.526,y);
    float racerBack=max(.327+.038*smoothstep(.018,.144,ax)-y,
      .017-abs(ax-spineX));
    float trim=.255+.011*smoothstep(.026,.132,ax);
    topEdge=min(min(y-trim,.119-.283*cover.x),mix(frontCut,racerBack,backPanel));
  }
`

// Small additive displacements in metres. The posterior chain and
// quadriceps already have separate phase envelopes in the rider rig.
// Fade before the centreline so alternating legs cannot open a seam.
export const contourMotion=`
  if(contourKit>.5){
    float side=smoothstep(.014,.084,abs(position.x));
    float rear=smoothstep(.016,.094,position.z);
    float seat=exp(-pow(abs((y+.009)/.083),2.))*rear*side;
    float thigh=exp(-pow(abs((y+.157)/.118),2.))*side;
    float weight=1.-smoothstep(.04,.35,zones.x);
    float drive=dot(effort.xy,vec2(.61,.39));
    stretch+=weight*(.0032*seat*drive+.0016*thigh*dot(action.xy,effort.xy));
    transformed.y+=weight*seat*drive*.0021;
  }
`

export const contourDye=`
  if(contourKit>.5){
    float depth=waist-y;
    float belt=1.-edgeAA(depth-.045);
    float inset=depth-.049-.034*backPanel*(1.-smoothstep(.0,.163,ax));
    float panel=ax-.152+.017*cos(18.*y-4.*z);
    float outer=smoothstep(.117,.176,ax);
    float bandY=y-.255-.011*smoothstep(.026,.132,ax);
    float neckline=piping(topEdge-.005,.00095);
    float underBand=1.-edgeAA(bandY-.03);
    float bevel=piping(bandY-.03,.0011);
    float sidePanel=smoothstep(.089,.136,ax);
    float stripe=piping(inset,.00105)+.58*piping(inset-.004,.0007);
    float seams=stripe+piping(panel,.0011)+piping(y-hem-.023,.0012);
    vec2 knit=vec2(ax+.36*z,y-.26*z);
    float fine=1.-smoothstep(.35,1.65,length(fwidth(knit*390.)));
    float rib=sin(1512.*knit.x)*fine;
    float grain=yarn(knit*vec2(451.,701.))*fine;
    float tension=smoothstep(.0003,.006,stretch);
    float hip=exp(-pow(abs((y+.061)/.048),2.))*(1.-backPanel);
    float sideLoad=loadPose.z*smoothstep(.0,.075,ax)*sign(x);
    float slack=hip*(1.-.72*tension)*smoothstep(.0,.8,loadPose.x);
    float ripple=sin(252.*y+63.*ax+34.*z+1.76*sideLoad+1.35*sin(51.*ax));
    float armFold=exp(-pow(abs((y-.345)/.052),2.))*sidePanel;
    float relief=sin(254.*y-53.*ax+1.9*loadPose.y+1.6*sideLoad);
    vec3 shell=mix(inkMain,inkDark,.36*sidePanel+.35*underBand);
    cloth=shell*(1.+.21*grain+.079*rib*underBand-.29*neckline-.23*bevel+.046*relief*armFold);
    cloth=mix(cloth,inkFlash,.115*neckline+.16*bevel*sidePanel);
    float logo=printName(vec2(.5-x/.063,.5+(bandY-.015)/.013))*(1.-backPanel);
    if(proofMode<.5)cloth=mix(cloth,inkPrint,.83*logo);
    vec3 base=mix(shortDye,mix(inkMain,inkDark,.32),matchTop);
    float grip=1.-edgeAA(y-hem-.021);
    shorts=base*(1.+.095*tension+.13*grain+.07*rib*(belt+grip)-.24*belt-.17*grip-.21*seams
      -.15*edgeAA(panel)+.044*slack*ripple);
    float glint=.089*piping(inset+.0019,.0011)+.058*piping(panel+.0018,.001);
    shorts=mix(shorts,inkFlash,glint*(.54+.46*backPanel));
    float tab=outer*piping(z+.004,.016)*(piping(y-hem-.032,.0017)+piping(y-hem-.038,.0009));
    float tag=printName(vec2(.5+x/.068,.5-(depth-.022)/.014))*backPanel;
    shorts=mix(shorts,inkFlash,clamp(.91*tab+(proofMode<.5?.78*tag:0.),0.,1.));
    #ifdef YUNA_MARL
      vec2 threadP=vec2(x+.34*z,y-.021*x);
      float marl=yarn(threadP*vec2(183.,527.))*(1.-smoothstep(.55,1.95,length(fwidth(threadP*300.))));
      float tuft=yarn(threadP*vec2(70.,190.));
      float heather=.98+.11*marl+.056*tuft+.013*rib+.028*slack*ripple;
      cloth=inkMain*(.92*heather-.157*piping(topEdge-.006,.00091)-.066*neckline);
      shorts=base*(.942*heather-.099*seams-.048*grip-.06*belt-.051*edgeAA(panel));
    #endif
    foldHeight=.00051*lowMask*(seams+slack*ripple)+.00048*topMask*(neckline+bevel+armFold*relief);
  }
`

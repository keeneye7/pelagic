// Pattern distances are evaluated in the bind mesh. The front uses a
// bonded support panel and broad shoulder straps. The crossed back and
// the lower elastic are one continuous piece at both side seams.
export const hardPattern=`
  if(hardKit>.5&&contourKit<.5){
    float narrow=smoothstep(.413,.514,y);
    float line=.416+.079*pow(min(1.,ax/.083),2.46);
    float cap=.116-.022*narrow+.061*(1.-smoothstep(.351,.426,y));
    float corner=max(line-y,ax-(.066-.017*narrow));
    float chestEdge=min(corner,cap-ax);
    float ribs=.347-.023*(1.-smoothstep(.031,.133,ax));
    float crossX=.078-.078*(1.-smoothstep(.406,.557,y))+.052*(1.-smoothstep(.322,.411,y));
    float backStrap=.019-abs(ax-crossX);
    float insert=.138-ax-.035*smoothstep(.364,.412,y);
    float crossFront=min(max(ribs-y,min(backStrap,insert)),.181-ax);
    float under=.251+.008*smoothstep(.047,.127,ax);
    float wrap=mix(chestEdge,crossFront,backPanel);
    topEdge=min(y-under,min(wrap,.119-.283*cover.x));
  }
`
export const hardDye=`
  if(hardKit>.5&&contourKit<.5){
    float seam=topEdge;
    float facing=1.-edgeAA(seam-.008);
    float distanceY=y-(.251+.008*smoothstep(.047,.127,ax));
    float stay=1.-edgeAA(distanceY-.033);
    float curve=distanceY-.039-.008*sin(31.*ax)-.072*smoothstep(.084,.157,ax);
    float dart=.113-ax-.016*cos((y-.358)*21.);
    float wing=(1.-edgeAA(dart))*(1.-backPanel)*(1.-stay);
    float arc=atan(x,z);
    float strip=sin(261.*arc+1.4*sin(y*22.));
    float close=1.-smoothstep(.75,3.1,fwidth(arc*261.));
    vec2 dir=vec2(arc*.147,y);
    float grain=yarn(dir*vec2(427.,654.));
    float micro=1.-smoothstep(.63,2.7,length(fwidth(dir*491.)));
    float phase=1.+.158*grain*micro;
    float stitch=.71+.29*cos((.69*x+.75*z+y)*1631.)*micro;
    float thread=piping(seam-.0056,.00079)*stitch+piping(seam-.0086,.00047);
    float faceFold=piping(curve,.0012)*(1.-backPanel)*(1.-stay);
    float wrapped=piping(distanceY-.031,.0011);
    float mark=printName(vec2(.5-(x+.061)/.057,.5+(y-.374)/.0134))*(1.-backPanel);
    float shoulder=(1.-smoothstep(.005,.015,abs(y-.469)))*backPanel;
    float checkRib=stay*(.093*strip*close);
    vec3 pigment=mix(inkMain,inkDark,.16*wing+.21*facing+.44*stay);
    pigment*=phase*(1.+checkRib-.31*thread-.195*faceFold-.49*wrapped);
    pigment=mix(pigment,inkFlash,.37*piping(distanceY-.029,.00073)*smoothstep(.05,.121,ax));
    pigment=mix(pigment,inkFlash,clamp(shoulder*.17+.029*facing,0.,1.));
    if(proofMode<.5)pigment=mix(pigment,inkPrint,mark*.94);
    cloth=pigment;
    // High-waisted shorts, contoured back yoke, bonded cuffs and two
    // short reflective registration marks on the outer thigh.
    vec3 liner=mix(shortDye,mix(inkMain,inkDark,.41),matchTop);
    float panel=waist-y;
    float belt=1.-edgeAA(panel-.046);
    float bandLine=piping(panel-.043,.0012)+.5*piping(panel-.048,.00066);
    float hipLine=panel-.056-.025*backPanel*(1.-smoothstep(.02,.128,ax));
    float sideLine=ax-.151+.024*sin(18.*y+z*7.);
    float thighSeam=piping(sideLine,.00133);
    float highlights=piping(y-hem-.031,.00159)+piping(y-hem-.024,.00093);
    float badge=smoothstep(.145,.181,ax)*piping(z+.004,.017)*highlights;
    float turnup=1.-edgeAA(y-hem-.018);
    shorts=liner*phase*(1.-.16*turnup-.21*belt-.35*bandLine-.24*piping(hipLine,.00127)-.26*thighSeam);
    shorts*=1.+.067*strip*close*belt;
    shorts=mix(shorts,inkFlash,.78*badge);
    float backType=printName(vec2(.5+x/.061,.5-(panel-.021)/.014))*backPanel;
    if(proofMode<.5)shorts=mix(shorts,inkFlash,backType*.82);
    float underarm=exp(-pow(abs((ax-.123)/.032),2.))*exp(-pow(abs((y-.368)/.056),2.));
    float seat=exp(-pow(abs((y+.044)/.055),2.))*(1.-backPanel)*smoothstep(.061,.095,ax);
    float crease=sin(248.*y+47.*x+2.6*sin(z*24.+.81*loadPose.z)+1.9*sin(y*38.));
    foldHeight=.00068*topMask*(faceFold+.53*wrapped+.33*thread)+
      .00049*lowMask*(thighSeam+bandLine+piping(hipLine,.0014))+
      .00046*crease*(.75*underarm*topMask+seat*lowMask*loadPose.x);
  }
`

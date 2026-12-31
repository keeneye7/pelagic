// Distances to the two lid margins are measured on each fitted face, in
// millimetres. The lens is convex. The iris sits *behind* that highlight.
// The wet edge, sclera and corner stay put when the gaze moves.
export const cornea=`
  float cornealSun=0.;
  vec2 lidMM=lidSpace.xy;
  // Keep the lid shadow and wet line registered with the sliding edges.
  lidMM-=eye*lidClosure*(lidMM.x+lidMM.y)*vec2(.798,.213);
  float lateral=lidSpace.z;
  float corner=abs(lateral);
  float inner=1.-smoothstep(-1.,-.69,lateral);
  float lowerEdge=1.-smoothstep(.025,.46,abs(lidMM.y-.13));
  float upperShadow=1.-smoothstep(-.24,3.17,lidMM.x);
  float eyeAA=min(.18,max(.008,length(fwidth(detail.yz))*.67));
  if(eye>.5){
    float focus=smoothstep(.637,.912,-eyeRay.z)*(1.-smoothstep(.24,.52,abs(eyeRay.y)));
    vec2 look=vec2(1.437,1.142)*eyeRay.xy-vec2(.012*sign(cheek.x),.021);
    vec2 axis=look*focus*(1.-roadLook.z)+roadLook.xy+performanceCue.xy;
    vec2 d=detail.yz-axis;
    // Approximate the convex corneal cap over the globe. Bound the slope
    // outside the limbus and the ray length at extreme profile angles.
    vec2 slope=detail.yz*.407+d*.232;
    vec3 shell=normalize(vec3(slope,-sqrt(max(.14,1.-dot(slope,slope)))));
    vec3 ray=refract(-eyeRay,shell,.746);
    float depth=.151*max(0.,1.-.66*dot(d,d))+.039;
    d+=depth*ray.xy/max(.53,ray.z);
    float r=length(d);
    float a=atan(d.y,d.x+1.e-6);
    float aa=eyeAA;
    vec3 keyRay=vec3(.39,.486,-.83);
    #if NUM_DIR_LIGHTS > 0
      vec3 incident=directionalLights[0].direction;
      keyRay=vec3(dot(incident,eyeRight),dot(incident,eyeUp),dot(incident,cross(eyeRight,eyeUp)));
    #endif
    float frontal=smoothstep(-.36,.42,-keyRay.z);
    // A point on the iris is carried outward as the pupil opens. Use
    // the radial coordinate on that surface for the collarette and crypts.
    float pupil=.427+performanceCue.z-.041*frontal;
    float annulus=(r-pupil)/(1.-pupil);
    float radiusRest=.4+.6*annulus;
    float quadrant=2.21*sign(cheek.x)+.24*radiusRest;
    float theta=a+quadrant;
    float fadeFiber=1.-smoothstep(.034,.16,aa);
    float s=cos(theta*27.+1.2*cos(13.*theta)+radiusRest*4.);
    float spokes=.31*sin(theta*47.+s*1.8+radiusRest*6.)+.391*cos(theta*103.+s*2.3+5.*radiusRest);
    float cavities=cos(12.*theta+.92*sin(19.*theta)+radiusRest*8.);
    float crypts=smoothstep(.31,.98,cavities+.62*spokes)
      *exp(-12.*(annulus-.43)*(annulus-.43))*fadeFiber;
    float crest=pupil+(1.-pupil)*(.315+.074*sin(17.*theta+s*2.2));
    float ridge=1.-smoothstep(.006,.058+aa,abs(r-crest));
    float limbus=.916+.009*s;
    float edge=1.-smoothstep(.654,limbus+.015,r);
    float strength=(.768+.146*s+.229*ridge+spokes*.51*fadeFiber)*(.34+.68*edge);
    // A shallow, direction-dependent crescent forms opposite an oblique
    // key. The wet boundary of the limbus scatters a much softer arc.
    float angleLight=length(keyRay.xy);
    float factor=-dot(keyRay.xy,d)/max(.08,r*angleLight);
    float cone=smoothstep(.09,.984,factor)*smoothstep(.18,.93,angleLight)
      *smoothstep(-.22,.38,-keyRay.z);
    float bend=exp(-13.*(r-.7)*(r-.7));
    float caustic=cone*bend*(.74+.41*s+.32*spokes*fadeFiber);
    vec3 iris=diffuseColor.rgb*strength*(1.-.53*crypts);
    iris*=1.+vec3(.967,.852,.682)*caustic;
    iris+=vec3(.034,.023,.012)*caustic*edge;
    iris=mix(iris,vec3(.081,.039,.016),.324*(1.-smoothstep(pupil,.62,r)));
    iris=mix(vec3(.0025,.0017,.0021),iris,smoothstep(pupil-.019-aa,pupil+.017+aa,r));
    iris*=.73+.45*smoothstep(-.34,.68,-d.y);
    // Never use a flat white sclera. The caruncle is pinker, the lid
    // casts a broad gradient and fine capillaries recede at ride scale.
    float boundary=smoothstep(.37,.985,corner);
    vec3 white=mix(vec3(.561,.533,.50),vec3(.326,.204,.181),boundary);
    float veins=sin(36.*lidMM.y*.37+sin(lateral*16.)*3.72+sin(lateral*61.));
    white*=1.-vec3(.022,.181,.15)*smoothstep(.901,1.,veins)*boundary*fadeFiber;
    vec2 trail=vec2(2.1*lateral,1.6*lidMM.y+.16*veins);
    float branch=sin(5.4*trail.y+7.2*trail.x+.738*sin(17.*trail.x));
    white*=1.-vec3(.027,.13,.151)*smoothstep(.936,1.,branch)*boundary*fadeFiber;
    float duct=smoothstep(.708,.943,-lateral+.023*sin(3.1*lidMM.y));
    white=mix(white,vec3(.365,.137,.116),.32*inner+.66*duct);
    float rim=smoothstep(limbus-aa*.9,limbus+.173+aa,r);
    if(faceDaylight.z>.5){
      // The convex sclera rolls away from the light at the canthi. Use
      // the moving lid space so that this also follows a partial blink.
      float lidFalloff=smoothstep(.09,2.78,min(lidMM.x,lidMM.y+.54));
      float bulge=1.-smoothstep(.24,1.,abs(lateral));
      white*=.667+.129*lidFalloff+.104*bulge;
      iris*=1.-.072*(1.-lidFalloff);
    }
    diffuseColor.rgb=mix(iris,white,rim);
    float arc=exp(-88.*(r-1.07)*(r-1.07));
    diffuseColor.rgb+=vec3(.122,.116,.106)*arc*cone*(1.-.69*boundary);
    float shade=(1.-.574*upperShadow)*(1.-.246*(1.-smoothstep(-.22,1.36,lidMM.y)));
    diffuseColor.rgb*=shade*(1.-.24*boundary);
    // Use the actual light direction in head space. A second broad
    // reflection describes the horizon independently from the key.
    vec3 halfLight=normalize(eyeRay+mix(vec3(-.39,.25,-.87),keyRay,frontal));
    vec2 bulb=(shell.xy-halfLight.xy*vec2(.95,.657))*vec2(1.22,.9);
    float dist=length(bulb);
    vec2 facet=vec2(bulb.x-.188*bulb.y,bulb.y+.188*bulb.x);
    float rect=length(max(abs(facet)-vec2(.018,.023),vec2(0.)));
    float glint=1.-smoothstep(.012-aa*.5,.042+aa*.6,rect);
    float pin=1.-smoothstep(.014-aa*.54,.036+aa*.5,length(bulb+vec2(.099,.026)));
    float horizon=1.-smoothstep(.013,.19,abs(shell.y+.12-.53*eyeRay.y+.13*shell.x*shell.x));
    float skyline=.007*sin(36.*shell.x+2.3)+.003*cos(103.*shell.x);
    float strip=1.-smoothstep(.004,.029,abs(shell.y+.15-.39*eyeRay.y+.21*shell.x*shell.x+skyline));
    float box=length((shell.xy-vec2(-.31,.113)-eyeRay.xy*.54)*vec2(1.04,.76));
    float meniscus=(lowerEdge+.33*duct)*(.52+.48*cos(cheek.x*2240.+sin(1822.*cheek.x)));
    float fillDot=length(shell.xy-vec2(-.198,.096)-eyeRay.xy*.576);
    float lowLight=length(shell.xy-vec2(.182,-.033)-.52*eyeRay.xy);
    float salt=1.-smoothstep(.022-aa*.36,.043+aa*.36,lowLight);
    float softPin=1.-smoothstep(.017-aa*.42,.047+aa*.61,fillDot);
    float apertureAA=(1.-smoothstep(.134,.41,aa))*(1.-.64*boundary)*smoothstep(-.44,.51,lidMM.x);
    cornealSun=(3.32*glint+.56*pin+.13*exp(-dist*dist*31.))*(.67+.33*frontal)*apertureAA;
    reflection=apertureAA*faceDaylight.y*(1.13*softPin+.181*salt+.064*exp(-box*box*27.)+.021*horizon+.028*strip+.376*meniscus);
    diffuseColor.rgb+=vec3(.022,.017,.013)*smoothstep(.1,.81,-d.y)*edge;
  }else{
    float span=(1.-smoothstep(.79,1.19,corner))*smoothstep(.074,.09,-cheek.z)
      *(1.-smoothstep(.00066,.0021,fwidth(cheek.y)));
    span*=1.-smoothstep(.011,.018,abs(cheek.y));
    float crease=lidMM.x+2.17+.84*(1.-corner*corner);
    float fold=1.-smoothstep(.012,.95,abs(crease));
    float lower=1.-smoothstep(.224,1.62,abs(lidMM.y+2.82));
    float pink=1.-smoothstep(-.19,1.36,abs(lidMM.y));
    float upperZone=smoothstep(-6.,-3.8,lidMM.x)*(1.-smoothstep(-.6,0.,lidMM.x));
    diffuseColor.rgb*=1.+span*(-.316*fold+.092*lower-.084*upperShadow-.068*upperZone);
    diffuseColor.rgb*=1.-span*pink*vec3(.031,.157,.13);
    reflection=faceDaylight.y*.176*span*lowerEdge*(.66+.34*cos(cheek.x*1631.));
  }
`

import {traceShader} from './traces.js'
import {surfLight} from './surfLight.js'

// The wave is a folded sheet, with its own tangents and material distance.
// Separate advection in metres from transport in cycles so a film can
// stretch through the curl and still flow after the board stops.
export const polarFace=traceShader+`
varying vec3 waterAt,normalOf,tangentOf;
varying vec3 arcBasis;
varying vec4 state,wave,film;
uniform sampler2D waterMap;
uniform vec3 horizon;
uniform float zTravel,velocity;
uniform vec4 entry,splash;
uniform vec3 board,pacer;
uniform float showGuide;
uniform vec2 currentLane,hullLoad;
${surfLight}

vec2 reef(vec2 bed,vec2 low,vec2 ripple){
  float shelf=smoothstep(.13,.81,noise(bed*.016+.083*low)+.23*noise(bed*.039)-.14);
  float sand=fbm(bed*.256+.31*ripple);
  return vec2(shelf,smoothstep(.35,.608,sand-.08*noise(bed*.76)));
}

// The reflected ray can see another part of the tube, daylight through
// the open end or the sea just beyond the falling curtain. Undo the shear,
// intersect the ellipse in its unit circle and reject the unrolled sector.
vec4 tubeBounce(vec3 R,float x,float y,float cloud){
  float r=max(wave.y,.125),w=max(arcBasis.y,.125);
  vec2 point=vec2((x-arcBasis.x-arcBasis.z*y/r)/w,y/r-1.);
  vec2 ray=vec2((R.x-arcBasis.z*R.y/r)/w,R.y/r);
  float lengthRay=-2.*dot(point,ray)/max(.00002,dot(ray,ray));
  vec2 hit=point+max(0.,lengthRay)*ray;
  float h=sat(.5+.5*hit.y);
  float hinge=hit.y+cos(state.y);
  float lid=smoothstep(-.05,.05,state.y-3.141593);
  float region=mix(min(hit.x,-hinge),max(hit.x,hinge),lid);
  float spread=clamp(.065*abs(lengthRay)+.14*fwidth(lengthRay),.16,1.);
  float extent=smoothstep(.14,1.81+2.9*spread,lengthRay)*(1.-smoothstep(4.,31.,lengthRay));
  float coverage=extent*smoothstep(-.14-.49*spread,.22+.61*spread,region);
  coverage*=1.-.28*spread;
  vec3 shade=mix(vec3(.012,.045,.069),vec3(.041,.236,.216),h*h);
  float fringe=1.-smoothstep(.0,.171+.12*spread,abs(hinge));
  shade+=vec3(.19,.246,.237)*fringe*sat(.4+cloud)*smoothstep(-.18,.66,(1.-2.*lid)*hit.x);
  shade*=.67+.52*cloud;
  return vec4(shade,coverage);
}
void main(){
  vec3 V=normalize(cameraPosition-waterAt);
  float dist=length(cameraPosition-waterAt);
  float s=wave.w,u=state.x,phi=min(1.,u)*state.y;
  float across=waterAt.x-wave.z;
  float back=waterAt.z-board.z;
  float height=sat((waterAt.y-film.z)/max(.23,film.w));
  float sidewall=smoothstep(.21,1.07,phi)*(1.-smoothstep(1.,1.34,u));
  float wall=smoothstep(-.12,.62,phi)*(1.-smoothstep(1.,1.54,u));
  float lip=abs(film.y-film.x);
  float rim=1.-smoothstep(0.,3.6,lip);
  float curl=smoothstep(2.14,4.43,state.y);
  float hollow=curl*(1.-smoothstep(1.,1.23,u));
  float outside=smoothstep(1.,1.22,u);
  float water=smoothstep(.21,.78,state.w);
  float t=waterAt.z+waterPhase.x,scroll=waterClock.y;
  float drift=(.41*sin(t*.23+.79*waterClock.x)+.15*sin(t*1.19))*(.23+.77*wall);
  vec2 sheet=vec2(film.x+drift,s);
  vec2 coord=sheet+waterClock.zw;

  // Shear three spectra in the moving surface frame. Narrow ridges
  // travel faster than the body of the wave and show through its skin.
  vec4 low=seaNoise(coord*vec2(.019,.029)+scroll*vec2(.014,.006));
  vec4 mid=seaNoise(coord.yx*vec2(.061,.043)+vec2(-.019,.01)*scroll);
  vec4 high=seaNoise(coord*vec2(.21,.276)+vec2(.04,-.068)*scroll);
  vec2 ripple=(low.xy-.5)*.65+(mid.yx-.5)*.46+(high.rg-.5)*.29;
  vec2 displacement=(low.ba-.5)*.024+(mid.br-.5)*.009;
  vec4 column=polar(vec2(.008*sheet.x+.001*sheet.y,.024*sheet.y)
                  +scroll*vec2(-.015,.003)+displacement*.53);
  vec2 warp=(column.ga-.5)*.016+displacement*.43;
  vec4 lace=polar(coord*vec2(.022,.093)+warp+vec2(-.016,.007)*scroll);
  vec4 foamTex=polar(coord*vec2(.078,.121)+.76*displacement+(lace.ga-.5)*.033
                    +vec2(.016,-.008)*scroll);
  vec4 stream=polar(vec2(.021*coord.x,.109*coord.y+.0015*coord.x)
                    +.69*warp+.43*displacement+vec2(-.041,.007)*scroll);
  // On a stretched face, centimetre wavelets refract the long columns.
  // A diagonal shear preserves variation around the bend without pinning
  // streaks to the crest or the camera.
  vec4 comb=seaNoise(vec2(.041*coord.x+.0075*coord.y,.224*coord.y+.0185*coord.x)
        +.52*warp+.51*displacement+scroll*vec2(-.021,.041));
  float airLoad=.34*column.g+.21*lace.g+.25*foamTex.g+.2*low.b;
  float spray=.28*lace.r+.44*foamTex.r+.16*high.a+.12*mid.a;
  float thread=.37*stream.a+.25*lace.a+.21*column.g+.17*mid.b;
  float grain=.53*high.b+.23*high.a+.24*mid.b;
  float wavelets=smoothstep(.22,.791,.62*comb.b+.22*stream.g+.16*high.g);
  ripple+=vec2(comb.r-.5,comb.g-.5)*vec2(.104,.221)*(.38+.62*sidewall);

  // View-dependent reflection, small directional glints and self shade.
  vec3 normal=normalize(normalOf);
  vec3 along=normalize(tangentOf);
  if(dot(normal,V)<0.)normal=-normal;
  vec3 sideways=normalize(cross(along,normal));
  vec3 N=normalize(normal+along*ripple.x*(.41-.25*sidewall+.32*rim)
              +sideways*(ripple.y*(.43-.22*wall)+.074*(thread-.5)));
  float fresnel=.0204+.977*pow(1.-sat(dot(V,N)),5.);
  vec3 reflected=reflect(-V,N);
  vec3 above=min(vec3(1.68),skyBase(vec3(reflected.x,abs(reflected.y),reflected.z)));
  float sunlight=cloudShade(waterAt,now,zTravel);
  float lean=max(0.,dot(-N,sun));
  float roof=hollow*(1.-smoothstep(1.17,2.78,phi));
  float shade=roof*(.731+.19*sidewall);
  float penumbra=1.-smoothstep(.13,.71,height);
  float cover=wall*(.49+.41*curl)*penumbra;
  float fringe=smoothstep(.62,1.,height);
  float shallow=1.-smoothstep(.1,.49,height+.09*wall);
  float volumeAir=smoothstep(.23,.75,.41*airLoad+.32*column.a+.27*thread);
  float bright=sat(.642*height+.226*rim+.091*thread+.169*column.a);
  // Green and blue survive a longer path through a moving lip. The
  // interior of a tube sees less sky but receives the light travelling
  // through the upper sheet from the other side.
  float path=max(.09,1.19-bright+.33*(.5-airLoad)+.172*(.5-thread)+.051*(.5-stream.r));
  vec3 filterLight=exp(-vec3(8.71,4.49,3.86)*path);
  vec3 base=mix(vec3(.002,.031,.074),vec3(.009,.072,.123),volumeAir);
  vec3 scatter=vec3(.153,.532,.439)*filterLight*(.61+.72*lean+.52*volumeAir);
  vec3 body=mix(vec3(.003,.026,.054),vec3(.007,.052,.083),volumeAir)+scatter;
  body*=.833+.442*thread+.25*(airLoad-.5)+.115*(stream.g-.5);
  vec3 face=mix(base,body,wall);
  face+=vec3(.016,.091,.067)*fringe*(.3+.7*lean)*sidewall;
  float lift=smoothstep(.29,.843,height)*sidewall;
  face+=vec3(.017,.079,.072)*lift*(.46+.72*thread+.31*lean);
  face*=mix(.79,1.04,sunlight)*(1.-.27*shade)*(1.-.24*cover);
  face+=hollow*vec3(.019,.056,.061)*(.23+thread)*smoothstep(.33,.9,height);
  // Subsurface filaments arriving from the transparent top of the wall.
  float veil=smoothstep(.34,.74,.42*column.g+.32*stream.a+.26*mid.g);
  float glissade=.5*stream.r+.24*stream.g+.26*low.g;
  face*=.72+.19*veil+.23*grain+.12*low.x;
  face+=vec3(.035,.11,.09)*veil*glissade*bright*wall;
  float focus=wavelets*wavelets;
  face*=1.-.34*sidewall*(.61-wavelets);
  face+=vec3(.036,.189,.157)*focus*(.48+.68*lean)*lift;
  face+=vec3(.057,.087,.114)*smoothstep(.61,.83,.52*low.b+.31*mid.x+.17*high.b);

  // Refract the view towards the sea floor. A preintegrated sun focus
  // pattern follows the reef below the surface, not the face texture.
  if(shallow>0.&&seaDetail>.5){
    vec3 ray=refract(-V,N,1./1.333);
    vec2 target=vec2(waterAt.x,s)+ray.xz*min(9.,3.39/max(.1,-ray.y));
    vec2 bed=seaFloor(target);
    vec2 rock=reef(bed,low.xy,ripple);
    float fade=overlap(bed);
    if(fade>0.)rock=mix(rock,reef(opposite(bed),low.xy,ripple),fade);
    float depth=mix(13.8,2.74,rock.x);
    float rays=polar(target*.067+.031*displacement+vec2(.016,-.011)*scroll).b;
    vec3 floorLight=mix(vec3(.391,.503,.334),vec3(.031,.085,.055),rock.y);
    vec3 sand=floorLight*exp(-vec3(.615,.169,.124)*depth);
    float clarity=shallow*rock.x*smoothstep(.055,.73,V.y)*(1.-.91*shade);
    face+=sand*clarity*(.22+1.36*rays)*sunlight*(1.-.87*cover);
  }
  vec4 bounce=tubeBounce(reflected,across,waterAt.y-film.z,thread);
  float window=smoothstep(-.21,.19,reflected.y);
  float block=bounce.w*smoothstep(-.48,.37,phi)*(1.-outside);
  vec3 seaReturn=mix(vec3(.037,.113,.162),above*vec3(.59,.67,.72),window);
  vec3 returnLight=mix(seaReturn,bounce.xyz,block);
  // A frosted reflection under the roll sees much less daylight than
  // the flat sea. The lower face is shaded by the water rising above it.
  float skyView=1.-.47*wall-.34*shade-.14*cover;
  returnLight*=mix(vec3(.159,.231,.314),vec3(1.),max(.02,skyView));
  // In the trough the reflected ray often meets the turbulent impact
  // line first. Trace its height and fade the reflection with distance.
  float fromFall=waterAt.x-wave.x;
  float flight=abs(fromFall)/max(.077,abs(reflected.x));
  float hitY=waterAt.y-film.z+reflected.y*flight;
  float sprayTop=1.13+1.89*airLoad+1.83*(column.a-.5);
  float crossing=state.z*(1.-smoothstep(1.46,8.43,flight));
  crossing*=smoothstep(-.33,.18,-reflected.x*fromFall);
  crossing*=(1.-smoothstep(.57,sprayTop,hitY))*smoothstep(-.21,.17,hitY);
  returnLight=mix(returnLight,vec3(.43,.577,.62)*(.48+.73*grain),crossing);
  float aperture=sat((1.-.21*wall)*(1.-.87*block)*(1.-.76*shade));
  face=mix(face,returnLight,fresnel*(.81-.26*wall));
  face+=.043*pow(sat(dot(N,V)),.8)*smoothstep(.41,.74,stream.r)*vec3(.113,.23,.27);
  // Tiny deviations in the reflection cone bring out the short wind sea.
  float facets=smoothstep(.13,.73,.42*high.r+.38*mid.g+.21*low.b);
  face*=.622+.501*facets+.114*foamTex.g;
  face+=vec3(.038,.063,.099)*smoothstep(.616,.84,.67*mid.g+.33*high.r)*(.31+.69*window);
  float glint=sat(dot(sun,reflected));
  float speckle=.46+.54*smoothstep(.32,.72,.57*comb.r+.43*high.g);
  float spark=.231*pow(glint,97.)+6.22*pow(glint,1930.)*speckle;
  face+=lightTint*spark*aperture*sunlight*(.19+.91*grain)*(1.-.86*marine);

  // The narrowing edge drains into uneven channels. Keep much of the
  // dark lower face clear, with only scattered remnants of earlier breaks.
  float capNoise=.38*column.a+.32*lace.a+.30*foamTex.g;
  float crest=1.-smoothstep(.04,.51+1.15*capNoise+.52*state.z,lip);
  float ribbons=(1.-smoothstep(.0,1.48+2.97*lace.a,lip))
    *smoothstep(.4,.81,.41*column.g+.42*lace.g+.17*stream.r);
  float pores=smoothstep(.213,.743,.61*foamTex.r+.39*lace.r);
  float bubbles=smoothstep(.41,.94,.37*airLoad+.47*spray+.28*thread);
  float foam=crest*(.09+.48*pores+.52*airLoad);
  foam+=ribbons*(.091+.42*pores+.723*bubbles);
  foam+=rim*(.14*stream.r+.12*wavelets)*smoothstep(.47,.86,thread);
  foam+=.23*outside*(.25+.75*bubbles)*fringe;
  float residue=smoothstep(.641,.84,.55*column.g+.34*low.b+.11*mid.b);
  foam+=residue*(.08+.32*pores)*shallow;
  float leftover=smoothstep(.656,.811,.31*column.a+.42*foamTex.g+.27*low.b);
  float streak=smoothstep(.4,.96,.49*stream.r+.29*spray+.22*high.a);
  foam+=leftover*(.011+.061*pores+.067*streak);
  foam+=.118*smoothstep(.67,.87,.56*lace.r+.28*lace.g+.16*column.a)*bubbles;
  float cap=smoothstep(.28,.62,waterAt.y-film.z)*smoothstep(8.,25.,abs(across));
  foam+=cap*(.033+.48*pores)*smoothstep(.39,.72,airLoad);
  float footprint=abs(fromFall+.32*drift)+.62*(column.a-.5)+.53*(foamTex.g-.5);
  float breakerLoad=smoothstep(.04,.91,state.z)*(1.-smoothstep(.16,.39,height));
  float impact=(1.-smoothstep(.87,3.87,footprint))*breakerLoad;
  float foamPulse=1.-smoothstep(.0,.751,abs(footprint-1.53-1.46*lace.g));
  float boil=(1.-smoothstep(.0,6.37,footprint))*breakerLoad;
  float head=smoothstep(.36,.71,.47*lace.r+.31*foamTex.g+.22*foamTex.r);
  foam+=impact*(.48+.64*pores+.26*spray)+.31*boil*head*(.41+foamPulse);
  face+=vec3(.025,.181,.162)*boil*(.213+1.09*airLoad+.53*head);

  // Trace the two rails at the station that actually cut this part of
  // the wake. Airborne sections carry no load and leave a clean gap.
  vec4 rails=contactAt(-back);
  vec2 gap=vec2(back,waterAt.z-pacer.z);
  vec2 side=vec2(across)-mix(currentLane,rails.rb,smoothstep(vec2(.09),vec2(1.21),gap));
  vec2 behind=max(vec2(0.),gap);
  vec4 wash=polar(vec2(across*.179,s*.054)+vec2(-.015,.013)*scroll+warp);
  vec2 ridge=.31+.163*behind+(wash.a-.48)*(.26+.119*behind);
  ridge+=.072*sin(2.02*behind+13.5*wash.g);
  vec2 edge=abs(abs(side)-ridge);
  vec2 breaker=1.-smoothstep(vec2(.011),.18+.132*behind,edge);
  vec2 eddy=1.-smoothstep(vec2(.018),.301+.145*behind,abs(side+(.51-wash.g)*.46));
  vec2 trail=smoothstep(vec2(-.41),vec2(.61),gap)*(1.-smoothstep(vec2(1.17),vec2(17.7),gap));
  vec2 weight=rails.ga*trail*velocity*vec2(1.,showGuide)*smoothstep(.42,.76,state.w);
  float outflow=dot(weight,breaker),turbulence=dot(weight,eddy);
  float froth=smoothstep(.16,.74,.28*airLoad+.28*wash.g+.44*wash.r);
  float wake=(.71*outflow+.72*turbulence)*froth;
  vec2 depthToBoard=abs(waterAt.y-vec2(board.y,pacer.y));
  vec2 immersed=(1.-smoothstep(vec2(.047),vec2(.399),depthToBoard))*vec2(1.,showGuide);
  vec2 ellipse=side*side*5.83+gap*gap*.792;
  vec2 hull=exp(-.863*ellipse)*immersed;
  vec2 wetRim=abs(ellipse-1.11+(.51-wash.g)*1.28+(.5-high.z)*.48);
  vec2 laceRim=1.-smoothstep(vec2(.037),vec2(.367)+.71*vec2(spray),wetRim);
  float swash=dot(laceRim,immersed*hullLoad)*(.073+.53*wash.r+.26*high.b);
  float shadow=dot(hull,vec2(1.,showGuide));
  // Light lost beneath the rider falls towards the real solar azimuth.
  vec2 shadowRay=sun.xz/max(sun.y,.32);
  float gapY=clamp(board.y-waterAt.y,-.18,2.03);
  vec2 anchor=vec2(waterAt.x-board.x,back)+ripple*.23;
  vec2 fromRider=anchor+(gapY+.96)*shadowRay;
  vec2 fromFoil=anchor+(gapY+.079)*shadowRay;
  float projected=exp(-dot(fromRider*vec2(6.12,1.94),fromRider));
  float silhouette=1.-smoothstep(.38,1.34+.34*abs(gapY),
                        dot(fromFoil*vec2(6.43,.67),fromFoil));
  float riderShadow=sat(.47*projected+.38*silhouette)*sunlight*(1.-marine)*(1.-shade);
  face*=1.-riderShadow*(1.-smoothstep(1.32,2.84,depthToBoard.x));
  face+=vec3(.025,.159,.173)*(outflow*.35+wake)*(.42+.62*wash.g);
  foam+=swash*(.66+.53*velocity)+wake*(.37+.64*wash.g+.43*wash.r);
  if(splash.w>0.&&abs(waterAt.z-entry.z)<8.){
    float age=entry.w;
    vec2 delta=vec2(across-splash.y,waterAt.z-entry.z);
    delta+=vec2(.22*age,.144*age*splash.x);
    float front=length(delta*vec2(1.,.443))+.273*(.48-foamTex.g)+.13*(.44-grain);
    float pulse=1.-smoothstep(.026,.37+.273*age,abs(front-.25-2.69*age));
    float boil=1.-smoothstep(.23,.92,front/(1.+age*3.21));
    foam+=(pulse*(.132+.361*wash.r)+boil*(.149+.627*froth+.41*spray))*
      splash.w*(1.-smoothstep(.29,1.21,age))*(1.-smoothstep(.62,2.37,abs(waterAt.y-entry.y)));
  }
  float airiness=sat(.54*airLoad+.32*grain+.14*spray);
  vec3 whitewater=mix(vec3(.157,.31,.371),vec3(1.36,1.47,1.55),smoothstep(.25,.81,airiness));
  whitewater*=mix(.53,1.1,sunlight)*(1.-.56*shade);
  whitewater+=vec3(.19,.285,.35)*crest*sunlight;
  float lowSun=gold*(1.-.52*air);
  if(lowSun+marine>.001){
    float lit=smoothstep(-.42,.76,dot(normal,sun))*(1.-.78*shade);
    float rimLight=.18+.82*lit;
    vec3 amber=vec3(1.11,.493,.247);
    vec3 warm=face*vec3(.73,.64,.77)+amber*(.005+.083*bright*bright)*rimLight;
    warm+=above*(.059+.19*fresnel)*(.53+.47*lit);
    face=mix(face,warm,lowSun);
    vec3 steel=face*vec3(.718,.736,.826)+vec3(.021,.047,.083)*(.15+.63*fresnel);
    face=mix(face,steel,marine*.72);
    whitewater*=mix(vec3(1.),mix(vec3(.54,.41,.54),vec3(1.43,.74,.41),rimLight),lowSun);
    whitewater*=1.-.27*marine;
  }
  vec3 color=mix(face,whitewater,sat(foam*water));
  color*=1.-min(.87,1.04*shadow)*(1.-.56*swash);
  color=mix(color,horizon,1.-exp(-dist*.00165*(1.+.76*smoothstep(23.,142.,dist))));
  float joinSea=max(1.-smoothstep(.34,.835,state.w),smoothstep(52.,116.,abs(across)));
  joinSea=max(joinSea,smoothstep(43.,112.,back));
  if(joinSea>0.){
    vec3 distant=surfWater(vec2(waterAt.x,s),V,dist,vec3(0.,1.,0.),-.23);
    float aboveRoll=smoothstep(.184,.71,height)*wall*smoothstep(.41,.72,state.w);
    color=mix(color,distant,joinSea*(1.-aboveRoll)*(1.-sat(swash+wake)));
  }
  gl_FragColor=vec4(color,1.);
}`

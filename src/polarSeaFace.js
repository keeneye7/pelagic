import {traceShader} from './traces.js'
import {residualFoam} from './wake.js'
import {surfLight,pitchAngle} from './surfLight.js'
import {jetMaterial} from './polarSeaMist.js'

// The wave is a folded sheet, with its own tangents and material distance.
// Separate advection in metres from transport in cycles so a film can
// stretch through the curl and still flow after the board stops.
const surfaceFrame=traceShader+pitchAngle+`
varying vec3 waterAt,normalOf,tangentOf;
varying vec3 arcBasis;
varying vec4 section;
varying vec2 incoming;
varying vec4 state,wave,film;
uniform sampler2D waterMap;
uniform vec3 horizon;
uniform float zTravel;
uniform vec2 boardSpeed;
uniform vec4 entry,splash;
uniform vec3 board,pacer;
uniform float showGuide;
uniform vec2 currentLane,hullLoad,pressure,railWidth,crab;
${residualFoam}
${surfLight}`

export const polarFace=surfaceFrame+`
${jetMaterial}

vec2 reef(vec2 bed,vec2 low,vec2 ripple){
  float shelf=smoothstep(.13,.81,noise(bed*.016+.083*low)+.23*noise(bed*.039)-.14);
  float sand=fbm(bed*.256+.31*ripple);
  return vec2(shelf,smoothstep(.35,.608,sand-.08*noise(bed*.76)));
}

// The first ray test fits the ellipse under the eye. A reflected ray
// inclined to its axis actually sees a different section of the wave.
// Refine its hit with that row of the simulation, including its own
// centre, rising tide, opening angle and foam. Interpolate in metres to
// avoid glints jumping between rows as a wave overtakes the observer.
uniform sampler2D trainTex;
uniform float firstZ;
vec4 reflectedRow(int column,int row,float blend){
  return mix(texelFetch(trainTex,ivec2(column,row),0),
             texelFetch(trainTex,ivec2(column,row+1),0),blend);
}
vec4 tubeBounce(vec3 R,float x,float y,float cloud){
  float r=max(wave.y,.125),w=max(arcBasis.y,.125);
  vec2 point=vec2((x-arcBasis.x-arcBasis.z*y/r)/w,y/r-1.);
  vec2 ray=vec2((R.x-arcBasis.z*R.y/r)/w,R.y/r);
  float reach=-2.*dot(point,ray)/max(.00017,dot(ray,ray));
  float travel=clamp(reach,0.,31.);
  vec2 hit=point+travel*ray;
  float angle=state.y;
  float visibility=1.;
  float distanceAlong=wave.w+travel*R.z;
  float span=clamp(.153+.046*travel,.16,1.);
  float grain=cloud;
  if(seaDetail>.5&&travel>.068&&abs(x)<23.){
    vec3 target=waterAt+travel*R;
    float address=clamp((firstZ-target.z)/.17,1.,382.99);
    int i=int(address)+BREAK_START;
    vec4 a=reflectedRow(0,i,fract(address));
    vec4 b=reflectedRow(1,i,fract(address));
    float h=max(.16,a.w),width=max(.16,b.x);
    float offset=(target.y-b.w)/h;
    vec2 arrival=vec2((target.x-a.x-a.z-b.y*offset)/width,offset-1.);
    float gap=length(arrival)-1.;
    vec2 stepAlong=vec2((R.x-b.y*R.y/h)/width,R.y/h);
    float correction=clamp(-gap/max(.064,dot(arrival,stepAlong)),-3.1,4.6);
    float influence=smoothstep(.7,3.4,travel)*(1.-smoothstep(17.,23.,abs(x)));
    hit=mix(hit,arrival+.71*correction*stepAlong,influence);
    angle=mix(angle,plungingAngle(b.z),influence);
    visibility=1.-influence*(1.-smoothstep(-.64,-.13,gap));
    distanceAlong+=R.z*correction*influence;
    vec2 textureUV=vec2(.088*distanceAlong,.297*hit.y+.035*target.x)
                 +vec2(-.017,-.106)*waterClock.y;
    vec4 foam=textureLod(polarMap,textureUV,3.11+.078*travel);
    grain=.26*cloud+.51*foam.g+.23*foam.a;
  }
  hit*=inversesqrt(max(.017,dot(hit,hit)));
  float h=sat(.5+.5*hit.y);
  float hinge=hit.y+cos(angle);
  float lid=smoothstep(-.16,.16,angle-3.141593);
  float region=mix(min(hit.x,-hinge),max(hit.x,hinge),lid);
  float extent=smoothstep(.111,1.31+2.4*span,reach)*(1.-smoothstep(13.,34.,reach));
  float coverage=extent*visibility*smoothstep(-.12-.43*span,.16+.47*span,region);
  float back=smoothstep(-.27,.69,dot(hit,sun.xy));
  float light=h*h*(.69+.67*back)*(.35+1.14*grain);
  vec3 shade=mix(vec3(.003,.029,.062),vec3(.038,.341,.287),light);
  float crest=1.-smoothstep(.0,.19+.412*span,abs(hinge));
  crest*=smoothstep(-.243,.51,(1.-2.*lid)*hit.x);
  vec3 spray=mix(vec3(.171,.31,.34),vec3(1.21,1.39,1.43),grain*grain);
  shade=mix(shade,spray,crest*(.221+.71*grain));
  shade*=mix(vec3(1.),vec3(.93,.58,.517),gold)*(1.-.22*marine);
  return vec4(shade,.884*coverage);
}
// Intersect an oblique ray with the second side of the sheet. Removing
// the shear maps the local cross section to a unit circle. A parcel
// carries its own outer radius, so the optical path changes as it folds.
vec2 flatten(vec2 ray,vec2 inv){
  float y=ray.y*inv.y;
  return vec2((ray.x-arcBasis.z*y)*inv.x,y);
}
vec2 outward(vec2 point,vec2 inv){
  float x=point.x*inv.x;
  return vec2(x,(point.y-arcBasis.z*x)*inv.y);
}
float through(vec2 point,vec2 dir,float radius){
  float a=max(.00024,dot(dir,dir));
  float b=dot(point,dir);
  return min(19.,(sqrt(b*b+a*radius)-b)/a);
}
vec3 transmission(vec3 V,vec3 N,vec3 normal,float air,float thread,float grain,float light){
  vec2 inv=1./max(vec2(.1),vec2(arcBasis.y,wave.y));
  vec2 p=normalize(section.xy);
  vec2 gradient=outward(p,inv);
  float t=waterClock.y;
  vec2 st=vec2(film.x,wave.w)+waterClock.zw;
  vec4 mass=polar(st*vec2(.009,.019)+vec2(.016,-.004)*t);
  float density=smoothstep(.214,.791,.56*mass.a+.29*mass.g+.15*thread);
  float shell=section.z*length(gradient)*(.82+.536*density);
  float radius=shell*(2.+shell);
  vec3 ray=refract(-V,N,.7502);
  vec2 ndc=flatten(ray.xy,inv);
  float path=through(p,ndc,radius);
  // Outside wavelength packets are not painted onto the inner surface.
  // Follow the refracted view, then sample the second interface there.
  vec3 hit=vec3(waterAt.x-wave.z,waterAt.y-film.z,wave.w)+ray*path;
  vec2 sheet=vec2(hit.x+.68*hit.y,hit.z-.32*hit.y);
  vec4 crest=seaNoise(sheet*vec2(.031,.055)+vec2(.037,.021)*t);
  vec4 volume=polar(sheet*vec2(.047,.098)+vec2(.093,.019)*t+.031*(crest.rg-.5));
  vec4 bubbles=polar(sheet.yx*vec2(.112,.054)+vec2(-.016,.089)*t+.046*(volume.ga-.5));
  vec2 outer=normalize(outward(p+ndc*path,inv));
  float agitation=.21*section.w+.43*(crest.g-.5)+.28*(volume.g-.5)-.36*normal.z;
  vec3 up=normalize(vec3(outer.x+.16*(crest.b-.5),outer.y+.11*(volume.a-.5),agitation));
  // Total internal reflection at the outer surface changes the view
  // from sky to suspended air below. Avoid a binary transition as the
  // normal varies within the footprint of one pixel.
  float cosine=sat(dot(ray,up));
  float eta=1.333;
  float k=1.-eta*eta*(1.-cosine*cosine);
  vec3 outRay=normalize(eta*ray+(sqrt(max(.0,k))-eta*cosine)*up);
  float width=.171+.146*p.x*p.x;
  float window=smoothstep(-width,width,k)*smoothstep(-.162,.318,outRay.y);
  float focused=smoothstep(.146,.751,.49*volume.b+.39*bubbles.b+.12*crest.b);
  float pockets=smoothstep(.303,.716,.39*volume.g+.26*volume.a+.23*bubbles.g+.12*grain);
  float foam=smoothstep(.362,.853,.53*volume.r+.31*bubbles.r+.16*crest.a);
  vec3 loss=vec3(1.317,.376,.394)+vec3(.121,.208,.196)*pockets;
  loss.x*=1.-.26*gold;
  vec3 clear=exp(-loss*path*(.73+.31*pockets+.42*foam));
  vec3 outside=cloudCeiling(vec3(outRay.x,max(.002,outRay.y),outRay.z),4.87);
  float mu=sat(dot(outRay,sun));
  float spot=.46*pow(mu,18.)+2.91*pow(mu,162.)+7.13*pow(mu,1094.);
  vec3 tint=mix(lightTint,vec3(1.),.235+.151*gold);
  vec3 backlight=min(vec3(1.71),outside)*vec3(.854,.92,.812);
  backlight+=tint*spot*light*(.383+1.14*focused)*(1.-.92*marine);
  float open=window*(1.-.47*pockets-.24*foam);
  // The sun has its own entry path to the film. Diffuse light from
  // suspended bubbles is visible even along a trapped camera ray.
  vec3 towards=normalize(.75*sun+.32*up);
  float travel=through(p,flatten(towards.xy,inv),radius);
  float exposure=smoothstep(-.24,.49,dot(up,sun));
  float glint=sat(dot(-V,sun));
  // Track the sun towards a different exit on the broken skin.
  // Ribbons of microbubbles shade clear water deeper in the wave.
  vec2 sunSlope=vec2(-p.y*towards.x+p.x*towards.y,towards.z);
  vec2 sunAt=st+sunSlope*travel;
  vec4 concentration=polar(sunAt*vec2(.015,.037)+vec2(-.026,.004)*t+.037*(mass.ga-.5));
  vec4 caustic=polar(sunAt*vec2(.089,.139)+vec2(-.182,.013)*t+.053*(concentration.ag-.5));
  float lace=.67*concentration.a+.33*concentration.g;
  float airyness=smoothstep(.183,.743,.39*air+.21*thread+.236*lace+.164*mass.g);
  float concentrated=smoothstep(.132,.82,.64*caustic.b+.23*concentration.b+.13*focused);
  float obscured=smoothstep(.233,.724,.173*volume.g+.227*mass.a+.451*lace+.149*foam);
  float beam=1.-.764*obscured;
  float boost=1.19*pow(glint,3.)+.183;
  vec3 lobe=vec3(.201,.471,.452)*exp(-loss*(.551+.21*density)*travel);
  float direct=light*(.236+.764*exposure)*(.283+.64*focused+.32*boost+
                                           .694*concentrated)*beam;
  vec3 diffuse=lobe*(vec3(.132,.157,.166)+tint*direct*(.39+.86*airyness)*(1.-.77*marine));
  float spume=smoothstep(.418,.871,.43*caustic.r+.32*bubbles.r+.25*air);
  vec3 sparkle=exp(-loss*path*.433)*vec3(.386,.511,.47)*spume*(.21+.88*foam)*airyness;
  vec3 water=mix(vec3(.0008,.012,.033),vec3(.006,.07,.129),air);
  water+=sparkle+vec3(.029,.107,.134)*pockets*foam*exp(-.349*path);
  // Fold the short-wavelength caustic with the longer sun path. The
  // circulating air pockets darken the trough, but a tilted transparent
  // patch can still light up from behind a rolling lip.
  float lensing=smoothstep(.26,.89,.35*caustic.b+.28*bubbles.b+.37*volume.g);
  float filament=smoothstep(.29,.76,.39*thread+.31*concentration.a+.30*mass.g);
  float hot=lensing*lensing*(.38+filament)*light*(1.-.78*marine);
  water*=.71+.28*filament;
  water+=vec3(.046,.273,.179)*clear*hot*(.62+1.1*exposure);
  return water+diffuse*(.53+.647*focused+.512*concentrated)+clear*backlight*open*(.744+hot);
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

  vec4 rails=contactAt(-back);
  vec2 gap=vec2(back,waterAt.z-pacer.z);
  vec2 side=vec2(across)-mix(currentLane,rails.rb,smoothstep(vec2(.09),vec2(1.21),gap));
  side-=crab*clamp(gap,-1.42,1.22)*(1.-smoothstep(vec2(.0),vec2(.69),gap));
  vec2 behind=max(vec2(0.),gap);
  vec4 wash=polar(vec2(across*.179,s*.054)+vec2(-.015,.013)*scroll+warp);
  vec2 ridge=.341*railWidth+.181*behind+(wash.a-.48)*(.26+.119*behind);
  ridge+=.072*sin(2.02*behind+13.5*wash.g);
  vec2 edge=abs(abs(side)-ridge);
  vec2 breaker=1.-smoothstep(vec2(.011),.18+.132*behind,edge);
  vec2 eddy=1.-smoothstep(vec2(.018),.301+.145*behind,abs(side+(.51-wash.g)*.46));
  vec2 trail=smoothstep(vec2(-.41),vec2(.61),gap)*(1.-smoothstep(vec2(1.17),vec2(17.7),gap));
  vec2 wet=mix(hullLoad,rails.ga,smoothstep(vec2(.0),vec2(.29),gap));
  vec2 drive=smoothstep(vec2(.1),vec2(9.),boardSpeed);
  vec2 contactLoad=wet*vec2(1.,showGuide)*smoothstep(.42,.76,state.w);
  vec2 weight=contactLoad*trail*drive;
  // The V-shaped pressure wave under the foam displaces reflected
  // highlights even where the water between successive bubbles is clear.
  vec2 slopeMark=(abs(side)-ridge)/(.146+.122*behind);
  vec2 facetsAtWake=weight*slopeMark*exp(-.787*slopeMark*slopeMark);
  ripple+=vec2(-.321*dot(facetsAtWake,sign(side)),.116*(facetsAtWake.x+facetsAtWake.y));

  // View-dependent reflection, small directional glints and self shade.
  vec3 normal=normalize(normalOf);
  vec3 along=normalize(tangentOf);
  if(dot(normal,V)<0.)normal=-normal;
  vec3 sideways=normalize(cross(along,normal));
  // A capillary train crosses the longer ripples. Sample it diagonally,
  // so the trough does not inherit one set of straight parallel glints.
  vec2 ripples=vec2(.167*coord.x+.141*coord.y,.129*coord.y-.148*coord.x);
  vec4 small=seaNoise(ripples+.047*(mid.gr-.5)+vec2(.126,.029)*scroll);
  vec2 roughness=(small.rg-.5)*(.173+.149*thread);
  vec3 N=normalize(normal+along*(ripple.x*(.437-.248*sidewall+.26*rim)+roughness.x)
              +sideways*(ripple.y*(.47-.22*wall)+.074*(thread-.5)+roughness.y));
  // Micro-facets turned away at grazing incidence are masked by the
  // next ripple. Keep a soft visibility term instead of inverting them.
  float visible=sat(dot(normal,V));
  float slopeWidth=.062+.037*airLoad+.033*rim;
  float smith=2.*visible/max(.0001,visible+sqrt(visible*visible+
               slopeWidth*slopeWidth*(1.-visible*visible)));
  N=normalize(N+max(.0,.046-dot(N,V))*.86*V);
  float fresnel=.0204+.962*pow(1.-sat(dot(V,N)),5.)*(.32+.68*smith);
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

  float skin=smoothstep(.62,1.74,phi)*(1.-smoothstep(.993,1.16,u));
  if(seaDetail>.5&&skin>.001){
    vec3 filtered=transmission(V,N,normal,volumeAir,thread,grain,sunlight);
    face=mix(face,filtered,.845*skin);
  }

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
  float skyView=1.-.18*wall-.36*shade-.13*cover;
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
  face=mix(face,returnLight,fresnel*(.837+.142*wall));
  face+=.043*pow(sat(dot(N,V)),.8)*smoothstep(.41,.74,stream.r)*vec3(.113,.23,.27);
  // Tiny deviations in the reflection cone bring out the short wind sea.
  float facets=smoothstep(.13,.73,.42*high.r+.38*mid.g+.21*low.b);
  face*=.622+.501*facets+.114*foamTex.g;
  face+=vec3(.038,.063,.099)*smoothstep(.616,.84,.67*mid.g+.33*high.r)*(.31+.69*window);
  float glint=sat(dot(sun,reflected));
  float speckle=.46+.54*smoothstep(.32,.72,.57*comb.r+.43*high.g);
  float sharp=smoothstep(.24,.77,.53*small.r+.27*comb.b+.2*high.g);
  float spark=.245*pow(glint,88.)+(4.47+7.89*sharp)*pow(glint,1965.)*speckle;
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
  float openWater=smoothstep(9.,26.,abs(across));
  float peak=waterAt.y-film.z+.54*(lace.g-.5)+.36*(mid.g-.5);
  float cap=smoothstep(.86,1.81,peak)*openWater;
  float slope=smoothstep(-.3,.37,-N.x+.37*(grain-.5));
  float blowing=smoothstep(.164,.73,.48*stream.a+.52*foamTex.r);
  float patchy=smoothstep(.33,.766,airLoad+.127*grain);
  foam+=cap*(.14+.51*pores+.43*blowing)*(.21+.49*slope+.43*patchy);
  float over=smoothstep(-.48,1.43,peak);
  face*=1.+openWater*(.264*(over-.53)-.37*(slope-.5));
  face+=openWater*vec3(.026,.162,.116)*over*over*(.26+.74*thread);
  // The train crossing the trough has its own pitching face. Bubbles
  // disperse in the lee, behind the advancing line of broken water.
  float approach=incoming.x+.41*(lace.g-.5)+.43*(foamTex.a-.5);
  float crestLoad=smoothstep(.601,1.19,approach);
  float remnants=smoothstep(.61,.923,incoming.y)*smoothstep(.412,.778,.51*airLoad+.49*pores);
  float tint=smoothstep(.11,1.12,incoming.x);
  vec3 wallLight=mix(vec3(.005,.121,.137),vec3(.112,.467,.383),blowing);
  face=mix(face,wallLight,tint*(.34+.53*grain));
  foam+=crestLoad*(.214+.59*pores+.37*bubbles)+.43*remnants;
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
  float outflow=dot(weight,breaker),turbulence=dot(weight,eddy);
  float froth=smoothstep(.16,.74,.28*airLoad+.28*wash.g+.44*wash.r);
  float flecks=.37*foamTex.r+.19*column.a+.30*wash.g+.14*stream.a;
  float afterwash=residualFoam(gap,side,contactLoad,drive,wash.a,flecks);
  float wake=(.71*outflow+.72*turbulence+afterwash)*froth;
  vec2 depthToBoard=abs(waterAt.y-vec2(board.y,pacer.y));
  vec2 immersed=(1.-smoothstep(vec2(.047),vec2(.399),depthToBoard))*vec2(1.,showGuide);
  vec2 ellipse=side*side*5.83+gap*gap*.792;
  vec2 hull=exp(-.863*ellipse)*immersed;
  // Contact water follows the pointed bow and the square tail.
  vec2 station=clamp((gap+1.415)/2.596,0.,1.);
  vec2 q=1.-station;
  vec2 width=.407*sqrt(1.-q*q*q)*(.974-.25*station*station*station*station*station)*railWidth;
  vec2 root=abs(side)-width-.031+(.47-wash.g)*.136+(.5-high.z)*.104;
  vec2 laceRim=1.-smoothstep(vec2(.011),vec2(.061)+.092*spray,abs(root));
  vec2 lengthwise=smoothstep(vec2(-1.374),vec2(-.991),gap)*(1.-smoothstep(vec2(.87),vec2(1.27),gap));
  vec2 loaded=immersed*hullLoad*lengthwise*(.58+.42*pressure);
  vec2 collar=laceRim*loaded*(.102+.63*wash.r+.39*high.b);
  float swash=collar.x+collar.y;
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
  foam+=dot(collar,.66+.53*drive)+wake*(.37+.64*wash.g+.43*wash.r);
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
  // The pressure ridge advances at a different phase from aerated water.
  // Integrate three ages of drifting froth with a quieter, broken tail.
  float distantCrest=smoothstep(21.,51.,dist)*(1.-smoothstep(96.,179.,dist));
  float surge=.5+.5*cos(.142*t-1.327*waterClock.x+.78*sin(.083*t+.541*waterClock.x));
  float trailAge=lip+.31*drift-.82*lace.g;
  float headFoam=1.-smoothstep(.0,1.369,abs(trailAge-.35));
  float backFoam=1.-smoothstep(.39,3.82,abs(trailAge-1.97-.48*stream.r));
  foam+=distantCrest*(.13+.93*surge)*(.74*headFoam+.39*backFoam*(.16+.84*foamTex.g));
  foam+=hollow*lift*smoothstep(.62,.89,airLoad*.44+.32*stream.b+.24*high.r)*.29;
  face*=.762+.291*facets+.062*wavelets;
  vec3 whitewater=mix(vec3(.157,.31,.371),vec3(1.36,1.47,1.55),smoothstep(.25,.81,airiness));
  whitewater*=mix(.53,1.1,sunlight)*(1.-.56*shade);
  whitewater+=vec3(.19,.285,.35)*crest*sunlight;
  float lowSun=gold*(1.-.52*air);
  if(lowSun+marine>.001){
    float lit=smoothstep(-.42,.76,dot(normal,sun))*(1.-.78*shade);
    float rimLight=.18+.82*lit;
    vec3 amber=vec3(1.11,.493,.247);
    vec3 warm=face*vec3(.734,.45,.695)+amber*(.005+.083*bright*bright)*rimLight;
    warm+=face.g*vec3(.128,.057,.086);
    warm+=above*(.059+.19*fresnel)*(.53+.47*lit);
    face=mix(face,warm,lowSun);
    vec3 steel=face*vec3(.718,.736,.826)+vec3(.021,.047,.083)*(.15+.63*fresnel);
    face=mix(face,steel,marine*.72);
    whitewater*=mix(vec3(1.),mix(vec3(.54,.41,.54),vec3(1.43,.74,.41),rimLight),lowSun);
    whitewater*=1.-.27*marine;
  }
  vec3 color=mix(face,whitewater,sat(foam*water));
  color*=1.-min(.87,1.04*shadow)*(1.-.56*swash);
  float release=(1.-smoothstep(.0,.531+2.86*lace.a,lip))*smoothstep(1.54,2.62,state.y);
  if(release>.001){
    vec3 jet=jetFilm(s,-.128*lip,-.117*lip,state.z,V).rgb;
    color=mix(color,sprayLight(jet,V,1.),release);
  }
  color=mix(color,horizon,1.-exp(-dist*.00165*(1.+.76*smoothstep(23.,142.,dist))));
  float joinSea=max(1.-smoothstep(.34,.835,state.w),smoothstep(52.,116.,abs(across)));
  joinSea=max(joinSea,smoothstep(43.,112.,back));
  joinSea*=1.-.61*crestLoad;
  if(joinSea>0.){
    vec3 distant=surfWater(vec2(waterAt.x,s),V,dist,vec3(0.,1.,0.),-.23);
    float aboveRoll=smoothstep(.184,.71,height)*wall*smoothstep(.41,.72,state.w);
    color=mix(color,distant,joinSea*(1.-aboveRoll)*(1.-sat(swash+wake)));
  }
  gl_FragColor=vec4(color,1.);
}`

// For small screens, sample the same moving spectra and pressure history.
// Fit a single optical thickness across the lip instead of tracing secondary
// rays through neighbouring cross sections. Keep the water mesh, rolling
// contact, crest, sky, spray and both riders on the original world clock.
export const currentFace=surfaceFrame+`
void main(){
  vec3 toward=cameraPosition-waterAt;
  float d=length(toward);
  vec3 V=toward/max(.0001,d);
  float u=state.x,phi=min(1.,u)*state.y;
  float x=waterAt.x-wave.z,s=wave.w;
  float height=sat((waterAt.y-film.z)/max(.23,film.w));
  float wall=smoothstep(-.12,.74,phi)*(1.-smoothstep(1.,1.54,u));
  float lip=abs(film.y-film.x);
  float rim=1.-smoothstep(.05,3.62,lip);
  float curl=smoothstep(2.14,4.43,state.y);
  float roof=curl*(1.-smoothstep(1.17,2.78,phi))*(1.-smoothstep(1.,1.23,u));
  float drift=.41*sin((waterAt.z+waterPhase.x)*.23+.79*waterClock.x);
  vec2 sheet=vec2(film.x+drift,s);
  vec2 coord=sheet+waterClock.zw;
  float t=waterClock.y;
  vec4 low=seaNoise(coord*vec2(.019,.029)+t*vec2(.014,.006));
  vec4 mid=seaNoise(coord.yx*vec2(.061,.043)+t*vec2(-.019,.01));
  vec4 high=seaNoise(coord*vec2(.21,.276)+t*vec2(.04,-.068));
  vec2 warp=(low.ba-.5)*.024+(mid.br-.5)*.009;
  vec4 columns=polar(sheet*vec2(.008,.024)+vec2(-.015,.003)*t+.53*warp);
  vec4 lace=polar(coord*vec2(.022,.093)+warp+vec2(-.016,.007)*t);
  vec4 foam=polar(coord*vec2(.078,.121)+.76*warp+(lace.ga-.5)*.033+vec2(.016,-.008)*t);
  vec4 thread=polar(coord*vec2(.021,.109)+.69*warp+vec2(-.041,.007)*t);
  vec2 ripple=(low.xy-.5)*.65+(mid.yx-.5)*.46+(high.rg-.5)*.29;
  float grain=.53*high.b+.23*high.a+.24*mid.b;
  float airLoad=.34*columns.g+.21*lace.g+.25*foam.g+.2*low.b;
  vec3 normal=normalize(normalOf),along=normalize(tangentOf);
  if(dot(normal,V)<0.)normal=-normal;
  vec3 N=normalize(normal+along*(ripple.x*(.437-.196*wall+.26*rim)+.23*(mid.g-.5))
    +normalize(cross(along,normal))*(ripple.y*(.47-.173*wall)+.12*(thread.a-.5)));
  vec3 R=reflect(-V,N);
  vec3 above=min(vec3(1.68),skyBase(vec3(R.x,abs(R.y),R.z)));
  float light=cloudShade(waterAt,now,zTravel);
  float fresnel=.0204+.93*pow(1.-sat(dot(V,N)),5.);
  float glint=sat(dot(sun,R));
  float bright=sat(.642*height+.226*rim+.091*thread.a+.169*columns.a);
  float path=max(.08,1.13-bright+.33*(.5-airLoad)+.18*(.5-thread.a)+.071*(.5-thread.r));
  vec3 scatter=vec3(.138,.49,.421)*exp(-vec3(8.71,4.49,3.86)*path);
  float lift=smoothstep(.32,.84,height)*wall;
  vec3 base=mix(vec3(.002,.031,.074),vec3(.01,.084,.137),airLoad);
  vec3 face=base+scatter*wall*(.65+.85*max(0.,dot(-N,sun))+.52*airLoad);
  face+=vec3(.023,.17,.132)*lift*(.31+.77*thread.a+.43*grain);
  face+=vec3(.038,.213,.15)*lift*smoothstep(.42,.74,.61*thread.g+.39*mid.b);
  face*=.41+.57*thread.a+.29*grain+.24*columns.g;
  face+=vec3(.037,.071,.114)*smoothstep(.59,.8,.52*low.b+.31*mid.x+.17*high.b);
  face*=mix(.79,1.04,light)*(1.-.31*roof);
  vec3 reflected=mix(vec3(.037,.113,.162),above*vec3(.59,.67,.72),smoothstep(-.21,.19,R.y));
  face=mix(face,reflected*(1.-.2*wall-.55*roof),fresnel*.82);
  face+=lightTint*(.31*pow(glint,84.)+7.5*pow(glint,1900.)*high.g)*light*(1.-roof)*(1.-marine);
  float pores=smoothstep(.21,.74,.61*foam.r+.39*lace.r);
  float crest=1.-smoothstep(.04,.56+1.1*lace.a+.52*state.z,lip);
  float wash=crest*(.22+.48*pores+.63*airLoad)+rim*.22*thread.a;
  float surge=smoothstep(.61,1.19,incoming.x+.4*(lace.g-.5)+.4*(foam.a-.5));
  wash+=surge*(.53+.65*pores)+.28*incoming.y*foam.g;
  wash+=.16*smoothstep(.64,.88,.56*lace.r+.28*lace.g+.16*columns.a);
  float impact=abs(waterAt.x-wave.x+.32*drift)+.62*(columns.a-.5)+.53*(foam.g-.5);
  wash+=state.z*(1.-smoothstep(.16,.39,height))*(1.-smoothstep(.74,4.7,impact))*(.48+.88*pores);
  vec2 gap=waterAt.z-vec2(board.z,pacer.z);
  vec4 rails=contactAt(-gap.x);
  vec2 side=vec2(x)-mix(currentLane,rails.rb,smoothstep(vec2(.09),vec2(1.21),gap));
  side-=crab*clamp(gap,-1.42,1.22)*(1.-smoothstep(vec2(.0),vec2(.69),gap));
  vec2 aft=max(vec2(0.),gap);
  vec2 ridge=.341*railWidth+.181*aft+(foam.a-.48)*(.26+.119*aft);
  vec2 trace=1.-smoothstep(vec2(.014),.19+.134*aft,abs(abs(side)-ridge));
  vec2 trail=smoothstep(vec2(-.37),vec2(.48),gap)*(1.-smoothstep(vec2(1.17),vec2(17.7),gap));
  vec2 wet=mix(hullLoad,rails.ga,smoothstep(vec2(.0),vec2(.29),gap))*vec2(1.,showGuide);
  vec2 drive=smoothstep(vec2(.1),vec2(9.),boardSpeed);
  float wake=dot(wet*trail*drive,trace+.41/(1.+side*side*4.));
  wake+=residualFoam(gap,side,wet,drive,foam.a,.38*thread.a+.33*foam.g+.29*lace.r);
  float shadow=dot(wet,exp(-side*side*5.83-gap*gap*.792)*(1.-smoothstep(vec2(.08),vec2(.46),abs(waterAt.y-vec2(board.y,pacer.y)))));
  wash+=wake*(.33+.8*pores);
  face+=vec3(.024,.165,.18)*wake+.053*surge;
  vec3 white=mix(vec3(.157,.31,.371),vec3(1.36,1.47,1.55),smoothstep(.25,.81,.54*airLoad+.46*grain));
  white*=mix(.53,1.1,light)*(1.-.53*roof);
  white+=.3*crest*light;
  vec3 col=mix(face,white,sat(wash*smoothstep(.21,.78,state.w)));
  col*=1.-min(.83,shadow);
  col*=mix(vec3(1.),vec3(1.04,.71,.59),gold*(1.-.51*air));
  col*=mix(vec3(1.),vec3(.712,.815,.92),marine);
  float joinSea=max(1.-smoothstep(.34,.835,state.w),smoothstep(52.,116.,abs(x)));
  joinSea=max(joinSea,smoothstep(43.,112.,gap.x));
  if(joinSea>.001)col=mix(col,surfWater(vec2(waterAt.x,s),V,d,vec3(0.,1.,0.),-.23),joinSea);
  gl_FragColor=vec4(mix(col,horizon,1.-exp(-d*.0018)),1.);
}`

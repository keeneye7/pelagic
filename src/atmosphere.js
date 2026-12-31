import * as T from 'three'
import {woodlandPrint,settleShadow} from './landscape/daylight.js'
import {supportsHDR} from './graphics.js'
import {flightLight} from './weather.js'
import {upperSky} from './skylight.js'
import {Meter,response} from './photometry.js'
import {TyreContact,tyreShader} from './tyres.js'
import {CameraFlow,projection,riderShutter} from './shutter.js'
import {airLight} from './airLight.js'
import {SkyProbe} from './skyProbe.js'
import {SurfaceHistory} from './reconstruction.js'
import {LightHistory} from './relight.js'
import {contactPass,contactResolve} from './occlusion.js'
import {lutBytes,lutSize,lutGain,projectionGLSL} from './sunScatter.js'
import {max,min,clamp,mix,smooth,sin,cos} from './route.js'

const quad=`varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`

export const skyGLSL=`
uniform vec3 sun;
uniform vec3 lightTint;
uniform float evening;
uniform float marine;
uniform float gold;
uniform float alps;
uniform float frost;
uniform float storm;
uniform float liftFade;
uniform float air;
uniform float now;
float sat(float x){return clamp(x,0.,1.);}
float hash12(vec2 p){
  vec3 p3 = fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash12(i),hash12(i+vec2(1.,0.)),f.x),
             mix(hash12(i+vec2(0.,1.)),hash12(i+1.),f.x),f.y);
}
float fbm(vec2 p) {
  float n=noise(p);p=mat2(1.79,1.07,-1.07,1.79)*p;
  n+=.5*noise(p);p=mat2(1.79,1.07,-1.07,1.79)*p;
  n+=.25*noise(p); n+=.125*noise(2.07*p);return n*.5333;
}
${upperSky}
vec3 skyBase(vec3 d){
  float h=clamp(d.y,0.,1.),mu=clamp(dot(d,sun),0.,1.);
  float hot=pow(mu,8.);
  vec3 zen=mix(vec3(.011,.074,.361),vec3(.009,.025,.073),evening);
  vec3 middle=mix(vec3(.098,.282,.884),vec3(.033,.073,.177),evening);
  vec3 horizon=mix(vec3(.61,.839,1.17),vec3(1.36,.683,.223)+hot*vec3(1.083,.398,.083),evening);
  vec3 sky=mix(middle,zen,smoothstep(.04,.52,h));
  sky=mix(sky,horizon,exp(-h*mix(10.8,13.8,evening)));
  sky*=mix(vec3(1.),vec3(.78,.85,.98)-vec3(.126,.11,.047)*frost,alps*smoothstep(.02,.41,d.y));
  sky=mix(sky,sky*vec3(.987,1.89,1.01)+vec3(.02,.025,.012),alps*(1.-frost)*smoothstep(.011,.42,h));
  vec3 sunGlow=(.088*hot+.36*pow(mu,42.)+1.93*pow(mu,283.)+7.*pow(mu,2230.)
    +35.*smoothstep(.999935,.999962,mu))*lightTint;
  if(gold+marine>.001){
    vec3 cinder=mix(vec3(.058,.046,.14),vec3(1.42,.426,.192),exp(-4.4*h));
    sky=mix(sky,cinder,(.35+.39*air)*gold);
    vec3 overcast=mix(vec3(.711,.808,.877),vec3(.078,.119,.212),smoothstep(.014,.47,h));
    overcast+=vec3(.113,.102,.108)*hot;
    sky=mix(sky,mix(overcast,overcast*vec3(.37,.42,.74)+hot*vec3(.317,.172,.145),air),.918*marine);
  }
  vec3 reflected=cloudCeiling(d,3.25);
  return mix(sky,reflected,.723-.35*air)+sunGlow*(.673-.48*evening)*(1.-.96*marine);
}
vec3 skyColor(vec3 d){
  float mu=sat(dot(d,sun));
  float disc=42.*smoothstep(.999978,.999994,mu);
  vec3 direct=lightTint*(disc+.088*pow(mu,28.)+.63*pow(mu,652.))*(1.-.981*marine)*(1.-storm);
  vec3 high=cloudCeiling(d,.07);
  vec3 c=high+direct;
  if(air>.001){
    // Above the lower deck a long, sunlit slant path gives way to a
    // shorter blue column. Separate the slow dome from fine cirrus in
    // the measured radiance, so the dusk field keeps its real structure.
    vec3 base=cloudCeiling(d,4.75);
    float detail=dot((high+.043)/(base+.043),vec3(.23,.65,.12));
    float up=smoothstep(.009,.482,d.y);
    float back=pow(mu,7.);
    vec3 clear=mix(vec3(.124,.266,.539),vec3(.006,.061,.203),smoothstep(.062,.675,d.y));
    float haze=exp(-max(d.y,0.)*8.31);
    vec3 path=mix(clear,vec3(.886,.72,.488)+vec3(1.,.49,.172)*back,haze);
    float veil=smoothstep(.898,1.413,detail)*smoothstep(.061,.192,d.y);
    vec3 silk=vec3(.32,.388,.473)+vec3(1.63,.869,.391)*(.25+back)*(.57+.29*up);
    vec3 clearSky=mix(path,silk,pow(veil,1.38)*.86);
    clearSky+=vec3(.773,.459,.26)*(.185*back+1.733*pow(mu,128.));
    clearSky=mix(clearSky,high*(1.+.46*(detail-1.)),.093+.283*haze);
    c=mix(c,clearSky+direct,air*(1.-.84*marine));
  }
  if(storm>.001){
    vec2 slopes=d.xz/(.25+max(.0,d.y));
    float cloud=.64*fbm(slopes*.95+now*.0028)+.36*fbm(slopes*3.73-now*.005);
    vec3 cold=mix(vec3(.245,.275,.341),vec3(.102,.132,.188),smoothstep(-.15,.64,d.y));
    cold*=.73+.57*cloud;
    cold+=vec3(.079,.085,.088)*pow(max(0.,dot(d,sun)),6.);
    if(storm>.999)return mix(c,cold,.29);
    c=mix(c,cold,.29*storm);
  }
  vec2 uv=.72*d.xz/(max(.001,d.y)+.121);
  uv=mat2(.9,.435,-.435,.9)*uv;
  float cover=fbm(uv*vec2(1.51,2.3)+now*.0011);
  float streaks=fbm(uv*vec2(4.16,6.27)+now*.0027);
  float low=1.-smoothstep(.04,.31,d.y);
  float n=smoothstep(.552,.814,cover*.51+streaks*.58);
  float fringe=smoothstep(.23,.94,n)*(1.-.67*smoothstep(.28,.72,n));
  vec3 wisps=mix(c*.69+vec3(.42,.456,.52),c*.24+vec3(.061,.064,.099)+lightTint*(.088+fringe*.72),evening);
  c=mix(c,wisps,n*smoothstep(.014,.072,d.y)*(.042+.081*low));
  if(evening>.18&&d.y>.008){
    // A separate high layer catches the low sun after the cloud base
    // falls into shadow. Angular projection avoids a painted sky dome.
    vec2 q=vec2(d.x*3.6+d.z*.87+now*.0011,d.y*18.65);
    q.y+=.32*noise(q*vec2(1.63,.35));
    float sheets=.73*fbm(q)+.27*fbm(q*vec2(4.2,3.64));
    float haze=smoothstep(.065,.187,d.y)*(1.-smoothstep(.36,.742,d.y));
    float rim=smoothstep(.462,.638,sheets);
    float glow=.13+pow(sat(dot(d,sun)),3.2);
    vec3 slender=vec3(.058,.064,.108)+vec3(1.02,.693,.412)*glow*(.078+rim*.42);
    c=mix(c,slender,.073*smoothstep(.53,.713,sheets)*haze*evening);
  }
  if(marine>.002){
    float deck=smoothstep(.28,.72,cover*.82+streaks*.24);
    vec3 haze=mix(vec3(.58,.67,.749),vec3(.13,.167,.203),deck);
    haze+=lightTint*pow(sat(dot(d,sun)),13.)*.35;
    c=mix(c,haze,marine*(1.-air)*(.67-.42*low));
  }
  return c;
}
`
export const basis=`varying vec2 vUv;
uniform mat3 viewToWorld;
uniform vec2 screen;
uniform vec3 eye;
uniform vec2 lens;
uniform vec2 clipRange;
uniform sampler2D zbuf;
vec3 sight(vec2 uv){return viewToWorld*vec3((uv*2.-1.)*lens,-1.);}
float rangeOf(float z){return clipRange.x/(1.-z*(1.-clipRange.x/clipRange.y));}
`
const volumeFrag=skyGLSL+basis+`
uniform highp sampler3D vapor;
uniform highp sampler3D erosion;
uniform float zTravel;
uniform float fidelity;
uniform float fieldY;
uniform float fieldSize;
uniform float hazeVisibility,inland;
uniform vec2 drift;

uniform highp sampler3D sunScatter;
${projectionGLSL}
vec4 cloudDescriptor(vec4 cell){
  return vec4(sqrt(cell.g),sqrt(cell.a),sat(.61+2.4*(cell.r-.5)),sqrt(cell.b))*2.-1.;
}
// The learned first layer compresses visibility at this point and a second
// up-sun probe to 3 coordinates. The rest of the network is a 22.8 KiB LUT.
float solarBounce(vec4 cell,vec3 p,vec4 angles){
  vec3 beam=normalize(vec3(.094,.181,-.976));
  vec4 forwardProbe=texture(vapor,p+beam*(20./128.));
  vec3 z=encodeCloud(cloudDescriptor(cell),cloudDescriptor(forwardProbe));
  const vec3 dimensions=vec3(${lutSize.map(v=>v.toFixed(1)).join(',')});
  vec4 bins=texture(sunScatter,(z*(dimensions-1.)+.5)/dimensions);
  float coded=dot(angles,bins);
  return ${lutGain.toFixed(4)}*coded*coded;
}

float jitter(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
vec4 march(vec3 d, float limit, bool sunset){
  // The ocean resets its coordinates every 72 x 1280 m. Keep the axis of
  // travel stationary through the fog blend as well. The alpine field
  // uses independent world coordinates and can scale in every direction.
  vec3 size=sunset?vec3(914.,744.,1280.):vec3(1470.*fieldSize,593.*fieldSize,1280.*mix(1.,fieldSize,alps));
  size=mix(size,vec3(2194.,399.,1570.)*fieldSize,inland);
  vec3 origin=sunset?vec3(0.,67.,0.):vec3(0.,fieldY,0.);
  vec3 entry=(eye+vec3(drift.x,0.,drift.y)-origin)/size+vec3(.5,0.,.036);
  if(sunset)entry.x=(eye.x+16.*sin(.019*now))/size.x+.5;
  vec3 vdir=d/size;
  if(!sunset){
    // Rotate the daytime field off the direction of travel to break the
    // corridor into smaller, detached trade-wind cumulus.
    mat2 turn=mat2(64.,-34.,34.,64.)/72.;
    entry.xz=turn*entry.xz+vec2(.762,.321);
    vdir.xz=turn*vdir.xz;
    // A continental moisture band spans several 3-D tiles. Its drift
    // is continuous with the same world-space wind as the cloud cells.
    entry.xz+=inland*vec2(.064,-.261);
  }
  float pitch=(d.y>=0.?1.:-1.)*max(abs(d.y),.00001);
  float a=((sunset?.002:.454)-entry.y)*size.y/pitch;
  float b=(.999-entry.y)*size.y/pitch;
  float lo=max(1.7,min(a,b)),hi=min(max(a,b),limit);
  if(hi<lo)return vec4(0.);

  float mu=sat(dot(d,sun));
  float broad=pow(mu,8.);
  float aureole=pow(mu,82.);
  float angle=3.*(1.-sqrt(clamp(.5-.5*dot(d,sun),0.,1.)));
  vec4 angles=max(vec4(0.),1.-abs(vec4(0.,1.,2.,3.)-angle));
  float quality=37./fidelity;
  float root=1./length(vdir);
  float j=.5+.084*(jitter(gl_FragCoord.xy)-.5);
  float t=lo+(j+.13)*root*.0021;
  vec3 twilight=min(skyBase(d),sunset?vec3(.74,.672,.547):vec3(.621,.863,1.15));
  vec3 L=vec3(0.);float T=1.;
  float lift=1.-smoothstep(95.,257.,eye.y);
  vec3 shadow=sunset?vec3(.012,.026,.057):vec3(.133,.199,.324);
  vec3 ambient=sunset?vec3(.083,.137,.244):vec3(.39,.48,.56);
  for(int i=0;i<94;i++){
    if(t>hi||T<.012)break;
    vec3 p=entry+vdir*t;
    // Warp the tile on long scales to prevent successive banks from
    // repeating. The large-scale drift is independent of rider speed.
    vec3 q=p;
    float channel=0.;
    float stretch=1.;
    if(sunset){
      float s=p.z-now*(.46/1280.);
      float clear=smoothstep(.146,1.06,.42+.42*cos(4.537856*s+2.03)+.26*sin(7.330383*s-2.84));
      // 24, 162 and 41 full turns across the 72-tile floating origin.
      // The crosswind shears high towers more than the low deck.
      float front=sin(p.z*3.57792497+.7);
      q.x+=.027*sin(p.z*2.094395)+.014*sin(p.z*14.137167+p.y*4.)+
           (p.y-.144)*.095*front;
      q.z+=.023*sin(p.x*10.52+p.y*5.8)*sin(p.z*1.5707963);
      // Lift one flank at a time. All frequencies have an integer number
      // of cycles across the 72-tile origin and are continuous at a rebase.
      float side=smoothstep(-.12,.12,p.x-.5)*2.-1.;
      float push=sin(6.7195176*s+1.48)+.46*cos(13.7008346*s-.53);
      float curl=sin(p.y*8.2+side*2.7+10.733775*s);
      float flank=smoothstep(.038,.21,abs(p.x-.5));
      q.x+=.027*push*(.42+.58*flank)+.011*curl*flank;
      q.z+=.033*side*flank*(.46+.54*cos(4.3633231*s));
      stretch+=1.67*clear+flank*(.172+.138*side*push+.078*curl);
      q.y=(p.y-.122)*stretch+.122+
          .033*sin(p.x*14.33+2.1*front)*smoothstep(.082,.448,p.y)+.026*flank*side*push*smoothstep(.02,.17,p.y);
      channel=(.092+.016*cos(37.69911*p.z)-abs(p.x-.5+.019*push))*lift;
      channel-=.168*(1.-lift)+.141*smoothstep(.128,.411,p.y);
      if(q.y>=.992){
        t+=root*clamp((q.y-.903)/stretch,.015,.163);
        continue;
      }
    }
    vec4 m=texture(vapor,q);
    vec4 probe=m;
    float sdf=(m.r-.5)*.2;
    if(sunset){
      sdf=max(sdf,channel);
      float throat=lift*(1.-smoothstep(.056,.193,abs(q.x-.5)));
      m.g=mix(m.g,1.,.78*throat);
      m.a=mix(m.a,.74,.31*lift+.38*throat);
    }else{
      float tail=.027*sin(12.56637*q.z-1.3)*sin(12.56637*q.x+.47);
      if(inland>.001){
        float front=sin(q.x*3.24+q.z*2.691)+.51*cos(q.z*1.92-q.x*4.78);
        sdf+=inland*(.028-.046*smoothstep(-.481,.892,front))-.004*inland;
      }
      sdf=max(sdf+.028+.017*alps,.486+tail+.021*m.a-q.y);
    }
    float rayScale=root/(1.+abs(d.y)*(stretch-1.));
    if(sdf>.019){
      float advance=max(.006,sdf-.0093);
      float leap=rayScale*advance*(.86+.127*j)*max(.975,quality*.63);
      if(sunset)L+=T*leap*.000157*m.g*vec3(1.,.666,.27)*(.094+.726*broad+1.33*aureole);
      t+=leap;
      continue;
    }
    // Rotation maps that wrap to 34 X and 64 Z periods. The erosion
    // noise must cover whole periods too, including all higher octaves.
    vec3 detail=q*vec3(sunset||alps>.5?1.97:67./34.,1.71,2.5);
    vec4 n=texture(erosion,detail+vec3(0.,now*.00072,.04));
    vec4 tuft=texture(erosion,detail*4.+n.gba*.052+vec3(.32,now*.0018,.59));
    float fleck=texture(erosion,detail*11.+tuft.bga*.062+vec3(now*.0025,0.,.43)).r;
    float micro=.614*n.r+.358*tuft.r+.171*fleck+.064*tuft.b;
    float density=.5-sdf*163.+(micro-.626)*3.856;
    if(sunset)density+=1.98*(micro-.616)+.52*(tuft.b+n.g-.88);
    else density+=1.87*(micro-.616)+.64*(n.b+tuft.g-.877);
    density=smoothstep(.08,1.03,density);
    if(!sunset)density*=smoothstep(.452,.566,q.y+n.g*.047);
    // Keep the view navigable when the route passes through a cloud.
    if(sunset){
      float window=smoothstep(5.,36.,t);
      float pass=smoothstep(.031,.084,abs(p.x-.5))+.74*smoothstep(148.,325.,t);
      density*=window*sat(pass+.083);
    }
    float stepSize=rayScale*max(.00212,.0019+t/root*.00246)*quality;
    stepSize*=mix(1.97,.91,smoothstep(0.,.43,density));
    if(density>.009){
      float single=sunset?m.g:m.b;
      float sky=m.a;
      float scatter=single*(.934+micro*.145);
      float darkening=.759+.251*micro+.061*n.g+.096*tuft.g;
      float softness=smoothstep(.075,.96,sky);
      vec3 colour=shadow*(.75+.31*micro)+ambient*softness;
      if(sunset){
        float rim=pow(max(.0,scatter),2.06);
        float altitude=.69+.412*smoothstep(.095,.448,q.y)+.28*lift;
        float mist=pow(single,.6)*(.052+.138*broad);
        float volume=sky*.148*(.24+.78*broad);
        vec3 ivory=vec3(1.12,.872,.541);
        vec3 silver=vec3(2.16,1.372,.592);
        float glow=.135+.403*broad+2.1*aureole;
        // Map the scalar in-scattering estimate into the existing warm
        // exposure. Keep the thin, bright direct rim on its own path.
        float indirect=solarBounce(probe,q,angles);
        float transport=indirect*(.069+.036*broad)+.071*(mist+volume);
        // Dynamic detail below the resolution of the offline light field.
        // A sunward offset exposes the bright side of each turbulent fold.
        float slope=0.;
        if(fidelity>23.){
          float above=texture(erosion,detail+vec3(.003,now*.00072+.006,.0075)).r;
          slope=n.r-above;
        }
        float veil=1.-smoothstep(.23,.92,density);
        float enrich=clamp(.901+.731*slope+.27*(tuft.r-.463)+.133*(fleck-.43),.523,1.42);
        float wrap=smoothstep(.031,.68,single+.387*indirect);
        float facing=max(0.,.72*slope+.33*(tuft.r-.38)+.12*veil);
        float glint=wrap*facing*(.191+.252*broad+.46*aureole);
        colour+=ivory*(transport+scatter*.119);
        colour+=vec3(.068,.106,.16)*softness*sqrt(single);
        colour+=silver*glint;
        darkening*=enrich;
        colour+=silver*rim*glow;
        colour*=altitude*darkening;
      }else{
        float diffuse=pow(scatter,.97);
        float fresh=smoothstep(.468,.621,q.y+n.b*.022);
        colour+=vec3(1.35,1.27,1.17)*(.068+.928*diffuse+.286*sky)*(.608+.392*fresh);
        colour+=lightTint*(.234+.61*broad+1.39*aureole)*diffuse;
        colour*=.762+.28*micro+.137*tuft.r;
        colour*=darkening;
      }
      if(gold>.001){
        vec3 blue=mix(vec3(.178,.097,.156),vec3(.045,.043,.103),single);
        vec3 dusk=mix(blue,colour*vec3(1.341,.713,.476),smoothstep(.08,.961,single+.27*sky));
        dusk+=vec3(1.,.417,.167)*(.157+.79*broad)*single;
        colour=mix(colour,dusk,gold*(sunset?.518:.931));
      }
      if(marine>.001){
        vec3 pewter=mix(vec3(.063,.101,.153),vec3(.87,.912,.98),sky*.58+single*.45);
        vec3 slate=colour*vec3(.514,.554,.703)+vec3(.018,.025,.061);
        colour=mix(colour,sunset?slate:pewter,marine*.88);
      }
      float dist=sunset?smoothstep(288.,2670.,t):smoothstep(1048.,6720.,t/fieldSize);
      colour=mix(colour,twilight,dist*.687);
      float trans=exp(-density*stepSize/root*(sunset?163.:97.));
      L+=T*(1.-trans)*colour;
      T*=trans;
    }
    t+=stepSize*(.921+.158*j);
  }
  return vec4(L,1.-T*smoothstep(.012,.068,T));
}
// A second volume for a dense, low stratus ceiling. Integrate in distance
// order and terminate at the first opaque surface from the depth buffer.
vec4 stratus(vec3 d,float limit){
  float T=1.;
  vec3 L=vec3(0.);
  float t=23.;
  float j=.14*(jitter(gl_FragCoord.xy)-.5);
  float hi=min(limit,3700.);
  for(int k=0;k<26;k++){
    float stepSize=20.+t*.19;
    stepSize=min(stepSize,hi-t);
    if(stepSize<=0.||T<.016)break;
    vec3 p=eye+d*(t+stepSize*(.5+j));
    vec3 q=(p+vec3(3.4*now,0.,now*.45))*vec3(.00083,.00163,.00094);
    vec4 f=texture(erosion,q);
    vec4 fluff=texture(erosion,q*3.2+f.gba*.29);
    float head=p.y-fieldY+484.*(f.r-.51)+247.*(fluff.b-.52)+96.*(fluff.a-.43);
    float mass=smoothstep(-152.,168.,head);
    float lower=smoothstep(.61,.89,.67*f.b+.33*fluff.r)*.68;
    float mist=.000051+.000044*f.g+.0019*mass+.00082*lower;
    float a=1.-exp(-mist*stepSize*smoothstep(20.,202.,t));
    vec3 tint=mix(vec3(.232,.26,.319),vec3(.308,.345,.41),.65*fluff.g+.35*f.r);
    tint*=1.-.26*smoothstep(.06,.63,d.y);
    L+=tint*T*a;
    T*=1.-a;
    t+=stepSize;
  }
  return vec4(L,1.-T);
}
${airLight}
void main(){
  vec3 ray=sight(vUv);float k=length(ray);
  vec3 d=ray/k;
  float depth=rangeOf(texture2D(zbuf,vUv).x)*k;
  float surfaceDistance=depth;
  if(depth<11.&&air>.02)depth=3300.;
  if(depth<8.||hazeVisibility<.002){gl_FragColor=vec4(0.);return;}
  if(storm>.999){gl_FragColor=stratus(d,depth);return;}
  vec4 daytime=vec4(0.),flight=vec4(0.);
  if(air<.999)daytime=march(d,min(depth,6800.*fieldSize),false);
  if(air>.001)flight=march(d,min(depth,3080.),true);
  float veil=1.-inland*(1.-smoothstep(.044,.295,d.y))*.914;
  gl_FragColor=mix(daytime,flight,air)*(veil*hazeVisibility);
  if(storm>.001)gl_FragColor=mix(gl_FragColor,stratus(d,depth),storm);
  gl_FragColor=airColumn(gl_FragColor,d,surfaceDistance);
}`
const composite=skyGLSL+basis+contactResolve+projection+tyreShader+`
uniform sampler2D sceneTex,opaqueTex;
uniform sampler2D cloudsTex;
uniform vec2 sunScreen;
uniform vec2 focal;
uniform float rain;
uniform float flare;
uniform float boost;
uniform float grain;
uniform vec2 landLight;
uniform float velo;
uniform float optics;
uniform float motion;
#ifdef TRACK_RIDERS
${riderShutter}
#endif

${response}
vec3 base(vec2 uv){
  vec3 c=texture2D(sceneTex,uv).rgb;
  vec4 v=texture2D(cloudsTex,uv);
  return c*(1.-v.a)+v.rgb;
}
void main(){
  vec2 p=vUv-.5;
  vec2 uv=.5+p*(1.-optics*(.046-.092*dot(p,p)));
  float edge=dot(p,p),depth=rangeOf(texture2D(zbuf,uv).x);
  vec3 color=base(uv);
  if(depth<11.)color=texture2D(sceneTex,uv).rgb;
  vec2 asp=vec2(screen.x/screen.y,1.);
  // Keep the frame centre sharp. Preserve the direction of travel
  // through an apex even as the driver's eyes look into the bend.
  float perimeter=smoothstep(.151,.69,length(p*vec2(1.323,.98)));
  float scale=1./max(1.92,depth);
  float nearFade=smoothstep(.94,1.78,depth);
  float distant=1.-smoothstep(15.,115.,depth);
  float vignette=perimeter*nearFade*optics*motion;
  if(air>.001)vignette*=1.-.93*air*(1.-smoothstep(4.92,5.17,depth));
  vec2 zoom=(uv-focal)*((velo*(.003+.018*distant)+boost*(.016+.035*distant+.03*scale))*mix(.16,1.,distant));
  vec2 advance=(uv-focal)*velo*.458*scale;
  vec2 stepUV=mix(advance*.44+zoom*.55,opticalFlow(uv-.5,depth,boost)+zoom*(.144+.64*boost),measured);
  #ifdef TRACK_RIDERS
    float rotaryCoverage;
    stepUV=riderFlow(stepUV,uv,depth,boost,zoom,scale,vignette,rotaryCoverage);
  #endif
  stepUV*=vignette;
  float pixels=length(screen*stepUV);
  if(pixels>.84){
    stepUV*=min(1.,screen.y*.061/pixels);
    int taps=pixels<5.?4:(pixels<12.?7:10);
    float stride=.94/float(taps);
    float shift=(hash12(gl_FragCoord.xy)-.5)*.69;
    vec3 streak=color*1.57;
    #ifdef TRACK_RIDERS
      float exposureSum=1.57;
    #endif
    for(int i=0;i<10;i++){
      if(i>=taps)break;
      vec2 v=uv+stepUV*((float(i)+.5+shift)*stride-.47);
      vec3 sampleRGB=texture2D(sceneTex,v).rgb;
      if(depth>11.)sampleRGB=base(v);
      #ifdef TRACK_RIDERS
        float tapDepth=rangeOf(texture2D(zbuf,v).r);
        float weight=shutterWeight(depth,tapDepth,rotaryCoverage);
        streak+=sampleRGB*weight;
        exposureSum+=weight;
      #else
        streak+=sampleRGB;
      #endif
    }
    #ifdef TRACK_RIDERS
      color=streak/exposureSum;
    #else
      color=streak/(float(taps)+1.57);
    #endif
  }
  if(roof.x>.001)color=portalLight(color,sight(uv)*depth,texture2D(opaqueTex,uv).a);
  vec2 toward=sunScreen-uv;
  float radial=length(toward*asp);
  vec3 halo=vec3(0.);
  if(flare>.001){
    float visibility=step(.9999,texture2D(zbuf,sunScreen).x)*(1.-texture2D(cloudsTex,sunScreen).a);
    float rays=0.;
    for(int i=0;i<10;i++){
      vec2 q=uv+toward*(float(i)+hash12(gl_FragCoord.xy))*.092;
      rays+=step(.99991,texture2D(zbuf,q).x)*(1.-texture2D(cloudsTex,q).a);
    }
    float veil=(.013+.063*evening+.069*air)*rays*.1*pow(max(1.-radial,0.),3.)*smoothstep(0.,17.,depth);
    float streak=.075*exp(-abs(toward.y)*428.)*exp(-radial*3.);
    vec2 ghost=(p+(.5-sunScreen)*(-.92))*asp;
    float rim=exp(-abs(length(ghost)-.289)*103.);
    float glint=exp(-length(ghost)*19.);
    halo+=lightTint*(veil+optics*visibility*(streak+.007*rim));
    halo+=vec3(.015,.043,.059)*glint*visibility*optics;
  }
  vec3 bloom=vec3(0.);
  if(max(color.r,max(color.g,color.b))>1.26||radial<.212||boost>.01){
    for(int i=0;i<8;i++){
      float a=2.4*float(i);
      vec2 delta=vec2(cos(a),sin(a))*(2.+float(i)*.7)/screen;
      bloom+=max(base(uv+delta)-1.19,vec3(0.));
    }
  }
  color*=1.-ambientContact(uv,depth);
  if(depth<25.){
    vec3 pos=eye+sight(uv)*depth;
    float tyre=max(contactShadow(pos,tread[0],tread[1]),contactShadow(pos,tread[2],tread[3]));
    color*=1.-tyre*(1.-smoothstep(18.,25.,depth));
  }
  color+=bloom*.0046+halo*flare;
  if(marine>.002&&air<.998){
    // Low sea haze gets denser toward the horizon. The same fog leaves the
    // board and breaker readable while concealing only the distant islands.
    float column=1.-exp(-.0027*max(0.,min(depth,2400.)-26.));
    vec3 ray=normalize(sight(uv));
    float bank=1.-smoothstep(.032,.268,ray.y);
    vec3 haze=vec3(.464,.554,.633)+.119*pow(sat(dot(ray,sun)),5.);
    color=mix(color,haze,marine*column*bank*.582*(1.-air));
    color=mix(color,color*vec3(.725,.828,.888),marine*(1.-air)*.68);
  }
  if(rain>.001){
    float rangeRain=min(520.,depth);
    float rainFog=1.-exp(-.0054*max(0.,rangeRain-8.));
    vec3 leaden=vec3(.31,.39,.47);
    float wash=dot(color,vec3(.2126,.7152,.0722));
    vec3 clouds=leaden*(.61+.51*min(1.3,wash));
    float skyMask=smoothstep(260.,510.,rangeRain);
    color=mix(color,mix(color*vec3(.887,.952,1.014),clouds,rainFog*(.56+.42*skyMask)),rain);
  }
  color=expose(color,uv);
  color*=1.-.382*edge;
  color=film(color*1.024);
  if(storm>.001){
    float luma=dot(color,vec3(.2126,.7152,.0722));
    color=mix(color,mix(vec3(luma),color,.675)*vec3(.958,.978,1.013),storm);
  }
  if(marine>.001){
    float luma=dot(color,vec3(.2126,.7152,.0722));
    color=mix(color,vec3(luma),marine*(.274-.146*air));
  }
  ${woodlandPrint}
  color=mix(color,vec3(.814,.851,.902),liftFade);
  color+=grain*(hash12(gl_FragCoord.xy+fract(now))-.5)/214.;
  gl_FragColor=vec4(color,1.);
}`

// Soft cloud shadows shared by trees and the weathered shore.
export const cloudShadow=`
float cloudShade(vec3 p,float t,float travel){
  vec2 a=(p.xz+vec2(-.74*t,travel+.46*t)+p.y*vec2(.42,-.68))*.00872664626;
  float k=sin(1.87*a.x+2.*a.y)+cos(2.41*a.x-a.y)+.73*sin(4.29*a.x+4.*a.y)+.21*sin(9.31*a.x-6.*a.y);
  return 1.-.32*smoothstep(.43,2.05,k);
}`
function erosionVolume(){
  // Periodic cellular noise for cauliflower edges and the smaller wisps
  // carried over them. The whole detail atlas occupies 1 MiB on the GPU.
  const width=64,n=8,voxels=new Uint8Array(width**3*4)
  const offsets=new Float32Array(n**3*3)
  let seed=1291231
  const random=()=>{
    seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed&0xffffff)/16777216
  }
  for(let i=0;i<offsets.length;i++)offsets[i]=.063+.874*random()
  for(let i=0;i<width**3;i++){
    const x=(i%width+.5)/8,y=((i>>6)%width+.5)/8,z=((i>>12)+.5)/8
    const u=x|0,v=y|0,w=z|0
    let nearest=2,next=2
    for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)for(let l=-1;l<=1;l++){
      const idx=3*(((u+j)&7)+8*((v+k)&7)+64*((w+l)&7))
      const dx=u+j+offsets[idx]-x,dy=v+k+offsets[idx+1]-y,dz=w+l+offsets[idx+2]-z
      const d=dx*dx+dy*dy+dz*dz
      if(d<nearest){next=nearest;nearest=d}
      else next=min(next,d)
    }
    voxels[4*i]=Math.round(255*clamp(1.106-Math.sqrt(nearest)))
    voxels[4*i+1]=Math.round(255*clamp(1.92*(Math.sqrt(next)-Math.sqrt(nearest))))
    voxels[4*i+2]=random()*255
    voxels[4*i+3]=random()*255
  }
  const texture=new T.Data3DTexture(voxels,width,width,width)
  texture.minFilter=texture.magFilter=T.LinearFilter;texture.format=T.RGBAFormat
  texture.wrapS=texture.wrapT=texture.wrapR=T.RepeatWrapping;texture.needsUpdate=true
  return texture
}
const uniform=v=>({value:v})
export function lighting(){
  return {sun:uniform(new T.Vector3(.44,.46,-.83).normalize()),lightTint:uniform(new T.Color(1,.84,.65)),
    rain:uniform(0),wetRoad:uniform(0),windEast:uniform(new T.Vector2()),shelter:uniform(0),roof:uniform(new T.Vector3()),gold:uniform(0),marine:uniform(0),alps:uniform(0),frost:uniform(0),storm:uniform(0),liftFade:uniform(0),evening:uniform(.22),air:uniform(0),now:uniform(0),zTravel:uniform(0),
    tangent:uniform(new T.Vector3()),fieldY:uniform(200),fieldSize:uniform(1),inland:uniform(0),hazeVisibility:uniform(1),clearReach:uniform(0),drift:uniform(new T.Vector2())}
}

export function environment(l,key,fill,world,cam,r,time,base,snow=0){
  const mountain=!!(r.alpine||r.extreme)
  if(r.extreme)snow=Number(r.snow||0)
  l.alps.value=+mountain;l.frost.value=snow
  l.windEast.value.set(.034*sin(time*.018)+.023*sin(time*.00613),.04*cos(.013*time)-.028)
  l.shelter.value=.737*(r.cover||0)+.221*(r.bore||0)
  l.roof.value.set(r.cover||0,r.bore||0,r.opening||0)
  l.now.value=time;l.zTravel.value=mountain?0:-(base%92160)
  l.inland.value=0;l.hazeVisibility.value=1.;l.clearReach.value=0
  l.storm.value=r.storm??0;l.liftFade.value=r.liftFade??0
  l.tangent.value.set(r.dx||0,r.dy||0,-(r.dn??1))
  if(mountain){
    l.evening.value=0;l.air.value=0
    l.fieldY.value=cam.position.y+111
    l.fieldSize.value=2.5
    l.drift.value.set(time*1.45,-time*.54)
    const dir=l.sun.value.set(-1,r.extreme?.73:.97,-.5).normalize()
    const anchor=key.target.position.set(r.x+r.dx*16,r.y+r.dy*10,r.z-r.dn*16)
    key.position.copy(anchor).addScaledVector(dir,128)
    l.lightTint.value.setRGB(1.118,1.02,.895)
    key.color.copy(l.lightTint.value);key.intensity=3.84
    fill.color.setRGB(.427-.21*snow,.66-.25*snow,1.11)
    fill.groundColor.setRGB(.377+.05*snow,.327+.2*snow,.342+.39*snow)
    fill.intensity=1.024
    world.fog.color.setRGB(.682,.84,1.08)
    world.fog.density=r.extreme?.00032:.000247
    if(r.powder){
      const t=l.storm.value
      l.fieldY.value=mix(l.fieldY.value,max(-84,cam.position.y+18)+84*sin(.0057*r.s),t)
      l.lightTint.value.lerp(new T.Color(.86,.92,1.),t)
      key.color.copy(l.lightTint.value)
      key.intensity=mix(3.84,.627,t)
      fill.color.lerp(new T.Color(.755,.824,.957),t)
      fill.groundColor.lerp(new T.Color(.522,.587,.71),t)
      fill.intensity=mix(1.024,1.65,t)
      world.fog.color.lerp(new T.Color(.216,.24,.302),t)
      world.fog.density=mix(.00026,.000289,t)
    }
    return
  }
  const air=flightLight(r)
  const gold=l.gold.value,mist=l.marine.value
  const eve=clamp(.028+.054*sin(r.s*.0021-1)+.986*air+.968*gold)
  l.drift.value.set(.74*time,l.zTravel.value+.46*time)
  l.fieldSize.value=1-.153*mist
  l.fieldY.value=-46-47*mist+.788*max(0,cam.position.y-84)
  l.evening.value=eve;l.air.value=air
  const dir=l.sun.value.set(mix(.45+.217*gold,.076,air),mix(.735-.614*gold,.112-.061*gold,air),mix(-.632,-.99,air)).normalize()
  l.lightTint.value.setRGB(1.087+.22*eve,.999-.313*eve,.856-.58*eve)
  const anchor=key.target.position.set(r.x+r.dx*14,r.y+r.dy*8,-r.s+base-14)
  key.position.copy(anchor).addScaledVector(dir,128)
  key.color.copy(l.lightTint.value);key.intensity=(3.51-.792*eve+.397*air)*(1-.704*mist)
  fill.color.setRGB(.55+.076*eve,.74-.061*eve,1.07)
  fill.groundColor.setRGB(.405+.08*eve,.347-.01*eve,.285+.23*air)
  fill.intensity=1.07-.331*gold+.272*mist
  world.fog.color.setRGB(mix(.44,.61,eve),mix(.69,.373,eve),mix(1.01,.266,eve))
  world.fog.density=mix(mix(.002,.00094,smooth(29,304,r.y)),.00082,air)
}

export class Optics {
  constructor(renderer,cam,world,light,airData){
    this.tyres=[new TyreContact(),new TyreContact()]
    this.cameraFlow=new CameraFlow()
    this.motion=1;this.forward=new T.Vector3();this.ren=renderer;this.cam=cam;this.world=world;this.light=light
    const half=supportsHDR(renderer)
    const type=half?T.HalfFloatType:T.UnsignedByteType
    this.main=new T.WebGLRenderTarget(4,4,{type,depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)})
    this.ambient=new T.WebGLRenderTarget(4,4,{depthBuffer:false,magFilter:T.NearestFilter,minFilter:T.NearestFilter})
    this.haze=new T.WebGLRenderTarget(4,4,{type,depthBuffer:false})
    const field=new T.Data3DTexture(new Uint8Array(airData),128,128,128)
    field.minFilter=field.magFilter=T.LinearFilter;field.format=T.RGBAFormat
    field.wrapS=field.wrapT=field.wrapR=T.RepeatWrapping;field.needsUpdate=true
    const indirect=new T.Data3DTexture(lutBytes(),...lutSize)
    indirect.format=T.RGBAFormat
    indirect.minFilter=indirect.magFilter=T.LinearFilter
    indirect.needsUpdate=true
    this.U={...light,sunDepth:uniform(null),lightMatrix:uniform(new T.Matrix4()),hazeLit:uniform(0),
      ambientTex:uniform(this.ambient.texture),occlusion:uniform(0),sampleCount:uniform(14),sunScatter:uniform(indirect),vapor:uniform(field),erosion:uniform(erosionVolume()),viewToWorld:uniform(new T.Matrix3()),eye:uniform(cam.position),
      lens:uniform(new T.Vector2()),clipRange:uniform(new T.Vector2(cam.near,cam.far)),screen:uniform(new T.Vector2()),
      zbuf:uniform(this.main.depthTexture),sceneTex:uniform(this.main.texture),opaqueTex:uniform(this.main.texture),cloudsTex:uniform(this.haze.texture),
      cloudSize:uniform(new T.Vector2()),sunScreen:uniform(new T.Vector2()),flare:uniform(0),boost:uniform(0),
      tread:uniform(this.tyres.flatMap(t=>[t.rear,t.front])),
      riderSpeed:uniform(new T.Vector2()),riderUp:uniform([new T.Vector3(),new T.Vector3()]),
      angularRate:uniform(this.cameraFlow.angle),travelRate:uniform(this.cameraFlow.travel),measured:uniform(0),
      landLight:uniform(new T.Vector2()),
      focal:uniform(new T.Vector2(.5,.5)),motion:uniform(1),grain:uniform(1),velo:uniform(0),fidelity:uniform(37),optics:uniform(1)}
    const sky=new T.Mesh(new T.SphereGeometry(2600,24,20),new T.ShaderMaterial({
      uniforms:light,side:T.BackSide,depthWrite:false,vertexShader:`varying vec3 dir;
        void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:skyGLSL+`varying vec3 dir;uniform float clearReach;
        void main(){
          vec3 d=normalize(dir),c=skyColor(d);
          if(clearReach>.001){
            float up=smoothstep(.0,.64,d.y),mu=max(0.,dot(d,sun));
            vec3 dry=mix(vec3(.481,.982,1.821),vec3(.071,.259,.619),pow(up,.347));
            dry+=lightTint*(.235*pow(mu,11.)+.524*pow(mu,323.)+42.*smoothstep(.999978,.999994,mu));
            c=mix(c,dry,.972*clearReach);
          }
          gl_FragColor=vec4(c,1.);
        }`}))
    sky.renderOrder=-999;sky.frustumCulled=false;world.add(sky);this.sky=sky
    this.camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
    const pass=(source)=>{
      const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
        depthTest:false,depthWrite:false,uniforms:this.U,vertexShader:quad,fragmentShader:source}))
      m.frustumCulled=false;return m
    }
    this.meter=new Meter(this,pass,type)
    this.contact=pass(basis+contactPass)
    this.probe=new SkyProbe(renderer,world,light,skyGLSL,half)
    this.indirect=new LightHistory(this.U,pass,basis,half)
    this.surfaces=new SurfaceHistory(this.U,pass,basis)
    this.volume=pass(volumeFrag);this.finish=pass(composite)
    // Separate shader variants keep depth taps out of every other course.
    this.tokyoFinish=pass(composite)
    this.tokyoFinish.material.defines.TRACK_RIDERS=1
  }
  resize(w,h,level,profile) {
    const target=[680000,1260000,2310000,8300000][level]
    const scale=min(Math.sqrt(target/(w*h)),window.devicePixelRatio||1)
    const width=max(2,Math.round(w*scale)),height=max(2,Math.round(h*scale))
    this.ren.setSize(width,height,false)
    const [a,b]=this.ren.getContext?.().detail?.resize(width,height,level)??[width,height]
    this.main.setSize(a,b)
    this.meter.resize(a,b,level)
    const down=profile?.cloud||[3.7,3,2.6,2.48][level]
    const light=profile?.light||.5
    this.haze.setSize(Math.ceil(a/down),Math.ceil(b/down))
    this.ambient.setSize(Math.ceil(a*light),Math.ceil(b*light))
    this.indirect.resize(this.ambient.width,this.ambient.height,level)
    this.surfaces.resize(a,b,this.indirect.enabled&&profile?.resolve!==0,profile?.resolve===1)
    this.shadowRate=profile?.shadowRate||1
    this.mirrorRate=profile?.mirrorRate||1
    this.shadowAge=0;this.mirrorAge=0
    this.U.sampleCount.value=profile?.samples||(level===3?19:13)
    this.U.occlusion.value=level>=2?.86:0
    this.U.screen.value.set(a,b);this.U.cloudSize.value.set(this.haze.width,this.haze.height)
    this.U.fidelity.value=profile?.steps||[21,29,37,45][level]
    const samples=level>=2?Math.min(profile?.aa??4,this.ren.capabilities.maxSamples):0
    if(this.main.samples!==samples){
      this.main.dispose()
      this.main.samples=samples
    }
  }
  finalPass(cityRide,optics){
    if(cityRide?.korea?.film&&this.koreaFinish)return this.koreaFinish
    if(!optics||cityRide?.route.mode!=='tokyo')return this.finish
    const {riderSpeed,riderUp}=this.U
    riderSpeed.value.set(cityRide.speed,cityRide.guide.speed)
    riderUp.value[0].set(0,1,0).applyQuaternion(this.hero.root.quaternion)
    riderUp.value[1].set(0,1,0).applyQuaternion(this.friend.root.quaternion)
    return this.tokyoFinish
  }
  render(speed,boost,optics,origin=0,cityRide=null){
    const {ren,main,haze,cam,U,light,world}=this
    this.shower?.apply()
    if(this.landKey)settleShadow(this.landKey,origin)
    cam.updateMatrixWorld()
    this.tyres[0].set(this.hero)
    this.tyres[1].set(this.friend)
    U.measured.value=Number(this.cameraFlow.sample(cam,light.now.value,speed,this.view,origin))
    this.sky.position.copy(cam.position)
    U.viewToWorld.value.setFromMatrix4(cam.matrixWorld)
    const f=Math.tan(cam.fov*Math.PI/360)
    U.lens.value.set(f*cam.aspect,f)
    U.clipRange.value.set(cam.near,cam.far)
    const h=this.forward.copy(light.tangent.value).transformDirection(cam.matrixWorldInverse)
    const focalDist=max(.43,-h.z)
    U.focal.value.set(.5+clamp(.5*h.x/(focalDist*f*cam.aspect),-.155,.155),
      .5+clamp(.5*h.y/(focalDist*f),-.175,.175))
    U.liftFade.value=max(U.liftFade.value,this.transition||0)
    U.motion.value=clamp(this.motion,0,2)
    const sun=new T.Vector3().copy(cam.position).addScaledVector(light.sun.value,500).project(cam)
    U.sunScreen.value.set(.5+.5*sun.x,.5+.5*sun.y)
    U.flare.value=sun.z<1?1-smooth(.84,1.08,max(Math.abs(sun.x),Math.abs(sun.y))):0
    U.flare.value*=(1.-light.storm.value)*(1.-light.rain.value)
    U.boost.value=boost;U.velo.value=clamp(speed/17,0,1.55);U.optics.value=optics?1:0
    this.probe.update()
    const fresh=this.cut||this.lastShadowOrigin!==origin||this.lastView!==this.view
    this.lastShadowOrigin=origin;this.lastView=this.view
    if(this.mirror&&(fresh||this.mirrorAge++%this.mirrorRate===0))this.mirror.render(this)
    U.sceneTex.value=main.texture
    const update=ren.shadowMap.autoUpdate
    const skip=!fresh&&this.shadow?.map&&this.shadowRate>1&&this.shadowAge++%this.shadowRate!==0
    if(skip)ren.shadowMap.autoUpdate=false
    try{ren.setRenderTarget(main);ren.render(world,cam)}
    finally{if(skip)ren.shadowMap.autoUpdate=update}
    U.useRelight.value=Number(U.occlusion.value>.001&&this.indirect.enabled&&this.relight!==false)
    if(U.useRelight.value)this.indirect.draw(this,origin)
    else{
      this.indirect.valid=false
      if(U.occlusion.value>.001){
        U.ambientTex.value=this.ambient.texture
        ren.setRenderTarget(this.ambient);ren.render(this.contact,this.camera)
      }
    }
    const shadow=this.shadow
    U.hazeLit.value=shadow?.map&&this.indirect.enabled?(1.-light.storm.value)*(1.-light.air.value):0
    if(U.hazeLit.value>0){
      U.sunDepth.value=shadow.map.texture
      U.lightMatrix.value.copy(shadow.matrix)
    }
    ren.setRenderTarget(haze);ren.render(this.volume,this.camera)
    if(this.cut)this.meter.previousTime=undefined
    this.meter.run(ren,this.camera,this.view,light.now.value)
    if(U.useRelight.value&&this.surfaces.enabled)this.surfaces.draw(this)
    const gpu=ren.getContext?.()
    if(gpu?.detail?.high)gpu.compose=main
    try{ren.setRenderTarget(null);ren.render(this.finalPass(cityRide,optics),this.camera)}
    finally{if(gpu?.pelagicGPU)gpu.compose=null}
    this.present?.(ren,this,origin)
  }
}

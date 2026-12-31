import * as T from 'three'
import {rng} from './route.js'

// A 32 mm periodic field. Each follicle has a depressed centre and a
// raised lip. Height, oil and pigment are correlated, not white noise.
// The last channel is a finer, much sparser field of beard follicles.
let follicles
export function follicleMap(){
  if(follicles)return follicles
  const n=256,rand=rng(215409),bytes=new Uint8ClampedArray(n*n*4)
  for(let k=0;k<bytes.length;k+=4){
    bytes[k]=117+rand()*23
    bytes[k+1]=125+rand()*22
  }
  for(let i=0;i<3680;i++){
    const x=rand()*n,y=rand()*n,beard=i>2560
    const r=.51+.818*rand()**2,stretch=.79+rand()*.58
    const strength=.35+.65*rand()
    for(let j=-2;j<=2;j++)for(let l=-2;l<=2;l++){
      const px=Math.round(x)+j,py=Math.round(y)+l
      const a=(((px-x)+(py-y)*.24)**2+((py-y)*stretch)**2)/(r*r)
      if(a>3.24)continue
      const k=((py&255)*n+(px&255))*4
      const core=strength*Math.max(0,1.-a)**2
      if(beard){bytes[k+3]+=231*core;continue}
      const rim=strength*Math.max(0,1.-Math.abs(a-1.13)*1.2)
      bytes[k]+=34*rim-168*core
      bytes[k+1]+=61*rim-74*core
      bytes[k+2]+=223*core
    }
  }
  const texture=new T.DataTexture(new Uint8Array(bytes.buffer),n,n)
  texture.wrapT=texture.wrapS=T.RepeatWrapping
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.magFilter=T.LinearFilter
  texture.generateMipmaps=texture.needsUpdate=true
  return follicles=texture
}

// A local approximation to the widening of the diffuse terminator, per
// colour channel. Keep the direct-light colour (and its shadow) intact.
// Only the specular reflection sees the full, high-frequency pore field.
export const skinLight=`
  uniform vec3 faceDaylight;
  uniform sampler2D follicles;
  uniform sampler2D pinnaMap;
  uniform sampler2D lineProfiles;
  uniform float helmetMode;
  vec3 broadNormal;
  vec3 scatterWidth;
  float tissueWeight;
  float directEye=0.;
  float pinna;
  void illuminateSkin(const in IncidentLight source,const in vec3 p,const in vec3 n,
      const in vec3 v,const in vec3 cc,const in PhysicalMaterial surface,inout ReflectedLight light){
    IncidentLight incident=source;
    vec3 l=source.direction;
    // In head space the rim does not move. A road-wide shadow map is
    // too coarse for the 2–4 cm overhang above the eyes. Project the
    // active light onto the rim and the extended trail peak instead.
    if(helmetMode>.5){
      vec3 k=vec3(dot(l,eyeRight),dot(l,eyeUp),dot(l,cross(eyeRight,eyeUp)));
      float peak=step(1.5,helmetMode);
      float t=max(0.,.044+peak*.007-cheek.y)/max(.08,k.y);
      vec2 q=cheek.xz+t*k.xz;
      vec2 dome=(q-vec2(0.,.009))/vec2(.106,.142);
      vec2 bill=(q-vec2(0.,-.114))/vec2(.109,.064);
      float cone=.146+.71*t;
      float visor=peak*(1.-smoothstep(1.-cone,1.+cone,length(bill)));
      float crown=1.-smoothstep(1.-cone,1.+cone,length(dome));
      float occlusion=max(crown,visor)*smoothstep(.04,.52,k.y);
      incident.color*=vec3(1.)-vec3(.822,.873,.894)*occlusion;
    }
    #if NUM_DIR_LIGHTS == 1 && defined(USE_SHADOWMAP)
      // The existing light sample includes the actual projected truss
      // shadow and helmet lip. No second depth lookup or CPU readback.
      directEye=dot(incident.color,vec3(.265,.647,.088));
    #endif
    vec3 previousSpecular=light.directSpecular;
    RE_Direct_Physical(incident,p,n,v,cc,surface,light);
    // Redistribution into a broader lobe on the layer below the oil film.
    // The incident colour includes the visor, canopy and actual shadow.
    if(faceDaylight.z>.5 && tissueWeight>.01){
      vec3 h=normalize(v+l);
      float nh=max(0.,dot(broadNormal,h));
      float nv=clamp(dot(broadNormal,v),0.,1.);
      float broad=pow(nh,17.)*3.024;
      float incidence=max(0.,dot(broadNormal,l));
      float fresnel=.027+.105*pow(1.-nv,4.);
      vec3 satin=incident.color*(broad*fresnel*incidence);
      vec3 current=light.directSpecular-previousSpecular;
      light.directSpecular+=(satin-current)*clamp(.32*tissueWeight,0.,.34);
    }
    float nl=dot(broadNormal,l);
    float detail=max(0.,dot(n,l));
    vec3 span2=scatterWidth*scatterWidth;
    vec3 soft=.5*(nl+sqrt(vec3(nl*nl)+span2))/(1.+.26*span2);
    vec3 wrapped=soft-detail;
    vec3 transmission=vec3(.364,.072,.024)*pinna*pow(max(0.,-nl),2.);
    light.directDiffuse+=tissueWeight*incident.color*BRDF_Lambert(surface.diffuseColor)*(wrapped+transmission);
  }
  #undef RE_Direct
  #define RE_Direct illuminateSkin
`

export const complexion=`
  vec2 point=vec2(abs(cheek.x),cheek.y)*1000.;
  vec2 cheekbone=(point-vec2(42.,-24.))/vec2(21.,18.);
  float high=exp(-dot(cheekbone,cheekbone));
  vec2 nostril=(point-vec2(12.,-38.))/vec2(13.,9.);
  float wing=exp(-dot(nostril,nostril));
  float ridge=smoothstep(.04,.087,-cheek.z);
  float intact=(1.-sculptView)*(1.-edgeTone);
  float zone=(1.-smoothstep(11.,31.,point.x))*(1.-smoothstep(38.,62.,abs(point.y+4.)));
  float browBand=smoothstep(15.,41.,point.y);
  float flush=performanceCue.w;
  if(helmetMode>.5){
    float shade=smoothstep(-27.,52.,point.y);
    float browShadow=exp(-.023*pow(abs(point.y-2.),2.))*smoothstep(12.,27.,point.x)*(1.-smoothstep(38.,59.,point.x));
    diffuseColor.rgb*=1.-(.44*shade+.12*browShadow)*vec3(.93,.982,1.);
  }
  float sweat=clamp(.61*zone+.52*wing+.316*high+.33*browBand+flush*.174,0.,1.);
  vec2 follicleUV=vec2(cheek.x+.294*cheek.z,cheek.y-.185*cheek.z)*31.25;
  vec4 reliefMap=texture2D(follicles,follicleUV);
  vec4 oblique=texture2D(follicles,vec2(cheek.z+.34*cheek.y,cheek.y-.25*cheek.x)*26.1);
  reliefMap=mix(oblique,reliefMap,.23+.67*ridge);
  float density=mix(.27,.81,clamp(.48*zone+.84*wing+.81*high,0.,1.));
  float pores=reliefMap.b*density;
  // A bead stays in the same 5 mm skin cell throughout an effort.
  // Only its radius and the oil film change, including after coasting.
  float dew=0.,bead=0.,rimLight=0.;
  float film=smoothstep(.031,.68,flush);
  if(performanceCue.w>.03){
    vec2 patchUV=vec2(cheek.x+.15*cheek.z,cheek.y-.071*cheek.z)*192.8;
    vec2 cell=floor(patchUV);
    vec3 h=fract(vec3(cell.xyx)*vec3(.113,.157,.194));
    h+=dot(h,h.zxy+21.82);
    vec3 seed=fract((h.zyx+h.yxx)*h.zyy);
    vec2 offset=fract(patchUV)-(.172+.656*seed.xy);
    offset.y*=.82-.26*seed.x;
    float radius=.018+(.026+.074*seed.x*seed.x)*film;
    float rim=length(offset)/radius;
    float patches=smoothstep(9.,24.,abs(point.y))*(.47*high+.72*zone+.68*browBand+.41*wing);
    float front=smoothstep(.029,.082,-cheek.z);
    float light=skin*intact*front*min(1.,patches+.24)*fade;
    float region=light*film*smoothstep(.24,.81,seed.z);
    dew=region*(1.-smoothstep(.61,1.3,rim));
    bead=region*sqrt(max(0.,1.-rim*rim))*radius;
    vec2 aim=(offset-vec2(.24,.34)*radius)/radius;
    rimLight=region*exp(-dot(aim,aim)*9.);
  }
  float skinDepth=skin*intact;
  vec4 lines=texture2D(lineProfiles,vec2(cheek.x,cheek.y+.018)/.144+.5)*(255./128.)-1.;
  vec2 squeeze=smoothstep(vec2(-.064),vec2(.119),compression);
  vec2 foldHeight=mix(lines.ba,lines.rg,squeeze)*(.124+1.06*squeeze);
  float furrow=(foldHeight.x+foldHeight.y)*ridge*skinDepth*fade;
  diffuseColor.rgb*=1.+vec3(.178,.231,.232)*furrow;
  vec3 throatPos=mix(cheek+vec3(0.,.701,-.017),neckTexture.xyz,neckTexture.w);
  vec2 anatomy=neckDetail(throatPos)*edgeTone;
  diffuseColor.rgb*=1.-anatomy.y;
  float colorLift=(grain.g-.5)*(.23+high*.29);
  vec3 plasma=vec3(.009,-.045,-.033)*(.58*high+.47*wing+flush*(high+.56));
  vec3 capillary=vec3(.27,-.19,-.25)*colorLift;
  float underEye=smoothstep(2.,9.,-point.y)*(1.-smoothstep(9.,21.,-point.y))
    *smoothstep(13.,21.,point.x)*(1.-smoothstep(32.,46.,point.x));
  diffuseColor.rgb*=1.+skinDepth*(ridge*(plasma+capillary-vec3(.024,.041,.031)*underEye)
      -pores*vec3(.331,.513,.497)+.04*(reliefMap.g-.5));
  // Under the jaw most of the sky is hidden. Fade at the live collar
  // ring, whose ambient term belongs to the body surface.
  // At a deep riding angle, the stitched points move up to 85 mm toward
  // the jaw in head-local coordinates. Fade authored occlusion by bind
  // weight, keeping direction, cloth contact and the live shadow intact.
  float freeNeck=1.-step(.5,faceDaylight.z)*smoothstep(.045,.976,neckTexture.w);
  float mandible=freeNeck*smoothstep(66.,112.,-point.y)*(1.-smoothstep(119.,149.,-point.y));
  float jawPad=freeNeck*smoothstep(72.,97.,-point.y)*(1.-smoothstep(108.,131.,-point.y));
  float underChin=jawPad*(1.-smoothstep(36.,55.,point.x))*(1.-smoothstep(.062,.106,-cheek.z));
  diffuseColor.rgb*=1.-(1.-sculptView)*vec3(.209,.254,.263)*underChin;
  float throat=mandible*(1.-smoothstep(.04,.085,-cheek.z))*(1.-smoothstep(39.,64.,point.x));
  float tendon=point.x-.54*(point.y+149.)-11.;
  float shadow=exp(-.011*tendon*tendon)*throat;
  float tension=(point.x-.88*(point.y+162.)-14.)*.092;
  float muscle=exp(-tension*tension)*throat*smoothstep(-148.,-113.,point.y);
  diffuseColor.rgb*=1.+.072*muscle*(1.-sculptView);
  diffuseColor.rgb*=1.-(1.-sculptView)*(vec3(.221,.265,.285)*throat+vec3(.139,.153,.142)*shadow);
  // The temporal crop fades into the skin. Individual roots follow
  // the grain round the ear and vanish below a pixel.
  float filament=cheek.z*9284.+837.*cheek.y+1.75*cos(cheek.z*5482.+cheek.y*784.)+
    1.18*sin(628.*cheek.y+cheek.z*1451.);
  float clipper=smoothstep(.28,.77,cos(filament))*(1.-smoothstep(1.1,3.9,fwidth(filament)));
  float crop=smoothstep(.018,.43,roots)*(.59+.8*reliefMap.b+.32*clipper+.19*(grain.g-.5));
  diffuseColor.rgb*=1.-min(.93,crop*(1.-sculptView)*.842);
  vec4 cartilage=texture2D(pinnaMap,lidSpace.xy*.025+.5);
  float bowl=cartilage.g;
  float earDetail=auricle*(cartilage.r-.5);
  vec3 hollow=vec3(.82,1.019,1.01)*bowl+.33*cartilage.a;
  diffuseColor.rgb*=1.-auricle*(vec3(.108,.157,.179)+hollow-.163*cartilage.b);
  // Reuse the mip-filtered skin field along the muscle fibres. Map the
  // upper and lower lip from their own side of the relaxed mouth seam.
  float heightMM=(cheek.y-vermilion.y)*1000.;
  float redLine=heightMM-.82*sin(264.*cheek.x);
  float depthMM=abs(redLine);
  float radial=cheek.x*(1.-.008*min(13.,depthMM));
  float drift=.17*redLine*sign(cheek.x)*smoothstep(.002,.017,abs(cheek.x));
  float foldAxis=1000.*radial+drift+.124*sin(806.*cheek.x+.48*heightMM)
    +.061*sin(1524.*cheek.x-.69*heightMM);
  vec2 vermilionUV=vec2(foldAxis*.021,redLine*.0046);
  vec3 ridges=texture2D(poreTile,vermilionUV).rgb;
  float creaseLip=1.-smoothstep(.21,.51,ridges.b);
  float lipDetail=1.39*(ridges.g-.5)+.78*(ridges.b-.5)-.41*creaseLip+.102*(ridges.r-.5);
  float filmLip=(1.-smoothstep(1.3,7.9,depthMM))*(1.-smoothstep(.015,.027,abs(cheek.x)));
  lipDetail*=.77+.33*smoothstep(.7,5.6,depthMM);
  float lip=lipMask*intact;
  float wetSeam=smoothstep(-.003,.0014,cheek.z+vermilion.x)*
    (1.-smoothstep(.001,.0046,abs(cheek.y-vermilion.y)))*lipMask;
  diffuseColor.rgb*=1.-wetSeam*vec3(.69,.77,.776);
  diffuseColor.rgb*=1.+(lipDetail*.154-creaseLip*.046)*lip*fade;
  float hair=abs(cheek.x);
  float theta=smoothstep(.016,.055,hair);
  float strand=sin((3477.-theta*731.)*hair+cheek.y*(820.+theta*2210.)+cos(hair*4755.));
  diffuseColor.rgb*=1.-brow*strand*.28*fade;
`

export const grainNormals=`
  float relief=anatomy.x+bead*.00248+.000315*furrow+intact*(skin*(.000034*(grain.r-.5)+.000091*(grain.b-.5)
    +.000106*density*(reliefMap.r-.5))+.000062*lipDetail*lip+.00241*earDetail);
  vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
  vec3 gx=cross(sy,normal),gy=cross(normal,sx);
  float area=dot(sx,gx);
  vec3 grad=(dFdx(relief)*gx+dFdy(relief)*gy)*sign(area)/max(.000000009,abs(area));
  vec3 baseNormal=normal;
  float curvature=(length(dFdx(normal))+length(dFdy(normal))) / max(.0001,length(sx)+length(sy));
  normal=normalize(normal-grad*fade*(1.-sculptView));
  broadNormal=normalize(mix(baseNormal,normal,.22));
  pinna=.438*auricle*(1.-.81*bowl);
  scatterWidth=vec3(.296,.171,.12)*clamp(.41+curvature*.0045+wing*.29+.46*pinna,.24,1.45);
  tissueWeight=.863*skinDepth+.58*lip;
`

export const grainRoughness=`
  float grainGloss=.115*(grain.b-.5)+.128*(reliefMap.g-.53)+.153*pores;
  float oils=.546-.135*sweat-.076*flush+grainGloss;
  roughnessFactor=mix(clamp(oils,.368,.67),.549+.122*(grain.b-.5),edgeTone);
  roughnessFactor=mix(roughnessFactor,.216,min(1.,.882*dew+.084*film*zone));
  roughnessFactor=mix(roughnessFactor,.383-.074*filmLip+.042*creaseLip-.077*lipDetail,lipMask);
  roughnessFactor=mix(roughnessFactor,.255,eye);
  if(sculptView>.5)roughnessFactor=.75;
`
export const skinFinish=`
  float rim=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
  float grazing=rim*rim*rim;
  reflectedLight.directSpecular*=(1.-.972*cavity)*(1.-.986*eye-.29*skinDepth+.11*lip-.51*roots)*(1.-.97*wetSeam);
  float keyGain=faceDaylight.x;
  #if NUM_DIR_LIGHTS == 1 && defined(USE_SHADOWMAP)
    if(faceDaylight.z>.5){
      // Daylight can graze a face through an open girder while a broad
      // section of the sky stays hidden. Leave the tear line on sky fill.
      keyGain=mix(.087*keyGain,.86+.14*keyGain,smoothstep(.024,2.31,directEye));
    }
  #endif
  reflection+=keyGain*cornealSun*(1.-step(.5,sculptView));
  reflectedLight.indirectSpecular+=vec3(1.,.979,.928)*(reflection+faceDaylight.y*.74*rimLight);
  vec3 fuzz=mix(vec3(.063,.046,.038),vec3(.073,.055,.044),edgeTone);
  if(faceDaylight.z>.5){
    // Gallery and Korean roads have measured sky fill. Below the jaw the
    // shoulder and collar occlude most of that hemisphere. A white, fixed
    // fringe there reads as a seam against the neck, especially in shadow.
    float skyFacing=dot(broadNormal,viewMatrix[1].xyz);
    float skyView=smoothstep(-.51,.72,skyFacing)*(1.-.79*jawPad);
    vec3 pigment=sqrt(clamp(diffuseColor.rgb,vec3(.012),vec3(.95)));
    fuzz*=mix(vec3(.26),pigment,.81)*(.047+.837*skyView)*(1.-.52*edgeTone);
  }
  reflectedLight.indirectSpecular+=faceDaylight.y*grazing*fuzz*skin*(1.-.884*cavity);
  reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.118,.081,.073)*(1.-eye)*(1.-.59*intact);
  reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.107,.059,.051)*lip;
  reflectedLight.indirectSpecular+=lip*(1.-wetSeam)*vec3(.031,.021,.017)*(.81+.69*lipDetail+.31*filmLip)*smoothstep(.02,.7,detail.y)
    *(1.-smoothstep(.003,.022,abs(cheek.x)));
`

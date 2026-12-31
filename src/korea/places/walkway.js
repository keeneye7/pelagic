// SPDX-License-Identifier: MIT
import {turf,forecourtStone} from './groundcover.js'

// Branches of the street material. Metric UVs use the road station and
// signed offset so a chamfer, stone course or joint never swims in a bend.
export const walkway=`
    float legibleKr=1.-smoothstep(.037,.228,max(aa,dt));
    vec2 p=vec2(side*2.23,s*3.36);
    p.y+=.5*mod(floor(p.x),2.);
    vec2 seam=abs(fract(p)-.5);
    vec2 anti=max(fwidth(p)*.49,vec2(.002));
    vec2 slot=smoothstep(vec2(.483)-anti,vec2(.483)+anti,seam);
    float grout=max(slot.x,slot.y)*legibleKr;
    float brick=fract(sin(dot(floor(p),vec2(17.72,13.87)))*738.64);
    float tact=band(side-4.98,.134,aa);
    float studs=band(length(fract(vec2(side,s)*14.)-.5),.239,.07+dt*5.);
    float ribs=band(fract(side*18.)-.5,.236,.071+aa*7.);
    float raised=mix(ribs,studs,step(.34,vKrPaint.x))*legibleKr;
    float seamTone=.164*brick-.062;
    float speckle=.176*coarse;
    #ifdef KR_BEDS
      vec3 dust=texture2D(krGrit,vec2(s*.572,side*.681)).rgb;
      speckle+=clamp(dot(dust,vec3(.37,.55,.1))-.211,-.28,.144);
    #endif
    albedo=mix(vec3(.414,.38,.326),vec3(.321,.321,.294),step(6.57,side));
    if(krRegion>1.5)albedo*=.886;
    albedo*=.728+.16*coarse+speckle+(legibleKr*seamTone-.434*grout);
    float endBand=band(fract(s*3.3)-.5,.026,.02+dt*4.)*legibleKr;
    albedo=mix(albedo,vec3(.633,.397,.081)*(.814+.214*raised-.158*endBand),.961*tact);
    if(vKrBank.x>.01){
      float planks=s*5.443;
      float board=fract(sin(floor(planks)*42.937)*449.11);
      float joint=band(fract(planks+.5)-.5,.031,dt*3.1);
      float cut=joint*(1.-smoothstep(.037,.105,dt));
      float warp=.07*sin(side*5.+board*1.67)+.073*cos(side*3.74);
      float lengthGrain=sin((warp+planks)*29.06)*.077*legibleKr;
      float stripe=band(side-3.881,.041,aa);
      float nail=band(length(vec2(abs(side-5.23)-1.317,(fract(planks)-.5)*.184)),.015,.011+aa);
      vec3 timber=vec3(.232,.112,.072)*(.735+.287*board+lengthGrain)*coarse;
      timber=mix(timber*(1.-.571*cut-.55*nail*legibleKr),warm,.85*stripe);
      albedo=mix(albedo,timber,vKrBank.x);
      depthRelief-=cut*.0048;
    }else depthRelief=-.0032*grout+.0049*tact*raised;
    if(pavedWalk<.999){
      float compressed=1.-smoothstep(.06,.67,abs(side-4.814));
      vec3 gravel=vec3(.174,.159,.13);
      if(vergeKr==4.)gravel=vec3(.128,.126,.091);
      if(vergeKr==5.)gravel=vec3(.191,.175,.118);
      if(vergeKr==10.)gravel=vec3(.318,.273,.19);
      if(vergeKr==11.)gravel=vec3(.131,.126,.112);
      if(typeKr>=4.)gravel=mix(gravel,vec3(.126,.126,.111),.58);
      float shrub=smoothstep(5.46,6.82,side+coarse*.097);
      float fringe=surfaceKr>1.5?.63:1.;
      gravel=mix(gravel,vec3(.09,.138,.054),shrub*fringe*.72);
      gravel*=coarse*(.866+.088*sediment+.112*compressed);
      #ifdef KR_BEDS
        vec3 soil=texture2D(krGrit,vKrGround*.418).rgb;
        gravel*=clamp(.699+soil*1.634,.47,1.38);
        gravel=mix(gravel,vec3(.038,.081,.031),smoothstep(.092,.351,soil.g-soil.r)*shrub);
      #endif
      albedo=mix(gravel,albedo,max(pavedWalk,vKrBank.x));
      depthRelief=mix(.009*coarse,depthRelief,pavedWalk);
    }
    wet*=.114;
`
export const kerb=`
    float u=s*.967+step(5.,side)*.443+sign(vKrRoad.x)*.216;
    float sill=vKrPaint.x;
    float stretch=side<5.?side-3.48:7.03-side;
    float lip=1.-smoothstep(.002,.069,stretch);
    float chip=fract(sin(floor(u)*12.955+7.34)*745.144);
    float detail=1.-smoothstep(.057,.295,dt);
    float chink=band(fract(u+.5)-.5,.007+.004*chip,.001+dt*.456)*detail;
    float rounded=band(fract(u+.5)-.5,.021,.011+dt*.674)*detail;
    float damp=1.-smoothstep(.015,.143,sill);
    float seam=band(fract((u-.29)*.05882)-.5,.027,.014+dt*.021);
    float cloud=.5+.5*sin(.43*s+.423*cos(1.157*s));
    vec3 stone=mix(vec3(.353,.341,.309),vec3(.269,.288,.295),.57*cloud+.33*chip);
    float mottled=.5+.5*coarse;
    #ifdef KR_BEDS
      vec2 edgeUV=vec2(s,.732*stretch+sill);
      vec3 clay=texture2D(krGrit,edgeUV*1.278).rgb;
      float sand=texture2D(krLedge,edgeUV*.448).g;
      mottled=clamp(.556+.778*sand+.963*clay.g+.198*coarse,.568,1.33);
      damp*=.698+1.87*clay.g;
      depthRelief+=.0027*sand+.0014*clay.r;
    #endif
    float lime=.119*rounded-.51*chink;
    stone*=clamp(mottled+.148*chip-.071+lime-.32*damp-.131*seam*lip,.283,1.43);
    vec3 soil=mix(vec3(.103,.105,.084),vec3(.172,.158,.117),sediment)*coarse;
    albedo=mix(soil,stone,pavedWalk);
    depthRelief-=(.0052*chink+.0017*damp)*pavedWalk;
    wet*=.144+.246*damp;
`
export const verge=`
    albedo=krRegion<.5?vec3(.341,.346,.312):vec3(.093,.164,.058);
    if(vergeKr==4.)albedo=vec3(.064,.101,.043);
    if(vergeKr==5.)albedo=vec3(.215,.241,.093);
    if(vergeKr>=7.&&vergeKr<=9.)albedo=vec3(.273,.248,.211);
    if(vergeKr==10.)albedo=vec3(.389,.336,.234);
    if(vergeKr==11.)albedo=vec3(.121,.129,.119);
    #ifdef KR_BEDS
      ${turf('krSward','krGrit')}
      bool seafrontGarden=krRegion==3.&&vergeKr==7.;
      if(krRegion>.5&&(vergeKr<7.||seafrontGarden)){
        float woodland=step(3.5,vergeKr)*(1.-step(4.5,vergeKr));
        float farm=step(4.5,vergeKr)*(1.-step(5.5,vergeKr));
        vec3 lawn=sodField*mix(vec3(1.),vec3(.629,.761,.784),woodland);
        lawn=mix(lawn,vec3(.219,.217,.088)*sodLight,.582*farm);
        float edgeDirt=1.-smoothstep(.036,.93,side-7.03-.352*sodRoot-.217*sodDry);
        // The road skirt is lit by a Standard material, while the DEM is
        // diffuse. Treat the grass as a matte canopy, including its toes
        // against the concrete. Keep the daylight change across a bend.
        float wetBank=krRegion==1.||vergeKr==2.||vergeKr==3.?1.:0.;
        float blades=clamp(.511+.693*sodStem-.302*sodRoot,.57,1.47);
        lawn*=mix(vec3(.848,.917,.821),vec3(.524,.673,.433),wetBank)*blades;
        albedo=mix(lawn,sodSoil*.664,.76*edgeDirt);
        if(seafrontGarden){
          // Near homes the paved frontage breaks into a planted border
          // around the existing tree row. No change to the kerb or path.
          float apron=smoothstep(10.97,16.86,side+1.43*sodRoot-.78*sodDry);
          vec3 yard=mix(sodSoil*.674,lawn,smoothstep(.079,.157,sodTip.g));
          albedo=mix(yard,vec3(.236,.222,.193)*(.71+.29*blades),apron);
        }
        depthRelief+=sodRelief*(1.26+.371*wetBank);
      }else{
        albedo*=clamp(.761+sodBed.g+.894*sodMat.r,.62,1.239);
        if(krRegion<.5){
          ${forecourtStone}
          albedo=stoneKr;
          depthRelief-=.003*cutline;
        }
      }
      #ifdef KR_LAND
        float reachBank=vKrLand.w;
        float salt=smoothstep(.51,.96,reachBank);
        vec3 shale=texture2D(krLedge,vec2(s*.381,side*.214+vKrLand.x*.347)).rgb;
        float roughCoast=smoothstep(7.27,8.68,side+sodRoot*.25);
        float washBank=smoothstep(.16,.77,vKrLand.x+.211*(sodRoot-.5));
        vec3 fleck=mix(sodSoil*.603,shale,clamp(.35+shale.g*2.216,.1,1.));
        vec3 lava=vec3(.267,.311,.331)*fleck;
        vec3 dried=mix(fleck*.75,lava,vKrLand.z*.93);
        if(vergeKr==10.)dried=mix(dried,vec3(.393,.291,.194)*sodLight,.81);
        vec3 scatterBank=mix(mix(albedo*.781,sodSoil*.719,washBank),dried,salt);
        float roughMargin=clamp(reachBank*1.85,0.,1.)*roughCoast;
        albedo=mix(albedo,scatterBank,roughMargin);
        depthRelief+=roughMargin*(.105*shale.r+.026*sodSoil.g);
      #endif
    #else
      albedo*=coarse*(.81+.23*sediment);
    #endif
    wet=0.;
`

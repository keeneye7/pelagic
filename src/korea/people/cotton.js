// SPDX-License-Identifier: MIT
// Street clothes meet the original GNM collar. Evaluate this cut per
// fragment in the unposed fabric, never across a row of skin-coloured
// triangle vertices. Reuse the face's throat space and pore texture.
import {Color,MeshStandardMaterial,Vector2} from 'three'
import {longSleeve} from './identity.js'
import {dermis,skinTile} from '../../dermis.js'
import {portraitKey} from '../../portraitKey.js'
import {irradianceTag} from '../../skinDiffusion.js'

const varying=`
  varying vec3 pattern;
  varying vec3 tailoring;
`
const cut=`
  uniform float skinStage;
  uniform vec3 shirtDye;
  uniform vec3 lowerDye;
  uniform float cutHeight;
  uniform vec3 bindingDye;
  uniform vec3 bareSkin;
  uniform float windShell;
  uniform vec2 elbowFlex;
  float welt(float line,float width,float aa){
    return 1.-smoothstep(width-aa,width+aa,abs(line));
  }
`
const pattern=`
  float arm=smoothstep(.12,.5,tailoring.z);
  float ax=abs(pattern.x),y=pattern.y;
  float front=1.-smoothstep(-.04,.002,pattern.z);
  float backPanel=smoothstep(-.011,.048,pattern.z);
  float shoulder=smoothstep(.042,.092,ax);
  float crew=.490+.027*backPanel+.08*shoulder+.013*smoothstep(.012,.056,ax);
  float collar=.527+.012*smoothstep(.003,.058,ax)+.007*backPanel+.044*shoulder;
  float hem=mix(crew,collar,windShell)-y;
  float aa=clamp(.58*fwidth(hem),.00031,.008);
  float edge=clamp(.58*fwidth(ax),.00023,.005);
  float window=smoothstep(-.009,.016,y)*(1.-arm);
  float cover=smoothstep(-aa,aa,hem);
  float sleeve=smoothstep(-aa,aa,mix(.235,.449,windShell)-tailoring.x);
  float worn=mix(cover,sleeve,arm);
  float shortFibre=1.-smoothstep(.00092,.00324,length(fwidth(pattern)));
  float stitch=.5+.5*sin(1492.*pattern.x+783.*pattern.z);
  float thickness=mix(.014,.026,windShell);
  float ridge=welt(hem-thickness,.00128,aa);
  float piping=welt(hem-.00145,.0012,aa);
  float panel=windShell*smoothstep(.295+.4*ax-aa,.295+.4*ax+aa,y);
  float crown=1.-smoothstep(thickness-aa,thickness+aa,hem);
  float seam=welt(y-.295-.4*ax,.0012,aa)*windShell;
  vec3 coat=mix(shirtDye,bindingDye,max(panel,windShell*smoothstep(.162,.20,ax)));
  float zip=front*windShell;
  float placket=welt(ax,.0086,edge)*zip;
  float teeth=welt(ax,.0021,edge)*zip;
  coat=mix(coat,bindingDye*.81,crown);
  coat=mix(coat,bindingDye*.54,placket);
  coat=mix(coat,vec3(.109,.118,.128)+.068*sin(2510.*y)*shortFibre,teeth);
  float track=zip*(welt(ax-.0071,.00085,edge)+.63*welt(ax-.0095,.00045,edge));
  coat*=1.-.28*ridge-.2*seam+.21*piping+.17*track;
  coat+=vec3(.034)*shortFibre*stitch*(ridge+seam);
  float neckShadow=1.-smoothstep(.0,.009,abs(hem));
  float pull=smoothstep(.038,.135,ax)*smoothstep(.392,.462,y)*(1.-arm);
  float fold=sin(146.*(y-.31*ax)+1.38*sin(29.*ax+22.*pattern.z));
  coat*=1.+pull*(.094*fold+.043*fold*fold)-.23*neckShadow;
  // The straight lower placket is backed by a storm flap. Fine gathers
  // radiate from the elastic instead of a rigid belt across the waist.
  float shell=windShell*cover*(1.-arm);
  // Work in continuous, rest-space garment coordinates at the waist.
  // The back hangs slightly lower, with room for a hip on the upstroke.
  float rise=y-.042+.007*backPanel-.005*smoothstep(.079,.163,ax)
             +.0016*sin(32.*pattern.x+16.*pattern.z);
  float aaWaist=clamp(.56*fwidth(rise),.00031,.007);
  float upper=smoothstep(-aaWaist,aaWaist,rise);
  float binding=mix(.019,.029,windShell);
  float elastic=welt(rise-binding,.0018,aaWaist);
  float returnSeam=welt(rise-.0041,.00091,aaWaist);
  float waistband=1.-smoothstep(binding-aaWaist,binding+aaWaist,rise);
  float gather=smoothstep(.071,.099,y)*(1.-smoothstep(.107,.281,y));
  float tuckHem=sin(124.*(y-.24*ax)+.63*sin(37.*pattern.x)+2.2*pattern.z);
  float baffle=gather*(.21+.79*smoothstep(.018,.109,ax))*(.73*tuckHem+.34*sin(78.*y+54.*pattern.x));
  float flap=smoothstep(.082,.097,y)*(1.-smoothstep(.209,.254,y))*front;
  float opening=welt(ax-.118-.286*(y-.146),.0036,edge)*flap;
  float weltLip=welt(ax-.122-.286*(y-.146),.0019,edge)*flap;
  float zipGuard=front*welt(ax,.014,edge)*smoothstep(.055,.084,y)*(1.-smoothstep(.093,.103,y));
  coat*=1.+shell*(.149*baffle-.19*elastic-.35*opening+.233*weltLip);
  coat=mix(coat,bindingDye*.697,shell*zipGuard);
  float rib=(.48+.52*cos(979.*pattern.x+821.*pattern.z))*shortFibre;
  float hemShade=1.-smoothstep(.0,.015,-rise);
  coat*=1.-(.086+.101*windShell-.093*windShell*rib)*waistband
           -.117*returnSeam-.088*elastic+.026*stitch*shortFibre*returnSeam;
  coat=mix(lowerDye*(1.-.42*hemShade),coat,upper);
  vec4 skinGrain=textureAtRest(pattern);
  vec2 anatomy=neckDetail(pattern);
  vec3 bare=tissue(bareSkin,skinGrain,.43)*(1.-.29*neckShadow-anatomy.y);
  vec3 torso=mix(bare,coat,cover);
  float shade=.21+.79*tailoring.y;
  diffuseColor.rgb=mix(diffuseColor.rgb,torso*shade,window);
  // Fit the lining or shorts up to the same hem as the portable mesh.
  // Interpolate the cuff, not the skin colour between triangle rows.
  float leg=(1.-arm)*(1.-smoothstep(-.012,.016,y))*smoothstep(-.723,-.699,y);
  float split=y-cutHeight;
  float bandAA=clamp(.57*fwidth(split),.00036,.008);
  float pants=smoothstep(-bandAA,bandAA,split);
  float banding=smoothstep(0.,.019,split)*(1.-smoothstep(.036,.044,split));
  float turnup=welt(split-.006,.00112,bandAA);
  vec3 trouser=mix(lowerDye,bindingDye,banding*.39)*(1.-.23*turnup);
  vec3 shin=tissue(bareSkin,skinGrain,.31)*(.75+.25*smoothstep(0.,.012,-split));
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(shin,trouser,pants)*shade,leg);
  float weave=sin(dot(pattern,vec3(1842.,1963.,641.)))*sin(dot(pattern,vec3(-763.,1298.,857.)));
  float textile=mix(smoothstep(-.85,-.64,y),worn,smoothstep(.02,.069,y));
  textile*=1.-leg*(1.-pants);
  diffuseColor.rgb*=1.+.094*textile*shortFibre*weave;
  // Use the same shoulder-to-wrist distance and bend weights as the
  // GNM elbow correctives. Compression sits on the inside of the bend.
  // The high frequency rib and stitch vanish first at grazing angles.
  float reach=tailoring.x;
  float inside=1.-smoothstep(.006,.068,pattern.z);
  float bent=mix(elbowFlex.x,elbowFlex.y,step(0.,pattern.x));
  float across=.71*(ax+.99*y-.64);
  float innermost=reach-.265+across*.178;
  float spread=abs(innermost)-.019*bent;
  float tension=1.-smoothstep(.018,.099,spread);
  float frame=mix(.235,.449,windShell)-reach;
  float edgeSleeve=clamp(.52*fwidth(reach),.00026,.009);
  float sleeveFilter=1.-smoothstep(.006,.017,edgeSleeve);
  float fabricMask=arm*sleeve*sleeveFilter*smoothstep(.059,.136,reach);
  float loose=(.167+.833*tension*(.176+.824*bent)*(.315+.685*inside));
  float tuck=innermost+.31*abs(across+.018*sin(54.*reach))+.007*inside;
  float folds=sin(172.*tuck+.524*sin(39.*(pattern.z-reach)+2.1*across))
             +.34*sin(281.*(tuck-.57*across)+.37*sin(34.*pattern.z));
  float gathers=1.-smoothstep(.022,.089,frame);
  float forearm=loose*folds+windShell*gathers*.45*sin(229.*(frame+.191*pattern.z));
  float bound=mix(.026,.023,windShell);
  float rolled=welt(frame-bound,.00161,edgeSleeve);
  float finish=welt(frame-.0051,.00078,edgeSleeve)+welt(frame-bound-.004,.00086,edgeSleeve);
  float dart=welt(across-.027+.027*reach,.00154,edgeSleeve)*windShell*backPanel;
  float stripe=windShell*welt(frame-.069,.004,edgeSleeve)*smoothstep(-.007,.028,pattern.z);
  float ripstop=shortFibre*max(cos(935.*pattern.x),cos(938.*y));
  diffuseColor.rgb*=1.+fabricMask*(.114*forearm-.26*rolled-.22*dart+.141*finish+.088*ripstop);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.634,.719,.81),.67*stripe*fabricMask);
  float sleeveRelief=fabricMask*(.00288*forearm-.00089*rolled+.00043*finish-.00078*dart);
  float relief=(.00089*crown+.00068*placket+.00029*teeth-.0002*seam+.00085*pull*fold)*cover;
  relief+=shell*(.00221*baffle+.00098*weltLip-.00088*opening-.00074*elastic+.00039*zipGuard);
  relief=upper*(relief+.00136*waistband-.00027*returnSeam+.00018*rib*waistband);
  relief=window*(relief+(1.-cover)*anatomy.x)+.000053*textile*shortFibre*weave+sleeveRelief;
  relief+=leg*pants*(.0012-.00048*turnup);
`
// Compute the differential before projection, so bends at the shoulder
// or the edge of a sleeve continue into the specular lobe.
const surface=`
  vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
  vec3 rx=cross(sy,normal),ry=cross(normal,sx);
  float det=dot(sx,rx);
  vec3 gradient=(dFdx(relief)*rx+dFdy(relief)*ry)/max(abs(det),1.e-11);
  float glaze=1.-smoothstep(.0003,.0017,length(fwidth(pattern)));
  normal=normalize(normal-sign(det)*gradient*mix(.71,glaze,1.-textile));
`
export function streetwear(a,top,ink,skin,bottom,low){
  const mat=new MeshStandardMaterial({vertexColors:true,roughness:.78})
  mat.customProgramCacheKey=()=> 'korea-streetwear-3'
  mat.userData.elbows={value:new Vector2()}
  mat.userData.stage={value:0}
  const jacket=longSleeve(a.gear.clothes),binding=ink.clone()
  if(!jacket)binding.lerp(new Color(a.palette.top),.68)
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{skinStage:mat.userData.stage,shirtDye:{value:top},bindingDye:{value:binding},
      lowerDye:{value:bottom},cutHeight:{value:low},
      bareSkin:{value:skin},windShell:{value:+jacket},elbowFlex:mat.userData.elbows,
      neckBuild:{value:a.fit.model==='female'?.12:1},poreTile:{value:skinTile()}})
    s.vertexShader=varying+'attribute vec3 cutPoint; attribute vec4 zones; attribute vec2 fabric;\n'+
      s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        pattern=cutPoint;
        tailoring=vec3(fabric,zones.x);`)
    s.fragmentShader=varying+dermis+cut+s.fragmentShader
      .replace('#include <shadowmap_pars_fragment>',portraitKey)
      .replace('#include <opaque_fragment>',`
        float skin=window*(1.-cover)+leg*(1.-pants);
        float cavity=0.,roots=0.,brow=0.;
        ${irradianceTag}`)
      .replace('#include <color_fragment>','#include <color_fragment>\n'+pattern)
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+surface)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=mix(roughnessFactor,.549+.122*(skinGrain.b-.5),1.-textile)-.15*teeth-.23*stripe*fabricMask;
      `).replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        float fuzz=pow(clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.),3.);
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*(1.-textile)*vec3(.118,.081,.073);
        reflectedLight.indirectSpecular+=textile*fuzz*vec3(.016,.019,.021);
      `)
  }
  return mat
}

import * as T from 'three'
import {hash} from './route.js'

// The measured survey determines the entrances and exits. These period
// details are interpretations of different generations of avalanche sheds.
// Each transition lands on a structural bay. Widths/heights are metres.
const stretches=[
  // end, spacing, sill height, pier thickness, upper ventilators, sill rail
  [7104,6,.147,.42,0,1],
  [7632,8,.21,.56,2,1],
  [8304,6,.17,.503,1,1],
  [8832,8,.26,.437,0,1],
  [9216,6,1.87,.62,0,0],
  [9756,6,3.36,.79,0,0],
  [10464,8,.34,.543,1,1],
  [11016,6,.218,.391,1,1],
  [11544,8,.149,.472,0,1],
  [11784,6,.81,.582,2,0],
  [13944,6,.54,.507,0,1],
  [14280,4,2.16,.51,0,0],
  [Infinity,6,1.13,.617,0,0]
].map(([end,pitch,sill,pier,vent,rail])=>({end,pitch,sill,pier,vent,rail}))
const bore={pitch:6,sill:5.01,pier:.81,bore:true}
export function gallery(r){
  if(!r.gallery)return null
  return r.gallery===2?bore:stretches.find(t=>t.end>r.s)
}

// Measured distance to the nearest portal in either direction. The
// ceiling changes section over six metres. Light reaches further inside.
export function portalDepth(row,survey){
  if(row.gallery!==2)return 0
  for(let k=1;k<=19;k++){
    if(survey.rows[row.s-k]?.gallery!==2||survey.rows[row.s+k]?.gallery!==2)return k
  }
  return 20
}

export function buildGallery(parent,rows,section,items,mats,survey,strip){
  const {sill,pitch,pier,vent,rail,bore}=section
  const wall=shape=>strip(parent,rows,shape.map(([offset,y,v])=>r=>{
    const x=(r.width+Math.abs(offset))*Math.sign(offset)
    return [x,y,r.s*.341,v*.394,y,r.s,x]
  }),mats.cement,true)
  const head=[[.66,4.31,4.31],[.091,4.94,5.16],[-.721,4.94,14.77],
              [-.721,5.614,15.41],[1.546,5.614,26.43]]
  const ventBase=vent===1?1.486:3.338
  if(bore){
    // A succession of curved lining segments replaces the flat shed roof.
    // The same road still passes uninterrupted beneath the arch.
    const arch=[[.496,-.81,-.81],[.496,.28,.28],[.603,1.07,1.07]]
    for(let i=0;i<=16;i++){
      const a=i*Math.PI/16
      const width=rows[0].width+.603
      const x=Math.cos(a)*width,h=2.304+3.386*Math.sin(a)
      // Store developed arc length for the casting marks in the lining.
      arch.push([x,h,2.302+a*.5*(width+3.386)])
    }
    arch.push([-.603,1.07,16.36],[-.496,.28,17.15],[-.496,-.81,18.24])
    strip(parent,rows,arch.map(([off,y,v],i)=>r=>{
      let x=off,h=y
      if(i<=2||i>=20)x=(r.width+Math.abs(off))*Math.sign(off)
      else{
        const round=Math.max(0,Math.min(1,(r.portal-1)/6))
        const cos=x/(rows[0].width+.603),sin=(y-2.304)/3.386
        const edge=1./Math.max(Math.abs(cos),Math.abs(sin))
        x=cos*(r.width+.603)*(round+(1.-round)*edge)
        h=2.304+sin*(3.386*round+2.636*edge*(1.-round))
      }
      return [x,h,r.s*.341,v*.394,h,r.s,x]
    }),mats.cement,true)
  }else{
    if(vent){
      wall([[.493,-.7,-.7],[.493,.311,.311],[.66,1.,1.],[.66,ventBase,ventBase],
            [1.546,ventBase,ventBase+.86],[1.546,-.7,2*ventBase+1.52]])
      wall([[1.546,4.213,3.31],[.66,4.213,4.213],...head])
      wall([[1.991,ventBase-.13,ventBase-.13],[2.164,3.24,3.24],[1.978,4.731,4.731]])
    }else wall([[.493,-.7,-.7],[.493,.311,.311],[.66,1.,1.],...head,[1.546,-.7,32.61]])
    wall([[-.256,-.73,-.73],[-.256,sill-.057,sill-.057],[-.302,sill,sill],
          [-.932,sill,sill+.63],[-.932,-.73,2*sill+1.36]])
  }

  // Narrow kerbs and a recessed gutter on the uphill side. Use longitudinal
  // solids so long sweeps around a bend do not show gaps at each station.
  for(const sign of [-1,1]){
    const edge=sign>0?.39:.21
    wall([[.025*sign,-.18,-.18],[.025*sign,.116,.116],[.063*sign,.145,.16],
          [(edge+.165)*sign,.145,edge+.28],[(edge+.165)*sign,-.24,edge+.62]])
  }
  const conduit=(x,y,w,h,mat,side=0)=>{
    const shape=[[x-w,y],[x-w,y+h],[x+w,y+h],[x+w,y]]
    strip(parent,rows,shape.map(([u,v])=>r=>[side*r.width+u,v,r.s*.38,u]),mat)
  }
  // Service cables dip slightly below the roof. Keep the raceway dark,
  // with a brighter cover where daylight catches its upper edge.
  if(bore){
    conduit(.518,2.33,.069,.059,mats.wire,1)
    conduit(-.534,2.33,.069,.059,mats.wire,-1)
    conduit(.0,5.532,.107,.143,mats.wire)
  }else{
    conduit(.493,4.412,.042,.047,mats.wire,1)
    conduit(.488,4.467,.036,.023,mats.steel,1)
    if(rail){
      conduit(-.421,sill+.369,.044,.106,mats.wire,-1)
      conduit(-.421,sill+.866,.052,.114,mats.wire,-1)
    }
  }
  for(const r of rows.slice(0,-1)){
    const s=r.s,w=r.width
    if(!survey.rows[s-1]?.gallery||!survey.rows[s+1]?.gallery){
      items.add('support',r,.24,5.238,2*w+2.41,.862,.83,0xd7d2c3)
      for(const sign of [-1,1]){
        items.add('support',r,sign*(w+.582),2.33,.822,5.17,.986,0xc6c1b7)
        for(let k=0;k<6;k++)items.add('structure',r,sign*(w+.292),.268+k*.209,
          .233,.21,1.018,k%2?0xf1ebe0:0x151718)
      }
    }
    if(bore&&r.portal===1){
      items.add('support',r,.0,5.174,2*w+2.163,.862,1.721,0x9f9c91)
      for(const sign of [-1,1]){
        items.add('support',r,sign*(w+.577),2.391,.784,5.115,1.713,0xb2afa6)
      }
    }
    if(!bore&&s%pitch===0){
      items.add('support',r,-w-.512,2.67,.513,5.108,pier,0xe8e4d9)
      items.add('support',r,-w-.352,4.611,.924,.549,pier+.084,0xd2cdbf)
      if(vent)items.add('support',r,w+1.081,(4.24+ventBase)*.5,.853,4.324-ventBase,
        vent===1?.68:1.944,0xe9e5da)
      if(sill>1.22)items.add('support',r,0,4.734,2*w+.763,.473,.258,0xd6d0be)
      items.add('wire',r,w+.524,4.427,.153,.141,.041,0xc5bdaf)
    }
    if(!bore&&sill<1.22){
      items.add('support',r,0,4.897,2*w+.818,.217,.159,hash(s)<.32?0xc9c5bb:0xd3d0c2)
    }
    if(rail&&s%3===0)items.add('wire',r,-w-.418,sill+.448,.066,.978,.075,0xdddddb)
    if(s%24===0){
      items.add('structure',r,w+.518,.662,.171,.143,.127,0x383635)
      items.add('lamp',r,w+.482,.664,.084,.064,.135,0xe78a41)
      items.add('lamp',r,-w-.245,.173,.103,.049,.106,0xc8d0cf)
    }
    // Recessed service doors are limited to uninterrupted wall sections.
    if(!vent&&!bore&&s%126===80){
      items.add('wire',r,w+.472,1.227,.197,2.172,1.095,0x474440)
      items.add('structure',r,w+.373,1.202,.024,2.052,.928,0x716f64)
      items.add('steel',r,w+.34,1.167,.056,.038,.22,0x9e9b84)
    }
    if(s%24===9){
      items.add('wire',r,w+.201,.151,.289,.027,.633,0x8c877f)
      for(let n=-2;n<=2;n++){
        items.add('steel',r,w+.21+n*.058,.169,.018,.015,.583,0x7e7b6f)
      }
    }
    const interval=bore?12:sill>1.52?24:72
    if(s%interval===0){
      const tube=bore?0xffca76:0xd6d3bc
      const lift=bore?5.455:4.684
      items.add('wire',r,0,lift,.317,.146,1.321,0xe2dacf)
      items.add('lamp',r,0,lift-.081,.241,.047,1.136,tube)
    }
  }
}

export function supports(maps){
  const mat=new T.MeshStandardMaterial({map:maps.cement,roughness:.93})
  const vars='varying vec3 pier;\n'
  mat.onBeforeCompile=shader=>{
    shader.vertexShader=vars+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      pier=(instanceMatrix*vec4(position,1.)).xyz;
    `)
    shader.fragmentShader=vars+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 samplePoint=vec2(pier.x+.713*pier.z,pier.y-.36*pier.z);
      vec3 chips=texture2D(map,samplePoint*.353).rgb;
      float streak=texture2D(map,samplePoint*vec2(.741,.116)).g;
      vec3 form=vec3(.168,.154,.124)+chips*.791+streak*.311;
      diffuseColor.rgb*=form;
      totalEmissiveRadiance+=diffuseColor.rgb*vec3(.189,.223,.214);
    `)
  }
  return mat
}

// Projection of the sun through the actual modular openings. Local beam
// shadows come from the engine. Analytic visibility takes over beyond the
// shadow map, using station and bearing for each metre of road.
export const shedUnits=`
varying vec4 vShed;
float barrier(float x,float width){
  float pixel=max(.002,fwidth(x));
  return clamp((.5*(width+pixel)-abs(x))/pixel,.0,min(1.,width/pixel));
}
float apertures(float s,float spacing,float feather){
  float d=abs(mod(s+spacing*.5,spacing)-.5*spacing);
  return smoothstep(.34-feather,.441+feather,d);
}
float hallLamp(float s,float sill,float tunnel){
  float pitch=tunnel>.5?12.:sill>1.52?24.:72.;
  float distanceToLight=abs(mod(s+pitch*.5,pitch)-.5*pitch);
  return 1./(1.+distanceToLight*distanceToLight*.138);
}
`

export const paveTrim=`
  if(vCover>0.){
  float entrance=clamp(vCover,0.,1.);
  float sill=vShed.x;
  float spacing=vShed.y;
  float openRoof=1.-smoothstep(.58,4.62,sill);
  float d=length(vViewPosition);
  float lateralSun=max(.002,vShed.z+.5*vShed.w);
  float beamTravel=(landInfo.z+landInfo.x+.421)/lateralSun;
  float beamHeight=beamTravel*.97;
  float hitAlong=landInfo.y+beamTravel*(.5*vShed.z-vShed.w);
  float clear=smoothstep(sill-.14,sill+.096,beamHeight)
              *(1.-smoothstep(4.451,4.91,beamHeight));
  float bar=apertures(hitAlong,spacing,.064+.016*beamTravel);
  float sunGate=(1.-vBore)*mix(1.,.019+.981*clear*bar,smoothstep(21.,43.,d))*(.397-.198*openRoof);
  float ambientPath=1.-smoothstep(-4.6,3.9,landInfo.x);
  float lintel=apertures(landInfo.y,spacing,1.22);
  float pool=hallLamp(landInfo.y,sill,vBore);
  float diffuseSky=(.247+.617*openRoof)*(.625+.767*ambientPath)*(.841+.173*lintel);
  vec3 bounce=diffuseSky*vec3(.126,.163,.191)+vec3(.131,.117,.083)*(1.-vBore);
  vec3 glow=mix(vec3(.052,.051,.043),vec3(.144,.104,.039),vBore);
  reflectedLight.directDiffuse*=mix(1.,sunGate,entrance);
  reflectedLight.directSpecular*=mix(1.,sunGate*.61,entrance);
  reflectedLight.indirectDiffuse*=mix(vec3(1.),mix(vec3(diffuseSky),vec3(.072,.079,.093),vBore),entrance);
  reflectedLight.indirectDiffuse+=entrance*diffuseColor.rgb*(bounce+glow*pool);
  }
`

export const concreteGLSL=`
  float s=landInfo.y,h=landInfo.x,x=landInfo.z;
  float sill=vShed.x,spacing=vShed.y;
  float wall=mix(step(0.,x),1.,vBore)*(1.-smoothstep(4.211,5.35,h));
  float floorSlab=1.-smoothstep(.176,.293,h);
  float inner=1.-smoothstep(4.885,5.609,h);
  float roof=smoothstep(4.231,4.921,h)*inner;
  float batchTone=smoothstep(.28,.82,.41+.32*sin(.031*s)+.26*sin(.15*s+.37));
  vec3 plaster=texture2D(map,vMapUv).rgb;
  vec3 grit=texture2D(talus,vMapUv.yx*1.83).rgb;
  float bleed=texture2D(map,vMapUv*vec2(1.63,.174)).g;
  float rain=texture2D(meadow,vMapUv*vec2(.813,.106)).r;
  float lift=smoothstep(.043,1.361,h);
  float line=barrier(mod(s+.037,spacing)-.037,.048);
  float panels=barrier(mod(s+.046,2.0)-.046,.019);
  float vertical=vMapUv.y/.394;
  float courses=barrier(mod(vertical+.051,.934)-.051,.016);
  float liftJoint=barrier(mod(vertical+.057,.224)-.057,.007);
  vec2 tie=vec2(mod(s+.23,1.)-.5,mod(vertical+.57,.934)-.467);
  float hole=1.-smoothstep(.019,.035+max(.0,fwidth(h)*.49),length(tie));
  hole*=1.-smoothstep(.031,.15,fwidth(s));
  float soot=smoothstep(3.16,4.88,h+bleed)*.281;
  float runoff=smoothstep(.161,.301,bleed+.617*rain+.274*plaster.r);
  float leak=runoff*smoothstep(1.173,4.61,h+1.132*sin(.713*s)+1.714*(grit.r-.178));
  float paint=smoothstep(.097,.261,h)*(1.-smoothstep(1.017,1.089,h+.177*grit.r));
  vec3 coarse=vec3(.197,.205,.181)+plaster*.846+grit*.187;
  coarse*=mix(vec3(.824,.746,.614),vec3(1.116,1.091,1.044),batchTone);
  float stainField=smoothstep(.079,.219,texture2D(meadow,vMapUv*.493+.055*grit.rg).g);
  float drain=smoothstep(.55,.83,.68*runoff+.261*sin(s*.231)+.167*stainField);
  float age=clamp(.55+.26*sin(.023*s)+.19*cos(.056*s),0.,1.);
  coarse*=1.-.184*runoff-.198*leak-.271*(1.-lift)-soot;
  coarse*=1.+age*(.156-.377*stainField-.256*drain-.119*leak);
  coarse*=1.-.358*roof*smoothstep(.34,.67,bleed+rain+stainField*.246);
  vec3 pigment=mix(coarse,vec3(.496,.494,.473)*(.701+plaster),paint*wall*.117);
  pigment*=1.-.367*line-.29*panels-.36*courses-.096*liftJoint-.521*hole;
  pigment=mix(pigment,vec3(.161,.138,.123)+plaster*.415,floorSlab);
  float recess=smoothstep(5.81,6.16,x);
  vec3 slate=texture2D(crag,vMapUv*.634+.107*grit.rg).rgb;
  vec3 wetRock=(.065+.481*slate+.326*grit)*vec3(.56,.584,.449);
  pigment=mix(pigment,wetRock,recess);
  diffuseColor.rgb*=max(vec3(.018),pigment);
  float pool=hallLamp(s,sill,vBore);
  float openRoof=1.-smoothstep(.58,4.62,sill);
  float reflected=apertures(s+.489,spacing,1.64);
  float light=.191+.686*openRoof*(.643+.389*reflected);
  light*=1.-.153*roof-.317*floorSlab;
  vec3 castLight=mix(vec3(.387,.491,.527),vec3(.831,.768,.603),wall);
  castLight*=light*(.759+.241*lift)*(1.-.93*vBore);
  vec3 lampColor=mix(vec3(.084,.082,.061),vec3(.273,.213,.079),vBore);
  vec3 bounce=castLight+lampColor*pool*(1.-.68*floorSlab);
  bounce*=1.-recess*smoothstep(1.45,4.089,h)*.859;
  float sunMask=mix(1.,1.-wall*.927-roof*.38,inner)*(1.-vBore)*(1.-recess);
`
export const concreteLight=`
  reflectedLight.directDiffuse*=max(.0,sunMask);
  reflectedLight.directSpecular*=.26*max(.0,sunMask);
  reflectedLight.indirectDiffuse*=mix(vec3(.526,.479,.394),vec3(.071,.068,.058),vBore);
  reflectedLight.indirectDiffuse+=diffuseColor.rgb*bounce;
`

import * as T from 'three'
import {bindSeal} from '../landscape/aggregate.js'
import {repairs,roadUnits} from '../passV1Paving.js'
import {rng,clamp,smooth} from '../route.js'

// Paint an original two-way bicycle stencil once; resolve it with the
// same anisotropy and wear mask as the road, never a floating decal.
function stencil(){
  const c=document.createElement('canvas')
  c.width=256;c.height=512
  const g=c.getContext('2d')
  g.fillStyle='#000';g.fillRect(0,0,256,512)
  g.strokeStyle=g.fillStyle='#fff';g.lineWidth=12;g.lineJoin='round';g.lineCap='round'
  for(const y of [292,440]){
    g.beginPath();g.ellipse(128,y,70,45,0,0,2*Math.PI);g.stroke()
  }
  g.beginPath()
  for(const [x,y] of [[128,440],[81,356],[169,363],[128,440],[119,320],[128,292],
    [93,269],[64,284]])g.lineTo(x,y)
  g.moveTo(81,356);g.lineTo(119,320);g.moveTo(159,363);g.lineTo(193,363)
  g.stroke()
  g.beginPath()
  for(const [x,y] of [[128,14],[217,114],[149,80],[149,192],[107,192],[107,80],[39,114]])g.lineTo(x,y)
  g.closePath();g.fill()
  const tex=new T.CanvasTexture(c)
  tex.anisotropy=8
  return tex
}
const formula=`
  float along=axisInfo.y;
  float lateral=axisInfo.x;
  float sideDist=abs(lateral);
  float curb=axisInfo.z-sideDist;
  float shoulder=1.-smoothstep(.015,.75,curb);
  vec2 st=vMapUv;
  float grains=dot(diffuseColor.rgb,vec3(.228,.704,.068));
  float dust=texture2D(gravel,st*1.56).g;
  float film=texture2D(gravel,st.yx*vec2(.153,.88)).r;
  float age=texture2D(gravel,st*.06).g;
  float shift=.45*sin(along*.173)+.09*sin(.46*along);
  vec3 mending=texture2D(repairMap,vec2(.5+(lateral+.063*shift)/9.,(along+shift)/119.)).rgb;
  float travel=sideDist-axisInfo.z*.49+.052*shift;
  float rubber=1.-smoothstep(.023,.273,abs(travel+sin(along*.15)*.042));
  float chip=clamp(.972+1.742*(grains-.129)+.41*(dust-.164)-mending.g*.42,.33,1.);
  float aa=max(.004,fwidth(lateral)),fs=max(.005,fwidth(along));
  float ageBias=.5+.317*sin(along*.0145)+.144*sin(along*.231);
  float white=coverage(curb-.166+.012*shift,.109,aa);
  float yellow=coverage(lateral+.009*shift,.088,aa)*coverage(mod(along,6.)-3.,2.4,fs);
  float grime=clamp(.36*mending.r+.31*mending.g+.584*mending.b,0.,.693);
  float wet=smoothstep(.149,.296,.61*film+.39*age+.047*shift-.024*rubber+.025*shoulder);
  float solids=max(.069,.117+grains*1.174+.23*(dust-.175)+.32*(film-.188));
  vec3 paint=vec3(.762,.756,.672);
  vec3 paving=vec3(.625,.677,.699)*solids;
  float nightPool=0.;
  float crumbled=clamp((.147-grains)*3.83+(.174-dust)*2.17+.17*mending.b,0.,.724);
  float binder=texture2D(map,st*vec2(.481,.173)+film*.027).r;
  float station=along+3.1*sin(.046*along)+.149*sin(.374*along);
  vec3 secondPass=texture2D(repairMap,vec2(.5-lateral/9.,(station*.793+46.)/119.)).rgb;
  grime=clamp(grime+.209*secondPass.r+.271*secondPass.b+.149*secondPass.g,.0,.829);
  solids*=clamp(.893+1.26*binder-.421*secondPass.g,.58,1.21);
  float soot=1.;
  if(area>2.5){
    yellow=coverage(sideDist-.104,.094,aa);
    if(area<3.5){
      paving=vec3(.991,.506,.361)*solids;
      wet*=.041;
      yellow*=.87;
    }else{
      paving=vec3(.675,.684,.701)*solids;
      wet*=.331;
      yellow=0.;
      white+=coverage(lateral-.007,.117,aa)*coverage(mod(along,10.)-5.,3.33,fs);
    }
    float rut=abs(abs(travel)-.698);
    float wear=1.-smoothstep(.034,.539,rut);
    float tread=texture2D(map,vec2(1.881*travel+.27,st.y*.082)).r;
    soot-=wear*(.096+clamp(.432*(tread-.112),-.089,.093));
    float brake=smoothstep(.235,.397,tread+.184*ageBias)*wear;
    soot-=.128*brake;
    float seal=clamp(.73*mending.r+.51*secondPass.r,0.,.91);
    float groove=coverage(lateral-.053+shift*.112+.033*(dust-.177),.018,aa);
    paving=mix(paving,vec3(.047,.043,.04),.654*seal+.44*groove);
    // Red aggregate at the Utah road cut. Sierra shoulders are pale,
    // weathered and flecked with loose granite at the edge of the lane.
    vec3 gravelTint=area<3.5?vec3(1.35,.808,.49):vec3(1.064,.95,.733);
    float fray=1.-smoothstep(-.29,.369,curb+.632*(dust-.19)+.221*(binder-.113));
    float grit=texture2D(gravel,st.yx*.641+dust*.05).g;
    paving=mix(paving,gravelTint*(.095+.63*grit+.345*dust),fray*.916);
    chip*=clamp(1.-.826*crumbled-.128*ageBias-.389*seal,.17,1.);
    white*=1.-.27*fray;
    soot+=.113*ageBias+.065*(film-.23);
  }else{
    if(area<.5){
      float green=1.-smoothstep(3780.,3830.,along);
      float fresh=.392+.164*sin(along*.021);
      paving=mix(vec3(.517,.531,.523),vec3(.116,.624,.431),fresh+.42*green)*solids;
    }else if(area<1.5){
      float bridge=smoothstep(766.,798.,along)*(1.-smoothstep(1712.,1762.,along));
      paving=mix(vec3(.902,.303,.212),vec3(.558,.586,.58),bridge)*solids;
      wet=clamp(wet+.28*ageBias,0.,1.);
    }else{
      vec2 slab=vec2(lateral/.483,along/.29);
      slab.x+=.5*mod(floor(slab.y),2.);
      float grout=max(coverage(fract(slab.x)-.5,.024,aa*2.),coverage(fract(slab.y)-.5,.022,fs*3.45));
      float variation=.948+.098*fract(sin(dot(floor(slab),vec2(17.77,3.252)))*543.);
      float sizeAtt=1.-smoothstep(.04,.38,max(aa,fs));
      paving=vec3(1.34,1.19,1.01)*solids*(1.+sizeAtt*(variation-1.-.29*grout));
      paving=mix(paving,vec3(.663,.467,.329)*solids,step(.0,.267-curb));
      yellow=0.;white=0.;grime*=.213;wet*=.58;
    }
    vec2 stamp=vec2(travel*.946,(mod(along+7.,48.)-24.)*.395*sign(lateral))+.5;
    float signInk=texture2D(symbolMap,stamp).r;
    if(area<1.5)white=max(white,signInk*(1.-smoothstep(.03,.37,fs)));
    float seals=clamp(mending.r+.63*secondPass.r,.0,1.);
    paving=mix(paving,paving*.41+vec3(.012),seals*.76);
    chip*=1.-.37*crumbled-.146*ageBias-.28*seals;
    wet*=.727+.226*smoothstep(.105,.239,binder);
    float lampLateral=area<.5?-1.47:1.61;
    vec2 bulb=vec2(lateral-lampLateral,mod(along+7.,34.)-17.);
    nightPool=dusk*dusk*exp(-dot(bulb,bulb)*.084);
  }
  #ifdef WAYSIDE_SEAL
    // Preserve the oxide trail in Utah and Tokyo's coloured paving. A
    // polished binder instead of a grey overlay on existing decorations.
    vec4 chipsAtlas=wayPaving(vec2(lateral,along),1.-smoothstep(.03,.28,fs));
    float strengthAtlas=area<2.5?.48:.84;
    float stonesAtlas=clamp((chipsAtlas.g-.078)*4.84,-.29,.51);
    float grainAtlas=strengthAtlas*(.83+.17*shoulder-.41*wet);
    paving*=1.+stonesAtlas*grainAtlas;
    chip*=mix(1.,chipsAtlas.w,grainAtlas);
    wet=clamp(wet*(1.-.327*stonesAtlas*grainAtlas),0.,1.);
  #endif
  paving*=1.-.13*shoulder-.068*rubber-.141*ageBias;
  paving=mix(paving,paint,clamp(white*chip,0.,1.));
  paving=mix(paving,vec3(.929,.578,.061),yellow*chip);
  if(wetRoad>.001){
    float pool=clamp(.6+.24*sin(.63*along+2.17*lateral)+.31*wet,.11,1.);
    wet=mix(wet,.992,wetRoad*pool);
  }
  diffuseColor.rgb=paving*(1.-grime)*soot*(1.-.473*wet);
`
function asphalt(kit,art,own){
  const mat=new T.MeshStandardMaterial({map:art.pavement,normalMap:art.normal,roughness:.65,
    normalScale:new T.Vector2(.253,.253),side:T.DoubleSide})
  const repairMap=own(repairs()),symbolMap=own(stencil())
  mat.customProgramCacheKey=()=>art.seal?'atlas-road-stone':'atlas-road'
  mat.onBeforeCompile=shader=>{
    bindSeal(shader,art.seal)
    Object.assign(shader.uniforms,{repairMap:{value:repairMap},symbolMap:{value:symbolMap},gravel:{value:art.dirt},
      area:{value:['nyc','seoul','tokyo','zion','yosemite'].indexOf(kit.data.id)},dusk:kit.U.dusk,wetRoad:kit.U.wetRoad})
    shader.vertexShader='attribute vec3 pavingAxis;varying vec3 axisInfo;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\naxisInfo=pavingAxis;')
    shader.fragmentShader=roadUnits+`
      uniform float area,dusk,wetRoad;
      uniform sampler2D gravel,symbolMap;
      varying vec3 axisInfo;
    `+shader.fragmentShader
      .replace('#include <map_fragment>','#include <map_fragment>\n'+formula)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.796,.196,wet);')
      .replace('#include <opaque_fragment>',`
        outgoingLight+=nightPool*vec3(.794,.397,.153)*(.105+diffuseColor.rgb);
        #include <opaque_fragment>
        gl_FragColor.a=-wet;
      `)
  }
  return mat
}
// A front-facing pair camera looks past the beginning of an open route.
// Let the decorative asphalt crest and descend out of sight behind it.
// Only vertices outside the rideable data move. No change to the route,
// grade scale, lap length, rider station or trainer.
export function leadInHeight(distance,tokyo=false){
  const crest=tokyo?1.74*smooth(0,34,distance):1.42*smooth(0,39,distance)
  return crest-.0024*Math.max(0,distance-49)**2
}
export function roadway(kit,art,own){
  const {data:d,route:r,root}=kit
  const mat=asphalt(kit,art,own)
  const ny=d.id==='nyc',jp=d.id==='tokyo',kr=d.id==='seoul'
  const slab=s=>r.park?d.bridges.some(([a,b])=>s>a&&s<b):
    jp?s<0&&s>=-75:ny?s>3788:kr?(s>767&&s<1754)||(s>7186&&s<7452):false
  const step=r.park?2:1,length=r.length
  function position(s,l,y){
    const p=r.sample(s,true,true),delta=r.loop?0:s-clamp(s,0,length)
    const rise=delta<0?leadInHeight(-delta,jp):0
    return [p.x+p.dn*l+p.dx*delta,-p.z-p.dx*l+p.dn*delta,p.y+p.bank*l+y+rise]
  }
  for(let a=r.loop?0:-108;a<length+(r.loop?0:39);a+=320){
    const b=Math.min(a+320,length+(r.loop?0:39))
    const p=[],uv=[],axis=[],tri=[]
    const count=Math.ceil((b-a)/step)
    for(let j=0;j<=count;j++){
      const s=a+(b-a)*j/count
      const w=r.widthAt(s),arm=slab(s)?.282:r.park?.439:jp?.433:.198
      const index=p.length/3
      const skirt=(slab(s)?.482:.428)+(s<0&&!slab(s)?Math.max(0,leadInHeight(-s,jp)):0)
      const strip=[[-w-arm,-skirt],[-w-arm,-.047],[-w,-.012],[0,0],
        [w,-.012],[w+arm,-.047],[w+arm,-skirt]]
      for(let i=0;i<strip.length;i++){
        const [l,h]=strip[i]
        const [x,y,z]=position(s,l,h)
        p.push(x,z,-y);uv.push(l*.211,s*.211);axis.push(l,s,w)
        if(j&&i){
          const cur=index+i,prev=cur-strip.length
          tri.push(prev-1,prev,cur-1,cur-1,prev,cur)
        }
      }
      if(j&&slab(s))tri.push(index-7,index-1,index,index,index-1,index+6)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('pavingAxis',new T.Float32BufferAttribute(axis,3))
    g.setIndex(tri);g.computeVertexNormals()
    const mesh=new T.Mesh(g,mat)
    mesh.receiveShadow=true;mesh.castShadow=true
    mesh.layers.enable(4)
    root.add(mesh)
  }

  const random=rng(12985)
  // The Sumida start crosses a channel behind the camera. Carry the
  // rail and deck across it to meet the far bank at the back of the shot.
  for(let s=jp?-75:0;s<length;s+=3){
    const end=Math.min(length,s+3),w=r.widthAt(s),w2=r.widthAt(end)
    const steel=jp?0x594c45:ny?0x505d63:0x87949a
    const dim=jp?0x544938:0x494e51
    const deck=slab(s)
    const riverside=jp?1:kr&&s<760?1:-1
    const rails=deck?[1,-1]:r.park?[]:ny&&s>3027?[]:kr&&s<1810?[]:[riverside]
    for(const side of rails){
      const l=(w+(deck?.163:jp?.323:.25))*side
      const m=(w2+(deck?.163:jp?.323:.25))*side
      const at=h=>position(s,l,h),to=h=>position(end,m,h)
      kit.beam(at(-.082),to(-.082),.277,.305,0x9a948a,'stone')
      const top=deck?1.298:1.063
      kit.beam(at(.058),at(top),.061,.066,dim)
      if(jp&&end===0)kit.beam(to(.058),to(top),.061,.066,dim)
      kit.beam(at(top),to(top),.079,.072,steel)
      const fill=r.park?2:deck?4:3
      for(let j=1;j<=fill;j++){
        const y=.124+(top-.124)*j/(fill+1)
        kit.beam(at(y),to(y),deck?.031:.024,r.park?.181:deck?.022:.019,steel)
      }
      if(ny&&s>3910&&s<5650){
        kit.beam(at(top),at(2.06),.044,.061,steel)
        kit.beam(at(2.06),to(2.06),.032,.041,steel)
      }
      if(deck&&s%12===0){
        kit.beam(at(.519),at(.69),.088,.092,side>0?0xffcc8a:0xfb765a,'light')
      }
    }
    if(deck&&s%24===0&&(!ny||s<4310||s>5680)){
      const h=r.park?9:ny?Math.max(4,r.y(s)-4.1):r.y(s)+2
      // In DUMBO the greenway folds under its own elevated approach.
      // Span the lower lane rather than dropping a pier into it.
      let crosses=false
      if(ny&&s<4310){
        for(let a=0;a<s-72;a+=2){
          const d=(r.axis(s,0)-r.axis(a,0))**2+(r.axis(s,1)-r.axis(a,1))**2
          if(d<(r.widthAt(a)+1.42)**2){crosses=true;break}
        }
      }
      if(!crosses)kit.beam(position(s,0,-.43),position(s,0,-h),1.32,1.21,0x797671,'stone')
      kit.beam(position(s,-w,-.58),position(s,w,-.58),.98,.49,0x93918a,'stone')
    }
  }
  if(!r.park){
    for(let s=10;s<length;s+=34){
      if(kr&&slab(s)||jp&&d.bridges.some(v=>Math.abs(s-v.station)<v.width*.64+9))continue
      const sign=ny?-1:jp?-1:1
      const curb=sign*(r.widthAt(s)+(slab(s)?.156:jp?1.46:.322))
      const pos=(l,y)=>position(s,curb-sign*l,y)
      const high=slab(s)?4.84:4.62
      const col=jp?0x53483e:0x41484a
      kit.tube(pos(0,-.442),pos(0,high),.081,col,7,.041)
      kit.tube(pos(0,-.131),pos(0,.52),.128,col,6,.104)
      kit.beam(pos(0,high-.31),pos(.71,high+.04),.079,.073,col)
      kit.beam(pos(.61,high),pos(1.18,high),.211,.087,col)
      kit.beam(pos(.635,high-.057),pos(1.13,high-.057),.161,.046,0xffd393,'light')
      if(!slab(s)&&random()<.31){
        const side=ny?1:jp?-1:1
        const dist=side*(r.widthAt(s)+1.55)
        for(let i=0;i<4;i++){
          const z=.41+(i>1?(i-1)*.177:0)
          const l=dist+side*(i>1?.265:i*.201)
          kit.beam(position(s-5,l,z),position(s-3,l,z),.164,.068,0x845744,'stone')
        }
        for(const a of [s-4.74,s-3.26]){
          kit.beam(position(a,dist,-.21),position(a,dist,.414),.094,.081,col)
          kit.beam(position(a,dist+.25*side,-.17),position(a,dist+.258*side,.844),.091,.081,col)
        }
      }
    }
  }
}

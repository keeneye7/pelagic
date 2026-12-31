// SPDX-License-Identifier: MIT
import * as T from 'three'
import {shallowWater} from './catchment.js'
import {surfaceWind,windMap,seongsuWind} from './ripples.js'
import {SeongsuBank,rampProjection,rampLight} from './seongsu-bank.js'
import {seongsuStation} from './seongsu.js'
import {clamp,hash} from '../../route.js'

// A low-frequency reflection proxy for city silhouettes. The angular extent
// of each mapped footprint and roof is measured from the streaming origin.
// At a grazing view the reflected skyline is broken up by shorter water waves.
// This avoids drawing the whole city again into a reflection buffer.
const bins=768
function paintBank(field,buildings,x0,z0,y){
  for(const [x,n,base,w,d,h,,id] of buildings??[]){
    if(h<11)continue
    const dx=x-x0,dz=-n-z0
    const delta=Math.hypot(dx,dz)
    if(delta<83||delta>2420)continue
    const height=Math.round(clamp((base+h-y)/delta*2.47)*255)
    if(!height)continue
    const centre=Math.floor((.5+Math.atan2(dz,dx)/(2*Math.PI))*bins)
    const side=Math.min(37,Math.ceil(Math.hypot(w,d)*.438/delta*bins/(2*Math.PI)))
    const shade=Math.round(223*(1.-.654*delta/2420))
    for(let i=centre-side;i<=centre+side;i++){
      const k=((i+bins)%bins)*4
      if(field[k]>height)continue
      field[k]=height
      field[k+1]=shade
      field[k+2]=Math.round(255*hash(id+71))
      field[k+3]=255
    }
  }
}
const angles=`
  // Project a single bridge deck onto the reflected ray. Bearings and lengths
  // are from the actual OSM chord. Steep rays catch the bridge underside and
  // shallower rays meet a regular approximation to the nearest pier.
  float girderKr(vec3 p,vec3 ray,vec4 head,vec4 chord){
    if(chord.z<=0.)return 0.;
    vec2 across=vec2(-chord.y,chord.x);
    vec2 local=p.xz-head.xy;
    float dy=head.z-p.y;
    vec2 atDeck=local+ray.xz*dy/max(.016,ray.y);
    float beam=abs(dot(atDeck,across));
    float along=dot(atDeck,chord.xy);
    float softness=max(.71,min(fwidth(beam),3.1));
    float visible=(1.-smoothstep(chord.w-softness,chord.w+softness,beam))
        *smoothstep(-2.,1.,along)*(1.-smoothstep(chord.z-1.,chord.z+2.,along))
        *smoothstep(-.04,.03,ray.y);
    float side=dot(ray.xz,across);
    float t=-dot(local,across)/(abs(side)<.002?.002:side);
    float j=dot(local+t*ray.xz,chord.xy);
    float column=abs(fract(j/head.w+.5)-.5)*head.w;
    float stem=(1.-smoothstep(1.1,3.12,column))*smoothstep(-1.,1.,j)*(1.-smoothstep(chord.z-1.,chord.z+1.,j))
        *smoothstep(-1.,1.,t)*(1.-smoothstep(dy-1.,dy+1.,t*ray.y));
    return max(visible,.83*stem);
  }
`
function surface(ctx,bank,wind,seongsu){
  const {art}=ctx
  const maps=!!(art?.sky?.middayMap?.value&&art.sky.duskMap?.value)
  const littoral=ctx.land&&!seongsu&&ctx.land.name!=='han'&&!ctx.urban
  const mat=new T.MeshBasicMaterial({side:T.DoubleSide})
  mat.customProgramCacheKey=()=>['kr-water',Number(!!art?.normal),Number(maps),Number(!!bank)].join('-')+(seongsu?'-seongsu':littoral?'-shore':'')
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,ctx.finishes.uniforms)
    if(littoral)shader.uniforms.krBasin={value:new T.Vector2(ctx.land.bank,ctx.region==='jeju'?1:.37)}
    shader.uniforms.krWaterDetail=ctx.finishes.uniforms.krCivil
    shader.uniforms.krWind={value:wind}
    if(art?.normal)shader.uniforms.krRipples={value:art.normal}
    if(maps){
      shader.uniforms.krMidday=art.sky.middayMap
      shader.uniforms.krEvening=art.sky.duskMap
    }
    if(bank)Object.assign(shader.uniforms,bank)
    if(seongsu)Object.assign(shader.uniforms,seongsu.uniforms)
    const vary='varying vec3 krPos; varying vec2 krWet;\n'
    shader.vertexShader=vary+'attribute vec2 krChannel;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      krPos=position;
      krWet=krChannel;
    `)
    shader.fragmentShader=vary+`
      uniform float krTime,krDusk;uniform vec3 krSun;
      uniform sampler2D krRipples,krWind;
      uniform float krWaterDetail;
      ${littoral?'uniform vec2 krBasin;':''}
      ${bank?`uniform vec4 krHead0,krHead1,krChord0,krChord1;uniform sampler2D krBank;
        ${angles}`:''}
      ${seongsu?rampProjection:''}${maps?`
      uniform sampler2D krMidday,krEvening;
      vec3 lightKr(sampler2D sky,vec2 p,float blur){
        return (exp2(textureLod(sky,p,blur).rgb*9.)-1.)*.03125;
      }
      vec3 lightFieldKr(vec3 ray,float rough){
        float h=max(.023,ray.y);
        vec2 horizontal=ray.xz;
        float lengthXZ=max(.00008,length(horizontal));
        float k=length(krSun.xz)/max(.025,krSun.y);
        float u=.5+.159154943*atan(horizontal.y*krSun.x-horizontal.x*krSun.z,.000001+dot(horizontal,krSun.xz));
        float v=.636619772*atan(h*clamp(k*1.105,.78,1.64),lengthXZ);
        float dusk=.636619772*atan(h*clamp(k*.1759,.35,2.78),lengthXZ);
        vec3 morning=lightKr(krMidday,vec2(u,v),rough)*vec3(.683,.982,1.191);
        vec3 evening=lightKr(krEvening,vec2(u,dusk),rough)*vec3(.61,.387,.241);
        vec3 value=mix(morning,evening,smoothstep(.07,.95,krDusk));
        return value/(1.+.46*value);
      }`:''}
      vec2 rippleKr(vec2 p,vec2 dir,float freq,float drift,float amount){
        float phase=dot(p,dir)*freq+krTime*drift;
        return amount*dir*cos(phase)*(1.-smoothstep(.75,3.35,fwidth(phase)));
      }
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(krWet.x<.496)discard;
      vec2 p=krPos.xz;
      vec3 eye=cameraPosition-krPos;
      float dist=max(.01,length(eye));
      eye/=dist;
      float wind=.14*sin(dot(p,vec2(.33,-.08))-.814*krTime);
      float sea=smoothstep(.23,.7,krWet.y);
      vec2 slope=rippleKr(p,vec2(.894,.446),.438,1.52,.029)
        +rippleKr(p,vec2(.362,-.935),.954,-2.02,.034)
        +rippleKr(p,vec2(.472,.879),2.76,4.82,.043)
        +rippleKr(p,vec2(-.177,.983),7.17,7.96,.029);
      ${art?.normal?`
        if(krWaterDetail>.5){
          vec2 a=texture2D(krRipples,p*.43+vec2(.031,.066)*krTime).rg-.5;
          vec2 b=texture2D(krRipples,p.yx*.71-vec2(.046,.071)*krTime).rg-.5;
          slope+=.41*a+.25*b;
        }`:''}
      slope*=.78+wind+.39*sea;
      ${surfaceWind}${seongsu?seongsuWind:''}
      vec3 n=normalize(vec3(slope.x,1.,slope.y));
      vec3 reflected=reflect(-eye,n);
      float glint=clamp(dot(reflected,krSun),0.,1.);
      float f=.057+.883*pow(1.-clamp(dot(n,eye),0.,1.),4.);
      vec3 sky=mix(vec3(.135,.355,.534),vec3(.721,.314,.167),smoothstep(.15,.94,krDusk));
      ${maps?`sky=mix(sky,lightFieldKr(reflected,2.14+1.18*smoothstep(38.,480.,dist)),.455);`:''}
      vec3 deep=mix(vec3(.014,.091,.107),vec3(.007,.137,.168),sea);
      vec3 sun=mix(vec3(1.07,.995,.841),vec3(1.15,.654,.253),krDusk);
      float chop=pow(glint,76.)*.27+pow(glint,370.)*1.04+pow(glint,1150.)*2.6;
      float spray=.5+.5*cos(dot(p,vec2(.461,1.214))-.97*krTime+4.*slope.x);
      float foam=(1.-smoothstep(.496,.713,krWet.x))*(.033+(.084+.254*spray)*sea);
      if(krWaterDetail>.5){
        vec3 littoral=mix(vec3(.025,.084,.071),vec3(.018,.195,.173),sea);
        deep=mix(deep*mix(vec3(.69,.834,.773),vec3(.66,.814,.968),sea),littoral,
          .52*(1.-smoothstep(.48,.99,krWet.x)));
        deep*=clamp(.93+1.31*surgeKr+.38*gustKr,.36,1.53);
        sky*=clamp(.89+.528*surgeKr+.16*gustKr,.59,1.27);
        foam=foam*(.64+.67*spray)+crestKr*(.275+.41*chop);
      }else{
        deep*=.84+1.03*surgeKr;
        sky*=.925+.54*surgeKr;
      }
      ${littoral?shallowWater:''}
      ${seongsu?`
        float clearBank=krSeongsu*(1.-smoothstep(.09,.9,krDusk));
        deep=mix(deep,vec3(.039,.117,.163)*(.962+.861*surgeKr),.81*clearBank);
        // The long view down the river catches the pale horizon. Keep
        // the broadside blue, then apply the actual bridge occlusion below.
        float alongHan=smoothstep(.48,.93,dot(-eye.xz,krSeongsuAxis.zw));
        vec3 horizonHan=vec3(.118,.273,.427)+vec3(.129,.161,.198)*alongHan;
        sky=mix(sky,horizonHan*(.93+.436*surgeKr),.72*clearBank);
      `:''}float shade=0.,crossing=0.;
      ${bank?`
        float az=.5+.159154943*atan(reflected.z,.000001+reflected.x);
        vec3 roof=texture2D(krBank,vec2(az,.5)).rgb;
        float alpha=(1.-smoothstep(roof.x*.405-.019,roof.x*.405+.021,reflected.y))*roof.y;
        sky=mix(sky,vec3(.047,.102,.146)+roof.z*.071,alpha);
        shade=max(girderKr(krPos,krSun,krHead0,krChord0),girderKr(krPos,krSun,krHead1,krChord1));
        crossing=max(girderKr(krPos,reflected,krHead0,krChord0),girderKr(krPos,reflected,krHead1,krChord1));
        sky=mix(sky,vec3(.038,.063,.092),crossing*.91);
      `:''}
      ${seongsu?rampLight:''}diffuseColor.rgb=mix(deep,sky,.096+.519*f)*(1.-.258*shade)
        +sun*chop*(.29+.52*f)*(1.-max(shade,crossing))+foam;
    `)
  }
  return mat
}
export class Water{
  constructor(ctx){
    this.ctx=ctx
    if(ctx.han&&ctx.special){
      const horizon=new T.DataTexture(new Uint8Array(4*bins),bins,1)
      horizon.wrapS=T.RepeatWrapping
      horizon.minFilter=horizon.magFilter=T.LinearFilter
      this.bank={
        krBank:{value:horizon},
        krHead0:{value:new T.Vector4()},krHead1:{value:new T.Vector4()},
        krChord0:{value:new T.Vector4()},krChord1:{value:new T.Vector4()}
      }
    }
    this.wind=windMap()
    if(this.bank&&Number.isFinite(seongsuStation(ctx.route)))this.seongsu=new SeongsuBank(ctx)
    this.material=surface(ctx,this.bank,this.wind,this.seongsu)
    if(this.seongsu)this.material.onBeforeRender=(_renderer,_scene,camera)=>{
      const eye=camera.matrixWorld.elements
      this.seongsu.reflect(eye[12],eye[14],eye[13])
    }
  }
  update(mid){
    if(!this.bank)return
    const {special,primary}=this.ctx
    const map=this.bank.krBank.value
    map.image.data.fill(0)
    for(const items of [special.buildings,special.skyline])paintBank(map.image.data,items,mid.x,mid.z,mid.y)
    map.needsUpdate=true
    const close=primary.filter(c=>Math.hypot(c.x-mid.x,c.z-mid.z)<1634)
      .sort((a,b)=>Math.abs(a.s-mid.s)-Math.abs(b.s-mid.s))
    for(let i=0;i<2;i++){
      const head=this.bank['krHead'+i].value
      const chord=this.bank['krChord'+i].value
      const p=close[i]
      if(!p){chord.set(0,0,0,0);continue}
      const [x,n]=p.line.at(0),[x1,n1]=p.line.at(p.line.length)
      const d=Math.hypot(x1-x,n1-n)
      chord.set((x1-x)/d,(n-n1)/d,d,p.half)
      head.set(x,-n,p.lower,p.profile.pitch)
    }
  }
  dispose(){
    this.seongsu?.dispose()
    this.wind.dispose()
    this.bank?.krBank.value.dispose()
    this.material.dispose()
  }
}

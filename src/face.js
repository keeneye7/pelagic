import * as T from 'three'
import {refineHead,pigment} from './camellia.js'
import {fitCollar} from './collar.js'
import {timing,blinkAt} from './portraitMotion.js'
import {V,paint,Model} from './models.js'
import {dermis,skinTile} from './dermis.js'
import {surfaces} from './riderData.js'
import {tones,tints,headForm,irises} from './fit.js'
import {bindForm} from './form.js'
import {clamp,smooth} from './route.js'

const lashes=new T.MeshStandardMaterial({vertexColors:true,roughness:.63})
// Give each face its own gaze uniform. Terrain variants share the same
// shader program but cannot leave their eye direction on a portrait.
function skinMaterial(camellia,gaze,study){
  const m=new T.MeshStandardMaterial({roughness:camellia?.54:.579,vertexColors:true})
  m.customProgramCacheKey=()=>camellia?'rider-face-makeup-v2':'rider-face-3'
  m.onBeforeCompile=s=>composeSkin(s,camellia,gaze,study)
  return m
}
function composeSkin(s,camellia,gaze,study){
  s.uniforms.roadLook={value:gaze}
  s.uniforms.sculptView=study
  const attrs=(camellia?'varying vec2 camelliaUV; ':'')+'varying vec3 cheek; varying vec3 detail; varying vec3 eyeRay; varying vec3 eyeRight; varying vec3 eyeUp; varying vec4 neckTexture;\n'
  s.vertexShader=attrs+'attribute vec3 cosmetics; attribute vec4 skinRest;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    ${camellia?'camelliaUV=uv;':''}
    cheek=position;
    detail=cosmetics;
    neckTexture=skinRest;
    eyeRight=normalize(normalMatrix[0]);
    eyeUp=normalize(normalMatrix[1]);
    vec3 viewer=cameraPosition-modelMatrix[3].xyz;
    eyeRay=normalize(vec3(dot(viewer,modelMatrix[0].xyz),dot(viewer,modelMatrix[1].xyz),dot(viewer,modelMatrix[2].xyz)));
  `)
  s.uniforms.poreTile={value:skinTile()}
  if(camellia)s.uniforms.makeupMap={value:surfaces.camellia}
  s.fragmentShader='uniform float sculptView; uniform vec3 roadLook; '+(camellia?'uniform sampler2D makeupMap; ':'')+attrs+dermis+s.fragmentShader
    .replace('#include <color_fragment>',`
      #include <color_fragment>
      float eye=step(.49,detail.x);
      float brow=detail.z*(1.-eye);
      float cavity=max(-detail.x,0.)*(1.-.74*sculptView);
      vec4 grain=textureAtRest(mix(cheek,neckTexture.xyz,neckTexture.w));
      float reflection=0.;
      if(eye>.5){
        // Optical coordinates have their own radius. The almond shaped
        // lid can vary with identity without stretching the pupil.
        // Portraits can meet the camera. On the bike the iris follows
        // the line of travel. Corneal glints still follow the light.
        float focus=smoothstep(.69,.94,-eyeRay.z)
          *(1.-smoothstep(.22,.49,abs(eyeRay.y)));
        // Both eyes aim at a point in front of the face. A very small
        // inward rotation keeps a close portrait from looking past you.
        vec2 target=vec2(.81,.37)*eyeRay.xy-vec2(.071*sign(cheek.x),.018);
        vec2 d=detail.yz-(target*focus*(1.-roadLook.z)+roadLook.xy);
        float r=length(d);
        float a=atan(d.y,d.x);
        float aa=min(.22,max(.014,fwidth(r)));
        float fibers=.34*cos(43.*a+3.*r)+.23*cos(83.*a-.4*cos(23.*a)+4.*r);
        float limbus=.89+.018*cos(18.*a)*cos(37.*a);
        float ridge=1.-smoothstep(.018,.069,abs(r-.53-.046*cos(17.*a+1.3*cos(9.*a))));
        float spoke=.5+fibers*(1.-smoothstep(.071,.19,aa));
        float pigment=(.468+.56*spoke+.15*ridge)*(1.-.828*smoothstep(.68,limbus,r));
        vec3 iris=diffuseColor.rgb*pigment;
        iris=mix(iris,vec3(.097,.041,.019),.36*(1.-smoothstep(.39,.66,r)));
        iris=mix(vec3(.0041,.0038,.005),iris,smoothstep(.415-aa,.461+aa,r));
        vec3 white=mix(vec3(.539,.495,.476),vec3(.282,.175,.145),smoothstep(1.24,2.48,r));
        float corner=abs(cheek.x)-.032;
        float horizontal=clamp(corner/.0145,-1.,1.);
        float arch=horizontal*horizontal;
        float topLid=.0036-.00649*arch+.00098*horizontal;
        float bottomLid=-.007+.0034*arch+.0012*horizontal;
        float underLid=smoothstep(topLid-.0054,topLid+.00058,cheek.y);
        float wet=1.-smoothstep(.00003,.00048,abs(cheek.y-bottomLid));
        float ducts=smoothstep(.67,1.,-horizontal);
        white=mix(white,vec3(.362,.139,.112),.47*ducts);
        diffuseColor.rgb=mix(iris,white,smoothstep(limbus+.014-aa,limbus+.124+aa,r));
        diffuseColor.rgb*=(1.-.58*underLid)*(1.-.135*arch);
        float arc=1.-smoothstep(.058,.161,abs(r-.8));
        diffuseColor.rgb+=vec3(.026,.031,.028)*arc*smoothstep(.03,.82,-d.y);
        // A softbox reflected by the convex cornea. The highlights travel
        // independently of the iris as the camera or the head turns.
        vec3 keyRay=vec3(.39,.486,-.83);
        #if NUM_DIR_LIGHTS > 0
          vec3 incident=directionalLights[0].direction;
          keyRay=vec3(dot(incident,eyeRight),dot(incident,eyeUp),dot(incident,cross(eyeRight,eyeUp)));
        #endif
        float frontal=smoothstep(-.29,.45,-keyRay.z);
        vec2 center=normalize(eyeRay+mix(vec3(-.32,.248,-.87),keyRay,frontal)).xy*1.25;
        vec2 aperture=(detail.yz-center)*vec2(1.14,.84);
        float edge=length(aperture);
        float sideDot=length(detail.yz-center+vec2(.23,-.048));
        float sharp=1.-smoothstep(.095-aa,.11+aa,edge);
        float pin=1.-smoothstep(.028-aa,.059+aa,sideDot);
        float window=length((detail.yz-vec2(-.44,.16)-eyeRay.xy*.54)*vec2(1.2,.63));
        float cool=.072*exp(-window*window*29.);
        float meniscus=.128*wet*(.64+.36*cos(cheek.x*1960.));
        reflection=(1.96*sharp+.48*pin+.089*exp(-edge*edge*11.))*(.61+.39*frontal)
          +cool+meniscus+.041*exp(-pow(abs((r-.7)*3.6),2.))*max(0.,-d.y);
        reflection*=1.-smoothstep(.132,.48,aa);
        diffuseColor.rgb+=vec3(.024,.036,.045)*(1.-smoothstep(.0,.18,abs(d.y-.03)))*(1.-smoothstep(.25,.92,r));
      }else{
        // An eyelid fold follows the lifted outside corner. Fade the
        // sub-millimetre shading away as the camera pulls back.
        vec2 e=vec2(abs(cheek.x)-.032,cheek.y);
        float span=1.-smoothstep(.010,.018,abs(e.x));
        span*=smoothstep(.077,.091,-cheek.z)*(1.-smoothstep(.0006,.002,fwidth(e.y)));
        float h=e.y-.162*e.x;
        float crease=h-.0084+.0042*pow(abs(e.x/.014),2.);
        float creaseShadow=(1.-smoothstep(.00005,.0015,abs(crease)));
        float lid=(1.-smoothstep(.0,.0024,abs(crease+.0023)));
        float waterline=(1.-smoothstep(.0,.0018,abs(h+.0102-.0037*pow(abs(e.x/.014),2.))));
        diffuseColor.rgb*=1.+span*(-.271*creaseShadow+.079*lid+.083*waterline);
      }
      float freckle=(1.-smoothstep(.01,.023,abs(cheek.y+.025)))*smoothstep(.058,.088,-cheek.z);
      float fade=1.-smoothstep(.0003,.0017,length(fwidth(cheek)));
      float lipMask=(1.-eye)*detail.y;
      float edgeTone=max(neckTexture.w,smoothstep(.09,.13,-cheek.y));
      float skin=(1.-eye)*(1.-lipMask);
      diffuseColor.rgb=mix(diffuseColor.rgb,tissue(diffuseColor.rgb,grain,mix(.129+freckle*.83,.43,edgeTone)),skin);
      ${camellia?pigment:''}
      float gloss=.5+.5*cos(cheek.x*5374.+sin(2361.*cheek.x)+cheek.y*404.);
      diffuseColor.rgb*=1.+(gloss-.5)*.102*lipMask*fade;
      vec2 tZone=vec2(abs(cheek.x),abs(cheek.y+.018));
      float bridge=1.-smoothstep(.009,.028,tZone.x);
      float forehead=smoothstep(.021,.051,cheek.y);
      float hair=abs(cheek.x);
      float theta=smoothstep(.016,.055,hair);
      float strand=sin((3477.-theta*731.)*hair+cheek.y*(820.+theta*2210.)+cos(hair*4755.));
      diffuseColor.rgb*=1.-brow*strand*.278*fade;
      if(sculptView>.5){
        float etch=1.-smoothstep(.89,.99,length(detail.yz-roadLook.xy));
        diffuseColor.rgb=vec3(mix(.43,.351-.087*etch,eye));
        reflection=0.;
      }
      diffuseColor.rgb*=1.-vec3(.708,.773,.788)*cavity;
    `)
    .replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      // Sub-millimetre relief in the same physical scale as the body.
      // Fade it before the camera reaches the full-body view.
      float relief=.000046*(grain.r-.5)+.000083*(grain.b-.5);
      vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
      vec3 gx=cross(sy,normal),gy=cross(normal,sx);
      float area=dot(sx,gx);
      vec3 grad=(dFdx(relief)*gx+dFdy(relief)*gy)*sign(area)/max(.000000012,abs(area));
      normal=normalize(normal-grad*fade*skin*(1.-sculptView)*(1.-edgeTone));
    `)
    .replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      float zones=(.109*bridge+.079*forehead)*(1.-edgeTone);
      roughnessFactor=mix(mix(.598-zones+.102*(grain.b-.5),.549+.122*(grain.b-.5),edgeTone),mix(.356+.049*gloss,.188,eye),max(lipMask,eye));
      if(sculptView>.5)roughnessFactor=.75;
    `)
    .replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
       ${camellia?`
        float wrap=skin*(1.-edgeTone)*.208*(1.-sculptView);
        reflectedLight.directDiffuse=mix(reflectedLight.directDiffuse,diffuseColor.rgb*.45,wrap);
        reflectedLight.directSpecular*=1.-.35*skin;
        vec3 level=reflectedLight.directDiffuse/max(diffuseColor.rgb,vec3(.012));
        float terminator=1.-smoothstep(.041,.72,dot(level,vec3(.2126,.7152,.0722)));
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*wrap*terminator*vec3(.32,.09,.042);
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.138,.071,.07)*lipMask;
        vec2 plump=vec2(cheek.x*95.,(cheek.y+.068)*662.);
        float coat=exp(-dot(plump,plump));
        reflectedLight.indirectSpecular+=(1.-sculptView)*lipMask*vec3(.133,.087,.089)*(1.+.8*gloss)*coat;
      `:''}
      reflectedLight.directSpecular*=1.-.96*cavity;
      float rim=1.-max(0.,dot(normal,normalize(vViewPosition)));
      reflectedLight.directSpecular*=1.-.93*eye+.23*skin*(1.-edgeTone);
      reflectedLight.indirectSpecular+=vec3(1.,.983,.937)*reflection;
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*skin*vec3(.018,.022,.034)*(1.-edgeTone);
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.118,.081,.073)*(1.-eye);
      float edge=smoothstep(.026,.058,abs(cheek.x));
      float ear=smoothstep(.05,.075,abs(cheek.x))*(1.-smoothstep(.025,.058,abs(cheek.y+.024)));
      reflectedLight.indirectDiffuse+=ear*skin*rim*diffuseColor.rgb*vec3(.128,.047,.016);
      reflectedLight.indirectSpecular+=mix(vec3(.056,.039,.035)*edge,vec3(.073,.055,.044),edgeTone)*rim*rim*rim;
    `)
}

const bell=(x,c,w)=>Math.exp(-(((x-c)/w)**2))
export function gnmFace(parent,profile){
  const edition=profile.face==='five',index=edition?3:['one','two','three','four'].indexOf(profile.face)
  const key=profile.model+'.'+index
  const female=profile.model==='female',natural=index===3
  const camellia=female&&edition,shape=edition?profile.model+'.4':key
  const p=Float32Array.from(surfaces[key+'.face'],v=>v*.00001)
  for(let i=0;i<p.length;i+=3){
    const a=Math.abs(p[i]),y=p[i+1],z=p[i+2]
    const eye=bell(y,-.001,.019)*bell(a,.032,.025)*smooth(.051,.082,-z)
    const neck=smooth(.071,.149,-y)*smooth(-.092,-.037,z)
    p[i]*=1-neck*(female?.299:.215)
    p[i+2]-=neck*(z-.006)*.23
    // Keep the inner orbit away from the centreline. Extending the same
    // horizontal warp through the bridge would fold the nose over itself.
    const socket=eye*smooth(.005,.024,a)
    p[i]+=Math.sign(p[i])*(a-.031)*socket*(natural?.128:female?.277:.142)
    p[i+1]+=socket*(y+.002)*(natural?.132:female?.327:.18)
    const corner=bell(a,.021,.011)*bell(y,-.068,.02)*smooth(.048,.086,-z)
    p[i+1]+=corner*(female?.00165:.00128)
    if(female){
      const ear=bell(a,.087,.017)*bell(y,-.021,.037)*smooth(-.048,-.008,z)
      p[i]*=1-.079*ear
      p[i+2]+=.0041*ear
      const front=smooth(-.012,.081,-z)
      const bridge=bell(a,0,.014)*bell(y,-.017,.039)*front
      p[i]*=1-(natural?.036:.079)*bell(y,-.042,.069)*smooth(.042,.071,a)*smooth(-.021,.064,-z)
      p[i]*=1-(natural?.139:.157)*bell(y,-.091,.047)*smooth(-.015,.066,-z)
      p[i]*=1-.213*bell(y,-.039,.021)*bell(a,.009,.016)*front
      p[i+1]+=(natural?.003:.006)*smooth(.052,.111,-y)+.0057*smooth(.071,.109,-y)*smooth(.019,.082,-z)
      p[i+1]-=.003*bell(y,-.035,.018)*bell(a,.007,.016)*front
      p[i+2]-=.0029*bridge
      p[i+2]+=(natural?-.0007:.0013)*bell(y,-.065,.018)*front
      p[i+2]-=.002*bell(y,-.104,.02)*smooth(.042,.089,-z)
      if(natural){
        p[i+2]-=.0024*bell(y,-.04,.037)*bell(a,.027,.027)*front
        p[i]+=.00135*Math.sign(p[i])*bell(y,-.067,.014)*bell(a,.021,.008)*front
        p[i+1]+=.00046*corner
      }
      // Soften the philtrum and let the middle of the upper lip meet
      // the corners along a shallower arc at rest.
      const lip=bell(y,-.059,.016)*bell(a,.017,.021)*front
      p[i+1]+=lip*((-.059-y)*.123+.00018)
      p[i+2]+=.0018*lip
    }else{
      const front=smooth(-.021,.086,-z)
      const jaw=bell(y,-.078,.061)*smooth(.016,.067,a)
      p[i]*=1-(.106+.035*front)*jaw
      p[i]*=1-.111*bell(y,-.021,.039)*smooth(.063,.086,a)
      p[i+1]+=.0085*smooth(.031,.123,-y)+.0016*bell(y,.001,.021)*front
      p[i+2]+=.0032*bell(y,-.101,.033)*front
      const lip=bell(y,-.071,.018)*front
      p[i+1]+=lip*(-.071-y)*.186
      p[i+2]+=.0027*lip
      p[i]*=1-.157*bell(y,-.042,.021)*bell(a,.009,.017)*front
    }
  }
  const uv=edition&&refineHead(p,female)
  const ao=surfaces[key+'.ao'],mask=surfaces['face.mask']
  const geo=new T.BufferGeometry()
  if(camellia)geo.setAttribute('uv',new T.BufferAttribute(uv,2))
  geo.setAttribute('position',new T.BufferAttribute(p,3))
  geo.setIndex(new T.BufferAttribute(surfaces['face.index'],1))
  const base=paint(tones[profile.skin])
  const blood=base.clone().multiply(paint(0xff8584))
  const lips=base.clone().multiply(paint(female?(natural?0xf1b6bc:0xe8a7b3):0xe8bebc))
  const brows=paint(tints[profile.tint]).lerp(paint(0x372323),.78)
  const iris=paint(camellia?0x513433:[(female?0x625f49:0x865539),(female?0x51635c:0x645239),0x754630,0x5a392a][index])
  const rgb=new Float32Array(p.length),extra=new Float32Array(p.length)
  const centres=[V(),V()],samples=[0,0]
  for(let i=0;i<mask.length;i++)if(mask[i]&8){
    const side=+(p[i*3]>0)
    centres[side].add(V().fromArray(p,3*i));samples[side]++
  }
  for(let i=0;i<2;i++)centres[i].divideScalar(samples[i])
  for(let i=0;i<mask.length;i++){
    const x=p[i*3],a=Math.abs(x),y=p[i*3+1],z=-p[i*3+2]
    const bits=mask[i],occlusion=ao[i]/255,c=base.clone()
    const eye=centres[+(x>0)]
    const inner=a-Math.abs(eye.x)
    const front=smooth(.049,.086,z)
    const height=(female?.0165:.015)+(female?.0043:.0057)*bell(inner,.008,.014)-.32*Math.max(0,inner-.011)
    const arch=bell(y,height,female?.00267:.0041)*smooth(-.021,-.013,inner)*(1-smooth(.015,.025,inner))*front
    const orbit=bell(inner,0,.022)*bell(y,.003,.013)*front
    if(bits&16){
      p[i*3+1]-=female?.00226:.00118
      c.copy(iris)
      extra[i*3]=1
      extra[i*3+1]=(x-eye.x+(camellia?.00007:female?.00034:0)*Math.sign(x))/(camellia?.00694:natural?.00634:female?.00693:.00629)
      extra[i*3+2]=(y-eye.y-.00009)/(camellia?.00694:natural?.00634:female?.00693:.00629)
    }else{
      c.lerp(blood,(camellia?.071:female?.245:.121)*bell(a,.042,.019)*bell(y,-.031,.018)*front)
      c.lerp(blood,.164*bell(a,0,.017)*bell(y,-.042,.013)*front)
      if(bits&64)c.lerp(blood,.27)
      if(bits&32)c.multiplyScalar(.118)
      if(bits&1||bits&2){
        if(camellia)c.multiply(paint(bits&1?0xe5bebe:0xffdadd))
        else c.copy(lips).multiplyScalar(bits&1?.77:1.04)
        extra[i*3+1]=.82
      }
      const eyelid=bell(inner,.001,.021)*bell(y,.007,.0058)*front
      if(!camellia)c.multiplyScalar(1-.229*orbit-(female?.252:.064)*eyelid)
      if(!female)c.lerp(paint(0x342c32),.12*smooth(-.048,-.089,y)*front)
      if(bits&128)c.multiplyScalar(camellia?.33:female?.137:.208)
      if(!camellia)c.lerp(brows,clamp(arch*(female?1.13:1.61)))
      extra[3*i+2]=camellia?0:arch
      // Low views expose the nostril interior to the studio fill. Use the
      // local visibility bake on the bind shape so this stays attached
      // even as the nose profile moves.
      if(a<.019&&y<-.024&&y>-.058&&z>.083)
        extra[3*i]=-smooth(.019,.012,a)*smooth(-.024,-.036,y)*smooth(-.058,-.047,y)*
          smooth(.083,.101,z)*(1-smooth(.41,.763,occlusion))
    }
    if(!(bits&16)){
      c.multiplyScalar(camellia?.341+.659*occlusion**.79:.137+.863*occlusion**1.24)
      // The two independent GNM surfaces meet below the jaw. Fade the
      // separately baked occlusion to the same value along their overlap.
      c.lerp(base,smooth(.126,.143,-y))
    }
    c.toArray(rgb,3*i)
  }
  geo.setAttribute('color',new T.BufferAttribute(rgb,3))
  geo.setAttribute('cosmetics',new T.BufferAttribute(extra,3))
  geo.computeVertexNormals()
  const study={value:0},gaze=new T.Vector3(),material=skinMaterial(camellia,gaze,study)
  const face=new T.Mesh(geo,material)
  face.name='GNM · '+shape
  face.castShadow=face.receiveShadow=true;parent.add(face)
  const rim=new Model(),loops=[]
  const edges=[new Set(),new Set()],tri=surfaces['face.index']
  for(let i=0;i<tri.length;i+=3){
    const a=tri[i],b=tri[i+1],c=tri[i+2]
    if((mask[a]&mask[b]&mask[c]&128)||!((mask[a]|mask[b]|mask[c])&128))continue
    for(const k of [a,b,c])if(mask[k]&128)edges[+(p[3*k]>0)].add(k)
  }
  for(const side of [0,1]){
    const list=[...edges[side]].map(k=>V().fromArray(p,k*3))
    const center=list.reduce((a,b)=>a.add(b),V()).multiplyScalar(1/list.length)
    const phase=v=>Math.atan2(v.y-center.y,(v.x-center.x)*(side?1:-1))
    list.sort((a,b)=>phase(a)-phase(b))
    loops.push(list)
    for(let j=0;j<list.length;j++){
      const a=list[j].clone(),b=list[(j+1)%list.length].clone()
      const upper=a.y>center.y+.13*(Math.abs(a.x)-Math.abs(center.x))
      a.z-=.00063;b.z-=.00063
      const outer=smooth(.027,.046,Math.abs(a.x))
      const r=upper?(camellia?.00049+.00043*outer:female?.00075+.00062*outer:.00061):.000155
      rim.line(a.toArray(),b.toArray(),r,r,upper?0x211719:0x533331)
      if(upper&&camellia){
        for(let l=0;l<4;l++){
          const root=a.clone().lerp(b,l/4)
          const lift=.00235+.0015*outer+.00088*Math.sin(2.75*j+2.1*l)
          const dx=(side?1:-1)*(.00013+(.00237+.00098*Math.cos(2.9*j+3.23*l))*outer)
          if(Math.abs(root.x)<.021)continue
          const mid=V(.36*dx,.14*lift,-.00213).add(root)
          const tip=V(dx,lift,-.00355).add(root)
          rim.line(root.toArray(),mid.toArray(),.00014,.00012,0x3c2528,4)
          rim.line(mid.toArray(),tip.toArray(),.00012,.000021,0x462732,4)
        }
      }
      if(!upper&&camellia&&Math.abs(a.x)>.023&&Math.abs(a.x)<.045){
        const drift=(side?1:-1)*(.00048+.00049*outer+.00021*Math.cos(5.31*j))
        const root=a.clone().lerp(b,.32)
        const tip=V(drift,-.00072-.00057*outer-.00029*Math.sin(j*1.73),-.0016).add(root)
        rim.line(root.toArray(),tip.toArray(),.000087,.000019,0x6a4244,4)
      }
      if(upper&&female&&!camellia){
        const dx=(side?1:-1)*(.00024+.00315*outer)
        const tip=V(dx,.00143+.00161*outer,-.00185).add(a)
        rim.line(a.toArray(),tip.toArray(),.00031,.000039,0x211e21,5)
      }
    }
  }
  const liner=new T.Mesh(rim.build(),lashes)
  parent.add(liner)
  const {blink,refresh}=eyelids(geo,mask,loops,liner,timing(profile))
  const neckPose=fitCollar(geo,profile.model,shape,refresh)
  const form=bindForm(geo,headForm,'',refresh)
  let current='nativeIris'
  function reshape(next){
    form.apply(next)
    if(next.iris===current)return
    current=next.iris
    const color=irises[current]==null?iris:paint(irises[current])
    for(let i=0;i<mask.length;i++)if(mask[i]&16)color.toArray(rgb,3*i)
    geo.attributes.color.needsUpdate=true
  }
  reshape(profile)
  return {face,study,centres,neckPose,blink,gaze,reshape,dispose:()=>material.dispose()}
}

// Intersect each eye loop at the vertex abscissa. The upper eyelid travels
// farther than the lower one. The liner rides the same surface as the lid.
function eyelids(face,mask,loops,liner,seed){
  function limits(x){
    const loop=loops[+(x>0)]
    let bottom=1,top=-1
    for(let j=0;j<loop.length;j++){
      const a=loop[j],b=loop[(j+1)%loop.length]
      if((a.x-x)*(b.x-x)>0||Math.abs(a.x-b.x)<1e-9)continue
      const y=a.y+(x-a.x)*(b.y-a.y)/(b.x-a.x)
      bottom=Math.min(bottom,y);top=Math.max(top,y)
    }
    return [bottom,top]
  }
  const targets=[]
  for(const geometry of [face,liner.geometry]){
    const position=geometry.attributes.position,rest=position.array
    const changes=[]
    for(let i=0;i<rest.length;i+=3){
      const x=rest[i],y=rest[i+1],z=rest[i+2]
      const glass=geometry===face&&(mask[i/3]&16)
      if(glass){changes.push([i,0,.0039]);continue}
      if(y<-.022||y>.027||z>-.075)continue
      const [lo,hi]=limits(x)
      if(hi<=lo)continue
      const span=hi-lo
      const upper=y>(lo+hi)*.5
      const weight=geometry===face?1-smooth(.0002,.014,Math.max(0,y-hi,lo-y)):1
      if(!weight)continue
      const dy=span*(upper?-.798:.213)
      changes.push([i,dy*weight,-(upper?.00049:.00081)*weight])
    }
    targets.push({position,changes,open:rest.slice()})
  }
  let previous=0
  function pose(amount){
    if(previous===amount)return
    previous=amount
    for(const {position,changes,open} of targets){
      for(const [i,y,z] of changes){
        position.array[i+1]=open[i+1]+y*amount
        position.array[i+2]=open[i+2]+z*amount
      }
      position.clearUpdateRanges()
      position.needsUpdate=true
    }
  }
  // Sculpting or switching a pose in the middle of a blink must not
  // leave the shading of closed lids on the next open-eyed frame.
  function refresh(){
    const amount=previous
    pose(0)
    face.attributes.normal.clearUpdateRanges()
    try{face.computeVertexNormals()}finally{pose(amount)}
  }
  return {blink:time=>pose(blinkAt(time,seed)),refresh}
}

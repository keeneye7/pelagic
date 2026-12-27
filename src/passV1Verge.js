import * as T from 'three'
import {hash,rng,smooth,mix,sin,cos,TAU,noise,max,min,clamp} from './route.js'
import {point} from './descent.js'
import {shoulder} from './roadside.js'

// A variable-section verge fills the last two metres between the real DEM
// and the deck. All offsets are measured outwards from the asphalt lip.
const widths=[-.037,.022,.113,.237,.393,.604,.839,1.18,1.68,2.26,2.96,4.14]
const poolHeight=400.313

function sections(survey,r,sign){
  const s=r.s,g=survey.grade(s,sign)
  const rise=smooth(.46,5.56,g)
  const rain=noise(.217*s+11*sign)
  const wash=.61*noise(.048*s+94*sign)+.39*rain
  const drift=.171+.429*noise(s*.121+31*sign)+.124*noise(s*.461-17*sign)
  const height=rise*(.246+.715*wash)*(.394+.633*smooth(6.4,3.33,g))
  const steep=1.-smooth(1.,3.54,g)
  const inside=sign>0?smooth(679,711,s)*(1.-smooth(758,788,s)):0
  const verge=.226+.10*wash+.29*noise(.136*s+sign)-.28*inside
  const shingle=widths.map((w,i)=>{
    const t=smooth(.297,2.817,w)
    const back=smooth(2.1,4.14,w)
    const scatter=(hash((i+1)*17354+2*s+sign)-.5)
    const talus=smooth(.014,1.51,w)
    const grit=scatter*(.036+.318*rise)*talus
    const heightCut=(.084*(rain-.53)+.061*(wash-.48)+grit)*smooth(.018,.4,w)
    const earth=mix(-.044,height,t)+heightCut-mix(1.56,1.11,rise)*back
    const drop=-.041-.041*w-mix(.266,.046,inside)*w*w+heightCut
    let h=r.gallery?drop:mix(earth,drop,steep)
    if(inside&&s>741&&s<756){
      // a shallow, level meltwater depression below the banked road
      const arc=((s-748.08)/2.55)**2+((w-1.34)/1.139)**2
      const mixIn=smooth(.106,.46,w)*(1.-smooth(1.12,2.72,arc))
      const base=poolHeight+.143*(arc-.686)+.073*scatter
      h=mix(h,base-r.y-r.bank*(r.width+w),mixIn)
    }
    const plough=smooth(.012,.418,w+.022*scatter)*(1.-smooth(.571,1.953,w))
    const bank=r.gallery?0:(drift+scatter*.056)*plough
    return [sign*(r.width+w),h,w*.428,s*.419,bank,w,verge]
  })
  return shingle
}

export const bankGLSL=`
  float w=landInfo.y;
  float fresh=texture2D(map,vMapUv*.894).r;
  vec3 chips=texture2D(talus,vMapUv*1.096).rgb;
  vec3 grit=texture2D(talus,vMapUv.yx*4.367).rgb;
  vec3 sod=texture2D(meadow,pGeo.xz*.53).rgb;
  float ground=texture2D(meadow,vMapUv*vec2(.426,.179)).g;
  float high=smoothstep(102.,439.,pGeo.y);
  float grass=smoothstep(.00,.42,w-landInfo.z+ground*.81+chips.g*.59);
  vec2 q=vec2(pGeo.x-.382*pGeo.z,.57*pGeo.x+pGeo.z);
  vec2 dip=vec2(.039*pGeo.y,.86*pGeo.y);
  vec3 match=texture2D(talus,(q+dip*.34)*.278).rgb;
  vec3 bed=texture2D(crag,(q+dip)*.171).rgb;
  float fracture=smoothstep(.11,.349,.318*match.g+.57*bed.g+.87*ground);
  vec3 yellow=mix(vec3(.084,.112,.041),vec3(.231,.181,.082),high);
  vec3 field=mix(yellow*(.368+2.23*sod.g+1.72*ground),
    mix(match*.813,bed*vec3(.72,.801,.822),.38),fracture*.916);
  field*=clamp(.513+1.13*match.r+.77*bed.r+1.29*(ground-.077),.581,1.276);
  vec3 gravel=vec3(.393,.373,.341)*(.27+1.16*chips.r+.647*grit.g)*(.32+chips+1.26*grit);
  vec3 verge=mix(gravel,field,grass)*(.699+.308*smoothstep(.08,.31,w));
  vec3 granular=mix(match*.77,field,.455);
  verge=mix(verge,granular,smoothstep(.74,1.94,w));
  vec2 groundUV=(pGeo.xz-contactOrigin.xy)*contactOrigin.z;
  float footing=texture2D(contactMap,groundUV).r*(1.-smoothstep(122.,180.,length(vViewPosition)));
  verge*=1.-.41*footing;
  float spring=1.-smoothstep(1.74,4.36,distance(pGeo.xz,vec2(-213.91,-41.04)));
  float wet=1.-smoothstep(.027,.114,abs(pGeo.y-400.313));
  vec3 herb=mix(vec3(.147,.136,.049),vec3(.273,.218,.067),smoothstep(.07,.29,ground+chips.r*.39));
  verge=mix(verge,herb*(.6+match+2.6*sod.g),spring*smoothstep(.24,.681,w));
  verge*=1.-spring*.252*wet;
  float plough=smoothstep(.03,.437,w);
  float stain=1.-smoothstep(.03,.31,w+chips.g*.213);
  vec3 snowbank=vec3(.657,.747,.884)*(.487+.879*fresh+.739*grit.r);
  snowbank*=.679+.318*plough-.301*stain;
  snowbank=mix(snowbank,vec3(.266,.262,.242),.423*stain);
  diffuseColor.rgb*=mix(verge,snowbank,snow);
`

export const bankVertex=`
  transformed.y+=landInfo.x*snow;
  pGeo=transformed;
`

export const bankNormals=`
  vec3 facet=normalize(cross(dFdx(-vViewPosition),dFdy(-vViewPosition)));
  vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
  vec3 h=cross(dy,normal),v=cross(normal,dx);
  float area=dot(dx,h);
  float elevation=mix(.023*chips.r+.012*grit.g,.021*fresh,snow);
  vec3 grad=sign(area)*(h*dFdx(elevation)+v*dFdy(elevation))/max(.00001,abs(area));
  grad*=inversesqrt(1.+dot(grad,grad)*3.2);
  normal=normalize(mix(normal,facet,.38+.269*snow)-grad);
`

function scatterShape(grass){
  const random=rng(grass?73523:16337)
  const pos=[],color=[]
  const vertex=(x,y,z,light)=>{
    pos.push(x,y,z)
    color.push(light,light,light)
  }
  if(grass){
    for(let i=0;i<16;i++){
      const a=i*2.399,r=.422*Math.sqrt(i/16)
      const x=r*cos(a),z=r*sin(a),w=.017+random()*.025
      const d=.056+random()*.171,h=(.657+random()*.395)*(1.-.66*r)
      const tx=sin(a)*w,tz=cos(a)*w
      const tip=.782+random()*.736
      vertex(x-tx,-.153,z+tz,.313)
      vertex(x+tx,-.153,z-tz,.36)
      vertex(x+cos(a)*d+.109,h,z+sin(a)*d,tip)
    }
  }else{
    for(let i=0;i<2;i++){
      const a=i*2.399,r=.332*Math.sqrt(i/2)
      const x=r*cos(a),z=r*sin(a),w=.099+random()*.104
      const h=(.049+random()*.077)*(1.-r)
      const k=.749+random()*.384,top=[],base=[]
      for(let j=0;j<5;j++){
        const p=a+TAU*j/5,u=w*cos(p),v=w*.784*sin(p)
        base.push([x+u,-.063,z+v,.476*k])
        top.push([x+u*.63+.019,h*(.76+.4*random()),z+v*.63-.016,.917*k])
      }
      for(let j=0;j<5;j++){
        const n=(j+1)%5
        vertex(...base[j]);vertex(...top[j]);vertex(...base[n])
        vertex(...base[n]);vertex(...top[j]);vertex(...top[n])
        if(j>0&&j<4){vertex(...top[0]);vertex(...top[n]);vertex(...top[j])}
      }
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(color,3))
  geometry.computeVertexNormals()
  return geometry
}

export function vergePalette(maps,season){
  const material=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.968,vertexColors:true})
  material.onBeforeCompile=shader=>{
    shader.uniforms.snow=season
    shader.uniforms.solar={value:maps.solar}
    shader.vertexShader='uniform float snow;varying vec2 geo;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 origin=instanceMatrix[3].xyz;
      float vanish=smoothstep(41.,79.,distance(cameraPosition,origin));
      transformed*=1.-max(vanish,smoothstep(.0,.761,snow));
      transformed.y-=snow*.28;
      geo=(origin.xz*vec2(1.,-1.)+vec2(4000.,2000.))/vec2(10000.,16000.);
    `)
    shader.fragmentShader='uniform sampler2D solar;varying vec2 geo;\n'+shader.fragmentShader
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        reflectedLight.directDiffuse*=texture2D(solar,geo).r;
      `)
  }
  return {material,pebbles:scatterShape(false),tufts:scatterShape(true),pool:meltwater(maps,season)}
}

function scatter(sets,parent,path,sign,survey,store,parts){
  // Derive placements from the same section vertices. The deterministic
  // seed follows station, not camera motion, and does not change the ride.
  const random=rng(937188+path[0].s*37313+717*sign)
  const scratch=new T.Object3D(),tone=new T.Color()
  const tuft=[],stone=[]
  for(let i=0;i<path.length-1;i++){
    const r=path[i],next=path[i+1]
    if(r.gallery||next.gallery)continue
    const edge=shoulder(survey,r,sign)
    const covered=edge===2||edge===3||edge===4
    const high=smooth(63.,398.,r.y)
    const density=clamp(noise(.12*r.s+sign*77)+.41*noise(.44*r.s+sign*19)-.221)
    const count=1+Math.floor(density*7)
    for(let j=0;j<count;j++){
      const grass=j>=1
      const first=covered?6:grass?3:2
      const k=first+Math.floor(random()*(grass?9-first:7-first))
      const t=random(),a=random()
      const place=n=>{
        const from=parts[n][k],to=parts[n][k+1]
        return point(path[n],mix(from[0],to[0],a),mix(from[1],to[1],a))
      }
      const p=place(i),q=place(i+1)
      const size=grass?.071+.315*density*random():.083+.23*random()
      const warm=high*.72+.28*random()
      const light=.639+.561*random()
      scratch.position.set(mix(p[0],q[0],t),mix(p[1],q[1],t)-.005,mix(p[2],q[2],t))
      scratch.rotation.set(0,random()*TAU,(random()-.5)*.277)
      scratch.scale.set(size*1.422,size,size*.91)
      scratch.updateMatrix()
      if(grass)tone.setRGB(.119+.243*warm,.153+.119*warm,.044+.064*warm)
      else tone.setRGB(.242,.212,.18)
      tone.multiplyScalar(light)
      const list=grass?tuft:stone
      list.push(scratch.matrix.clone(),tone.clone())
    }
  }
  for(const [records,shape] of [[tuft,store.tufts],[stone,store.pebbles]]){
    if(!records.length)continue
    const mesh=new T.InstancedMesh(shape,store.material,records.length/2)
    for(let i=0;i<mesh.count;i++){
      mesh.setMatrixAt(i,records[2*i]);mesh.setColorAt(i,records[2*i+1])
    }
    mesh.name='Pass loose verge'
    mesh.receiveShadow=true
    mesh.computeBoundingSphere()
    const sphere=mesh.boundingSphere
    sets.push({mesh,sphere,range:(82+sphere.radius)**2,shadow:0})
    parent.add(mesh)
  }
}

export function banks(parent,path,mats,forest,strip){
  for(const sign of [-1,1]){
    const data=path.map(r=>sections(forest.survey,r,sign))
    const profile=widths.map((_,i)=>r=>data[r.s-path[0].s][i])
    strip(parent,path,sign<0?profile.reverse():profile,mats.bank)
    for(let j=0;j<path.length-1;j+=80){
      scatter(forest.sets,parent,path.slice(j,j+81),sign,forest.survey,mats.verge,data.slice(j,j+81))
    }
    if(sign===1&&path[0].s<=745&&path.at(-1).s>=751){
      const water=forest.survey.rows.slice(745,752)
      const profile=[.195,2.73].map(w=>r=>{
        const off=r.width+w,h=poolHeight-r.y-r.bank*off
        return [off,h,(r.s-748.08)/2.55,(w-1.34)/1.139]
      })
      strip(parent,water,profile,mats.verge.pool,false).name='Pass spring pool'
    }
  }
}

// The shallow pool is horizontal even as the road banks beside it.
// Fresnel reflection moves with the rider. Snow covers it in winter.
function meltwater(maps,season){
  return new T.ShaderMaterial({
    uniforms:{
      waterSkin:{value:maps.normal},bedMap:{value:maps.gravel},clouds:{value:maps.ice},
      crest:{value:null},clock:{value:0},snow:season
    },
    vertexShader:`
      varying vec2 basin;
      varying vec3 site;
      uniform float snow;
      void main(){
        site=position;
        site.y-=snow*.53;
        basin=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(site,1.);
      }
    `,
    fragmentShader:`
      varying vec2 basin;
      varying vec3 site;
      uniform sampler2D waterSkin,bedMap,clouds,crest;
      uniform float clock;
      void main(){
        float margin=dot(basin,basin);
        if(margin>1.13)discard;
        vec2 p=site.xz;
        vec2 wind=vec2(.014,-.047)*clock;
        vec2 ripple=texture2D(waterSkin,p*vec2(.148,.436)+wind).rg-.5;
        vec2 capillary=texture2D(waterSkin,p.yx*vec2(.862,.46)-wind*.76).rg-.5;
        vec3 n=normalize(vec3(.183*ripple.x+.086*capillary.x,1.,.236*ripple.y+.063*capillary.y));
        vec3 v=normalize(cameraPosition-site);
        vec3 sky=reflect(-v,n);
        float grazing=pow(1.-clamp(dot(n,v),.0,1.),3.588);
        float azimuth=atan(sky.z,sky.x)*.1591549431+.5;
        float slope=texture2D(crest,vec2(azimuth,.5)).r;
        float altitude=sky.y/max(.13,length(sky.xz));
        float clearSky=smoothstep(slope-.019,slope+.031,altitude);
        float cloud=smoothstep(.36,.511,texture2D(clouds,sky.xz*1.348+.517*sky.y).r);
        vec3 highlight=mix(vec3(.198,.342,.528),vec3(.849,.903,.973),cloud*.77);
        vec3 relief=texture2D(bedMap,vec2(azimuth*4.1,altitude*1.4)).rgb;
        vec3 image=mix(vec3(.089,.114,.113)*(.48+relief*2.11),highlight,clearSky);
        vec3 gravel=texture2D(bedMap,p*.882).rgb;
        float edge=smoothstep(.267,.719,margin+.71*(gravel.g-.14));
        vec3 bed=mix(vec3(.055,.071,.062),gravel*vec3(.741,.622,.346),edge);
        gl_FragColor=vec4(mix(bed,image,(.173+.84*grazing)*(1.-.79*edge)),1.);
      }
    `
  })
}

// The reflected skyline comes from the actual survey, seen from the pool.
// A 1D envelope suffices for a stream visible for only a few seconds.
export function poolSkyline(tiles,r){
  const centre=point(r,r.width+1.34),samples=512
  const skyline=new Uint8Array(samples)
  for(const tile of tiles){
    if(!tile.geometry.boundingSphere)tile.geometry.computeBoundingSphere()
    const b=tile.geometry.boundingSphere
    if(Math.hypot(b.center.x-centre[0],b.center.z-centre[2])>b.radius+3100)continue
    const {position:p,attributesLand:land}=tile.geometry.attributes
    for(let i=0;i<p.count;i++){
      const h=p.getY(i)-poolHeight
      if(h<.02)continue
      const x=p.getX(i)-centre[0],z=p.getZ(i)-centre[2]
      const d=Math.hypot(x,z)
      if(d<9.||d>3100.)continue
      const a=Math.floor((.5+Math.atan2(z,x)/TAU)*samples)
      const radius=min(9,1+Math.floor(89*clamp(land.getY(i)*.063,1.,12.)/d))
      const slope=min(255,Math.round(255*h/d))
      for(let j=-radius;j<=radius;j++){
        const k=(a+j+samples)%samples
        skyline[k]=max(skyline[k],slope)
      }
    }
  }
  const atlas=new T.DataTexture(skyline,samples,1,T.RedFormat)
  atlas.wrapS=T.RepeatWrapping
  atlas.magFilter=atlas.minFilter=T.LinearFilter
  atlas.needsUpdate=true
  return atlas
}

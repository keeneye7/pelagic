import * as T from 'three'
import {mergeVertices,mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {standMaterial,shadeCrowns} from './woodland.js'
import {passHamlets} from './cabins.js'
import {PassSurvey,cragMaterial,fragment,roadCuts,shelter} from './passRock.js'
import {V,Foliage,paint} from './models.js'
import {rng,sin,cos,noise,PI,TAU,floor,clamp,abs,max,min,smooth,hash} from './route.js'

// Atlas channels come from tools/fir.cpp. Different crowns share the same
// shader and alpha depth pass, including when their branches collect snow.
export function needles(map,season,weather=null,grass=false){
  const mat=new T.MeshStandardMaterial({map,vertexColors:true,roughness:1,side:T.DoubleSide,alphaTest:.335})
  mat.customProgramCacheKey=()=>grass?'alpine_grass':'fir'
  mat.onBeforeCompile=shader=>{
    shader.uniforms.snow=season
    shader.uniforms.weather={value:weather}
    shader.uniforms.useWeather={value:+!!weather}
    shader.vertexShader='varying float treeShade;uniform sampler2D weather;uniform float useWeather,snow;\n'+shader.vertexShader
      .replace('#include <uv_vertex>',`
        #include <uv_vertex>
        vec3 location=instanceMatrix[3].xyz;
        vec2 area=(location.xz*vec2(1.,-1.)+vec2(4000.,2000.))/vec2(10000.,16000.);
        treeShade=useWeather>.5?texture2D(weather,area).r:1.;
        if(vMapUv.x<.21)vMapUv.x+=.2*floor(fract(location.x*.7321+location.z*.2183)*4.);
      `)
    if(grass)shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n transformed.y*=1.-snow*.82;')
    shader.fragmentShader='uniform float snow;varying float treeShade;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        vec4 texel=texture2D(map,vMapUv);
        float sunlight=texel.r;
        vec3 pine=vec3(.067,.158,.091)*(.129+1.22*sunlight*sunlight);
        vec3 twig=vec3(.138,.082,.054)*(.46+.51*sunlight);
        vec3 leaves=mix(pine,twig,texel.b);
        vec3 drift=vec3(.74,.84,1.)*(.345+.89*sunlight);
        vec3 winter=mix(leaves*.55,drift,smoothstep(.081,.61,texel.g*1.16));
        vec3 blade=vec3(.537,.427,.182)*(.096+1.16*sunlight);
        diffuseColor*=vec4(${grass?'mix(blade,drift*.78,snow)':'mix(leaves,winter,snow)'},texel.a);
      `)
      .replace('#include <normal_fragment_maps>','normal=normalize(vNormal);')
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        reflectedLight.directDiffuse*=treeShade*.85;
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*.21;
      `)
  }
  return mat
}
const white=paint(0xffffff)
function slice(g,x,y,z,dx,dz,height,u,v,width,depth,tint,base=0){
  const shade=tint.clone().multiplyScalar(.51)
  const first=g.add(x-dx,y,z-dz,u,v,shade)
  g.add(x+dx,y,z+dz,u+width,v,shade)
  g.add(x-dx,y+height+base,z-dz,u,v+depth,tint)
  g.add(x+dx,y+height-base,z+dz,u+width,v+depth,tint)
  g.quad(first,first+1,first+2,first+3)
}
export function fir(close=false,pass=false){
  const g=new Foliage()
  for(let i=0;i<3;i++){
    const u=i*PI/3
    slice(g,0,0,0,cos(u)*.246,sin(u)*.246,1,.002,.003,.196,.994,white)
  }
  if(close){
    const roll=rng(518)
    const count=pass?75:42
    for(let i=0;i<count;i++){
      const k=(i+roll()*.6)/count,a=i*2.399
      const x=cos(a),z=sin(a)
      const span=(pass?.296:.249)*(.83+.27*roll())*(1-k)**.74
      const y=.13+.793*k+(pass?.023*sin(79*k):0)
      const c=white.clone().multiplyScalar((pass?.784:.7)+k*.29)
      slice(g,x*span*.41,y-span*.45,z*span*.41,x*span*.57,z*span*.57,span,.801,.513,.198,.483,c,span*(.29-k*.25))
      if(pass&&i%3===0){
        // Laterals intercept light between the main branch layers.
        slice(g,x*span*.66,y-.43*span,z*span*.66,(x-z)*span*.32,(z+x)*span*.32,
          span*.69,.801,.513,.198,.483,c,.061*span)
      }
    }
  }
  const geo=g.build(false),pos=geo.attributes.position,n=geo.attributes.normal
  for(let i=0;i<n.count;i++){
    const v=V(pos.getX(i),.105+.084*pos.getY(i),pos.getZ(i)).normalize()
    n.setXYZ(i,v.x,v.y,v.z)
  }
  return geo
}
function straw(){
  const g=new Foliage()
  for(let i=0;i<3;i++){
    const a=i*PI/3
    slice(g,0,0,0,.57*cos(a),.57*sin(a),1,.802,.006,.196,.483,white)
    slice(g,.55*cos(a*2),-.034,.55*sin(a*2),.426*sin(a),.427*cos(a),.736,.802,.006,.196,.483,white)
  }
  return g.build(true)
}
export function rocks(seed=0,detail=2){
  const raw=new T.IcosahedronGeometry(1,detail)
  raw.deleteAttribute('normal')
  raw.deleteAttribute('uv')
  const geometry=mergeVertices(raw,1e-4)
  const a=geometry.attributes.position
  for(let i=0;i<a.count;i++){
    let x=a.getX(i),y=a.getY(i),z=a.getZ(i)
    const r=.975+.105*sin(x*4+z*4-y*5+seed)+.081*sin(x*6+y*5+z*2-seed*.91)
    y*=r
    x=x*r+.22*y;z=z*r-.13*y
    if(y>.37)y=.37+(y-.37)*.76+.06*x
    x=clamp(x,-.96,.91);z=clamp(z,-.91,.96)
    a.setXYZ(i,x,y,z)
  }
  geometry.computeVertexNormals()
  return geometry
}
// Dwarf shrubs have a broad habit below the tall conifers. Reuse the
// branch/detail portion of the generated tree atlas for the snow pass.
function shrub(){
  const g=new Foliage(),random=rng(671)
  for(let i=0;i<14;i++){
    const angle=i*2.39996,x=cos(angle),z=sin(angle)
    const radius=.49*Math.sqrt(i/14),span=.23+.124*random()
    const height=.903+.247*random()-.74*radius
    slice(g,x*radius,-.056,z*radius,z*span,-x*span,height,.802,.514,.196,.481,white,span*.16)
  }
  return g.build(true)
}

function debris(){
  const pieces=[]
  const random=rng(106)
  for(let i=0;i<6;i++){
    const a=i*2.39996,r=.91*Math.sqrt(i/6),w=(.268+random()*.276)*(1.-r*.78)
    const piece=fragment(i+31,1)
    piece.scale(w,w*(.51+random()*.68),w*(.59+random()*.55))
    piece.rotateY(random()*TAU)
    piece.translate(r*cos(a),.047,r*sin(a))
    pieces.push(piece)
  }
  return mergeGeometries(pieces)
}

export class Forest{
  constructor(tiles,root,art,season,route){
    this.sets=[]
    shelter(tiles)
    const survey=this.survey=new PassSurvey(tiles,route)
    this.villages=passHamlets(tiles,root,season,route)
    const firMat=needles(art.fir,season,art.solar)
    const crown=standMaterial(needles(art.fir,season,art.solar))
    const stone=cragMaterial(art,season)
    roadCuts(survey,stone,root,this.sets)
    const shapes={
      trees:[fir(),crown,1690,0,510],
      near:[fir(true,true),crown,392,110,144],
      shrub:[shrub(),firMat,241,72,110],
      outcrop:[fragment(217,3),stone,506,101,132],
      scree:[fragment(451,2),stone,288,79,126],
      debris:[debris(),stone,81,37,72],
      tuft:[straw(),needles(art.fir,season,art.solar,true),137,0,84]
    }
    const groups=new Map(),rand=rng(9271)
    const plant=(kind,x,y,z,w,h,d,tone,tilt=0,warmth=0,yaw=rand()*TAU,sx=0,sz=0)=>{
      if(this.villages.overlap(x,z,Math.min(w*.32,5.2)))return
      const len=shapes[kind][4]
      const key=kind+floor(x/len)+':'+floor(z/len)
      if(!groups.has(key))groups.set(key,{kind,records:[]})
      groups.get(key).records.push([x,y,z,w,h,d,tone,tilt,yaw,warmth,0,0,sx,sz])
    }
    for(const mesh of tiles){
      const {position:pos,normal:n,attributesLand:dist}=mesh.geometry.attributes
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
        const d=dist.getY(i),ny=n.getY(i)
        if(d<3||abs(y+191.41)<.21||ny<.398)continue
        let room=d<17?survey.room(x,z):d-5.93
        if(d<19){
          const row=survey.nearest(x,z)
          if(row&&!row.gallery&&(route.roadside[max(row.s-12,0)]||route.roadside[min(row.s+12,route.length)]))room-=2.15
        }
        if(room<1.58)continue
        const sx=clamp(-n.getX(i)/ny,-.95,.95)
        const sz=clamp(-n.getZ(i)/ny,-.95,.95)
        const meadow=.67*noise(.019*x+.012*z)+.33*noise(.052*z-.036*x+10)
        const grove=noise(x*.0061+noise(z*.0093)*4.3)+.68*noise(.026*z+noise(.042*x))
        const high=smooth(73,408,y)
        const line=116+meadow*112+61*noise(z*.016+.0133*x,747)
        const trees=smooth(.329,.866,grove)*smooth(line,line-128,y)*smooth(.54,.881,ny)
        const area=d<15?4:d<69?16:d<240?64:134
        if(d>=8&&(d<220||y<116)&&rand()<min(.861,.033*area)*trees){
          const height=min((room-.975)*1.996,(6.1+6.9*meadow+rand()*9.2)*(1.-.43*smooth(0,line,y)))
          const w=height*(.68+.699*rand())
          const pick=Math.floor(37*x+71*z)
          const seed=hash(pick)
          const depth=w*(.826+.274*seed)
          plant(d<32?'near':'trees',x,y-.083*height,z,w,height,depth,.747+rand()*.629,(rand()-.5)*.132,rand()*.343)
          // Small trees establish around a parent crown. Keep them on
          // the same local tangent plane and out of the surveyed road.
          if(seed<.493&&d>19&&d<173){
            for(let q=0;q<(seed<.173?2:1);q++){
              const a=TAU*hash(pick+63+q),radius=height*(.193+.178*hash(pick+42+q))
              const dx=cos(a)*radius,dz=sin(a)*radius
              const h=height*(.191+.474*hash(pick+31+q))
              const ratio=.924+.393*hash(pick+17+q)
              if(room-radius<h*.72+1.)continue
              plant('trees',x+dx,y+dx*sx+dz*sz-.142*h,z+dz,h*ratio,h,h*.89,1.02+seed,
                .109*(seed-.34),.1,a)
            }
          }
          continue
        }
        if(d>228)continue
        const sediment=.64*noise(x*.071+z*.084,99)+.36*noise(x*.343-z*.161,121)
        const rubble=clamp(.59*smooth(.94,.52,ny)+.62*sediment+.216*high,0,1.29)
        // The rocky summit has extensive aprons of small angular fragments.
        // The lower valley instead gains mixed scrub on its exposed banks.
        if(rand()<(d<98?.413:.137)*rubble){
          const scale=min((room-1.52)*.436,(.14+rand()**2.26*(.712+5.1*rubble))*(d>14?1.13:.726))
          if(scale>.094){
            const w=scale*(.731+rand()*.398)
            const h=scale*(.54+rand()*.735)
            const roll=(rand()-.5)*.386
            const yaw=.229*sin(x*.037+z*.015)+rand()*.691
            const buried=smooth(20.,88.,d)
            const tone=(.556+rand()*.38)*(.387+.667*dist.getZ(i))*(.44+.563*dist.getX(i))*(1.-.41*buried)
            plant(scale>1.45?'outcrop':'scree',x,y-(.452+.301*buried+.367*(1.-ny))*h,z,w,h,scale,tone,roll,rand()*.127,yaw)
          }
        }
        if(d<26&&ny>.51&&sediment>.246&&rand()<.378+.351*high){
          const r=min((room-1.558)*.614,.294+rand()**1.741*1.35)
          if(r>.089)plant('debris',x,y-.081*r,z,r,.727*r,r,.456+rand()*.479,(rand()-.5)*.29,0,rand()*TAU,sx,sz)
        }
        const verge=1.-smooth(5.,13.,d)
        const thicket=(smooth(.247,.816,sediment+.238*meadow)+.587*verge)*smooth(286.,116.,y)
        if(d<80&&ny>.535&&rand()<thicket*(d<23?.864:.423)){
          const scale=min((room-1.01)*.763,.852+rand()**1.37*2.146)
          plant('shrub',x,y-.114*scale,z,scale*1.324,scale*.912,scale,1.44+rand()*.939,(rand()-.5)*.21,.523+.652*rand(),rand()*TAU,sx*.71,sz*.71)
        }
        if(d<24&&ny>.53){
          const patch=.61*meadow+.22*sediment+.17*rand()
          const h=min((room-.843)*.415,(.28+rand()**1.633*.693)*(.351+.926*patch))
          if(patch>.174&&h>.126){
            plant('tuft',x,y-.122*h-.057,z,h*2.14,h,h*1.946,.468+rand()*.682,(rand()-.5)*.137,-.559+.832*high,rand()*TAU,sx,sz)
          }
        }
      }
    }
    shadeCrowns(groups)
    const o=new T.Object3D(),tone=new T.Color()
    for(const {kind,records} of groups.values()){
      const [geo,mat,range,shadow]=shapes[kind]
      const mesh=new T.InstancedMesh(geo,mat,records.length)
      let idx=0
      for(const [x,y,z,w,h,d,c,tilt,yaw,f,shade,cover,sx,sz] of records){
        o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,yaw,tilt,'YXZ');o.updateMatrix()
        // Foliage roots follow the local DEM tangent, shoots stay upright.
        const a=o.matrix.elements
        a[1]+=a[0]*sx+a[2]*sz
        a[9]+=a[8]*sx+a[10]*sz
        mesh.setMatrixAt(idx,o.matrix)
        mesh.setColorAt(idx,mat===crown?tone.setRGB(c,shade,cover):tone.setRGB(c*(1.+f*.64),c*(1.+f*.077),c*(1.-f*.351)))
        idx++
      }
      mesh.computeBoundingSphere()
      const sphere=mesh.boundingSphere
      mesh.name='Pass '+kind
      mesh.receiveShadow=kind!=='trees'
      this.sets.push({mesh,sphere,range:(range+sphere.radius)**2,shadow:shadow?(shadow+sphere.radius)**2:0})
      root.add(mesh)
    }
  }
  update(cam){
    for(const {mesh,sphere,range,shadow} of this.sets){
      const d=cam.position.distanceToSquared(sphere.center)
      mesh.visible=d<range
      mesh.castShadow=d<shadow
    }
  }
}

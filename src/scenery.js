import {plantBatch} from './plantWindow.js'
import {landscapeDetail} from './visibility.js'
import {roadside,galvanized,exposedEdge} from './roadEdge.js'
import {viaduct,bridgeMaterials} from './viaduct.js'
import {villageModels,village} from './lookout.js'
import {botany,vegetation} from './grove.js'
import {coastX,haze} from './tropic.js'
import * as T from 'three'
import {sin,cos,PI,TAU,abs,mod,rng,noise,min,max,floor} from './route.js'
import {Model,paint,V} from './models.js'
const white=0xffffff
function beacon(){
  const m=new Model()
  m.cyl([0,-4.86,0],4.137,5.983,10.563,0x7c756a,21)
  m.cyl([0,.287,0],4.251,4.199,.556,0xded8c3,21)
  m.cyl([0,1.13,0],3.015,3.327,1.173,0xadbbbd,21)
  for(let i=0;i<4;i++)m.cyl([0,1.86+3.72*i,0],2.67-i*.29,2.96-i*.29,3.72,i===2?0xd74d35:0xfbf6e4,22)
  m.cyl([0,15,0],2.53,2.1,.54,0x263244,24)
  m.cyl([0,16.7,0],1.28,1.28,2.9,0xffd48a,16);m.cyl([0,18.8,0],.15,2.12,1.75,0xb83827,21)
  for(let i=0;i<16;i++){
    const a=TAU*i/16
    m.cyl([cos(a)*2.4,15.78,sin(a)*2.4],.04,.04,1.16,0x344858,4)
    if(i%2===0)m.cyl([cos(a)*1.32,16.7,sin(a)*1.32],.096,.096,2.9,0x334758,5)
  }
  m.put(new T.TorusGeometry(2.4,.068,5,24),0x344858,[0,16.29,0],[PI*.5,0,0])
  for(let i=0;i<4;i++)m.box([0,2.3+3.6*i,2.87-.29*i],[.65,1.37,.23],0x203040)
  m.cyl([0,20.324,0],.039,.089,1.583,0xe7c984,8)
  m.box([0,1.91,-2.866],[1.229,2.768,.181],0x9b4f32)
  m.box([0,3.449,-2.976],[1.75,.19,.926],0xfff1d9)
  return m.build()
}
function yacht(){
  const m=new Model()
  m.ball([0,.193,0],[5.18,1.241,1.452],0xf7f7f3)
  m.ball([0,.365,0],[5.29,.318,1.477],0x21465a)
  m.box([-.61,1.179,0],[4.61,.519,1.79],0x366279)
  m.box([-.61,1.481,0],[4.794,.144,1.967],0xfff6e6)
  m.cyl([0,6,0],.053,.081,12.611,0xbfbbb2,6)
  for(let i=0;i<2;i++){
    const t=i?1:-1,v=new T.BufferGeometry()
    const pos=[],uv=[],index=[]
    for(let q=0;q<=8;q++){
      const h=q/8
      for(let c=0;c<=6;c++){
        const u=c/6,bulge=.539*sin(u*PI)*(1-h)
        pos.push((.155+4.483*u*(1-.956*h))*t,1.744+h*(i?9.911:8.153),bulge+.749*t*u*(1-h))
        uv.push(u,h)
        if(c&&q){
          const k=q*7+c
          index.push(k-8,k-7,k,k,k-1,k-8)
        }
      }
    }
    v.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    v.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    v.setIndex(index);v.computeVertexNormals()
    m.put(v,i?0xfff7de:0xf5f3f1,[0,0,0])
    m.line([t*.25,1.688,0],[t*4.666,1.688,t*.747],.041,.064,0xb08b5e)
    m.line([0,12.135,0],[t*4.875,.915,0],.029,.027,0xa2acb3)
  }
  return m.build()
}
function aerostat(teal=false){
  const m=new Model()
  for(let j=0;j<22;j++){
    const a=j*TAU/22, r=j%2===0?(teal?0x219fa2:0xd9492d):(teal?0xfff6d9:0xffc768)
    const g=new T.SphereGeometry(1,3,11,a,TAU/22+.007)
    const p=g.attributes.position
    for(let i=0;i<p.count;i++){
      let y=p.getY(i),k=(4.02+1.59*y)*(i%4===0||i%4===3?.969:1.03)
      p.setXYZ(i,p.getX(i)*k,9+5*y,p.getZ(i)*k)
    }
    g.computeVertexNormals();m.put(g,r,[0,0,0])
  }
  m.box([0,.5,0],[1.45,1.1,1.45],0x84583a)
  m.cyl([0,4.115,0],1.687,.745,1.941,0x733d29,16)
  m.box([0,1.063,0],[1.521,.125,1.521],0x452d21)
  for(let i of [-1,1])for(let j of [-1,1])m.line([i*.69,1,j*.69],[i*.82,5,j*.82],.046,.06,0x563424,4)
  return m.build()
}

// Weathered basalt on the inside edges of mountain bends.
function basalt(art){
  const material=new T.MeshStandardMaterial({
    map:art.basalt.diffuse,normalMap:art.basalt.normal,vertexColors:true,
    normalScale:new T.Vector2(.842,.842),roughness:.937
  })
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{moss:{value:art.grass},cover:{value:art.groves}})
    shader.vertexShader='varying vec3 stonePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      stonePoint=(instanceMatrix*vec4(position,1.)).xyz;
    `)
    shader.fragmentShader='varying vec3 stonePoint;uniform sampler2D moss,cover;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        #include <map_fragment>
        vec3 n=inverseTransformDirection(normalize(vNormal),viewMatrix);
        vec2 st=stonePoint.xz*.41+vec2(.11,.26)*stonePoint.y;
        float cracks=texture2D(cover,st*.086).g;
        float grass=texture2D(moss,st*.716).g;
        vec3 fern=vec3(.147,.184,.076)*(.33+grass*2.36);
        float soil=smoothstep(.832,1.564,n.y+cracks*.58+grass*.73);
        diffuseColor.rgb*=mix(vec3(1.33,1.31,1.57),4.16*fern,.717*soil);
      `)
      .replace('#include <fog_fragment>',haze)
  }
  return material
}

function drifting(boat,light,surf){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide})
  mat.customProgramCacheKey=()=>boat?'rigging':'balloon'
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{clock:light.now,surge:surf})
    shader.vertexShader='uniform float clock,surge;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 center=(modelMatrix*instanceMatrix[3]).xyz;
        float phase=instanceMatrix[3].x*.253+instanceMatrix[3].z*.079;
        ${boat?`
          float reach=1.-smoothstep(233.,305.,distance(cameraPosition,center));
          transformed.z+=.036*sin(clock*.858+phase)*position.y;
          transformed.y+=.126*sin(clock*1.781+phase)+.034*cos(clock*1.21+phase)*position.x;
          transformed.y+=surge*(1.34*reach-1.32)/length(instanceMatrix[1].xyz);
        `:`
          transformed.x+=1.962*sin(clock*.115+phase);
          transformed.y+=1.238*cos(clock*.13+phase);
        `}
      `)
    shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',haze)
  }
  return mat
}

function outcrops(path,surface,put,rand){
  for(let j=0;j<path.length-1;j++){
    const r=path[j]
    if(r.presence<.99||r.water>.01||r.town>.327)continue
    const exposed=r.bluff>.35||r.softness<.846
    if(exposed&&j%6===0){
      const w=1.682+rand()*3.879
      const d=-(r.width+max(1.74*w*Math.hypot(1,r.dx),8.64+rand()*17.28)),h=surface(r,d)
      if(h>.3){
        put('stone2',coastX(r,d),h-.61*w,-j,w,w*(.868+rand()*.64),w*1.512,r.yaw+rand()*.8,.716+rand()*.371)
        surface.shade(r,d,1.53*w,.538)
      }
    }
    if(r.softness<.98)continue
    if(r.trail<.27&&r.high<.7&&abs(r.curvature)>.024&&r.s%9===0){
      const d=(r.curvature>0?-1:1)*(r.width+.467)
      const h=surface(r,d)
      if(h>.47&&exposedEdge(r,d>0?1:-1)<.01)put('post',coastX(r,d),h,-j,1,1,1,r.yaw)
    }
    if(r.trail>.9&&r.s%43===0&&abs(r.curvature)>.019){
      const d=(r.curvature>0?-1:1)*(r.width+.464)
      put('flag',coastX(r,d),surface(r,d),-j,1,.795,1,r.yaw)
    }
    const band=noise(r.s*.0336+519)
    if(rand()>.089+.175*band+.164*r.bluff+.121*r.trail)continue
    const side=rand()<.74||exposed?-1:1
    const size=.219+rand()**1.56*(.674+1.02*r.bluff+.931*band)
    const offset=side*(r.width+size*1.74*Math.hypot(1,r.dx)+rand()*2.221+.321)
    const h=surface(r,offset)
    if(h<.12)continue
    const x=coastX(r,offset),yaw=r.yaw+(rand()-.5)*.545
    const high=size*(.496+rand()*(side<0?1.119:.48))
    put('stone'+floor(rand()*2),x,h-.263*high,-j,size,high,size*1.32,yaw,.792+rand()*.412)
    surface.shade(r,offset,size*1.658,.466)
    if(size>1.02){
      const foot=offset*.905
      put('stone0',coastX(r,foot),surface(r,foot)-size*.122,
        -j+.62,size*.683,size*.443,size*.738,yaw+.87,.873)
    }
  }
}

function offshore(path,surface,put,rand){
  for(let j=0;j<path.length-1;j++){
    const r=path[j],s=r.s
    if(r.air>.836){
      const station=mod(s-17488,2069)
      if(station===0||station===64||station===147){
        const side=station===64?-1:1
        const offset=side*(26+rand()*13)
        const scale=station===147?1.417:1.024
        const y=max(surface(r,offset)+24,r.y-16+rand()*11)
        put(station===64?'aqua':'balloon',r.x+offset,y,-j,scale,scale,scale,rand()*TAU)
      }
      continue
    }
    if(r.air>.01||r.trail>.2)continue
    if(r.surf>.942&&mod(s-11119,2713)===0){
      const x=r.x-68
      put('light',x,1.284,-j,1.11,1.11,1.11,.43)
      for(let i=0;i<13;i++){
        const a=TAU*i/13,w=3.1+rand()*2.18,u=rand()*5+3
        put('stone2',x+u*cos(a),-1.589,-j+u*sin(a),w,2.3+rand()*1.86,w*1.43,rand()*TAU,.9)
      }
    }
    if(r.y>1.31&&r.y<102&&r.town<.29&&mod(s-10549,8203)===0){
      const d=-r.width-13.11
      put('light',coastX(r,d),surface(r,d)-.415,-j,1,1,1,r.yaw+.63)
    }
    if(r.y>158||r.surf>.01&&r.surf<.97||mod(s-173,317)!==0)continue
    const surf=r.surf>.97
    const off=surf?-57-rand()*6:max(68,1.43*r.y)+rand()*89
    if(surface(r,off)>-2.1)continue
    const x=coastX(r,off),count=surf?1:1+floor(rand()*3)
    for(let k=0;k<count;k++){
      const h=.91+rand()*.66
      if(surface(r,off+k*17)>-.88)continue
      put('boat',x+k*(16+rand()*12),-.23,-j+(rand()-.5)*46,h,h,h,(rand()-.5)*2.15,.95+rand()*.23)
    }
  }
}

export class Garden {
  constructor(scene,art,light){
    this.scene=scene;this.prototypes={}
    const solid=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.84})
    const cliff=basalt(art)
    this.surf={value:0}
    const register=(name,g,mat=null,cast=true,range=820)=>{
      g.userData.shared=true
      this.prototypes[name]={g,mat:mat??solid,cast,range}
    }
    this.bridges=bridgeMaterials(art,light)
    this.galvanized=galvanized(art)
    this.leaf=botany(register,art,light)
    art.flora.levels?.forEach((levels,i)=>{this.prototypes['stem'+i].levels=levels})
    art.flora.leaves?.forEach((levels,i)=>{this.prototypes['leaf'+i].levels=levels})
    for(let i=0;i<3;i++){
      register('stone'+i,art.basalt.stones[i],cliff,true,i===2?680:288)
      this.prototypes['stone'+i].levels=art.basalt.levels?.[i]
    }
    villageModels(register,art,light)
    const sky=drifting(false,light,this.surf)
    register('light',beacon())
    register('boat',yacht(),drifting(true,light,this.surf),false,913)
    register('balloon',aerostat(),sky,false,1056)
    register('aqua',aerostat(true),sky,false,1056)
    const m=new Model()
    m.box([0,.39,0],[.113,.95,.126],0xe6e4d5)
    m.box([0,.721,0],[.116,.17,.13],0x233442)
    m.box([0,.723,.069],[.075,.086,.018],0xe59225)
    register('post',m.build())
    const r=new Model()
    r.cyl([0,.5,0],.052,.064,1.31,0xab8266,7)
    r.box([0,.96,0],[.32,.23,.045],0xea6940)
    register('flag',r.build())
  }
  populate(chunk,start,length,route,path,sea,surface){
    const batches={},rand=rng((start+route.seed*521)*8191+60649)
    const matrix=new T.Matrix4(),q=new T.Quaternion()
    const put=(key,x,y,z,w,h,d,a=0,tint=1,lean=0)=>{
      q.setFromEuler(new T.Euler(0,a,lean))
      matrix.compose(V(x,y,z),q,V(w,h,d))
      ;(batches[key]??=[]).push([matrix.clone(),paint(white).multiplyScalar(tint)])
    }
    if(!sea){
      village(path,surface,put,rand)
      vegetation(chunk,path,route,this.leaf,put,surface)
      viaduct(chunk,path,this.bridges)
      roadside(chunk,path,this.galvanized)
      outcrops(path,surface,put,rand)
    }
    offshore(path,surface,put,rand)
    const group=(key,list)=>{
      const {g,mat,cast,range,levels}=this.prototypes[key]
      const inst=new T.InstancedMesh(g,mat,list.length)
      list.forEach(([transform,color],i)=>{inst.setMatrixAt(i,transform);inst.setColorAt(i,color)})
      inst.castShadow=cast;inst.receiveShadow=true
      if(levels)inst.userData.lod=landscapeDetail(inst,levels,list)
      if(/^(?:stem|broad|leaf|crown|palm|flax)/.test(key))
        inst.userData.plants=plantBatch(inst,list,key.startsWith('leaf'))
      inst.userData.range=range
      chunk.add(inst)
    }
    for(const [key,list] of Object.entries(batches)){
      // A trunk beside the rider should not force all trunks in the
      // next bend to use their closest level.
      if(!key.startsWith('stem')||list.length<6){group(key,list);continue}
      const runs=[[],[],[]]
      for(const pair of list){
        const z=-pair[0].elements[14]
        runs[Math.min(2,Math.max(0,Math.floor(3*z/length)))].push(pair)
      }
      for(const part of runs)if(part.length)group(key,part)
    }
  }
  update(time,s,base,route){
    this.surf.value=route.sample(s,false).surf
  }
}

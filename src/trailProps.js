import * as T from 'three'
import {V,paint,Model,Foliage} from './models.js'
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js'
import {fir,needles,rocks} from './forest.js'
import {crossSection,trailSample} from './trailField.js'
import {sin,cos,PI,TAU,hash,noise,smooth,clamp,mix,abs,max,min,floor,rng,mod} from './route.js'

const steel=0x525b61, white=0xf1f4ef, orange=0xf2300d,teal=0x138cad
const broad=0x684329,amber=0xc6894b,dark=0x151f2a

function chalet(){
  const m=new Model()
  // Stepped stonework below the lodge, slatted deck and timber shutters.
  m.box([0,-1.1,0],[8.9,5.06,6.11],0x848380)
  m.box([0,2.79,0],[8.51,3.82,5.97],0x935932)
  m.box([0,.9,0],[9.44,.26,7.03],broad)
  for(let side of [-1,1]){
    m.box([0,5.48,side*1.92],[10,.35,4.47],0x3c4449,[side*.438,0,0])
    for(let j=0;j<9;j++){
      m.box([0,4.57+j*.18,0],[8.51,.199,6.*(1-j/9)],j%2?broad:0x815231)
    }
    for(let k=-2;k<=2;k++){
      m.box([1.65*k,2.79,side*3.016],[1.14,1.64,.081],0x0c2b37)
      m.box([1.65*k,2.79,side*3.086],[.071,1.64,.076],amber)
      m.box([1.65*k,2.57,side*3.086],[1.2,.062,.076],amber)
      m.box([1.65*k,1.886,side*3.06],[1.36,.116,.18],white)
    }
    for(const dz of [-1.4,0,1.4]){
      m.box([side*4.28,2.65,dz],[.103,1.51,1.01],0x1b3039)
      m.box([side*4.34,2.65,dz],[.11,.083,1.02],amber)
    }
    m.box([side*4.16,2.7,side*2.98],[.264,4.1,.21],broad)
  }
  m.box([2.96,5.84,-1.61],[.79,3.54,.79],0xa89d91)
  m.box([2.96,7.61,-1.61],[1.182,.127,1.11],dark)
  return m.build()
}

function gondola(){
  const m=new Model()
  m.box([0,-2.236,0],[2.06,.69,1.96],orange)
  m.box([0,-1.569,0],[2.05,.968,1.97],0x173b4b)
  m.box([0,-1.05,0],[2.109,.156,2.013],dark)
  m.box([0,-2.596,0],[1.728,.147,1.72],dark)
  for(const side of [-1,1]){
    for(const dx of [-.97,0,.97])m.box([dx,-1.574,side*.99],[.086,1.01,.097],steel)
    for(const dz of [-.93,0,.93])m.box([side*1.018,-1.574,dz],[.093,1.07,.086],steel)
    m.box([side*1.037,-2.313,0],[.055,.105,1.82],white)
  }
  m.box([0,-.63,0],[.114,.871,.138],steel)
  m.box([0,-.121,0],[.916,.126,.164],steel)
  for(const x of [-.373,.373])m.cyl([x,-.054,0],.093,.093,.244,dark,7,[PI*.5,0,0])
  return m.build()
}

function frame(){
  const m=new Model()
  for(let side of [-1,1]){
    const d=2.91*side
    m.box([d,1.78,0],[.22,5.93,.27],dark)
    m.box([d,1.02,0],[.36,2.06,.42],orange)
    m.box([d,2.32,0],[.257,.199,.29],white)
    m.box([d,2.67,0],[.257,.136,.29],white)
    m.line([d,3.476,0],[d*.637,4.68,0],.076,.076,steel)
  }
  m.box([0,4.68,0],[6.016,.34,.21],dark)
  m.box([0,4.53,0],[5.91,.09,.237],orange)
  for(let j=-2;j<=2;j++)
    m.box([j*.207,4.687,.119],[.103,.219,.018],white,[0,0,-.373])
  return m.build()
}

function pennant(left){
  const m=new Model(),tint=left?orange:teal
  m.cyl([0,.89,0],.024,.036,2.76,0xa2a4ab,7)
  m.cyl([0,.11,0],.072,.099,.76,tint,9)
  m.cyl([0,2.274,0],.043,.044,.081,dark,8)
  const sign=left?-1:1
  m.cyl([sign*.67,.91,0],.021,.029,2.69,tint,7)
  m.box([sign*.339,1.82,0],[.66,.723,.054],tint)
  for(let i=0;i<2;i++)m.box([sign*(.248+i*.18),1.79,0],[.079,.351,.061],white,[0,0,-.276])
  return m.build()
}

function grass(seed){
  const m=new Foliage(),random=rng(seed)
  const darker=paint(0x28341a),mid=paint(0x828b41)
  const colors=[0xf9f4e1,0xf5a333,0xe7c056,0xac84e2]
  for(let j=0;j<46;j++){
    const angle=random()*TAU,k=.41*Math.sqrt(random())
    const x=k*cos(angle),z=k*sin(angle)
    const dx=.018*cos(angle+1.57),dz=.018*sin(angle+1.57)
    const y=.25+random()*.69-k*.42
    const tx=x+cos(angle)*.231,tz=z+sin(angle)*.231
    const a=m.add(x-dx,-.145,z-dz,0,0,darker)
    m.add(x+dx,-.145,z+dz,1,0,darker)
    m.add(tx,y,tz,.5,1,mid.clone().multiplyScalar(.8+.52*random()))
    m.ix.push(a,a+1,a+2)
    if(seed>30&&j%5===0){
      const bloom=paint(colors[seed%4])
      const i=m.add(tx-.062,y,tz,0,0,bloom)
      m.add(tx,y+.061,tz+.046,.5,0,bloom)
      m.add(tx+.062,y,tz,1,.5,bloom)
      m.add(tx,y-.038,tz-.053,.5,1,bloom)
      m.ix.push(i,i+1,i+2,i,i+2,i+3)
    }
  }
  return m.build(true)
}

function colourMaterial(season,scatter=false,blade=false){
  const mat=new T.MeshStandardMaterial({vertexColors:!scatter,roughness:.81,side:T.DoubleSide})
  mat.customProgramCacheKey=()=>blade?'freeride-grass':scatter?'freeride-parts':'freeride-gear'
  mat.onBeforeCompile=shader=>{
    shader.uniforms.snow=season
    shader.vertexShader='uniform float snow;varying float faceUp;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      faceUp=normalize(mat3(instanceMatrix)*normal).y;
      ${blade?'transformed.y=transformed.y*(1.-snow*.86)-snow*.34;':''}`)
    if(!blade)shader.fragmentShader='uniform float snow;varying float faceUp;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        float cap=smoothstep(.59,.84,faceUp);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.884,.935,1.052),cap*snow);`)
  }
  return mat
}

// Alpine gneiss tends to break on long, oblique bedding planes. Clipping
// a rough prism on several planes gives much more convincing blocks than
// pushing out the vertices of a sphere. Crease only the abrupt breaks.
function fractured(seed,detail){
  const g=new T.BoxGeometry(2,2,2,detail,detail,detail)
  const pos=g.attributes.position
  const random=rng(seed)
  const splits=[]
  for(const side of [-1,1]){
    splits.push([V(side,random()*.61,-.56).normalize(),.88+random()*.19])
    splits.push([V(side,random()*.76,.77).normalize(),.915+random()*.15])
    splits.push([V(-.62,.81,side*.57).normalize(),1.022+random()*.19])
  }
  for(let i=0;i<pos.count;i++){
    const p=V().fromBufferAttribute(pos,i)
    for(const [dir,distance] of splits){
      p.addScaledVector(dir,-max(0,p.dot(dir)-distance))
    }
    const {x,y,z}=p
    p.x+=.212*y+.103*sin(5.3*z+8.71*x+seed)+.041*cos(8*y-2*z)
    p.y+=-.271*x+.139*z+.077*cos(5*x-4*z)+.061*sin(8*z+3*y)
    p.z+=-.231*y+.082*sin(9.41*y-5.17*z+seed)
    pos.setXYZ(i,p.x,p.y,p.z)
  }
  return toCreasedNormals(g,.628)
}

function cragMaterial(art,season){
  const mat=new T.MeshStandardMaterial({map:art.crag,roughness:.917})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.snow=season
    shader.uniforms.gravel={value:art.gravel}
    shader.vertexShader='varying vec3 rockN,rockP;varying float altitude;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      rockP=(instanceMatrix*vec4(position,1.)).xyz;
      mat3 basis=mat3(instanceMatrix);
      vec3 correction=vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
      rockN=normalize(basis*(normal/correction));
      altitude=position.y;
    `)
    shader.fragmentShader='uniform float snow;uniform sampler2D gravel;varying vec3 rockN,rockP;varying float altitude;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        vec3 weights=pow(abs(rockN),vec3(4.));
        weights/=dot(weights,vec3(1.));
        vec3 v=rockP;
        v.y+=v.z*.34-v.x*.17;
        vec3 q=v*vec3(.126,.209,.126);
        vec3 t=texture2D(map,q.zy).rgb*weights.x+texture2D(map,q.xz).rgb*weights.y+texture2D(map,q.xy).rgb*weights.z;
        float l=dot(t,vec3(.271,.537,.192));
        vec2 slab=vec2(v.x+v.z*.64,v.y+v.z*.15);
        vec3 cracks=texture2D(gravel,.291*slab).rgb;
        vec3 flecks=texture2D(map,vec2(slab.x-.72*v.z,v.y)*.079).rgb;
        float vein=smoothstep(.29,.68,cracks.g+.347*flecks.r);
        float dent=.36*cracks.r+l*.78+flecks.g*.38;
        vec3 granite=mix(t,vec3(.968*l,.94*l,.913*l),.68);
        granite*=vec3(.713,.771,.832)*(.45+vein*.32+l*.81+flecks.g*.41);
        float cap=smoothstep(.232,.48,rockN.y+.51*cracks.g+.31*l-.121);
        float cover=snow*cap;
        vec3 drift=vec3(.782,.938,1.09)*(.83+l*.34);
        float shade=.49+.67*smoothstep(-.81,.258,altitude);
        diffuseColor.rgb=mix(granite*diffuseColor.rgb,drift,cover)*shade;
      `)
      .replace('#include <normal_fragment_maps>',`
        vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);
        vec3 left=cross(b,normal),right=cross(normal,a);
        float det=dot(a,left);
        vec3 relief=sign(det)*(left*dFdx(dent)+right*dFdy(dent));
        normal=normalize(normal-mix(.112,.012,cover)*relief/max(.000001,abs(det)));
      `)
  }
  return mat
}

function driftNet(){
  const c=document.createElement('canvas');c.width=512;c.height=128
  const g=c.getContext('2d')
  g.fillStyle='#e65e28'
  for(let i=0;i<512;i+=12)g.fillRect(i,0,3,128)
  for(let j=0;j<128;j+=14)g.fillRect(0,j,512,4)
  g.fillStyle='#ee7429';g.fillRect(0,0,512,9);g.fillRect(0,119,512,9)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=6
  return new T.MeshStandardMaterial({map,alphaTest:.29,roughness:1,side:T.DoubleSide})
}

function batchesFor(group,prototypes,origin){
  const all=new Map(),tmp=new T.Object3D()
  const spread=(key,pos,w,h,d,c=0xffffff,yaw=0,pitch=0,lean=0)=>{
    tmp.position.copy(pos)
    tmp.rotation.set(pitch,yaw,lean,'YXZ')
    tmp.scale.set(w,h,d);tmp.updateMatrix()
    if(!all.has(key))all.set(key,[])
    all.get(key).push([tmp.matrix.clone(),typeof c==='number'?paint(c):c])
  }
  const between=(key,a,b,r,color,thick=r)=>{
    const v=b.clone().sub(a)
    const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),v.clone().normalize())
    const matrix=new T.Matrix4().compose(a.clone().lerp(b,.5),q,V(r,v.length(),thick))
    if(!all.has(key))all.set(key,[])
    all.get(key).push([matrix,paint(color)])
  }
  const finish=()=>{
    for(const [key,list] of all){
      const {geometry,material,limit,cast,receive}=prototypes[key]
      const inst=new T.InstancedMesh(geometry,material,list.length)
      for(let i=0;i<list.length;i++){
        inst.setMatrixAt(i,list[i][0]);inst.setColorAt(i,list[i][1])
      }
      inst.userData.caster=cast;inst.userData.limit=limit
      inst.userData.buried=key==='gravel'||key.startsWith('grass')
      inst.castShadow=cast;inst.receiveShadow=receive
      inst.computeBoundingSphere();group.add(inst)
    }
  }
  const at=(r,off,h=0,deck=false)=>{
    const [x,y,z]=crossSection(r,off,deck)
    return V(x-origin.x,y-origin.y+h,z-origin.z)
  }
  return {spread,between,finish,at}
}

export class TrailFurniture{
  constructor(art,season,light){
    const steelMat=colourMaterial(season,true),mat=colourMaterial(season)
    const stone=cragMaterial(art,season),plant=needles(art.fir,season)
    const turf=colourMaterial(season,false,true)
    this.net=driftNet()
    this.cable=new T.LineBasicMaterial({color:0x22252a,opacity:.589,transparent:true,depthWrite:false})
    this.shapes={}
    this.cars=new Set()
    const register=(name,geometry,material=mat,limit=7,cast=true,receive=true)=>{
      geometry.userData.shared=true
      this.shapes[name]={geometry,material,limit,cast,receive}
    }
    register('fir',fir(false),plant,9,false,false)
    register('spruce',fir(true),plant,5)
    register('outcrop',fractured(17,4),stone,6)
    register('rocks',fractured(4,3),stone,4)
    register('gravel',rocks(1,0),stone,2,false,true)
    for(let i=0;i<4;i++)register('grass'+i,grass(i?35+i:7),turf,1,false)
    register('cube',new T.BoxGeometry(),steelMat,8)
    register('pole',new T.CylinderGeometry(.51,.5,1,8),steelMat,7)
    register('wire',new T.CylinderGeometry(.5,.5,1,5),steelMat,9,false,false)
    register('gate',frame(),mat,8)
    register('flagL',pennant(true),mat,5)
    register('flagR',pennant(false),mat,5)
    register('lodge',chalet(),mat,8)
    this.car=gondola();this.car.userData.shared=true;this.carMat=mat
  }

  dress(group,rows,route,start){
    const {at,spread,between,finish}=batchesFor(group,this.shapes,rows[0])
    const random=rng((start*1463+596341)|0)
    const mono=c=>new T.Color(c,c,c)
    const mesh=new Foliage()
    const strut=(r,x,h,w,c=steel,deck=false)=>between('pole',at(r,x,-.397,deck),at(r,x,h,deck),w,c)
    const rail=(r,n,x,y,w,c=white,deck=false)=>between('wire',at(r,x,y,deck),at(n,x,y,deck),w,c)
    const barrier=(r,n,side,high)=>{
      const x=side*(r.width+.82),d=side*(n.width+.82)
      const a=at(r,x,.095),b=at(n,d,.095)
      const i=mesh.add(a.x,a.y,a.z,.001,.011,paint(white))
      mesh.add(b.x,b.y,b.z,.999,.011,paint(white))
      mesh.add(a.x,a.y+high,a.z,.001,.991,paint(white))
      mesh.add(b.x,b.y+high,b.z,.999,.991,paint(white))
      mesh.quad(i,i+1,i+2,i+3)
      strut(r,x,high+.245,.066,orange)
    }
    const nearby=(i,d)=>rows[i+d*2]??trailSample(route,start+i*.5+d)
    for(let i=0;i<rows.length-1;i+=2){
      const r=rows[i],m=r.terrain,s=r.s
      const park=m.park,bridge=m.kind==='bridge'&&m.t>=23&&m.t<=154
      if(s%1800===9)spread('gate',at(r,0),1,1,1,0xffffff,r.yaw,r.pitch*.16)
      if(bridge){
        if(m.t===24||m.t===151)spread('gate',at(r,0,0,true),.798,.94,.81,0xffffff,r.yaw)
        if(s%3===0){
          for(const sign of [-1,1]){
            const aside=sign*1.87,front=nearby(i,3)
            strut(r,aside,1.17,.126,broad,true)
            rail(r,front,aside,.31,.063,dark,true)
            rail(r,front,aside,.68,.067,dark,true)
            rail(r,front,aside,1.03,.095,amber,true)
            const cableH=q=>1.5+8.31*((q.terrain.t-88.)/63.)**2
            const suspensionA=at(r,aside,cableH(r),true),suspensionB=at(front,aside,cableH(front),true)
            between('wire',suspensionA,suspensionB,.078,steel)
            between('wire',at(r,aside,1.13,true),suspensionA,.041,steel)
            if(m.t<29||m.t>148)strut(r,aside,cableH(r)+.253,.238,dark,true)
          }
          between('cube',at(r,-2.2,-.22,true),at(r,2.2,-.22,true),.23,broad,.346)
        }
        continue
      }
      if(m.kind==='slalom'&&s%21===0&&abs(m.jump)>14){
        const left=s%42===0
        spread(left?'flagL':'flagR',at(r,(left?-1:1)*(r.width+.026)),1.06,1.064,1.04,0xffffff,r.yaw)
      }
      if(m.jump===-10){
        for(const sign of [-1,1]){
          spread(sign<0?'flagL':'flagR',at(r,sign*2.083,.04,true),.74,.786,.74,0xffffff,r.yaw)
          const n=nearby(i,10)
          const x=sign*1.927
          between('cube',at(r,x,.026,true),at(n,x,.026,true),.147,orange,.087)
          strut(n,x,1.17,.064,orange,true)
        }
      }
      if(park>.94&&m.jump===-17){
        const sign=hash(s*1291)>.54?1:-1
        const wide=sign*4.24
        let side=r
        for(let h=0;h<=8;h+=2){
          const n=nearby(i,h+2)
          rail(side,n,wide,.76,.143,teal)
          strut(side,wide,.78,.107,steel)
          side=n
        }
      }
      if(s%4===0&&abs(m.jump)>14&&m.kind!=='slalom'){
        if((park>.81||m.forest>.73)&&m.t>42&&m.t<121){
          const side=hash(m.id*11+1619)>.47?1:-1
          barrier(r,nearby(i,4),side,.87)
        }else if(s%44===0){
          const side=r.curvature>0?-1:1,x=side*(r.width+.52)
          strut(r,x,1.11,.064,orange)
          spread('cube',at(r,x,.937),.084,.171,.085,white,r.yaw)
        }
      }
      if(m.kind==='glade'&&m.t===69||m.kind==='park'&&m.t===75||m.kind==='ridge'&&m.t===163){
        this.lift(group,r,at,spread,between)
      }
      for(const side of [-1,1]){
        const exposure=side<0?m.exposureL:m.exposureR
        const distant=abs(exposure)
        const clump=.47+.52*noise(s*.061+side*10.3)
        const grove=(.16+m.forest*.94)*clump*(1-.91*park)
        const trees=Math.max(0,grove*(1.-m.rock*.73))
        if(random()<trees*.66&&abs(m.jump)>14){
          const off=(r.width+2.18+random()*8.6)*side
          const h=(5.25+random()*9.25)*(.55+.67*m.forest)
          const scale=h*(.79+random()*.39)
          spread('spruce',at(r,off,-h*.083),scale,h,scale,mono(.78+random()*.419),random()*TAU,0,(random()-.5)*.106)
        }
        for(let q=0;q<4;q++){
          if(random()>trees*.86+.046)continue
          const off=side*(14+random()**1.49*83)
          const h=(6.71+random()*12.34)*(.736+.573*m.forest)
          const w=h*(.764+.325*random())
          spread('fir',at(r,off,-h*.149),w,h,w,mono(.56+.64*random()),random()*TAU,0,(random()-.5)*.087)
        }
        if(random()<(.12+.59*distant+.194*m.rock)*(1-park*.82)){
          const x=1.19+random()**1.3*21
          const off=side*(r.width+x)
          const size=min(x*.56,.244+random()**2.5*(.86+3.8*distant))
          spread('rocks',at(r,off,-.517*size),size*1.171,size*(.61+random()*.634),size,mono(.36+.51*random()),random()*TAU,0,(random()-.5)*.51)
        }
        if(exposure<-.4&&random()<.51||m.rock>.73&&random()<.205){
          const x=3.18+random()*24.14
          const off=side*(r.width+x),size=min(x*.532,1.63+random()**1.58*6.52)
          const grain=.14*sin(s*.114)+.24*sin(s*.027)
          const tilt=side*(.066+random()*.17)
          spread('outcrop',at(r,off,-size*.343),size*.86,size*(1.08+random()*.752),size*1.141,mono(.43+.481*random()),grain+random()*.65,tilt,side*.205)
        }
        if(m.kind==='glade'&&m.t===86&&side===-1||m.kind==='park'&&m.t===108&&side===1){
          spread('lodge',at(r,16.48*side,-.16),1,1,1,0xffffff,r.yaw+side*.523)
        }
        for(let j=0;j<5;j++){
          const x=side*(r.width+.18+random()**2.51*6.02)
          const scale=(.23+random()*.482)*(.63+.58*clump)
          const style=j===4&&hash(floor(s*.14)+25*side)>.47?1+floor(3*random()):0
          const where=at(r,x,-.056)
          where.z-=(random()-.5)*.62
          spread('grass'+style,where,scale*1.5,scale,scale*1.24,mono(.83+random()*.51),random()*TAU)
        }
        for(let j=0;j<3;j++){
          const x=side*(r.width-.31+random()**1.31*1.15),h=.026+random()**2*.137
          spread('gravel',at(r,x,-.026),h*.82,h*.63,h*1.12,mono(.43+random()*.482),random()*TAU)
        }
      }
    }
    if(mesh.pos.length){
      const net=new T.Mesh(mesh.build(false),this.net)
      net.userData.limit=5;net.receiveShadow=true;group.add(net)
    }
    finish()
  }
  lift(group,r,at,spread,between){
    const pivot=at(r,0,0,true),yaw=-r.yaw
    const right=V(cos(yaw),0,sin(yaw)),forward=V(sin(yaw),0,-cos(yaw))
    const direction=hash(r.s+95)>.5?1:-1
    const span=164
    const path=(q,j)=>pivot.clone().addScaledVector(right,q).addScaledVector(forward,j*1.72)
      .add(V(0,14.8+.156*q*direction+Math.pow(q/span,2)*23.4,0))
    const cable=[]
    for(const k of [-1,1]){
      for(let i=-span;i<span;i+=8){
        const a=path(i,k),b=path(i+8,k)
        between('wire',a,b,.076,0x1d232e)
        cable.push(a,b)
      }
      const post=12.27*k
      const tower=path(post,0)
      between('pole',at(r,post,-4.4),tower,.428,steel)
      between('cube',path(post,-1.48),path(post,1.48),.241,steel,.309)
      const brace=tower.clone().add(V(0,-2.14,0))
      for(const sign of [-1,1]){
        between('pole',brace,path(post,1.26*sign),.113,steel)
      }
      spread('cube',at(r,post,.72),.864,2.19,.81,orange,r.yaw)
    }
    const wire=new T.LineSegments(new T.BufferGeometry().setFromPoints(cable),this.cable)
    wire.userData.limit=8;group.add(wire)
    const cars=new T.InstancedMesh(this.car,this.carMat,12)
    cars.frustumCulled=false
    cars.userData.limit=8;cars.userData.caster=true;group.add(cars)
    this.cars.add({cars,path,group,yaw,span})
  }
  update(time){
    const tmp=new T.Object3D()
    for(const obj of this.cars){
      const {cars,path,group,yaw,span}=obj
      if(!group.parent){this.cars.delete(obj);continue}
      if(!cars.visible)continue
      for(let i=0;i<12;i++){
        const k=i%2===0?-1:1
        const d=k*(mod(floor(i/2)*span/3+time*4,2*span)-span)
        tmp.position.copy(path(d,k))
        tmp.rotation.set(.048*sin(time*1.24+i),-yaw,.041*cos(time*.84+i),'YXZ')
        tmp.updateMatrix()
        cars.setMatrixAt(i,tmp.matrix)
      }
      cars.instanceMatrix.needsUpdate=true
    }
  }
}

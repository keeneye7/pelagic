import * as T from 'three'
import {sin,cos,PI,TAU,abs,mix,smooth,clamp,rng,hash,noise,min,max} from './route.js'
import {Model,Foliage,palm,paint,V,canvasAtlas} from './models.js'
const white=0xffffff
function rocky(seed){
  const g=new T.IcosahedronGeometry(1,3)
  const a=g.attributes.position,b=g.attributes.uv
  for(let i=0;i<a.count;i++){
    const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
    const f=1+.09*cos(6*x-4*z+seed)+.115*sin(z*7+y*2-seed)+.078*cos(y*13+x*4+seed)
    a.setXYZ(i,x*f+.19*y,y*f,z*f)
    b.setXY(i,1.8*(x+z*.55),1.8*y+.33*z)
  }
  g.computeVertexNormals();return g
}
function house(kind){
  const m=new Model(),w=5.6,h=4.4+kind*2.5
  m.box([0,h/2-1,0],[w,h+2,4.5],[0xffefd9,0xf1be8d,0xf1dcc3][kind])
  for(const side of [-1,1]){
    m.box([0,h+.36,side*1.23],[w+.49,.23,2.84],kind===2?0x857863:0xad583b,[side*.34,0,0])
    m.box([0,h-.12,side*2.3],[w+.28,.21,.14],0xffefd6)
    for(let k=0;k<=kind;k++)for(const col of [-1,0,1]){
      const y=h-1.65-2.46*k
      m.box([1.64*col,y,side*2.28],[.73,1.29,.08],0x203943)
      m.box([1.64*col,y-.65,side*2.33],[1,.12,.27],0xffffec)
      m.box([side*2.8,y,1.52*col],[.08,1.23,.7],0x305061)
    }
  }
  m.box([-1.96,h+.76,-1.26],[.5,1.74,.53],0xf2e2d8)
  return m.build()
}
function beacon(){
  const m=new Model()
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
  return m.build()
}
function yacht(){
  const m=new Model()
  m.ball([0,.32,0],[4.9,.95,1.35],0xf7f7f3);m.cyl([0,6,0],.04,.08,11.9,0x8e8884,5)
  for(let i=0;i<2;i++){
    const t=i?1:-1,v=new T.BufferGeometry()
    v.setAttribute('position',new T.Float32BufferAttribute([.21*t,1.6,0,4.3*t,1.7,.5,.22*t,i?11:9,.1],3))
    v.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1],2));v.computeVertexNormals()
    m.put(v,i?0xfff7da:0xf5ece4,[0,0,0])
  }
  return m.build()
}
function aerostat(){
  const m=new Model()
  for(let j=0;j<22;j++){
    const a=j*TAU/22, r=j%2===0?0xe75632:0xffdd9a
    const g=new T.SphereGeometry(1,3,11,a,TAU/22+.007)
    const p=g.attributes.position
    for(let i=0;i<p.count;i++){
      let y=p.getY(i),k=4.02+1.59*y
      p.setXYZ(i,p.getX(i)*k,9+5*y,p.getZ(i)*k)
    }
    g.computeVertexNormals();m.put(g,r,[0,0,0])
  }
  m.box([0,.5,0],[1.45,1.1,1.45],0x84583a)
  for(let i of [-1,1])for(let j of [-1,1])m.line([i*.69,1,j*.69],[i*.82,5,j*.82],.046,.06,0x563424,4)
  return m.build()
}

export class Garden {
  constructor(scene,art,light){
    this.scene=scene;this.prototypes={}
    const solid=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.84})
    const cliff=new T.MeshStandardMaterial({map:art.rock,roughness:.97})
    const wood=new T.MeshStandardMaterial({map:art.bark,roughness:.98,side:T.DoubleSide})
    const leaf=new T.MeshStandardMaterial({vertexColors:true,map:canvasAtlas(),alphaTest:.39,roughness:.99,side:T.DoubleSide})
    leaf.onBeforeCompile=shader=>{
      shader.uniforms.wind=light.now
      shader.vertexShader='uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        transformed.x+=.032*fract(uv.y*2.)*sin(wind*1.65+position.x*.95+position.z*.75);
      `)
    }
    this.leaf=leaf
    const register=(name,g,mat=solid,cast=true)=>{
      g.userData.shared=true
      this.prototypes[name]={g,mat,cast}
    }
    const [trunk,crown]=palm()
    register('palm',trunk,wood);register('crown',crown)
    for(let i=0;i<3;i++){
      register('stone'+i,rocky(i),cliff)
      register('villa'+i,house(i))
    }
    register('light',beacon());register('boat',yacht(),solid,false)
    register('balloon',aerostat(),solid,false)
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
  populate(chunk,start,length,route){
    const f=new Foliage(),batches={},rand=rng((start+route.seed*521)*8191+60649)
    const matrix=new T.Matrix4(),q=new T.Quaternion()
    const put=(key,x,y,z,w,h,d,a=0,tint=1,lean=0)=>{
      q.setFromEuler(new T.Euler(0,a,lean))
      matrix.compose(V(x,y,z),q,V(w,h,d))
      ;(batches[key]??=[]).push([matrix.clone(),paint(white).multiplyScalar(tint)])
    }
    const card=(x,y,z,w,h,id,count,tint)=>{
      const base=TAU*rand(),u=(id%4)*.25,v=1-Math.floor(id/4)*.5
      const color=paint(white).multiplyScalar(tint),root=color.clone().multiplyScalar(.54)
      for(let j=0;j<count;j++){
        const a=base+j*PI/count,dx=cos(a)*w*.5,dz=sin(a)*w*.5
        const k=f.add(x-dx,y,z+dz,u+.001,v-.499,root)
        f.add(x+dx,y,z-dz,u+.249,v-.499,root)
        f.add(x-dx,y+h,z+dz,u+.001,v-.001,color)
        f.add(x+dx,y+h,z-dz,u+.249,v-.001,color)
        f.quad(k,k+1,k+2,k+3)
      }
    }
    const palms=(x,y,z,sz,shade)=>{
      const a=rand()*TAU,h=sz*(.87+.25*rand()), tilt=.14*(rand()-.46)
      put('palm',x,y,z,sz,h,sz,a,shade*1.53,tilt)
      put('crown',x,y,z,sz,h,sz,a,shade,tilt)
    }
    for(let j=0;j<length;j++){
      const s=start+j,r=route.sample(s),land=r.water<.15,dirt=r.trail>.46,air=r.air>.43
      const left=r.x-r.width,right=r.x+r.width
      if(land){
        for(let side of [-1,1]){
          const sunny=side>0
          const align=side*r.width
          const verge=r.x+align
          if((s%12===0&&!dirt||s%23===0&&dirt)&&r.water<.02)
            put(dirt?'flag':'post',verge+side*.22,r.y+r.bank*align-.19,-j,1,1,1,r.yaw)
          for(let k=0;k<10;k++){
            const depth=rand()**2*(k<6?2.3:7.1), off=align+side*(.12+depth)
            const delta=rand(), y=route.ground(r,off)-delta*r.dy-.12
            if(y<.28)continue
            const flowers=sin(.27*s+side*5+depth*.68)
            const id=k>=6?flowers>.46&&!dirt?2+Math.floor(3*hash(Math.floor(s/12)+side*12)):1:0
            const h=k>=6?.59+rand()*.96:.22+rand()*.39
            card(r.x+off+r.dx*delta,y,-j-delta,h*(1.03+.74*rand()),h,id,2,.78+.33*rand())
          }
          if(rand()<.68){
            const off=align+side*(rand()*18+5),y=route.ground(r,off),h=1.1+rand()*3.8
            if(y>1)card(r.x+off,y-.32,-j,1.64*h,h,1,3,.62+rand()*.47)
          }
          if(rand()<(sunny?.2:.47)){
            const off=align+side*(1.66+rand()**1.21*21),x=r.x+off,y=route.ground(r,off)
            const size=min(abs(off)-r.width-.44,.44+rand()**2*(sunny?3.6:8.8))
            put('stone'+Math.floor(3*rand()),x,y-.48*size,-j,size,size*(1+rand()),size,rand()*TAU,.72+rand()*.56)
          }
          if(!dirt&&r.y>1.2){
            if((s+(sunny?5:11))%(sunny?17:13)===0){
              const off=align+side*(1.3+rand()*2.87)
              palms(r.x+off,route.ground(r,off)-.66,-j,.67+rand()*.62,.83+rand()*.19)
            }
            if(s%4===0&&rand()<(sunny?.34:.72)){
              const off=align+side*(6.9+rand()*25),y=route.ground(r,off)
              if(y>1){
                if(rand()>.58)palms(r.x+off,y-1.6,-j,.56+.67*rand(),.88)
                else card(r.x+off,y-1,-j,2.6+rand()*1.64,6+6*rand(),5,3,.92)
              }
            }
            if(s%11===0){
              for(let i=0;i<5;i++){
                const off=side*(15+rand()*68),y=route.ground(r,off)
                const district=sin(s*.028+side*1.6)+.31*cos(off*.208)
                if(y<1.7||district<.19)continue
                const sc=.69+.78*rand()
                put('villa'+Math.floor(3*rand()),r.x+off,y-1.54,-j-rand()*6,sc,sc,sc,rand()*1.6,.72+rand()*.38)
              }
            }
          }else if(dirt&&s%3===0&&rand()>.21){
            const off=align+side*(3+rand()*23)
            card(r.x+off,route.ground(r,off)-1.27,-j,3+rand()*4.4,6+rand()*7.6,6,4,.68+rand()*.35)
          }
        }
      }
      if(s%67===0){
        const side=s%134===0?1:-1
        if(air||dirt){
          const scale=.61+rand()*.73
          put('balloon',r.x+side*(45+rand()*166),r.y-27+rand()*101,-j,scale,scale,scale,TAU*rand())
        }
        const size=.48+rand()*1.1
        put('boat',r.x+107+rand()*337,.34,-j,size,size,size,rand()*2.54)
      }
      if((s+39)%180===0){
        const x=r.x+70+rand()*68
        put('stone0',x,-3,-j,26,17,23,2.1)
        put('stone1',x+17,1,-j-4,9,7,13)
        put('light',x,11,-j,1,1.06,1)
      }
      if(air&&(s+5)%81===0){
        const sign=rand()>.5?-1:1
        const x=r.x+sign*(65+rand()*68)
        put('stone2',x,61,-j,29,152+rand()*63,41,rand())
        put('stone0',x+34*sign,27,-j-29,23,146+rand()*76,28,rand())
      }
    }
    if(f.pos.length){
      const leaves=new T.Mesh(f.build(true),this.leaf)
      leaves.castShadow=leaves.receiveShadow=true
      chunk.add(leaves)
    }
    for(const [key,list] of Object.entries(batches)){
      const {g,mat,cast}=this.prototypes[key]
      const inst=new T.InstancedMesh(g,mat,list.length)
      list.forEach(([transform,color],i)=>{inst.setMatrixAt(i,transform);inst.setColorAt(i,color)})
      inst.castShadow=cast;inst.receiveShadow=true
      inst.userData.near=key==='palm'||key==='crown'
      chunk.add(inst)
    }
  }
  update(){}
}

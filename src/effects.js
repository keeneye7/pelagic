import * as T from 'three'
import { V } from './models.js'
import {mix,PI,sin,cos,max,min,mod,smooth,clamp,hash,rng,TAU} from './route.js'

const additive={transparent:true,depthWrite:false,blending:T.AdditiveBlending}
function gate(){
  const root=new T.Group()
  const mat=new T.MeshBasicMaterial({...additive,color:new T.Color(3.1,1.63,.36)})
  const shell=new T.MeshBasicMaterial({...additive,color:new T.Color(.29,.106,.013)})
  const place=(geometry,material=mat)=>{
    const mesh=new T.Mesh(geometry,material)
    root.add(mesh);return mesh
  }
  place(new T.TorusGeometry(1.47,.019,6,96,PI*1.46)).rotation.z=-.23*PI
  place(new T.TorusGeometry(1.47,.072,6,88,PI*1.46),shell).rotation.z=-.23*PI
  for(let side of [-1,1]){
    const seg=place(new T.TorusGeometry(1.54,.011,5,18,.47))
    seg.rotation.z=side<0?PI-.64:.17
    const tick=place(new T.BoxGeometry(.096,.096,.096))
    tick.position.set(1.47*side,0,0);tick.rotation.z=.785
  }
  const core=place(new T.OctahedronGeometry(.097))
  core.scale.y=1.74;core.position.y=-.14
  return {root,mat,shell,core}
}
function particles(count,alpha=1){
  const geo=new T.BufferGeometry()
  const pos=new T.BufferAttribute(new Float32Array(count*3),3)
  geo.setAttribute('position',pos)
  const a=new T.BufferAttribute(new Float32Array(count),1)
  geo.setAttribute('gain',a)
  const mat=new T.ShaderMaterial({...additive,uniforms:{tint:{value:new T.Color(1,.7,.35)},size:{value:17},strength:{value:alpha}},
    vertexShader:`attribute float gain; varying float intensity;
      uniform float size;
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*v; intensity=gain;
        gl_PointSize=clamp(size*gain/max(.34,-v.z),1.,40.);
      }`,
    fragmentShader:`uniform vec3 tint; varying float intensity; uniform float strength;
      void main(){float radius=length(gl_PointCoord-.5);
        gl_FragColor=vec4(tint,(1.-smoothstep(.0,.5,radius))*intensity*strength);}`})
  const pts=new T.Points(geo,mat)
  pts.frustumCulled=false
  return {pts,mat,pos,a,count}
}
function makeGulls(){
  const wing=new T.BufferGeometry()
  wing.setAttribute('position',new T.Float32BufferAttribute([
    0,.02,-.17, .56,.11,-.16, .53,.07,.06, 0,0,.21, 1.06,-.04,.31,.82,.016,.092
  ],3))
  wing.setIndex([0,1,2,2,3,0,1,5,2,5,4,2])
  wing.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({color:0xf7f5eb,side:T.DoubleSide})
  const body=new T.SphereGeometry(1,10,6).scale(.079,.079,.292)
  return Array.from({length:13},()=>{
    const g=new T.Group()
    for(let i of [-1,1]){
      const m=new T.Mesh(wing,mat)
      m.scale.x=i;g.add(m)
    }
    g.add(new T.Mesh(body,mat))
    return g
  })
}
export class Effects {
  constructor(scene){
    this.gates=Array.from({length:4},gate)
    this.mist=particles(470,.66);this.shine=particles(117,.98);this.foam=particles(968,.45)
    this.flock=makeGulls()
    this.crumbs=particles(92,.83)
    scene.add(...this.gates.map(g=>g.root),this.mist.pts,this.shine.pts,this.foam.pts,...this.flock,this.crumbs.pts)
  }
  update(ride,base,time,menu,size,hero){
    const {s,r,route,pulse,speed,boost,lane}=ride
    for(let i=0;i<this.gates.length;i++){
      const {root,mat,shell,core}=this.gates[i],g=route.gate(ride.nextGate+i)
      root.position.set(g.x+g.lane,g.y+1.01+g.lane*g.bank,base-g.s)
      root.rotation.set(g.pitch,g.yaw,g.bank,'YXZ')
      root.visible=!menu&&this.collect!==false
      const visible=1-smooth(93,214,g.s-s)
      mat.opacity=(.73+.15*cos(time*2))*visible;shell.opacity=.96*visible
      core.rotation.y=time*3;core.position.y=-.18+.16*sin(time*3)
    }
    const density=size/980
    const {shine,mist,foam,crumbs}=this
    shine.pts.visible=(pulse>0||boost>0)&&!menu
    if(shine.pts.visible){
      const power=max(pulse,boost*.15)
      shine.mat.uniforms.size.value=44*density
      for(let i=0;i<shine.count;i++){
        const a=TAU*hash(i+220),t=mod(hash(113+i)+time*(.69+.29*hash(i)),1)
        const radius=(.36+1.36*t)*(.72+.71*hash(i+104))
        shine.pos.setXYZ(i,r.x+lane+cos(a)*radius,hero.height+1.11+sin(a)*radius,base-s+4.1*t-.76)
        shine.a.setX(i,(1-t)*power*2)
      }
    }
    mist.pts.visible=r.surf>.01
    if(mist.pts.visible){
      mist.mat.uniforms.tint.value.setRGB(.57,.82,1.12)
      mist.mat.uniforms.size.value=54*density
      for(let i=0;i<mist.count;i++){
        const q=hash(i),t=mod(hash(i+217)+time*(1.39+q*.82),1)
        const side=i%2?1:-1
        const z=(.08+t*min(4,speed*.32)),x=(.16+t*(.31+q*1.1))*side
        const y=.02+t*(1-t)*(2.6+hash(i+13)*1.26)
        mist.pos.setXYZ(i,r.x+lane+x-z*r.dx,r.y+y,base-s+z)
        mist.a.setX(i,(1-t)*smooth(0,5,speed)*r.surf)
      }
    }
    foam.pts.visible=r.surf>.03
    if(foam.pts.visible){
      foam.mat.uniforms.tint.value.setRGB(.72,.87,1.01)
      foam.mat.uniforms.size.value=161*density
      for(let i=0;i<foam.count;i++){
        const q=hash(i+42),u=mod(hash(i+311)+time*(.45+.35*q),1)
        const d=mod(hash(62+i)*93-s,93)-3
        const z=s+d, c=.59+.41*smooth(-.41,.55,sin(z*.049)+.33*cos(z*.094))
        const radius=4.8+sin(z*.11)*.42+sin(z*.035)*.56
        const x=route.x(z)+1.65+sin(3.55)*radius*1.41+(.95-c)*11.3-3.4*u*q
        const y=(1-cos(3.55))*radius*c-.37+2.71*u-6.9*u*u+.63*sin(z*4)
        foam.pos.setXYZ(i,x,y,base-z)
        foam.a.setX(i,r.surf*(1-u)*max(0,c-.53)*2.7)
      }
    }
    crumbs.pts.visible=r.air>.01
    if(crumbs.pts.visible){
      crumbs.mat.uniforms.size.value=97*density
      for(let i=0;i<crumbs.count;i++){
        const d=mod(i*4.91-s,72)-4
        const cs=route.sample(s+d,false)
        crumbs.pos.setXYZ(i,cs.x+(hash(i+7)-.5)*8,cs.y-1+sin(i+time)*1.22,base-s-d)
        crumbs.a.setX(i,r.air*(.31+hash(i+24)*1.41))
      }
    }
    for(let sys of [mist,shine,foam,crumbs])if(sys.pts.visible)sys.pos.needsUpdate=sys.a.needsUpdate=true
    for(let i=0;i<this.flock.length;i++){
      const bird=this.flock[i],dz=mod(hash(i+142)*198-s+time*3.84,198)-22
      const d=s+dz,dr=route.sample(d,false),t=time*3+i
      bird.position.set(dr.x+24+sin(i*3.41+t*.16)*22,dr.y+7+sin(i*2.9+t*.29)*5,base-d)
      bird.rotation.set(.07*sin(t),.48*cos(t*.27),.37*sin(t*.26))
      bird.children[1].rotation.z=sin(t*2)*(.17+.25*cos(t*.3))
      bird.children[0].rotation.z=-bird.children[1].rotation.z
      bird.scale.setScalar(.81+hash(i+8)*.74)
    }
  }
}

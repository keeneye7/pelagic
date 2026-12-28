import * as T from 'three'
import {TAU,mix,clamp,sin,cos,smooth,mod,rng} from '../route.js'
import {sampleBanks} from './banksSample.js'

const up=new T.Vector3(0,1,0)
const tone=[0xc98762,0x8a5644,0xd6a47f,0xebbc99,0x855244,0xc18b6e,0x744632,0xcf9679]
const jacket=[0xf7eee3,0xd4cec1,0x1f2d39,0x455454,0xd9a04c,0x667b65,0x95432a,0x344e63,0x986755,0x68465c]
const shorts=[0x22242a,0x50586c,0x384044,0x442e33,0x393c3f,0x222739,0x695e52]
const hair=[0x282422,0x574033,0x1f1f1e,0x74615c,0x39302d,0x3b312d]
const shoes=[0xe3d8c5,0xbb3b21,0x2f3c53,0x4f585f,0x242429,0xc8cbcc,0xfaf5ed]

// The point occupied by a planted foot has zero velocity along the path.
// During swing, its target advances by a whole stride. Phase is driven by
// distance, including when the passer-by slows near the end of a walkway.
export function stepOffset(travel,stride,side,jog){
  const phase=mod(travel/stride+(side>0?.5:0),1)
  const contact=jog?.36:.567
  const swing=clamp((phase-contact)/(1-contact))
  const lift=sin(Math.PI*swing)
  return {
    ahead:stride*(.5*contact-phase+smooth(0,1,swing)),
    height:(jog?.297:.136)*lift*lift*(1.31-.704*swing),
    toe:lift*(jog?-1.01:-.574)*(1.-swing*1.08),
    phase,contact
  }
}

// These are scenery on actual paved strips. Harvest the strip centre at
// build time, reject furniture and abrupt steps, then forget the sampler.
export function paths(kit,occupied){
  const {clear,sample}=sampleBanks(kit)
  const tokyo=kit.data.id==='tokyo',seoul=kit.data.id==='seoul'
  const special=tokyo?kit.data.trees:[]
  const spans=[]
  function finish(points){
    const length=points.at(-1)?.s??0
    if(length<12.5)return
    const v=points[0]
    let minX=v.x,maxX=v.x,minZ=v.z,maxZ=v.z
    for(const a of points){
      minX=Math.min(a.x,minX);maxX=Math.max(a.x,maxX)
      minZ=Math.min(a.z,minZ);maxZ=Math.max(a.z,maxZ)
    }
    spans.push({points,length,minX,maxX,minZ,maxZ})
  }
  for(const strip of kit.walks){
    let section=[]
    for(let i=0;i<strip.length;i++){
      const [x,n,h]=strip[i],last=section.at(-1)
      const ds=last?Math.hypot(x-last.x,n+last.z):0
      const q=sample(x,n)
      // Seoul's strips are already reserved by the promenade builder.
      if(!q||q[1]<(tokyo?3.77:3.71)||q[2]<.705||!clear(x,n,.88)||
        !seoul&&occupied(x,n,.54)||last&&(ds>3.74||Math.abs(h-last.y)>.095*ds)||
        tokyo&&special.some(p=>(x-p[0])**2+(n-p[1])**2<.852)){
        finish(section);section=[]
        continue
      }
      if(last&&ds<.001)continue
      section.push({x,y:h,z:-n,s:(last?.s??0)+ds})
    }
    finish(section)
  }
  return spans
}
function sample(strip,s){
  let a=0,b=strip.length-1
  while(b-a>1){
    const c=(a+b)>>1
    if(strip[c].s<s)a=c
    else b=c
  }
  const p=strip[a],q=strip[b],t=clamp((s-p.s)/(q.s-p.s))
  return new T.Vector3(mix(p.x,q.x,t),mix(p.y,q.y,t),mix(p.z,q.z,t))
}

// Ring rows are height, sagittal radius, transverse radius, chin/toe
// projection and baked ambient visibility. Local +X is the line of travel.
function loft(rows,n=10){
  const pos=[],colors=[],index=[]
  for(const [j,[y,w,d,bias=0,light=1]] of rows.entries())for(let i=0;i<n;i++){
    const t=TAU*i/n
    pos.push(w*cos(t)+bias,y,d*sin(t))
    colors.push(light,light,light)
    const k=j*n+i,l=j*n+(i+1)%n
    if(j)index.push(k-n,k,l,l,l-n,k-n)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

export function promenade(kit,occupied){
  const random=rng(18824)
  const groups=[]
  const pick=items=>items[Math.floor(random()*items.length)]
  const plays=paths(kit,occupied)
  for(const p of plays){
    // A separate interval per walker avoids passing through another.
    const count=Math.max(1,Math.floor(p.length/(38.+random()*34.)))
    if(p.length<23&&random()<.36)continue
    for(let i=0;i<count;i++){
      const tall=.91+.178*random()
      const jog=random()<(kit.data.id==='seoul'?.413:.249)
      const stride=(jog?1.967:1.262)*tall*(.955+.136*random())
      const speed=stride*(jog?1.409:.875)*(.898+random()*.21)
      groups.push({...p,tall,jog,stride,speed,origin:random()*488,coating:pick(jacket),pants:pick(shorts),
        skin:pick(tone),hair:pick(hair),shoe:pick(shoes),pack:!jog&&random()<.42,hat:random()<(jog?.43:.16),
        wide:.916+random()*.233,from:i*p.length/count+1.,span:p.length/count-2.})
    }
  }
  const canvas=kit.root,parts=[]
  const fabric=new T.MeshStandardMaterial({roughness:.842,vertexColors:true})
  fabric.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
      '#include <opaque_fragment>\n gl_FragColor.a=2.;')
  }
  const cap=26
  const ink=new T.Color(),dim=new T.Vector3(),object=new T.Matrix4(),world=new T.Matrix4()
  const quat=new T.Quaternion(),axis=new T.Vector3()
  function part(g,copies=1){
    const m=new T.InstancedMesh(g,fabric,cap*copies)
    m.count=0;m.frustumCulled=false
    m.castShadow=m.receiveShadow=true
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.setColorAt(0,ink)
    parts.push(m);canvas.add(m)
    return (color,x,y,z,w=1,h=1,d=1,theta=0)=>{
      if(typeof theta==='number')object.makeRotationZ(theta)
      else object.makeRotationFromQuaternion(theta)
      object.scale(dim.set(w,h,d)).setPosition(x,y,z).premultiply(world)
      m.setMatrixAt(m.count,object);m.setColorAt(m.count++,ink.setHex(color))
    }
  }
  const body=part(loft([
    [-.042,.018,.036,0,.38],[-.026,.116,.141,0,.722],[.014,.152,.17,0,.856],
    [.11,.137,.144,0,.775],[.221,.127,.144,0,.917],[.361,.145,.18,.016],
    [.442,.113,.214,0,.93],[.49,.094,.182,0,.887],[.548,.069,.073,0,.514],[.556,.012,.014]
  ],14))
  const head=part(loft([
    [0,.02,.042,.044,.42],[.027,.074,.074,.028,.712],[.084,.099,.087,.01,.91],
    [.109,.104,.093,.008],[.173,.1,.09,-.002,.921],[.211,.071,.068,-.012],[.223,.012,.013,0,.74]
  ],14))
  const ball=part(loft([[-1,.05,.05,0,.61],[-.75,.661,.661,0,.71],[-.4,.918,.918],
    [0,1,1],[.41,.913,.915],[.76,.64,.661],[1,.062,.062]],10),22)
  const limb=part(loft([[-.569,.19,.16,0,.673],[-.456,.83,.743,0,.874],
    [-.261,.928,.931,.033],[.16,1.,1.],[.422,.938,.871,0,.887],[.563,.32,.32,0,.687]],9),17)
  const boot=part(loft([[-.074,.073,.047,.058,.53],[-.057,.133,.057,.045,.69],
    [-.012,.123,.051,.037],[.011,.071,.046,.001],[.041,.051,.031,0,.79]],12),2)
  function rod(col,x0,y0,z0,x,y,z,r,w=r){
    axis.set(x-x0,y-y0,z-z0)
    const h=axis.length()
    quat.setFromUnitVectors(up,axis.normalize())
    limb(col,(x0+x)*.5,(y0+y)*.5,(z0+z)*.5,r,h,w,quat)
  }
  function animate(p,clock){
    const {span,tall,jog,stride,skin,coating,pants,wide}=p
    const turn=jog?2.62:1.41
    const pass=span+turn,step=mod(clock*p.speed+p.origin,2*pass)
    const sign=step>=pass?-1:1
    const s=mod(step,pass)
    const dist=p.from+(sign>0?Math.min(span,s):Math.max(0,span-s))
    const turning=smooth(span,pass,s)
    const active=smooth(0,.621,s)*smooth(span,span-.661,s)
    const centre=sample(p.points,dist)
    const axis=sample(p.points,dist+.572).sub(sample(p.points,dist-.572))
    const yaw=Math.atan2(-axis.z,axis.x)+(sign>0?0:Math.PI)+turning*Math.PI
    world.makeRotationY(yaw).scale(dim.setScalar(tall)).setPosition(centre)
    const phase=s*TAU/stride
    const hip=.914-active*((jog?.04:.021)*cos(2.*phase-2.11)+(jog?.054:.018))
    const lean=jog?.146:.044
    const upperX=.49*lean
    body(coating,0,hip,0,wide,1,wide,-lean)
    ball(skin,upperX,hip+.538,0,.067,.098,.064)
    const x=upperX+.043
    head(skin,x,hip+.546,0,1,1,1,-.054)
    ball(skin,x+.104,hip+.637,0,.021,.029,.019,-.17)
    ball(p.hair,x-.032,hip+.699,0,.101,.105,.1)
    ball(p.hair,x-.081,hip+.645,0,.047,.081,.09)
    if(p.hat){
      ball(pants,x-.01,hip+.721,0,.125,.088,.11)
      ball(pants,x+.101,hip+.714,0,.084,.009,.091,-.052)
    }
    if(p.pack){
      ball(0x35393c,upperX-.202,hip+.294,0,.107,.218,.154,-lean)
      ball(pants,upperX-.269,hip+.239,0,.072,.124,.128)
    }
    for(const side of [-1,1]){
      const foot=stepOffset(s,stride,side,jog)
      const off=foot.ahead*active*sign
      const target=sample(p.points,dist+off)
      const toe=active*foot.toe
      const ankleY=(target.y-centre.y)/tall+.074+active*foot.height
      const ankleX=active*foot.ahead/tall
      const lateral=(jog?.057:.101)*side
      const d=Math.hypot(ankleX,hip-ankleY)
      const kneeBend=Math.sqrt(Math.max(.0007,.451**2-(d*.5)**2))
      const kx=.5*ankleX+(hip-ankleY)/d*kneeBend,ky=.5*(hip+ankleY)+ankleX/d*kneeBend
      const at=side*.098*wide
      rod(pants,-.017,hip,at,kx,ky,lateral,.094*wide,.084*wide)
      if(jog)rod(skin,.7*kx,mix(hip,ky,.7),lateral,kx,ky-.03,lateral,.086,.073)
      rod(jog?skin:pants,kx,ky,lateral,ankleX,ankleY,lateral,jog?.058:.074,jog?.053:.067)
      if(jog)rod(0xe1ded9,mix(ankleX,kx,.32),mix(ankleY,ky,.32),lateral,ankleX,ankleY,lateral,.052)
      boot(p.shoe,ankleX,ankleY,lateral,1,1,1,toe)
      ball(0xe7e1d8,ankleX+.054,ankleY-.061,lateral,.144,.018,.056,toe)
      const arm=(jog?.612:.47)*active*cos(TAU*(foot.phase-.022))
      const shoulder=.419+hip
      const elbowX=upperX-.299*sin(arm+.15),elbowY=shoulder-.3*cos(arm+.15)
      const a=.207*wide*side,b=a*1.239
      rod(coating,upperX,shoulder,a,elbowX,elbowY,b,.067*wide,.066*wide)
      const fore=(jog?1.246:.435)-arm*.947
      const handX=elbowX+.266*sin(fore),handY=elbowY-.266*cos(fore)
      rod(jog?skin:coating,elbowX,elbowY,b,handX,handY,a,.054,.049)
      ball(skin,handX,handY,a,.043,.061,.036,fore)
      if(p.pack)rod(0x303135,upperX+.074,hip+.47,a*.613,upperX+.108,hip+.244,a*.61,.022,.027)
      ball(skin,x-.021,hip+.631,side*.09,.017,.027,.014)
    }
  }
  return {
    count:groups.length,
    update(cam,level,clock){
      for(const m of parts)m.count=0
      const {x,z}=cam.position,radius=[64,94,132,179][level]
      let used=0
      for(const p of groups){
        if(x<p.minX-radius||x>p.maxX+radius||z<p.minZ-radius||z>p.maxZ+radius)continue
        animate(p,clock)
        if(++used===cap)break
      }
      for(const m of parts){
        m.visible=m.count>0
        if(!m.visible)continue
        m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true
      }
    }
  }
}

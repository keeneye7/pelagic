// A fixed number of instanced parts covers the population beyond the
// detailed riders. No per-frame rebuild of a wheel, frame, torso or limb.
import * as T from 'three'
import {screenSample} from '../paint.js'
import {helmetStyle} from '../../fit.js'
import {Shape,V} from './shape.js'
import {longSleeve} from './identity.js'
import {sling} from './sling.js'
import {rig,TAU} from './motion.js'
import {carriesPhone,placePhone} from './phone.js'

const white=0xffffff,black=0x1c2230,coal=0x34465b,ice=0xf2f4ec,silver=0xacbac8
const {sin,cos,PI}=Math
const material=new T.MeshLambertMaterial({vertexColors:true})
// All contact instances are horizontal quads with local y=0. The unused
// y-axis of their matrix carries penumbra strength, so tyre pads, each
// planted sole and a soft projected body fit in the same instanced draw.
const shade=new T.ShaderMaterial({
  transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
  vertexShader:`varying vec2 point;
  varying float density;
  void main(){
    point=uv*2.-1.;
    density=length(instanceMatrix[1].xyz);
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
  }`,
  fragmentShader:`varying vec2 point;
  varying float density;
  void main(){
    float v=max(0.,1.-dot(point,point));
    float shadow=v*v*(.79+.21*v*v);
    gl_FragColor=vec4(.017,.032,.058,shadow*density);
  }`
})
// Fade only the instance between an external camera and its subject.
// A screen-space threshold writes an ordinary opaque depth value, avoiding
// draw-order artifacts between a rider's frame, clothing and wheels.
// Both renderers test the same screen sample. Opaque depth must survive
// the transition from instanced silhouettes to the GNM surface.
export {screenSample}
const street=material.clone(),asphalt=shade.clone()
street.customProgramCacheKey=()=> 'pelagic-korea-coverage-v1'
street.onBeforeCompile=s=>{
  s.vertexShader='attribute float coverage; varying float streetAlpha;\n'+
    s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n streetAlpha=coverage;')
  s.fragmentShader='varying float streetAlpha;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`
    #include <clipping_planes_fragment>
    if(streetAlpha<.999){
      float grain=${screenSample};
      if(grain>=streetAlpha)discard;
    }`)
}
asphalt.vertexShader='attribute float coverage; varying float streetAlpha; '+shade.vertexShader
  .replace('point=uv','streetAlpha=coverage; point=uv')
asphalt.fragmentShader='varying float streetAlpha; '+shade.fragmentShader.replace('shadow*density','shadow*density*streetAlpha')
const plane=()=>new T.PlaneGeometry().rotateX(-PI/2)
const shell=rows=>()=>new Shape(true).loft(rows.map(([y,x,z,c=white,depth])=>[y,x,z,c,depth]),10).geometry()
// Elliptical stations fitted to Pelagic's GNM bind surfaces. Width, depth
// and fore/aft centre are in metres. Both patterns share the original IK.
const clothes=shell([[-.02,.11,.075,0xabb5c0],[.011,.164,.126,0xd2d9de,.008],
  [.067,.163,.118,white,-.011],[.126,.156,.106,white,-.029],[.19,.149,.11,0xf1f5fa,-.034],
  [.261,.167,.124,white,-.027],[.328,.189,.134,white,-.017],[.387,.206,.137,white,-.005],
  [.443,.205,.121,white,.01],[.482,.184,.093,white,.017],[.51,.161,.075,white,.011],
  [.534,.096,.058,0xd7dbdc,.005],[.539,.041,.033,0x898e92]])
const tailored=shell([[-.017,.119,.071,0xa0a7b2],[.01,.181,.124,0xdce2e8,.005],
  [.069,.162,.117,white,-.012],[.116,.145,.097,white,-.025],[.164,.123,.091,white,-.026],
  [.209,.122,.096,0xf4f5f6,-.025],[.273,.137,.112,white,-.027],[.316,.153,.132,white,-.033],
  [.361,.163,.139,white,-.026],[.398,.171,.128,white,-.011],[.447,.166,.108,white,.008],
  [.481,.164,.09,white,.015],[.51,.153,.068,white,.016],[.533,.085,.052,0xe1e3e4,.003],
  [.537,.039,.033,0x898e92]])
const ball=()=>new Shape(true).oval([0,0,0],[1,1,1],white).geometry()
function wheel(){
  const b=new Shape(true)
  b.hoop([0,0,0],.949,.051,black,24,4)
  b.hoop([0,0,0],.866,.038,coal,24,4)
  for(let j=0;j<6;j++){
    const t=PI*j/6
    b.line([0,.86*sin(t),.86*cos(t)],[0,-.86*sin(t),-.86*cos(t)],.0057,silver,undefined,3)
  }
  b.box([0,.84,0],[.074,.068,.161],ice)
  return b.geometry()
}
function helmet(){
  const b=new Shape(true)
  b.oval([0,.061,.014],[.112,.087,.154],white,[-.133,0,0])
  for(const i of [-1,1])b.oval([i*.046,.106,.009],[.018,.035,.118],black,[-.091,0,0])
  return b.geometry()
}
function face(){
  const b=new Shape(true)
  b.loft([[-.102,.025,.036,0xddd4d4,-.04],[-.069,.063,.071,white,-.018],
    [-.029,.079,.093,white,-.006],[.021,.083,.098,white,.008],[.075,.078,.096],[.106,.042,.054]],10)
  b.oval([0,-.026,-.093],[.014,.021,.016],0xf3efea)
  b.box([0,-.06,-.087],[.039,.006,.005],0xae5d62)
  for(const s of [-1,1]){
    b.oval([s*.032,0,-.084],[.012,.005,.004],0x222027)
    b.oval([s*.079,-.022,.005],[.011,.021,.014],white)
  }
  return b.geometry()
}
function frameExtras(kind){
  const b=new Shape(true)
  if(kind==='city'){
    b.box([0,.062,-.009],[.352,.123,.205],0x505f71)
    b.box([0,.135,-.009],[.365,.022,.22],black)
    b.box([0,.139,-.023],[.214,.077,.109],0xc69c68)
  }else{
    b.oval([0,0,0],[.074,.024,.126],black)
  }
  return b.geometry()
}
const parts={
  body:clothes,tailored,pelvis:ball,helmet,head:face,wheel,
  skirt:()=>{
    const b=new Shape(true)
    b.loft([[-.292,.249,.168,0xc6ccd1],[-.284,.252,.169,white],
      [-.123,.229,.161,white,.008],[.017,.204,.141,white,.005],[.123,.154,.118,0xc5ccd3,-.016]],28)
    for(let j=0;j<b.pos.length;j+=3){
      const t=Math.min(1,Math.max(0,.306-b.pos[j+1]*2.4))
      const fold=1+.051*t*cos(Math.atan2(b.pos[j],b.pos[j+2])*11)
      b.pos[j]*=fold;b.pos[j+2]*=fold
    }
    const geometry=b.geometry();geometry.computeVertexNormals()
    return geometry
  },
  hair:shell([[-.055,.025,.04,0xc6c6c8,.042],[-.024,.07,.082,white,.029],
    [.027,.083,.102,white,.019],[.07,.087,.11,white,.008],[.102,.067,.095,white,.002],
    [.123,.031,.043],[.129,.001,.001]]),
  tail:shell([[-.25,.006,.008,0xacabad,.094],[-.213,.023,.021,0xc9cbcc,.087],
    [-.144,.031,.033,white,.079],[-.077,.035,.035,white,.061],[-.03,.04,.036,white,.041],
    [-.003,.029,.028,white,.014],[.013,.012,.013]]),
  sling:()=>sling(null,null,true).geometry(),
  bag:()=>{
    const b=new Shape(true)
    b.oval([0,.27,.145],[.151,.206,.086],white)
    b.oval([0,.213,.213],[.13,.103,.036],0xaeafba)
    b.box([0,.24,.247],[.174,.012,.008],0xe1e2e4)
    for(const side of [-1,1]){
      const x=side*.127
      b.tube([[x,.29,.153],[x,.501,.047],[x,.462,-.08],[x,.294,-.121],[x*1.24,.185,-.031]],.014,0x989ba3,8,4)
    }
    return b.geometry()
  },
  box:()=>new Shape(true).box([0,0,0],[1,1,1],white).geometry(),
  ball,shadow:plane,basket:()=>frameExtras('city'),
  link:()=>new Shape(true).line([0,0,0],[0,1,0],1,white,1,6).geometry(),
  arm:shell([[-.173,.009,.012],[-.077,.048,.07],[.029,.059,.073],[.167,.057,.076],
    [.345,.054,.068],[.57,.052,.06],[.77,.047,.051],[.94,.049,.045],[1.1,.023,.021]]),
  forearm:shell([[-.136,.014,.016],[-.04,.045,.04],[.15,.051,.046],
    [.33,.049,.046],[.53,.043,.043],[.78,.032,.036],[.93,.028,.031],[1.052,.026,.03]]),
  thigh:shell([[-.152,.037,.057],[-.033,.084,.102],[.15,.099,.118,white,-.008],
    [.25,.096,.116],[.41,.093,.104,white,.012],[.62,.081,.095,white,.014],
    [.79,.068,.078,white,.011],[.913,.061,.07],[1.025,.054,.058],[1.11,.031,.027]]),
  calf:shell([[-.137,.021,.021],[0,.056,.068,white,.005],[.14,.058,.067,white,-.013],
    [.25,.059,.063,white,-.021],[.413,.058,.064,white,-.023],[.62,.046,.049,white,-.017],
    [.79,.032,.042,white,-.012],[.924,.029,.037],[1.039,.026,.027]]),
  shoe:()=>new Shape(true).oval([0,-.023,-.048],[.051,.044,.133],white)
    .box([0,-.06,-.053],[.087,.024,.232],coal).geometry()
}
const base=new Map()
const phoneTilt=new T.Euler()
const up=V(0,1,0),one=V(1,1,1),identity=new T.Quaternion()
const pos=V(),dir=V(),scale=V(),turn=new T.Quaternion(),xAxis=V(1,0,0)
const dye=new T.Color(),tmp=new T.Matrix4(),basis=new T.Matrix4(),along=V(),radial=V(),tailTurn=new T.Euler()
export class Batch{
  constructor(root,masks=false){
    this.root=root
    this.masks=masks;this.coverage=1;this.shadows=false
    this.draw=new Map()
    this.anchor=new T.Matrix4()
  }
  begin(){
    for(const b of this.draw.values())b.count=0
  }
  buffer(key){
    let m=this.draw.get(key)
    if(!m||m.count===m.instanceMatrix.count){
      if(!base.has(key))base.set(key,parts[key]())
      const n=m?.instanceMatrix.count??0
      const capacity=n?2*n:64
      const geometry=this.masks?base.get(key).clone():base.get(key)
      if(this.masks){
        const mask=new T.InstancedBufferAttribute(new Float32Array(capacity),1)
        mask.setUsage(T.DynamicDrawUsage)
        if(m)mask.array.set(m.geometry.attributes.coverage.array)
        geometry.setAttribute('coverage',mask)
      }
      const mat=this.masks?(key==='shadow'?asphalt:street):(key==='shadow'?shade:material)
      const mesh=new T.InstancedMesh(geometry,mat,capacity)
      mesh.count=n
      mesh.name='Citizens_'+key
      // The individual actor is culled before posing. One static bounding
      // sphere around all moving instances would hide newly arriving riders.
      mesh.frustumCulled=false;mesh.receiveShadow=key!=='shadow'
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      if(key!=='shadow'){
        mesh.setColorAt(0,dye.setHex(white))
        mesh.instanceColor.setUsage(T.DynamicDrawUsage)
      }
      if(m){
        mesh.instanceMatrix.array.set(m.instanceMatrix.array)
        if(m.instanceColor)mesh.instanceColor.array.set(m.instanceColor.array)
        if(this.masks)m.geometry.dispose()
        m.removeFromParent();m.dispose()
      }
      this.root.add(mesh)
      this.draw.set(key,mesh)
      m=mesh
    }
    return m
  }
  put(key,c,p,r=identity,s=one){
    const mesh=this.buffer(key),i=mesh.count++
    tmp.compose(p,r,s).premultiply(this.anchor)
    mesh.setMatrixAt(i,tmp)
    if(this.masks)mesh.geometry.attributes.coverage.setX(i,this.coverage)
    if(mesh.instanceColor)mesh.setColorAt(i,dye.set(c))
  }
  bar(v,w,k,c,d=1,width=d){
    dir.copy(w).sub(v)
    const span=dir.length()
    if(span<1e-6)return
    dir.divideScalar(span)
    if(k==='link')turn.setFromUnitVectors(up,dir)
    else{
      // Parallel to the bind-frame construction in athlete.js. Avoid the
      // arbitrary half turn of shortest arcs when limbs point downwards.
      along.set(1,0,0).addScaledVector(dir,-dir.x)
      if(along.lengthSq()<1e-6)along.set(0,1,0).addScaledVector(dir,-dir.y)
      radial.crossVectors(along.normalize(),dir)
      turn.setFromRotationMatrix(basis.makeBasis(along,dir,radial))
    }
    this.put(k,c,v,turn,scale.set(d,span,width))
  }
  contact(a,p,near=true,sun=null,spill=0){
    const g=rig(a),h=g.H
    const width=a.foot?.652*h:1.13
    const length=a.foot?.608*h:2.68
    this.put('shadow',white,pos.set(0,.015,0),identity,scale.set(width,a.foot?.478:.397,length))
    // The sun shadow map ends a few metres past the rider. Reconstruct
    // a broad silhouette on the local pavement in the same light direction
    // for distant pedestrians and for the compact render tier.
    if(sun&&spill>.006&&sun.y>.013){
      const project=Math.min((a.low?.643:h*.541)/sun.y,1.21)
      const x=-sun.x*project,z=-sun.z*project,l=Math.hypot(x,z)
      const yaw=Math.atan2(x,z)
      const broad=a.foot?.684:.884+Math.abs(sin(yaw))*.896
      const reach=a.foot?.588:.961+Math.abs(cos(yaw))*.718
      this.put('shadow',white,pos.set(x*.77,.016,z*.77),turn.setFromAxisAngle(up,yaw),
        scale.set(broad,.324*spill,reach+1.92*l))
    }
    if(!near)return
    if(!a.foot){
      // The contact occlusion gets wider with the tyre and longer with
      // sqrt(radius), as the circular rim opens up above the road plane.
      const tread=a.city?.023:a.low?.018:a.fit.bike==='gravel'?.021:.015
      for(const wheel of [g.front,g.rear])this.put('shadow',white,pos.set(0,.018,wheel.z),
        identity,scale.set(.121+3.54*tread,.766,.486*Math.sqrt(wheel.y/.355)))
    }else for(const l of p.legs){
      const lift=Math.min(1,(l.lift??0)/.153)
      if(lift>=1)continue
      const z=l.ankle.z-g.f.shoe*(.047*cos(l.pitch)+.032*sin(l.pitch))
      this.put('shadow',white,pos.set(l.ankle.x,.018,z),identity,
        scale.set((.237+.111*lift)*g.f.shoe,.739*(1-lift)**2,(.503+.082*lift)*g.f.shoe))
    }
  }
  cycle(a,p,g,mid){
    const {rear,front,grip,bb,saddle}=g,{frame}=a.palette
    const line=(v,w,d,c=frame)=>this.bar(v,w,'link',c,d)
    for(const [q,t] of [[rear,p.rearAngle],[front,p.frontAngle]]){
      this.put('wheel',white,q,turn.setFromAxisAngle(xAxis,t),scale.setScalar(q.y))
    }
    this.put('ball',black,saddle,identity,scale.set(a.low?.162:.087,.033,.144))
    line(rear,bb,.021)
    if(a.low){
      line(front,bb,.019)
      const tip=p.sh.clone().add(V(0,0,.121))
      line(saddle,tip,.067,black)
      this.put('box',coal,saddle.clone().lerp(tip,.5),turn.setFromAxisAngle(xAxis,g.back),scale.set(.32,.51,.075))
      const mast=rear.clone().add(V(-.11,1.4,.137))
      line(rear,mast,.007,ice)
      this.put('box',0xff6421,mast.clone().add(V(0,-.052,.112)),identity,scale.set(.018,.124,.225))
    }else{
      const stem=V(0,grip.y-.09,grip.z+.034),head=stem.clone().lerp(front,.28)
      line(bb,saddle,.026)
      line(saddle.clone().lerp(bb,.24),rear,.015)
      line(front,stem,.022);line(bb,head,.035)
      if(!a.city)line(saddle.clone().lerp(bb,.24),stem,.024)
      else{
        this.put('basket',white,front.clone().add(V(0,.464,-.08)))
        this.put('box',silver,rear.clone().add(V(0,.428,0)),identity,scale.set(.153,.027,.384))
        if(mid)for(const q of [rear,front])this.put('ball',ice,q.clone().add(V(0,.358,0)),identity,scale.set(.037,.026,.221))
      }
      line(stem,V(0,grip.y,grip.z),.017,coal)
      line(p.legs[0].hand,p.legs[1].hand,.017,coal)
    }
    for(const l of p.legs){
      if(a.low)line(saddle,l.hand,.015,silver)
      else if(!a.city&&mid){
        const down=l.hand.clone().add(V(0,-.115,-.044))
        line(l.hand,down,.017,black)
        line(down,l.hand.clone().add(V(0,-.143,.072)),.017,black)
      }
      if(mid)line(bb,l.pin,.016,coal)
    }
  }
  pose(a,p,mid=true,first=false){
    const c=a.palette,g=rig(a),f=g.f
    const h=f.head
    const kit=a.gear.clothes==='sport',sleeves=longSleeve(a.gear.clothes),skirt=a.gear.clothes==='skirt'
    const female=f.female
    const shortKit=kit||a.gear.clothes==='windbreaker'
    const width=f.girth*(1+.00078*a.fit.shoulders)*(kit?1:sleeves?1.106:1.055)
    if(!a.foot)this.cycle(a,p,g,mid)
    this.put('pelvis',c.trim,p.hip,p.pelvis,scale.set((female?.194:.177)*f.girth*(1+.001*a.fit.hips),.126*f.chest,.138*f.girth))
    this.put(female?'tailored':'body',c.top,p.hip,p.torso,scale.set(width,f.chest,f.girth*(1+.00073*a.fit.waist)*(kit?1:1.067)))
    if(skirt&&a.foot)this.put('skirt',c.trim,p.hip,p.pelvis,scale.set(f.girth,f.long,f.girth))
    if(mid&&kit)this.put('ball',c.accent,V(0,.283*f.chest,-.026).applyQuaternion(p.torso).add(p.hip),p.torso,scale.set((female?.152:.181)*width,.033,.138*f.girth))
    if(a.gear.accessory==='sling')this.put('sling',white,p.hip,p.torso,scale.set(width,f.chest,f.girth))
    if(a.gear.accessory==='bag')this.put('bag',c.trim,p.hip,p.torso,scale.set(width,f.chest,f.girth))
    if(!first){
      this.bar(p.sh,p.head,'link',c.skin,.051*h)
      this.put('head',c.skin,p.head,p.look,scale.setScalar(h))
      const headAt=(x,y,z)=>V(x*h,y*h,z*h).applyQuaternion(p.look).add(p.head)
      this.put('hair',c.hair,p.head,p.look,scale.setScalar(h))
      if(a.gear.helmet!=='none')this.put('helmet',a.gear.helmet==='urban'&&a.gear.clothes!=='windbreaker'?0x88d9c9:ice,p.head,p.look,scale.setScalar(h))
      else if(a.gear.accessory==='cap')this.put('ball',c.top,headAt(0,.074,-.03),p.look,scale.set(.103,.058,.151))
      if(a.gear.visor==='shade'||a.gear.visor==='autoLens'&&a.gear.helmet==='vent'){
        this.put('ball',coal,headAt(0,0,-.084),p.look,scale.set(.094,.026,.032))
      }
      const cut=a.gear.helmet==='none'?a.gear.hair:helmetStyle(a.fit)
      if(!['crop','signature','swell'].includes(cut)){
        const bob=cut==='bob',bun=cut==='knot'
        this.put('ball',c.hair,headAt(0,-.018,.084),p.look,scale.set(bob?.087:.052,.091,.064))
        if(!bob&&!bun){
          const t=a.foot?-.03:a.low?.26:-.411
          turn.setFromEuler(tailTurn.set(t,.1*sin(p.phase),.132*sin(p.phase+.51)))
          this.put('tail',c.hair,headAt(0,.011,.117),turn,scale.setScalar(h))
        }
      }
    }
    for(const l of p.legs){
      const {socket,knee,ankle,hand,shoulder,elbow}=l
      const leg=f.quad*(1+a.fit.thighs*.0011),arm=f.armWidth
      this.bar(socket,knee,'thigh',c.trim,leg)
      this.bar(knee,ankle,'calf',shortKit||skirt||a.walk&&a.motion.walkStyle==='run'&&!sleeves?c.skin:c.trim,f.calf)
      if(mid&&shortKit)this.bar(knee.clone().lerp(ankle,.69),ankle,'link',ice,.042*f.calf)
      this.put('ball',shortKit||skirt?c.skin:c.trim,knee,identity,scale.set(.05,.054,.052))
      this.put('shoe',ice,ankle,turn.setFromAxisAngle(xAxis,l.pitch),scale.setScalar(f.shoe))
      this.bar(shoulder,elbow,'arm',c.top,arm)
      this.put('ball',c.top,shoulder,p.torso,scale.set(.062*arm,.062*arm,.063*arm))
      this.bar(elbow,hand,'forearm',sleeves?c.top:c.skin,arm)
      const palm=a.foot?hand.clone().lerp(elbow,-.17):hand
      if(mid&&a.foot)this.bar(hand,palm,'link',c.skin,.029*arm)
      this.put('ball',a.foot||a.city?c.skin:black,palm,identity,scale.set(.037*arm,.058*arm,.04*arm))
    }
    if(p.gesture==='flag'){
      const v=p.legs[1].hand,w=v.clone().add(V(.064*sin(2*p.phase),.501,0))
      this.bar(v,w,'link',ice,.007)
      this.put('box',c.accent,w.clone().add(V(.134,-.052,0)),identity,scale.set(.281,.176,.021))
    }else if(carriesPhone(a)){
      placePhone(a,p,pos,phoneTilt)
      this.put('box',black,pos,turn.setFromEuler(phoneTilt),scale.set(.146,.078,.015))
    }
  }
  finish(){
    for(const [key,m] of this.draw){
      m.visible=m.count>0
      m.castShadow=this.shadows&&key!=='shadow'&&key!=='ball'
      if(!m.count)continue
      for(const attr of [m.instanceMatrix,m.instanceColor,m.geometry.attributes.coverage])if(attr){
        attr.clearUpdateRanges();attr.addUpdateRange(0,m.count*attr.itemSize);attr.needsUpdate=true
      }
    }
  }
  dispose(){
    for(const m of this.draw.values()){
      if(this.masks)m.geometry.dispose()
      m.removeFromParent();m.dispose()
    }
    this.draw.clear()
  }
}

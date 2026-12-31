import * as T from 'three'
import {sweepShadow} from './studioFloor.js'
import {PortraitDown} from './vellus.js'
import {defocus,focusEyes,meterFor,printResponse} from './portraitLens.js'
import {skinTransfer} from './skinDiffusion.js'
import {V} from './models.js'
import {studioExposure} from './openStudio/lightResponse.js'
import {portraitLoads} from './portraitMotion.js'
import {previewSpin,advanceSpin,phaseFraction,scrubSpin,setSpinRate} from './pedalMotion.js'
import {clamp,sin,cos,PI,TAU} from './route.js'

export const angles={back:0,diagonal:PI*.235,side:PI*.5,front:PI}
const road={x:0,y:0,z:0,s:0,bank:0,pitch:0,yaw:0,dx:0,curvature:0,surf:0,air:0,alpine:true}
const settings={road,trail:{...road,alpine:false},powder:{...road,alpine:false,snow:true,powder:true}}
const clear=new T.OrthographicCamera(-1,1,1,-1,0,1)

// A seamless sweep behind the model. Keep it in linear light so the
// contact shadows and the rider go through the same display transform.
function backdrop(){
  return new T.ShaderMaterial({
    depthWrite:false,depthTest:false,uniforms:{daylight:{value:0},rig:{value:0},paper:{value:new T.Vector3(-1,-1,-1)}},
    vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
    varying vec2 st;
    uniform float daylight;
    uniform float rig;
    uniform vec3 paper;
    void main(){
      vec2 q=st-.5;
      float sky=smoothstep(.08,.94,st.y);
      float window=exp(-dot((q-vec2(.24,.15))*vec2(1.3,1.65),(q-vec2(.24,.15))*vec2(1.3,1.65)));
      vec3 c=mix(vec3(.173,.265,.28),vec3(.433,.683,.741),sky);
      c+=vec3(.327,.331,.312)*window;
      float sweep=.064*exp(-pow(abs(st.y-.29)*5.,2.));
      c+=sweep;
      vec3 sand=mix(vec3(.077,.104,.129),vec3(.028,.039,.063),sky);
      vec2 offset=(q-vec2(-.17,.016))*vec2(1.86,1.47);
      sand+=vec3(.186,.177,.164)*exp(-dot(offset,offset)*1.41);
      sand+=vec3(.081,.097,.133)*window+.019*exp(-pow(abs(st.y-.139)*6.,2.));
      c=mix(sand,c,daylight);
      if(rig>.5){
        float halo=exp(-dot(q*vec2(2.45,2.),q*vec2(2.45,2.)));
        vec3 graphite=mix(vec3(.019,.024,.038),vec3(.012,.032,.041),daylight);
        vec3 glow=mix(vec3(.158,.107,.087),vec3(.061,.139,.18),daylight);
        if(rig>1.5)c=graphite+glow*(.87*halo+.16*sky)+.13*sweep;
        else c*=.54+.21*window+.19*halo;
      }
      c*=.993-.27*dot(q,q);
      c+=.004*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5);
      gl_FragColor=vec4(paper.x<0.?c:paper,1.);
    }`
  })
}

// Compare the depth on both sides of a pixel. A tilted plane cancels
// out, but a curl above a temple or the edge of a cuff casts soft local
// shade. The radius is in metres and follows the camera magnification.
function studioPrint(target,camera){
  const material=new T.MeshBasicMaterial({map:target.texture,depthTest:false,depthWrite:false})
  const spread=new T.Vector2()
  const study={value:0},meter={value:0},lensFocus={value:new T.Vector4(0,0,0,0)}
  material.onBeforeCompile=s=>{
    s.uniforms.sweepDepth={value:target.depthTexture}
    s.uniforms.sweepPixel={value:spread}
    s.uniforms.study=study
    s.uniforms.meter=meter
    s.uniforms.lensFocus=lensFocus
    s.fragmentShader=`
    uniform sampler2D sweepDepth;
    uniform vec2 sweepPixel;
    uniform float study;
    uniform float meter;
    float distanceToEye(vec2 uv){
      float z=texture2D(sweepDepth,uv).x;
      return .08*24./(24.-z*23.92);
    }
    ${skinTransfer}
    ${defocus}
    float horizonAt(float delta,float scale){
      return delta*inversesqrt(scale*scale+delta*delta);
    }
    float visibilityAt(vec2 uv){
      float d=distanceToEye(uv);
      if(d>10.)return 1.;
      vec2 axis=vec2(1.,0.);
      float total=0.;
      for(int i=0;i<8;i++){
        float lengthM=.004+float(i)*.0033;
        vec2 radius=axis*sweepPixel*lengthM/d;
        float a=d-distanceToEye(uv+radius);
        float b=d-distanceToEye(uv-radius);
        float pair=horizonAt(a,lengthM)+horizonAt(b,lengthM);
        float fade=1.-smoothstep(.019,.104,max(abs(a),abs(b)));
        total+=max(0.,pair-.064)*fade;
        axis=mat2(.362358,.932039,-.932039,.362358)*axis;
      }
      return 1.-min(.377,total*.061);
    }
    `+s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      diffuseColor.rgb*=relight(map,vMapUv,diffuseColor.a);
      diffuseColor.a=1.;
      diffuseColor.rgb=portraitExposure(map,vMapUv,diffuseColor.rgb);
      diffuseColor.rgb*=visibilityAt(vMapUv);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.2126,.7152,.0722))),study);
    `).replace('#include <tonemapping_fragment>',printResponse)
  }
  material.customProgramCacheKey=()=> 'rider-studio-shadows'
  const mesh=new T.Mesh(new T.PlaneGeometry(2,2),material)
  mesh.userData.study=study
  mesh.userData.meter=meter
  mesh.userData.lens=lensFocus.value
  mesh.onBeforeRender=()=>{
    const f=.5/Math.tan(camera.fov*PI/360)
    spread.set(f/camera.aspect,f)
  }
  return mesh
}
function lights(scene){
  const key=new T.DirectionalLight(0xfff6eb,2.91)
  key.position.set(3.4,5.7,-2.13)
  key.castShadow=true
  Object.assign(key.shadow.camera,{left:-1.54,right:1.54,bottom:-1.49,top:2.01,near:1,far:11})
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.mapSize.set(1536,1536)
  key.shadow.normalBias=.0019;key.shadow.bias=-.00018
  const rim=new T.DirectionalLight(0xbffaff,3.52)
  rim.position.set(-3,3.1,2.8)
  const face=new T.DirectionalLight(0xfff7ef,1.27)
  face.position.set(-1.18,.61,-3)
  scene.add(key,key.target,rim,face,new T.HemisphereLight(0xf0f9ff,0xdcd2cd,1.68))
  return [key,rim,face,scene.children.find(o=>o.isHemisphereLight)]
}
function floor(scene){
  const ground=new T.Mesh(new T.PlaneGeometry(20,20),sweepShadow())
  ground.rotation.x=-PI/2;ground.receiveShadow=true
  scene.add(ground)
  const marks=new T.Group();scene.add(marks)
  // A contact patch under each tyre, plus broad ambient occlusion.
  for(const [z,w,d,opacity] of [[0,.48,1.31,.21],[.538,.123,.349,.61],[-.557,.123,.349,.61]]){
    const m=new T.Mesh(new T.PlaneGeometry(w*2,d*2),new T.ShaderMaterial({
      depthWrite:false,transparent:true,uniforms:{opacity:{value:opacity}},
      vertexShader:'varying vec2 st; void main(){st=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 st; uniform float opacity; void main(){gl_FragColor=vec4(.013,.032,.054,opacity*exp(-4.5*dot(st,st)));}'
    }))
    m.position.set(0,.001,z);m.rotation.x=-PI/2;m.renderOrder=1
    marks.add(m)
  }
  for(const r of [1.165,1.199]){
    const ring=new T.Mesh(new T.RingGeometry(r,r+(r>1.17?.003:.006),200),
      new T.MeshBasicMaterial({color:0xf1fbfa,transparent:true,opacity:.52,depthWrite:false}))
    ring.rotation.x=-PI/2
    scene.add(ring)
  }
  return [marks,ground]
}

// One WebGL context, one rider. Only the rider's parent changes. The
// simulation does not advance, and no input reaches the trainer here.
export class Showroom {
  constructor(g,stage,reduced){
    this.g=g;this.stage=stage
    this.reduced=reduced;this.moving=!reduced
    this.angle=this.goal=angles.diagonal;this.pitch=.173;this.zoom=0;this.detail=false;this.bikeOnly=false;this.portrait=false
    this.kind='road';this.travel=null;this.time=0;this.exercise=false;this.spin=null;this.cadence=null
    this.state={lane:0,crank:1.21,wheel:0,speed:8,watts:149,reference:175,steer:0}
    this.scene=new T.Scene()
    this.camera=new T.PerspectiveCamera(28,1,.08,24)
    this.lights=lights(this.scene)
    this.expression='rest'
    this.rig='soft';this.azimuth=0;this.study=false;this.sculpting=false
    this.key=this.lights[0]
    const [marks,ground]=floor(this.scene)
    this.marks=marks;this.ground=ground
    this.target=new T.WebGLRenderTarget(1,1,{type:g.optics?.main.texture.type??T.HalfFloatType,
      samples:Math.min(4,g.ren.capabilities.maxSamples)})
    const quad=new T.PlaneGeometry(2,2)
    this.bg=new T.Mesh(quad,backdrop())
    this.target.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
    this.down=new PortraitDown()
    this.screen=studioPrint(this.target,this.camera)
    this.parent=g.hero.root.parent
    this.scene.add(g.hero.root)
    this.light(false)
    this.size()
  }
  light(daylight){
    this.daylight=daylight
    this.bg.material.uniforms.daylight.value=+daylight
    const edge=this.rig==='rim',side=this.rig==='side'
    this.bg.material.uniforms.rig.value=edge?2:side?1:0
    const soft=[[0xfff9f2,2.48],[0xffebde,3.81],[0xd9e6ff,.427],[0xe4eeff,1.014]]
    const day=[[0xfff5e4,2.81],[0xbffaff,3.17],[0xfff7ef,.88],[0xf0f9ff,1.42]]
    const weights=edge?[1.74,.58,1.81,.61]:side?[1.31,.54,.579,.702]:[1,1,1,1]
    for(const [i,light] of this.lights.entries()){
      const [color,power]=(daylight?day:soft)[i]
      light.color.set(color);light.intensity=power*weights[i]
      if(light.groundColor)light.groundColor.set(daylight?0xdcd2cd:0xe6d6cf)
    }
    this.ground.material.opacity=edge?.41:daylight?.59:.513
    this.aimLights(this.azimuth)
    this.focused=null;this.dirty=true
  }
  // Rotate the full three-light rig around the rider, never the camera.
  // Keep the key at ~7 m so the fine portrait shadow frustum stays valid.
  aimLights(degrees){
    this.azimuth=clamp(Math.round(degrees),-180,180)
    const yaw=this.azimuth*PI/180,c=cos(yaw),s=sin(yaw)
    const position=(v,x,y,z)=>v.set(c*x+s*z,y,c*z-s*x)
    const [,rim,fill]=this.lights
    const offset=this.keyOffset??=V()
    if(this.rig==='rim'){
      position(offset,-2.82,3.24,5.46)
      position(rim.position,3.66,2.12,2.86)
      position(fill.position,.52,.83,-3)
    }else if(this.rig==='side'){
      position(offset,6.27,2.69,-1.45)
      position(rim.position,-3.2,2.19,2.6)
      position(fill.position,-1.39,.91,-3)
    }else{
      if(this.daylight)position(offset,3.4,5.7,-2.13)
      else position(offset,4.37,3.84,-4.23)
      position(rim.position,-2.9,3.2,4.5)
      position(fill.position,-2.58,.69,-3.51)
    }
    this.dirty=true
  }
  size(){
    const {g,stage}=this,{width:w,height:h}=stage.getBoundingClientRect()
    if(!w||!h)return
    // Keep the entire pose between the title and the angle controls on
    // short touch screens, where both have a fixed height.
    this.clearance=clamp(h/Math.max(1,h-84),1.293,1.7)
    // The top of a portrait phone can be occupied by the sensor housing.
    // Reserve this once per resize. Saved cards use their own full frame.
    const inset=parseFloat(getComputedStyle(stage).getPropertyValue('--camera-inset'))||0
    this.inset=clamp(inset/h,0,.26)
    const scale=Math.min(Math.max(1.2,window.devicePixelRatio||1),Math.sqrt(2600000/(w*h)))
    const width=Math.round(w*scale),height=Math.round(h*scale)
    g.canvas.style.width=w+'px';g.canvas.style.height=h+'px'
    this.camera.aspect=width/height
    this.camera.updateProjectionMatrix()
    g.ren.setSize(width,height,false)
    const type=g.optics?.main.texture.type??T.HalfFloatType
    if(this.target.texture.type!==type){
      this.target.dispose()
      this.target.texture.type=type
    }
    this.target.setSize(width,height)
    this.dirty=true
  }
  get drive(){
    return this.spin??previewSpin(this.time,this.state.watts,this.cadence)
  }
  get fraction(){
    if(!this.exercise)return phaseFraction(this.drive.crank)
    const cycle=this.time/4.25
    return cycle-Math.floor(cycle)
  }
  effort(watts,cadence=this.cadence){
    const previous=this.drive
    this.state.watts=clamp(Math.round(watts),0,500)
    this.cadence=cadence==null?null:clamp(Math.round(cadence),0,150)
    this.spin=this.moving?previous:setSpinRate(previous,this.state.watts,this.cadence)
    this.dirty=true
  }
  scrub(f){
    this.moving=false
    if(this.exercise)this.time=clamp(f)*4.25
    else this.spin=scrubSpin(this.drive,f)
    this.dirty=true
  }
  frame(dt=0,shot=null){
    const {g,camera,scene,state}=this,{ren,hero}=g
    const delta=Math.min(dt,.061)
    const turn=(this.goal-this.angle)%TAU
    const step=this.comparing?0:this.reduced?1:1-Math.exp(-13*delta)
    const diff=Math.atan2(sin(turn),cos(turn))
    const focus=+this.detail-this.zoom
    if(!shot&&!this.dirty&&!this.moving&&Math.abs(diff)<.0002&&Math.abs(focus)<.0002)return
    this.dirty=false
    this.angle+=diff*step;this.zoom+=focus*step
    const standing=this.standing||this.portrait
    if(this.moving&&!this.comparing){
      if(!standing)this.spin=advanceSpin(this.drive,delta,state.watts,this.cadence)
      this.time+=delta
    }
    Object.assign(state,this.drive)
    const r=standing?settings.road:settings[this.kind]
    hero.reduced=this.reduced
    hero.close=!standing
    hero.pose(r,state,this.time,0,false,standing)
    // Never carry bench positions into photos, another terrain, or a ride.
    if(this.travel&&r===settings.trail&&!shot)hero.trail.inspect(this.travel,hero.kit,state.crank)
    const hidden=[]
    if(standing){
      const fraction=this.exercise&&!this.portrait?this.fraction:0
      const progress=.5-.5*cos(TAU*fraction)
      hero.portrait(this.time,progress*progress*(3-2*progress),this.exercise&&!this.portrait,
        this.portrait?portraitLoads[this.expression]:0)
      for(const o of hero.root.children)if(o.visible&&o!==hero.kit)hidden.push(o)
      for(const l of hero.limbs)hidden.push(l.link)
      for(const o of hidden)o.visible=false
    }
    if(this.bikeOnly){
      const links=hero.limbs.map(l=>l.link)
      for(const o of hero.kit.children)if(!links.includes(o)&&o.visible)hidden.push(o)
      if(r.alpine)for(const hand of hero.road.hands)hand.bare()
      else for(const grip of hero.bars.grips)hidden.push(grip.glove)
      for(const o of hidden)o.visible=false
    }
    for(let j=1;j<=2;j++){
      const patch=this.marks.children[j]
      if(standing){
        const foot=hero.limbs[j-1].foot
        patch.position.set(foot.position.x,.001,foot.position.z-.049)
        patch.scale.set(1,.712,1)
      }else{
        const p=hero.trail.pose
        const z=r.alpine?(j===1?.538:-.557)
          :(j===1?p.rearY:p.frontY)*sin(p.pitch)+(j===1?p.rearZ:p.frontZ)*cos(p.pitch)
        patch.position.set(0,.001,z)
        patch.scale.set(1,1,1)
      }
    }
    this.marks.children[0].scale.y=standing?.42:1
    const {angle,pitch,zoom}=this
    const subject=hero.head.position
    const key=this.key,shadow=key.shadow
    if(this.portrait!==this.focused){
      this.focused=this.portrait
      Object.assign(shadow.camera,this.focused
        ?{left:-.39,right:.39,bottom:-.4,top:.38,near:5,far:9}
        :{left:-1.54,right:1.54,bottom:-1.49,top:2.01,near:1,far:11})
      shadow.intensity=this.daylight?(this.focused?.51:.84):(this.focused?.59:.51)
      shadow.normalBias=this.focused?.00049:.0019
      shadow.bias=this.focused?-.00009:-.00018
      shadow.camera.updateProjectionMatrix()
    }
    if(this.portrait)key.target.position.copy(subject)
    else key.target.position.set(0,0,0)
    key.position.copy(this.keyOffset).add(key.target.position)
    if(!this.bikeOnly&&!this.study&&!this.sculpting){
      hero.facial?.adapt?.(studioExposure(key,this.lights[3]),
        this.reduced||!this.moving||this.comparing||!!shot||dt<=0,'studio')
    }
    const full=this.bikeOnly?1.114:(r.alpine?1.64:1.76)+hero.fit.lift*1.52
    const wide=Math.abs(sin(angle))
    const viewH=Math.max(full*1.34,(.83+wide*1.32)/camera.aspect)
    const aim=V(0,full*.493,-.03).lerp(V(0,subject.y-.17,subject.z*.51),zoom)
    if(this.bikeOnly){
      const fork=this.frameView==='forkView'
      aim.set(0,.54,r.powder?-.151:-.015)
      aim.lerp(fork?V(0,.595,-.473):V(0,.401,.267),zoom)
    }
    // A fixed framing during squats makes the actual height change visible.
    const upright=this.exercise?.08*hero.fit.shoe+(hero.fit.thigh+hero.fit.shin)*.988+.713*hero.fit.chest:subject.y
    if(this.standing)aim.set(0,upright*.529+.002+zoom*(this.exercise?.129:.316),0)
    if(this.exercise&&this.standing)aim.z=-.206*hero.fit.chest
    if(this.portrait)aim.copy(subject).add(V(0,this.sculpting?-.027:-.043,.018))
    const faceSpan=this.sculpting?Math.max(.391,.332/camera.aspect):Math.max(.488,.436/camera.aspect)
    let span=this.portrait?faceSpan*hero.fit.head:this.standing?Math.max((upright+.19)*T.MathUtils.lerp(this.clearance,.673,zoom),(this.exercise?.88+.85*wide:.908)/camera.aspect):T.MathUtils.lerp(viewH,Math.max(1.048,1.11/camera.aspect),zoom)
    if(this.bikeOnly){
      const whole=Math.max(1.284,(r.powder?2.52:r.alpine?2.12:2.24)/camera.aspect)
      const close=this.frameView==='forkView'?Math.max(.94,.709/camera.aspect):Math.max(.681,.88/camera.aspect)
      span=T.MathUtils.lerp(whole,close,zoom)
    }
    if(shot)span=shot(aim,hidden)
    else if(this.inset){
      span/=1-this.inset
      aim.y+=span*this.inset*.5
    }
    // A longer lens keeps the nose and forehead in proportion at the same
    // framing. Return to the wider lens for the full bicycle and joint poses.
    const fov=this.portrait?19:28
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
    const distance=span*.5/Math.tan(camera.fov*PI/360)
    camera.position.set(sin(angle)*cos(pitch),sin(pitch),cos(angle)*cos(pitch))
      .multiplyScalar(distance).add(aim)
    camera.lookAt(aim)
    const tone=ren.toneMapping,clearState=ren.autoClear,exposure=ren.toneMappingExposure
    // Material diagnostics are local to one draw. Never carry the
    // neutral skin or garment into the next scene, rider card or ride.
    const proof=hero.suit?.proofMode,old=proof?.value
    const face=hero.facial?.study,skinStage=hero.facial?.stage
    const suitStage=hero.suit?.mesh.material.userData.stage
    const tagged=this.portrait&&!this.study&&this.target.texture.type===T.HalfFloatType
    if(skinStage)skinStage.value=+tagged
    if(suitStage)suitStage.value=+tagged
    this.screen.userData.study.value=+this.study
    this.screen.userData.meter.value=this.study||this.bikeOnly||this.sculpting?0:(meterFor[hero.profile.skin]??0)
    if(this.study&&proof)proof.value=-1
    if(face)face.value=+this.study
    let down,rig
    try{
      if(skinStage?.value&&!this.sculpting&&this.target.height>=684&&hero.facial.face.visible){
        down=this.down.place(hero,this.lights,this.target.height)
        rig=hero.facial.face.geometry
        hero.facial.face.geometry=this.down.high.geometry
      }
      ren.info.reset()
      ren.setRenderTarget(this.target)
      ren.render(this.bg,clear)
      ren.autoClear=false
      ren.render(scene,camera)
      focusEyes(this.screen.userData.lens,skinStage?.value&&!this.sculpting?hero.facial:null,camera,this.target.height)
      ren.autoClear=true
      ren.toneMapping=T.NeutralToneMapping
      ren.toneMappingExposure=1.02
      ren.setRenderTarget(null)
      ren.render(this.screen,clear)
    }finally{
      if(rig)hero.facial.face.geometry=rig
      down?.removeFromParent()
      if(proof)proof.value=old
      if(face)face.value=0
      if(skinStage)skinStage.value=0
      if(suitStage)suitStage.value=0
      for(const o of hidden)o.visible=true
      if(this.bikeOnly&&r.alpine)for(const hand of hero.road.hands)hand.squeeze(0,true,true)
      ren.autoClear=clearState;ren.toneMapping=tone;ren.toneMappingExposure=exposure
      ren.setRenderTarget(null)
    }
  }
  rotate(dx,dy){
    this.goal=this.angle=this.angle+dx
    this.pitch=clamp(this.pitch+dy,this.portrait?-.34:-.031,.66)
    this.dirty=true
  }
  dispose(){
    const {g,parent}=this
    parent.add(g.hero.root)
    this.scene.traverse(o=>{
      if(o.isMesh){o.geometry.dispose();o.material.dispose()}
    })
    this.down.dispose()
    this.key.shadow.dispose()
    this.target.dispose()
    this.bg.material.dispose();this.screen.material.dispose();this.bg.geometry.dispose();this.screen.geometry.dispose()
    this.scene.clear()
    g.canvas.style.width='100%';g.canvas.style.height='100%'
    g.resize()
  }
}

// The Korea gallery shares the optical response and compatible lighting rig.
export {backdrop,studioPrint,lights as studioLights}

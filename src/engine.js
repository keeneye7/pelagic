import * as T from 'three'
import {loadAlps} from './alps.js'
import {point} from './descent.js'
import {Effects} from './effects.js'
import {lighting,environment,Optics} from './atmosphere.js'
import {loadArt,World} from './world.js'
import {sin,cos,min,max,clamp,mix,smooth,floor,damp,TAU} from './route.js'

const V=(...args)=>new T.Vector3(...args)
import {Cyclist} from './rider.js'
export class Engine{
  async load(canvas){
    this.canvas=canvas
    this.scene=new T.Scene()
    this.scene.fog=new T.FogExp2(0x9bc6ed,.0023)
    this.cam=new T.PerspectiveCamera(66,1,.085,16500)
    this.sun=new T.DirectionalLight(0xfff5d5,3.1)
    this.sky=new T.HemisphereLight(0xe1f4ff,0xffdfbc,1.7)
    this.light=lighting()
    this.scene.add(this.sun,this.sun.target,this.sky)
    this.ren=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'})
    this.ren.shadowMap.enabled=true
    this.ren.shadowMap.type=T.PCFShadowMap
    this.ren.info.autoReset=false
    this.sun.castShadow=true
    Object.assign(this.sun.shadow.camera,{left:-46,right:46,top:46,bottom:-46,near:2,far:290})
    this.sun.shadow.camera.updateProjectionMatrix()
    this.sun.shadow.mapSize.set(2048,2048);this.sun.shadow.bias=-.000075;this.sun.shadow.normalBias=.036
    this.sun.shadow.radius=1.35
    const art=await loadArt()
    this.optics=new Optics(this.ren,this.cam,this.scene,this.light,art.air)
    this.art=art
    this.fantasy=new T.Group()
    this.fantasy.fog=this.scene.fog;this.peak=new T.Group()
    this.scene.add(this.fantasy,this.peak)
    this.world=new World(this.fantasy,this.light,art)
    this.hero=new Cyclist(this.scene);this.friend=new Cyclist(this.scene,true)
    this.effects=new Effects(this.fantasy)
    this.level=2;this.pov=0;this.reduced=false
    this.resize();this.clock=0
  }
  async mountains(){
    if(!this.loading)this.loading=loadAlps(this.peak,this.art)
    try{this.alps=await this.loading;return this.alps.route}
    catch(err){this.loading=null;throw err}
  }
  resize(){
    const w=this.canvas.clientWidth,h=this.canvas.clientHeight
    this.cam.aspect=w/h
    this.cam.updateProjectionMatrix()
    this.optics.resize(w,h,this.level)
  }
  render(ride,dt,menu=false){
    this.ren.info.reset()
    this.clock+=dt
    const {cam,world}=this,{s,route,lane,r}=ride,base=floor(s/72)*72
    this.fantasy.visible=!ride.alpine;this.peak.visible=ride.alpine
    if(ride.alpine){this.downhill(ride,dt,menu);return}
    const boost=smooth(0,1,ride.boost)
    const chase=menu||this.pov!==1,back=chase?4.3:.14
    const p=route.sample(s-back),ahead=route.sample(s+11)
    const high=chase?2.15:1.36
    const hero=this.hero.pose(r,ride,this.clock,base,!chase)
    this.friend.root.visible=this.companion!==false
    this.friend.pose(route.sample(ride.guide.s),ride.guide,this.clock,base)
    cam.position.set(p.x+lane,p.y+high+ride.flying*.78,base-s+back)
    cam.lookAt(ahead.x+lane*.71,ahead.y+(chase?.35:.94)+ride.flying*.31,base-s-11)
    cam.rotateZ(-ride.lean*(this.reduced?.04:.15))
    if(!chase){
      cam.position.set(0,1.37,.12).applyQuaternion(hero.quaternion).add(hero.position)
      cam.quaternion.copy(hero.quaternion)
      cam.rotateX(-.16)
      cam.rotateZ(-ride.lean*.76)
    }
    cam.fov=(chase?61:74)+(boost*8+ride.speed*.24)*(this.reduced?.25:1)
    cam.updateProjectionMatrix()
    if(menu||this.pov===2){
      const back=3.58, pos=route.sample(s-back)
      const side=cam.aspect<.85?-.72:menu?-1.48:-1.39*cos(this.clock*.32)
      cam.position.set(pos.x+side,pos.y+1.27+.068*sin(this.clock*.47)+ride.flying*.79,base-s+back)
      cam.lookAt(r.x+r.dx*7-.87+sin(this.clock*.21)*.19,r.y+r.dy*7+1.13,base-s-7)
      cam.fov=cam.aspect<1?56:42
      cam.updateProjectionMatrix()
    }
    this.effects.update(ride,base,this.clock,menu,this.ren.domElement.height,this.hero)
    world.update(s,route,cam,this.clock)
    environment(this.light,this.sun,this.sky,this.scene,cam,r,this.clock,base)
    this.optics.render(ride.speed,boost,!this.reduced)
  }
  downhill(ride,dt,menu){
    const {r,lane,route,s,guide,speed}=ride,{cam}=this
    const first=this.pov===1&&!menu,drone=this.pov===2||menu
    const hero=this.hero.pose(r,ride,this.clock,0,first)
    this.friend.root.visible=this.companion!==false&&Math.abs(guide.s-s)<95&&guide.s-s>1.65&&r.p+guide.s-s<route.length
    this.friend.pose(route.sample(guide.s),guide,this.clock,0)
    if(first){
      const fast=smooth(1,22,speed)
      const shift=this.reduced?0:fast
      const micro=(.002*sin(s*2.17)+.0015*cos(s*.89)+.0013*sin(s*4.5))*shift
      // Look into the bend. Stabilise the horizon separately from bike lean.
      cam.position.set(.008*sin(ride.crank)*shift,1.412-.057*shift+micro,-.045)
        .applyQuaternion(hero.quaternion).add(hero.position)
      const look=route.sample(r.p+1.55+speed*.096,true,true)
      const turn=Math.atan2(sin(look.yaw-r.yaw),cos(look.yaw-r.yaw))
      cam.rotation.set(r.pitch-.158+micro*.34,r.yaw+turn*.64-ride.steer*.018,
        (ride.lean+r.bank)*(this.reduced?.04:.36),'YXZ')
      cam.fov=75+shift*9
    }else{
      const back=drone?3.44:4.2
      const p=route.sample(r.p-back,true,true)
      const ahead=route.sample(r.p+(drone?4.2:6),true,true)
      const side=lane+(drone?(menu?-1.52:-1.27*cos(this.clock*.25)):0)
      const high=drone?1.21+.073*sin(this.clock*.53):2.07
      cam.position.fromArray(point(p,side,high))
      if(r.p<back)cam.position.addScaledVector(V(p.dx,p.dy,-p.dn),r.p-back)
      const aim=V().fromArray(point(ahead,lane*.68+(menu?-.96:0),drone?1.03:.45))
      if(menu)aim.lerp(V().fromArray(point(r,lane-.99,1.045)),.61)
      cam.lookAt(aim)
      cam.rotateZ(ride.lean*(this.reduced?.02:.135))
      cam.fov=drone?(cam.aspect<1?57:43):62+speed*(this.reduced?.04:.42)
    }
    cam.updateProjectionMatrix()
    this.alps.update(ride,cam,this.clock,dt,menu)
    environment(this.light,this.sun,this.sky,this.scene,cam,r,this.clock,0,this.alps.season.value)
    this.optics.render(speed,0,!this.reduced)
  }
}

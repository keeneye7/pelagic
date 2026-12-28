import * as T from 'three'
import {ChestCamera} from './roadPose.js'
import {Staging} from './staging.js'
import {prepareOcean} from './ocean.js'
import {surfCamera} from './surfCamera.js'
import {updateWeather} from './weather.js'
import {onWater} from './breaker.js'
import {FreerideWorld} from './freeride.js'
import {loadAlps} from './alps.js'
import {loadPowder} from './powder.js'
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
    this.ren.shadowMap.type=T.PCFSoftShadowMap
    this.ren.info.autoReset=false
    this.sun.castShadow=true
    Object.assign(this.sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:2,far:290})
    this.sun.shadow.camera.updateProjectionMatrix()
    this.sun.shadow.mapSize.set(2048,2048);this.sun.shadow.bias=-.000044;this.sun.shadow.normalBias=.019
    this.sun.shadow.radius=.926
    const [art]=await Promise.all([loadArt(),prepareOcean()])
    Object.assign(this.light,art.sky)
    this.chest=new ChestCamera()
    this.optics=new Optics(this.ren,this.cam,this.scene,this.light,art.air)
    this.optics.shadow=this.sun.shadow
    this.art=art
    this.fantasy=new T.Group()
    this.fantasy.fog=this.scene.fog;this.peak=new T.Group()
    this.ridge=new T.Group();this.powderGroup=new T.Group()
    this.scene.add(this.fantasy,this.peak,this.ridge,this.powderGroup)
    this.world=new World(this.fantasy,this.light,art)
    this.staging=this.world.queue=new Staging()
    this.hero=new Cyclist(this.scene,false,this.light);this.friend=new Cyclist(this.scene,true,this.light)
    this.optics.hero=this.hero;this.optics.friend=this.friend
    this.effects=new Effects(this.fantasy)
    this.level=2;this.pov=0;this.reduced=false
    this.resize();this.clock=0
  }
  preload(route,s){
    this.staging.clear()
    if(!route||route.powder||route.alpine)return
    if(route.extreme)this.freeride?.stage(route,s)
    else this.world.stage(route,s)
  }
  prepareLeg(ride,dt){
    if(ride.tour){
      const leg=ride.current
      if(ride.inbound!==leg){
        ride.inbound=leg
        this.staging.clear()
      }
      if(leg.end-ride.s<160&&ride.staged!==leg){
        ride.staged=leg
        const next=ride.legs[ride.leg+1]
        if(next)this.preload(next.route,next.start)
      }
      this.staging.step(dt)
    }
  }
  async snowField(){
    if(!this.snowReady)this.snowReady=loadPowder(this.powderGroup,this.art,this.light)
    try{this.powder=await this.snowReady;return this.powder.route}
    catch(err){this.snowReady=null;throw err}
  }
  async atlasCourse(id){
    if(this.atlas?.data.id===id)return this.atlas.route
    const {loadCourse}=await import('./atlas/world.js')
    const atlas=await loadCourse(this,id)
    this.atlas?.dispose()
    this.atlas=atlas
    return atlas.route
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
  compose(menu){
    const {cam}=this
    if(menu&&cam.aspect<.98){
      const p=this.hero.root.position
      // Keep the subject clear of the primary actions in portrait layouts.
      cam.lookAt(p.x,p.y+1.02,p.z)
      cam.fov=61
      cam.rotateX(.192)
    }
    cam.updateProjectionMatrix()
  }
  render(ride,dt,menu=false){
    this.ren.info.reset()
    this.clock+=dt
    const {cam,world}=this,{s,route,lane,r}=ride,base=floor(s/72)*72
    updateWeather(this.light,ride.skyMode,r,dt)
    this.optics.waterMotion=Math.max(r.surf||0,.81*(r.air||0))
    this.optics.cut=dt<=0||this.lastRoute!==route
    this.lastRoute=route
    this.optics.transition=menu?0:ride.fade||0
    this.optics.view=menu?-1:this.pov
    this.optics.motion=this.pov===2&&!menu?.51:1
    this.fantasy.visible=!ride.mountain;this.peak.visible=ride.alpine&&!route.atlas;this.ridge.visible=ride.extreme&&!ride.powder
    this.powderGroup.visible=ride.powder
    if(this.atlas)this.atlas.root.visible=this.atlas.route===route
    this.optics.mirror=route.atlas?this.atlas.river:null
    if(ride.powder){this.powder.render(this,ride,dt,menu);return}
    if(ride.extreme){
      this.freeride??=new FreerideWorld(this.ridge,this.light,this.art,ride.route)
      this.freeride.queue=this.staging
      this.freeride.render(this,ride,dt,menu)
      return
    }
    if(ride.alpine){this.downhill(ride,dt,menu);return}
    const boost=smooth(0,1,ride.boost)
    const first=this.pov===1&&!menu,orbit=menu||this.pov===2
    const hero=this.hero.pose(r,ride,this.clock,base,first)
    this.friend.root.visible=this.companion!==false&&Math.abs(ride.guide.s-s)<90
    this.friend.pose(route.sample(ride.guide.s),ride.guide,this.clock,base)
    const w=onWater(r,this.clock,lane,ride)
    const speed=smooth(1,22,ride.speed)
    const dynamic=this.reduced?.15:1
    const water=w.surf,flight=r.air
    const h=this.hero.height
    const distant=route.sample(s+mix(10,21,speed),false)
    const distantYaw=Math.atan2(distant.x-r.x,distant.s-s)
    const turn=clamp(distantYaw+r.yaw,-.73,.73)
    const dolly=surfCamera(this.clock,cam.aspect,water,flight,orbit&&!menu&&!this.reduced)
    const reveal=cam.userData.surfDolly=dolly?.strength??0
    const waveRoll=water*(.76+.26*sin(this.clock*.74))
    const u=hero.position.x
    const px=base-s
    if(first){
      // Eye height follows the rider but cancels most of the handlebar roll.
      cam.position.set(0,1.432+.007*sin(ride.crank*2)*dynamic,.021)
        .applyQuaternion(hero.quaternion).add(hero.position)
      const roll=(w.bank+ride.lean)*dynamic
      cam.rotation.set(w.pitch*(1.-flight*.53-water*.42)-.141+ride.flyV*.008,
        w.yaw-turn*.258-ride.steer*.022,roll*(.39-.26*flight),'YXZ')
      cam.fov=75+dynamic*(boost*7+speed*10)
    }else{
      const side=menu?(cam.aspect<.85?-.76:-1.42):orbit?1.64*cos(this.clock*.429):-.19+turn*.84-.538*waveRoll
      const swing=orbit?water*(menu?4.93:4.06+1.53*sin(this.clock*.56)):0
      // The wing is almost five times as wide as the rider. Let the
      // camera fall away as the spars open, then drift to the aft quarter.
      // Increase standoff in portrait without putting the lens in the sea.
      const soar=menu?0:smooth(.11,.994,flight)*(1.-reveal)
      const arc=this.clock*.217*dynamic
      const sweep=orbit?soar*(4.55*sin(arc+.81)+1.41*sin(arc*1.648)):0
      const portrait=clamp((1.49-cam.aspect)*.96,0,1.12)
      const lateral=side-swing+sweep
      const range=orbit?mix(menu?3.92:4.28,menu?2.35:3.14,water)
        +soar*(5.01+1.46*sin(arc*.816-.48)+7.98*portrait):
        4.46+1.29*flight+speed*dynamic*.38+soar*(.49+6.48*portrait)
      const fall=w.pitch*(.895-.47*flight-.52*water)
      const pitch=clamp(fall,-.66,.52)
      const yaw=-r.yaw+turn*(orbit?.134:.29)
      const hyp=range*cos(pitch)
      let back=hyp*cos(yaw)+lateral*sin(yaw)
      let dx=-hyp*sin(yaw)+lateral*cos(yaw)
      if(dolly){
        const direction=yaw+dolly.arc
        back=mix(back,dolly.distance*cos(direction),reveal)
        dx=mix(dx,-dolly.distance*sin(direction),reveal)
      }
      const above=orbit?1.32+.059*sin(this.clock*.42)+.19*water+soar*(1.44+1.42*sin(arc*.78-.65)):
        2.01+speed*.43-.68*water+.14*flight
      const desired=h+mix(above-range*sin(pitch),dolly?.height??0,reveal)-.17*ride.flying
      const prev=route.sample(s-back,false)
      let floorY=prev.y+.83
      if(water>.33){
        const waterH=onWater(prev,this.clock,u+dx-prev.x)
        floorY=waterH.y+(u+dx-prev.x)*waterH.bank+.45
      }
      cam.position.set(u+dx,max(desired,floorY),px+back)
      const nudge=menu?-.99:orbit?.28*sin(.3*this.clock):.28*turn
      const aim=menu?1.096:orbit?1.056-.128*reveal+soar*(1.32+.85*sin(arc*.68+1.1)):1.08+.46*flight+.17*speed
      const focus=orbit?.237*reveal+1.88*soar:1.4+flight*.52
      const axis=-r.yaw+turn*.64
      cam.lookAt(u+nudge*cos(yaw)+focus*sin(axis),h+aim+focus*sin(pitch),px+nudge*sin(yaw)-focus*cos(axis))
      const roll=(ride.lean*.368+w.bank*.336-.105*waveRoll-.174*turn)*dynamic
      cam.rotateZ(menu?0:clamp(roll,-.386,.386)*(1.-.31*reveal))
      cam.fov=orbit?(menu?(cam.aspect<1?56:42):54+water*4+flight*4):
        58.5+water*3.6+dynamic*(boost*6.3+speed*12.5)
      if(dolly)cam.fov=mix(cam.fov,dolly.fov,reveal)
    }
    this.compose(menu)
    cam.userData.pixels=this.canvas.height;cam.userData.low=this.level<2
    world.ocean.prepare(cam,s,route,base,this.clock,ride)
    this.effects.update(ride,base,this.clock,menu,this.ren.domElement.height,this.hero)
    world.update(s,route,cam,this.clock,ride)
    environment(this.light,this.sun,this.sky,this.scene,cam,r,this.clock,base)
    this.optics.render(ride.speed,boost,!this.reduced,-base)
  }
  downhill(ride,dt,menu){
    const {r,lane,route,s,guide,speed}=ride,{cam}=this
    const first=this.pov===1&&!menu,drone=this.pov===2||menu
    const hero=this.hero.pose(r,ride,this.clock,0,first)
    this.friend.root.visible=this.companion!==false&&Math.abs(guide.s-s)<95&&guide.s-s>1.65&&(route.loop||r.p+guide.s-s<route.length)
    this.friend.pose(route.sample(guide.s),guide,this.clock,0)
    if(first){
      this.chest.position(cam,hero,ride,this.clock,this.reduced)
    }else{
      const back=drone?3.44:4.2
      const p=route.sample(r.p-back,true,true)
      const ahead=route.sample(r.p+(drone?4.2:6),true,true)
      const side=lane+(drone?(menu?-1.52:-1.27*cos(this.clock*.25)):0)
      const high=drone?1.21+.073*sin(this.clock*.53):2.07
      cam.position.fromArray(point(p,side,high))
      if(!route.loop&&r.p<back)cam.position.addScaledVector(V(p.dx,p.dy,-p.dn),r.p-back)
      const aim=V().fromArray(point(ahead,lane*.68+(menu?-.96:0),drone?1.03:.45))
      if(menu)aim.lerp(V().fromArray(point(r,lane-.99,1.045)),.61)
      cam.lookAt(aim)
      cam.rotateZ(ride.lean*(this.reduced?.02:.135))
      cam.fov=drone?(cam.aspect<1?57:43):62+speed*(this.reduced?.04:.42)
    }
    this.compose(menu)
    if(route.atlas){
      this.atlas.update(this,ride,dt,menu)
      this.optics.render(speed,0,!this.reduced)
      return
    }
    this.alps.update(ride,cam,this.clock,dt,menu)
    const eyeSample=first?r:route.sample(r.p-(drone?3.44:4.2),true,true)
    environment(this.light,this.sun,this.sky,this.scene,cam,{...r,cover:eyeSample.cover,bore:eyeSample.bore,opening:eyeSample.opening,liftFade:menu?0:ride.lift},this.clock,0,this.alps.season.value)
    this.optics.render(speed,0,!this.reduced)
  }
}

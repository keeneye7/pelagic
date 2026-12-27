import * as T from 'three'
import {environment} from './atmosphere.js'
import {min,max,clamp,mix,smooth,sin,cos,floor,damp,abs} from './route.js'
import {mountainAssets,prepareFreeride,fieldBlock,fieldMaterial,trailSample,ranges,WheelTracks} from './trailField.js'
import {TrailFurniture} from './trailProps.js'
import {TrailParticles,sprayPrints} from './trailSpray.js'
import {ParkSun} from './snowV1Shade.js'
export {Freeride,freerideAcceleration,advanceFreeride} from './trailLine.js'
export {prepareFreeride} from './trailField.js'

const V=(...x)=>new T.Vector3(...x)
const BLOCK=90
const point=(r,off,h)=>V(r.x+off*r.dn,r.y+r.bank*off+h,r.z+r.dx*off)
const shifted=(r,p)=>({...r,x:r.x-p.x,z:r.z-p.z,y:r.y-p.y})

export class FreerideWorld {
  constructor(root,light,art,route){
    this.root=root;this.light=light;this.art=art;this.route=route
    this.parts=new Map();this.season={value:+route.snow}
    this.ready=false
    if(mountainAssets())this.install(mountainAssets())
    else this.loading=prepareFreeride().then(extra=>this.install(extra))
  }
  install(extra){
    const art={...this.art,...extra}
    art.parkSun=this.sunMap=new ParkSun(art,this.light)
    art.sprayCentres=sprayPrints()
    this.tracks=new WheelTracks()
    this.mats={field:fieldMaterial(art,this.season,this.tracks),deck:fieldMaterial(art,this.season,this.tracks,true)}
    this.horizon=ranges(art,this.season,this.light)
    this.root.add(this.horizon)
    this.props=new TrailFurniture(art,this.season,this.light)
    this.particles=new TrailParticles(this.root,this.season,this.light,{crust:art.plume,
      park:art.parkSun,centres:art.sprayCentres})
    this.ready=true
  }
  stage(route,s){
    if(!this.ready)return
    const b=floor(s/BLOCK)
    this.queue.plan('park',b-2,b+14,id=>this.parts.has(id)?null:this.make(id,route))
  }
  make(id,route){
    const start=id*BLOCK
    const rows=Array.from({length:BLOCK*2+1},(_,j)=>trailSample(route,start+.5*j))
    const group=new T.Group()
    const land=fieldBlock(rows,start,this.mats)
    group.add(...land)
    this.props.dress(group,rows,route,start,land[0])
    return {group,first:rows[0],land}
  }
  build(id,route){
    const block=this.queue?.take('park',id)??this.make(id,route)
    this.root.add(block.group)
    if(block.group.userData.lift)this.props.cars.add(block.group.userData.lift)
    this.parts.set(id,block)
    return block
  }
  drop(id,block){
    this.root.remove(block.group)
    if(block.group.userData.lift)this.props.cars.delete(block.group.userData.lift)
    block.group.traverse(o=>{
      if(o.isInstancedMesh)o.dispose()
      if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose()
    })
    this.parts.delete(id)
  }
  update(ride,cam,time,dt,menu,showGuide=true,motion=true){
    if(!this.ready)return
    const {route,r,s}=ride
    const b=floor(s/BLOCK)
    this.route=route
    this.season.value=menu||!dt?+route.snow:damp(this.season.value,+route.snow,2.6,dt)
    const origin=this.origin=route.sample(b*BLOCK)
    const a=b-2,end=b+14
    for(const [id,m] of this.parts)if(id<a||id>end)this.drop(id,m)
    for(let i=a;i<=end;i++){
      const m=this.parts.get(i)??this.build(i,route)
      const {group,first}=m
      group.position.set(first.x-origin.x,first.y-origin.y,first.z-origin.z)
      for(const child of group.children){
        const limit=child.userData.limit
        if(limit)child.visible=abs(i-b)<=limit&&!(child.userData.buried&&this.season.value>.94)
        if(child.userData.caster)child.castShadow=abs(i-b)<2
      }
    }
    // Distant terrain follows the long descent and ignores short lips.
    // Lateral motion and the sudden drop at a jump keep their parallax.
    const a0=route.sample(s-103),a1=route.sample(s+103)
    const b0=route.sample(s-51),b1=route.sample(s+51)
    const rolling=k=>.21*(a0[k]+a1[k])+.29*(b0[k]+b1[k])-origin[k]
    this.horizon.position.set(rolling('x')-141*sin(s*.00086),rolling('y')+37*sin(s*.0026),rolling('z')+113*cos(s*.00079))
    this.horizon.rotation.y=-.12+.18*sin(s*.00063)
    this.tracks.update(ride)
    this.particles.update(ride,origin,cam,time,dt,menu,showGuide,motion)
    this.props.update(time,s)
  }
  cyclist(mount,rider,r,origin,time,first=false){
    const a=shifted(r,origin)
    const rise=rider.flying||0,angle=Math.atan2(rider.flyV||0,max(3,rider.speed))
    const fly=smooth(.01,.52,rise)
    const elapsed=rider.airTime||0
    const hover=fly*sin(min(1,elapsed*.55)*Math.PI)
    const touch=sin((rider.landing||0)*Math.PI)
    if(rise){
      const glide=mix(rider.launchPitch??a.pitch,clamp(angle*.79+.048,-.416,.327),smooth(.0,.27,elapsed))
      const weight=rider.flyV>0?1:smooth(.0,3.62,rise)
      a.pitch=mix(a.pitch,glide,weight)
    }
    a.pitch-=touch*.063
    const whip=hover*(first?.096:.218+.218*(rider.effort||0))*sin(.013*r.s)
    a.yaw+=whip
    a.bank=a.bank*(1.-fly*.85)+whip*.518
    const lean=clamp((rider.lean||0)*.738,-.413,.413)
    a.y-=.063*touch
    const turning=rider.crank+(rider.poseOffset||0)
    const crank=rise?mix(rider.popCrank??turning,rider.standCrank??turning,smooth(0,.21,elapsed)):turning
    const crouch=2.19*smooth(4,21,rider.speed)+.46*touch+.26*hover
    const pose=mount.pose(a,{...rider,lean,crank,boost:crouch,flyV:0},time,0,first)
    pose.position.z=a.z+rider.lane*r.dx
    return pose
  }
  camera(engine,ride,menu,origin,time){
    const {cam,reduced}=engine,{speed,route,s,lane,r}=ride
    const first=engine.pov===1&&!menu,drone=engine.pov===2||menu
    const rise=ride.flying||0,fast=smooth(1,22,speed)
    const flight=smooth(.02,1.68,rise)
    const movement=reduced?.18:1
    const wiggle=(.016*sin(s*.88)+.009*sin(s*3.41)+.006*sin(s*4.62))*movement*fast*(1.-flight)
    const shock=movement*sin((ride.landing||0)*Math.PI)
    const lean=clamp(.75*ride.lean+r.bank,-.71,.71)
    const near=shifted(r,origin)
    if(first){
      // Anchor the helmet to the bicycle's coordinate system. A world-space
      // offset would expose the cut end of an arm on steep descents.
      const bike=engine.hero.root
      cam.position.set(.011*sin(ride.crank)*movement,1.414+.52*wiggle-.053*shock,-.076)
        .applyQuaternion(bike.quaternion).add(bike.position)
      const now=route.sample(s+1.13+speed*.104)
      const yaw=mix(bike.rotation.y,now.yaw,.48)-.013*ride.steer
      cam.rotation.set(bike.rotation.x-.151-.018*shock,
        yaw,lean*movement*.407,'YXZ')
      cam.fov=75+movement*(fast*11+flight*3.7)
    }else{
      const trail=(menu?3.93:drone?3.72:4.05)+flight*.94
      const back=shifted(route.sample(s-trail),origin)
      const offset=menu?(cam.aspect<1?-.71:-1.36):drone?1.18*sin(time*.278):clamp(5.*r.curvature,-.38,.38)
      const height=drone?1.37+sin(time*.52)*.078:1.85+.143*fast+.098*flight
      const h=height+rise+wiggle-.096*shock
      const angle=sin(.023*s+1.2)
      cam.position.copy(point(back,lane+offset+angle*.62*movement*flight,h))
      if(rise){
        // Continue along the takeoff arc before tilting down to reveal the
        // landing. Looking back at the ground would kick the camera at a lip.
        const lift=smooth(.014,1.06,ride.airTime||0)
        const entry=-sin(ride.launchPitch||0)*trail
        const arc=mix(entry,2.12-.72*clamp(ride.flyV/8,-1,1),lift)
        const weight=ride.flyV>0?1:smooth(0.,4.02,rise)
        const y=near.y+arc+h+r.bank*lane
        cam.position.y=mix(cam.position.y,y,weight)
      }
      const sight=point(near,lane,(drone?1.29:1.789)+rise)
      if(drone){
        const follow=shifted(route.sample(s+4.1),origin)
        const target=point(follow,lane*.56,.83+rise*.92)
        sight.lerp(target,menu?.313:.236)
        if(menu){
          cam.position.y=max(back.y+.57,near.y+h+clamp(back.y-near.y,-.18,.487))
          sight.y=near.y+1.311+rise
          sight.addScaledVector(V(r.dn,0,r.dx),-.76)
        }
      }else{
        const lead=shifted(route.sample(s+4),origin)
        sight.lerp(point(lead,.74*lane,1.88+rise*.84),.184)
      }
      cam.lookAt(sight)
      cam.rotateZ((drone?.135:.29)*lean*movement)
      cam.fov=drone?(cam.aspect<1?56:menu?46:43):58+movement*(fast*10.7+flight*2.8)
    }
    engine.compose(menu)
  }
  render(engine,ride,dt,menu){
    const {route,s,guide,speed,r}=ride
    const {clock:time,cam,hero,friend,light,scene}=engine
    const origin=route.sample(floor(s/BLOCK)*BLOCK)
    this.cyclist(hero,ride,r,origin,time,engine.pov===1&&!menu)
    friend.root.visible=engine.companion!==false&&guide.s>s+2.4&&guide.s<s+99
    this.cyclist(friend,guide,route.sample(guide.s),origin,time)
    this.camera(engine,ride,menu,origin,time)
    this.update(ride,cam,time,dt,menu,friend.root.visible,!engine.reduced)
    const sample={...shifted(r,origin),snow:this.season.value}
    environment(light,engine.sun,engine.sky,scene,cam,sample,time,0,this.season.value)
    light.drift.value.x+=origin.x;light.drift.value.y+=origin.z
    this.sunMap?.bake(engine,route,origin,this.parts)
    engine.optics.render(speed,0,!engine.reduced,origin)
  }
}

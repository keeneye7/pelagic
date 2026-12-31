// SPDX-License-Identifier: MIT
import * as T from 'three'
import {CockpitArms} from './arms.js'
import {environment} from '../atmosphere.js'
import {clamp,damp,mix,smooth} from '../route.js'
import {seongsuOffset,southSun} from './places/seongsu.js'
import {District} from './places/index.js'
import {persona,raceProfile,Actor,Traffic} from './people/index.js'
import {positionCamera,timingLine,cockpit} from './camera.js'
import {coat,removeCoat,skinTag} from './lens.js'

import {slopeLight} from '../landscape/daylight.js'
import {skyDistrict,sunSetting,lightFaces} from './daylight.js'
const mistColor=new T.Color(.63,.76,.86)
function sunlight(world,g,ride,dt,menu,shade,land){
  const {light:l,sun,sky,cam,clock,scene}=g
  const {r,skyMode,route}=ride
  const id=skyDistrict(route)
  environment(l,sun,sky,scene,cam,r,clock,0)
  l.liftFade.value=timingLine(ride,menu)
  // The clear afternoon in the south-bank passage has higher light from
  // the landward side. Make the transition over several hundred metres.
  const metres=seongsuOffset(route,ride.s)
  const aperture=skyMode===0&&metres>-540&&metres<740?
    smooth(-540,-183,metres)*(1-smooth(372,740,metres)):0
  const daylight=world.daylight=g.optics.cut||dt===0||world.daylight==null?aperture:damp(world.daylight,aperture,2.8,dt)
  const weight=land&&skyMode===0?land.daylight(ride.s):0
  const value=mix(mix(sunSetting(id,skyMode),.137,weight),.079,aperture)
  const adjust=(old,v)=>g.optics.cut||dt===0||old==null?v:damp(old,v,2.8,dt)
  const gold=world.gold=adjust(world.gold,value)
  const fog=world.mist=adjust(world.mist,skyMode===4?.76:Number(skyMode===2))
  const inland=route.landmarks.length>0
  l.gold.value=l.evening.value=gold
  l.marine.value=fog
  l.alps.value=inland?.085:.52
  l.inland.value=inland?.74:.51
  l.fieldY.value=cam.position.y+(inland?270:226)
  l.fieldSize.value=inland?2.22:2.78
  l.clearReach.value=daylight
  l.hazeVisibility.value=(.85-.45*fog)*(1.-.974*daylight)
  l.drift.value.set(clock*2.98,-clock*.93)
  const dir=l.sun.value.set(mix(id==='river'?.87:-.86,southSun.x,daylight),
    mix(.84,.11,gold)+.15*daylight,mix(.57,southSun.z,daylight)).normalize()
  const anchor=sun.target.position.set(r.x+r.dx*12,r.y+r.dy*8,r.z-12*r.dn)
  sun.position.copy(anchor).addScaledVector(dir,132)
  l.lightTint.value.setRGB(1.106+gold*.23,1.019-gold*.3,.916-gold*.57)
  sun.color.copy(l.lightTint.value)
  sun.intensity=(3.61-1.41*gold)*(1-.78*fog)*(1-.79*r.cover)*(1-.18*shade*(1.-daylight))
  sky.color.setRGB(.59+fog*.15-daylight*(.052+.067*shade),.785-gold*.21+fog*.12,
    1.062-gold*.1+daylight*(.042+.138*shade))
  sky.groundColor.setRGB(.408+gold*.051,.361,.324)
  sky.intensity=(1.29-.18*gold+.16*fog)*(1-.52*r.cover)*(1-(.28+.069*daylight)*shade)
  scene.fog.color.setRGB(.638+gold*.085,.806-gold*.258,.99-gold*.48).lerp(mistColor,fog)
  scene.fog.density=(inland?.00059:.00078)+.00067*fog
  const warmth=world.warmth=adjust(world.warmth,weight)
  world.printAmount=warmth*(1-r.cover)*(1-.78*shade)
  world.veil=land?.veil??0
  slopeLight(g,warmth)
}

// Districts are not mixed into the legacy atlas registry. The current and
// immediately approaching scenery can coexist under separate local origins.
export class KoreaWorld{
  constructor(g){
    this.g=g
    this.arms=new CockpitArms()
    this.root=new T.Group()
    this.root.name='Korea'
    this.root.visible=false
    g.scene.add(this.root)
    this.stages=new Map()
    this.traffic=new Traffic(this.root)
    this.actor=new Actor(this.root,g.light)
    this.showing=null
    this.actor.root.visible=false
  }
  prepare(bundle,warm=false){
    const {route,doc,group,special,terrain}=bundle
    if(this.stages.has(route))return
    const g=this.g,root=new T.Group()
    root.name=route.mode
    root.visible=false
    const district=new District(root,route,doc,group,special,terrain,route.spans,{art:g.art,light:g.light})
    try{
      if(warm)district.update(0,null,g.level>0,g.clock,null)
      this.root.add(root)
      this.stages.set(route,{root,district})
    }catch(err){district.dispose();throw err}
  }
  keep(...routes){
    for(const [route,stage] of this.stages)if(!routes.includes(route)){
      stage.district.dispose()
      stage.root.removeFromParent()
      this.stages.delete(route)
    }
  }
  reset(){
    if(this.previous){
      this.g.hero.configure(this.previous)
      this.previous=null
    }
    this.g.hero.root.visible=true
    this.root.visible=false
    this.showing=null
    this.g.lastRoute=null
  }
  rider(g,ride,first){
    const plan=ride.korea,{id,role}=plan.pilot
    if(this.showing!==plan){
      this.previous??=g.hero.profile
      const options=plan.profiles[id]
      const p=persona(role,id,options)
      // Keep the complete original Cyclist for Yuna and Pelagic road kits.
      // The actor has extra rigs for city bars, under-seat steering, and
      // clothing that isn't part of the racing Cyclist's wardrobe.
      const profile=raceProfile(p,options)
      this.standard=!!profile
      if(this.standard)g.hero.configure(profile)
      else this.actor.set(role,id,options??{})
      this.showing=plan
    }
    const root=this.actor.root
    root.visible=!this.standard
    g.hero.root.visible=this.standard
    g.friend.root.visible=false
    if(this.standard){
      g.hero.close=true
      g.hero.pose(ride.r,ride,g.clock,0,first,false,g.leadCue)
    }else{
      const {r,lane,crank,rpm,watts,steer,speed}=ride
      root.position.set(r.x+lane*r.dn,r.y+lane*r.bank,r.z+lane*r.dx)
      const yaw=r.yaw-clamp(Math.atan2(steer,Math.max(speed,3)),-.155,.155)
      const roll=ride.lean*(role==='low'?.56:.89)
      root.rotation.set(r.pitch,yaw,r.bank+roll,'YXZ')
      // The GPS display is populated by update even for a static preview.
      this.actor.setFirst(first)
      this.actor.update({state:ride,time:ride.time,travel:ride.distance,crank,rpm,watts,roll})
    }
  }
  render(g,ride,dt,menu){
    for(const [route,item] of this.stages)item.root.visible=route===ride.route
    const {district}=this.stages.get(ride.route)
    const plan=ride.korea
    const first=plan.view===4
    this.rider(g,ride,first)
    const focus=plan.view===0&&ride.focus&&(menu||ride.s-ride.origin<19)?ride.focus:null
    if(first)cockpit(g,ride,this.standard?null:this.actor)
    else positionCamera(g.cam,ride,{menu,reduced:g.reduced,focus,crossings:district.ctx.crossings})
    const shade=district.shade(ride.s)
    sunlight(this,g,ride,dt,menu,shade,district.ctx.land)
    district.update(ride.s,focus,g.level>0,g.clock,g.cam,g.level>=2)
    this.traffic.update(ride.route,ride,ride.origin,plan.density,ride.time,
      plan.pilot,plan.cast,{camera:g.cam,quality:Math.min(2,g.level),seed:plan.seed,
        portraits:g.level>=2&&!g.profile,staged:g.stagedCrowd&&!menu&&ride.time>0,
        side:plan.view===1,reduced:g.reduced,
        profiles:plan.profiles,guest:plan.guest,obstacles:district.obstacles,
        roadside:district.ctx.roadside,sun:g.light.sun.value,shadeAtStation:district.shadeAtStation})
    if(plan.film){
      // Meter the sky opening, not the image. One shaded stem should not
      // pump the exposure. Leave direct illumination on the sunlit bank.
      const sight=district.shadeAtStation(ride.s,ride.lane,1.39)
      const occlusion=.659*shade+.341*sight
      this.ambient=g.optics.cut||dt===0||this.ambient==null?occlusion:
        damp(this.ambient,occlusion,occlusion>this.ambient?5.18:3.26,dt)
      coat(g.optics,this,ride)
    }else this.ambient=null
    g.optics.view=menu?-1:[4,5,2,3,1,6,7][plan.view]
    g.optics.motion=menu?0:[.74,.36,.53,.27,1.08,.28,.17][plan.view]
    const tag=skinTag(g,ride,this.standard?g.hero:this.actor.rig)
    const prior=tag?.value
    const daylight=lightFaces(this,district,ride,shade)
    const radius=g.sun.shadow.radius
    if(this.warmth>0)g.sun.shadow.radius=mix(radius,2.13,this.warmth)
    if(tag)tag.value=1
    try{
      if(first&&this.standard)this.arms.bind(g.hero)
      g.optics.render(ride.speed,0,!g.reduced,0,ride)
    }finally{
      g.sun.shadow.radius=radius
      this.arms.restore()
      if(tag)tag.value=prior
      daylight?.set(1,1,0)
    }
  }
  dispose(){
    this.arms.dispose()
    removeCoat(this.g.optics)
    this.reset()
    this.keep()
    this.actor.dispose()
    this.traffic.dispose()
    this.root.removeFromParent()
  }
}

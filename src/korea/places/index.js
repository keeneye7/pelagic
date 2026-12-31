// SPDX-License-Identifier: MIT
import * as T from 'three'
import {clamp} from '../../route.js'
import {Batch,Finishes} from './batch.js'
import {RoadIndex,stageSpans,portalStations} from './station.js'
import {landmark,cityBlocks} from './landmarks.js'
import {bridgeType} from './guide.js'
import {centreline,train} from './spans.js'
import {landProfile} from './landscape.js'
import {Paving} from './ribbon.js'
import {Terrain} from './terrain.js'
import {Furniture} from './furniture.js'
import {Trees} from './trees.js'
import {windmill,riverPavilion} from './traverse.js'
import {bridgePasses,shadeAt,displayBridge} from './crossings.js'
import {RiverEdge} from './river.js'
import {Streets} from './streets.js'
import {Corridor} from './corridor.js'
import {forecourt} from './palace.js'
import {Sunprint} from './sunprint.js'
import {southBlockers,southShadeAt} from './seongsu-light.js'
import {seongsuStation,seongsuWeight} from './seongsu.js'
import {Penumbra} from './penumbra.js'
import {Roadside,Village} from './roadside.js'

export {guide,bridgeType,framePlace} from './guide.js'
export {modelStation,stageSpans} from './station.js'

const mountain=new Set(['bugak','namsan','jungmi','misi','hangye','daegwal'])
const coastline=new Set(['jeju','gangwon','gyeongbuk'])
const towers=new Set(['tower','gold','lotte'])

class City{
  constructor(root,ctx){
    this.ctx=ctx
    this.blocks=new Batch(root,false,ctx.finishes)
    this.blocks.survey=!!ctx.finishes.uniforms.krRoofs
    this.works=new Batch(root,true,ctx.finishes)
    this.motion=new Batch(root,false)
    this.rail=ctx.special?.landmarks
      .filter(p=>p.type==='rail'||p.name==='잠실철교')
      .map(item=>({item,line:centreline(item)}))??[]
  }
  update(mid,high,focus,time){
    const {index,special,urban}=this.ctx
    if(!special)return
    const key=Math.floor(mid.s/72)+'|'+high+'|'+(focus?.name??'')
    if(this.key!==key){
      this.key=key
      this.blocks.reset()
      this.works.reset()
      cityBlocks(this.blocks,special,mid,high||focus?urban?436:728:328,focus)
      const visible=[]
      for(const lm of special.landmarks){
        const distance=Math.hypot(lm.xy[0]-mid.x,-lm.xy[1]-mid.z)
        const radius=bridgeType(lm.type)?1540:towers.has(lm.type)?2350:high?769:520
        if(distance>radius&&lm.name!==focus?.name)continue
        this.works.coarse=(!high||distance>227)&&lm.name!==focus?.name
        landmark(this.works,displayBridge(this.ctx,lm),index)
        if(lm.type==='gwang'&&distance<384)forecourt(this.works,lm)
        visible.push(lm)
      }
      this.blocks.finish()
      this.works.finish()
      this.active=this.rail.filter(r=>visible.includes(r.item))
    }
    if(!this.active?.length&&!this.motion.count)return
    this.motion.reset()
    for(const {item,line} of this.active)train(this.motion,displayBridge(this.ctx,item),line,time)
    this.motion.finish()
  }
  dispose(){this.blocks.dispose();this.works.dispose();this.motion.dispose()}
}

function landmarkAtDistance(root,ctx){
  if(ctx.region!=='cross')return null
  const part=ctx.doc.info.n
  if(part!==1&&part!==20&&part!==21)return null
  const skyline=new T.Group()
  const fixed=new Batch(skyline,false,ctx.finishes,'street')
  root.add(skyline)
  let moving,rotor
  if(part===1){
    rotor=new T.Group()
    skyline.add(rotor)
    moving=new Batch(rotor,false,ctx.finishes,'street')
    const axis=windmill(fixed,moving,ctx)
    rotor.position.set(axis.x,axis.y,axis.z)
    rotor.rotation.y=axis.yaw
    moving.finish()
  }else riverPavilion(fixed,ctx)
  fixed.finish()
  return {
    update(s,time){
      const d=part===20?ctx.route.length-s:s
      skyline.visible=d<2100
      if(rotor&&skyline.visible)rotor.rotation.z=.25-time*.714
    },
    dispose(){
      fixed.dispose()
      moving?.dispose()
      skyline.removeFromParent()
    }
  }
}

export class District{
  constructor(scene,route,doc,group,special,pack,spans,{art,light}={}){
    const root=this.root=new T.Group()
    const region=typeof group==='string'?group:group.id
    root.name='Pelagic • '+doc.id
    const clock={value:0}
    const ctx=this.ctx={
      region,route,doc,group,special,pack,clock,art,viewpoint:{value:new T.Vector3()},
      spans:spans??stageSpans(doc,group),
      urban:region==='city',climb:mountain.has(region)||region==='cross'&&doc.info.n===13,
      coast:coastline.has(region),han:region==='river'||region==='seoulwest'||!!special?.reused,
      finishes:new Finishes(light,clock,art)
    }
    ctx.land=landProfile(ctx)
    ctx.roadside=new Roadside(ctx)
    this.previousWalk=route.walkAt
    route.walkAt=ctx.roadside.walkAt
    ctx.index=new RoadIndex(route,ctx.spans)
    ctx.timing=portalStations(route,ctx.index)
    ctx.primary=bridgePasses(ctx)
    ctx.terrain=this.terrain=new Terrain(root,ctx)
    ctx.corridor=new Corridor(ctx)
    ctx.crossings=[...ctx.primary,...ctx.corridor.extra].sort((a,b)=>a.start-b.start)
    ctx.river=new RiverEdge(ctx)
    ctx.street=new Streets(ctx)
    ctx.penumbra=new Penumbra(ctx)
    const blockers=southBlockers(ctx)
    if(blockers){
      const r=route.sample(seongsuStation(route),true)
      this.south=ctx.finishes.uniforms.krCauseway={value:new T.Vector4(r.x,r.y,r.z,0)}
    }
    this.shadeAtStation=(s,lane=0,height=1.39)=>
      southShadeAt(ctx,blockers,s,lane,this.shade(s),height)
    ctx.sunprint=new Sunprint(ctx)
    this.paving=new Paving(root,ctx)
    this.city=new City(root,ctx)
    this.village=new Village(root,ctx)
    this.distant=landmarkAtDistance(root,ctx)
    this.furniture=new Furniture(root,ctx)
    this.trees=new Trees(root,ctx)
    scene.add(root)
  }
  get obstacles(){return this.furniture.obstacles}
  shade(s){return shadeAt(this.ctx.crossings,s)}
  update(s,focus=null,high=true,time=0,camera=null,civil=high){
    const {route,clock}=this.ctx
    const p=clamp(s,0,route.length)
    const mid=route.sample(p,true,true)
    clock.value=time
    this.ctx.viewpoint.value.set(p,mid.x,mid.z)
    this.ctx.finishes.uniforms.krCivil.value=Number(high&&civil)
    if(this.south)this.south.value.w=seongsuWeight(route,p)
    this.paving.update(p,high)
    this.terrain.update(mid,high)
    this.terrain.water.seongsu?.update(mid.s)
    this.city.update(mid,high,focus,time)
    this.village.update(mid,high)
    this.distant?.update(p,time)
    this.furniture.update(p,high,focus)
    this.trees.update(p,high,focus,camera)
    this.ctx.penumbra.update(p,high)
    this.ctx.sunprint.update(mid,high)
  }
  dispose(){
    if(this.disposed)return
    this.disposed=true
    this.root.removeFromParent()
    this.terrain.dispose()
    this.paving.dispose()
    this.city.dispose()
    this.village.dispose()
    if(this.ctx.route.walkAt===this.ctx.roadside.walkAt){
      if(this.previousWalk)this.ctx.route.walkAt=this.previousWalk
      else delete this.ctx.route.walkAt
    }
    this.distant?.dispose()
    this.furniture.dispose()
    this.trees.dispose()
    this.ctx.finishes.dispose()
    this.ctx.penumbra.dispose()
    this.ctx.sunprint.dispose()
  }
}

// SPDX-License-Identifier: MIT
// Accepted stations, in metres down the conditioned itinerary. The OSM node
// and signed lateral offset survive the relocation outside the game pavement.
import {at,modelStation} from './station.js'
import {underBridge} from './crossings.js'
import {roadLevel} from './corridor.js'
import {streetObject} from './transit.js'

const service={
  subway_entrance:[3.78,0],bicycle_repair_station:[.87,1],bicycle_rental:[2.62,2],
  bus_stop:[2.84,3],drinking_water:[.91,4],viewpoint:[3.23,5],street_lamp:[.53,6],tree:[1.18,7]
}
const other={viewpoint:'viewpoint',tree:'tree',water:'drinking_water',rental:'bicycle_rental',lamp:'street_lamp'}
const both=[-1,1]
const lanes=new Set(['street','local','highway','lane'])
const motor=(ctx,s,way)=>lanes.has(ctx.roadside.read(s).type)&&
  !['cycleway','path','footway','pedestrian','track','steps'].includes(way)

function onGround(ctx,s,margin){
  return s>margin&&s<ctx.route.length-margin&&!ctx.timing.some(t=>Math.abs(t-s)<margin+6)&&
    !ctx.index.on('bridge',s,margin)&&!ctx.index.on('tunnel',s,margin+4)&&
    !underBridge(ctx.crossings,s,margin+4)
}
function nextToBuilding(rows,x,z,radius){
  for(const [e,n,,w,d,,yaw] of rows??[]){
    const dx=x-e,dz=z+n
    if(Math.abs(dx)+Math.abs(dz)>w+d+2*radius)continue
    const c=Math.cos(yaw),v=Math.sin(yaw)
    if(Math.abs(dx*c-dz*v)<w*.5+radius&&Math.abs(dz*c+dx*v)<d*.5+radius)return true
  }
  return false
}
function position(ctx,s,lane,radius){
  const r=ctx.route.sample(s,true,true)
  if(Math.abs(r.curvature)*(Math.abs(lane)+radius)>.81)return null
  if(lane<0&&ctx.river.lip(s)&&Math.abs(lane)+radius>ctx.river.lip(s))return null
  if(ctx.urban&&lane<0&&s>1913&&s<2112)return null
  const [x,,z]=at(r,lane)
  if(ctx.index.nearest(x,z,7.08+radius)||ctx.terrain.shore.kind(x,z)||
    nextToBuilding(ctx.special?.buildings,x,z,radius)||
    nextToBuilding(ctx.pack.roadside?.buildings,x,z,radius))return null
  return {x,y:roadLevel(ctx,x,z),z,lane,side:Math.sign(lane),s,radius,yaw:r.yaw}
}
function junction(ctx,rows,node,x,n,kind,detail,source,way,roadType){
  const s=modelStation(ctx.doc,source)
  if(!onGround(ctx,s,8))return
  const r=ctx.route.sample(s,true,true)
  const road=ctx.roadside.read(s)
  // The smoothed corner can miss an intersection by an entire carriageway.
  // Don't transplant its signals onto whichever leg happens to be closer.
  if(Math.hypot(r.x-x,r.z+n)>6.4||Math.abs(r.curvature)>.044||road.surface>=2)return
  if(kind==='traffic_signals'&&!motor(ctx,s,roadType))return
  const river=ctx.river
  if([river.zebra,river.slow,river.caution,...river.tread,...river.humps,...river.turns]
    .some(m=>Math.abs(m-s)<10))return
  const lights=motor(ctx,s,roadType)&&(kind==='traffic_signals'||detail===1)
  rows.push({s,source,node,kind,way,roadType,lights,paint:kind==='crossing'})
}

// OSM often tags both a crossing and a separate light a few metres away.
// Prefer the painted position, with at most one armature per intersection.
function resolveJunctions(rows){
  const list=[]
  for(const row of rows.sort((a,b)=>Number(b.paint)-Number(a.paint)||a.s-b.s)){
    const near=list.find(p=>Math.abs(p.s-row.s)<(p.paint&&row.paint?10:19))
    if(near)near.lights||=row.lights
    else list.push(row)
  }
  return list.sort((a,b)=>a.s-b.s)
}

export class Streets{
  constructor(ctx){
    const junctions=[],amenities=[]
    this.items=[]
    this.trees=[]
    this.replaced=new Set()
    this.zones=new Map()
    this.mask=new Map()
    for(const [node,x,n,kind,detail,way,roadType,...stations] of ctx.pack.street??[]){
      if(kind==='crossing'||kind==='traffic_signals'){
        for(const source of stations)junction(ctx,junctions,node,x,n,kind,detail,source,way,roadType)
        continue
      }
      const foot=ctx.index.nearest(x,-n,29)
      if(!foot||!service[kind])continue
      const {s,lane:offset}=foot
      const [radius,priority]=service[kind]
      if(!onGround(ctx,s,radius+3))continue
      if((kind==='bus_stop'||kind==='subway_entrance')&&!motor(ctx,s,roadType))continue
      if(Math.abs(offset)<.45)continue
      const lane=Math.sign(offset)*Math.max(7.61+radius,Math.min(Math.abs(offset),16.97-radius))
      const spot=position(ctx,s,lane,radius)
      if(!spot)continue
      amenities.push({...spot,node,kind,detail,offset,priority,way,roadType})
    }
    this.junctions=resolveJunctions(junctions)
    for(const p of this.junctions){
      if(p.paint){
        const extent=ctx.urban?2.52:1.86
        // Precompute only occupied half-metre samples near a crossing.
        for(let i=Math.floor(2*p.s)-6;i<=Math.ceil(2*p.s)+6;i++){
          const alpha=Math.min(1,(extent+.22-Math.abs(i*.5-p.s))*2)
          if(alpha>0)this.mask.set(i,alpha)
        }
      }
      if(!p.lights)continue
      for(const side of both){
        const spot=position(ctx,p.s+(p.paint?3.61:0)*side,7.92*side,.469)
        if(spot&&!this.busy(spot))this.items.push({...spot,kind:'traffic_signals',node:p.node,way:p.way,roadType:p.roadType})
      }
    }
    for(const item of amenities.sort((a,b)=>a.priority-b.priority||a.s-b.s)){
      if(this.busy(item))continue
      this.items.push(item)
      if(item.kind==='tree')this.trees.push({...item,xy:[item.x,-item.z]})
    }
    this.items.sort((a,b)=>a.s-b.s)
    for(const site of [...(ctx.pack.sights??[]),...ctx.corridor.signs]){
      if(!other[site.kind])continue
      if(this.items.some(p=>p.kind===other[site.kind]&&Math.abs(p.s-site.s)<6&&
        Math.hypot(site.xy[0]-p.x,site.xy[1]+p.z)<14))this.replaced.add(site)
    }
    for(const p of this.items){
      const pad=p.radius+2.26
      const flag=p.side<0?1:2
      for(let j=Math.floor(p.s-pad);j<=Math.ceil(p.s+pad);j++)this.zones.set(j,(this.zones.get(j)??0)|flag)
    }
  }
  busy(item){
    return this.items.some(p=>Math.hypot(item.x-p.x,item.z-p.z)<item.radius+p.radius+1.43)
  }
  occupied(s,side){return !!(this.zones.get(Math.round(s))&(side<0?1:2))}
  paint(s,existing){
    if(!this.mask.size)return existing
    const v=s*2,i=Math.floor(v)
    const a=this.mask.get(i)??0,b=this.mask.get(i+1)??0
    if(!(a||b))return existing
    return [Math.max(existing[0],a+(b-a)*(v-i)),existing[1],existing[2],existing[3]]
  }
  draw(b,ctx,from,to,centre,high,focus,helpers){
    for(const item of this.items){
      const {x,y,z,s,yaw,side,kind}=item
      if(s<from||s>=to||kind==='tree')continue
      if(focus&&helpers.clearView(ctx,ctx.route.sample(s,true),side,focus))continue
      b.root(x,y,z,yaw)
      streetObject(b,item,high&&Math.abs(s-centre)<124,helpers)
    }
  }
}

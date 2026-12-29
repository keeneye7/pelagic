import {clamp,mix,smooth} from './route.js'
import {pilots} from './roomWire.js'
import {clearLane,sameCourse,teamFit} from './formation.js'
import {starterByName} from './wardrobe.js'

const colors=[0x7fffea,0xf9ab8e,0xe392d0,0xd3df80,0xa8a0ff,0xf0debd]
export function liveFit(id,kit){
  return teamFit(starterByName(id).fit,kit)
}
const here=(r,p)=>p.leg===(r.leg??0)&&p.lap===(r.lap??0)
const order=(a,b)=>pilots.indexOf(a.rider)-pilots.indexOf(b.rider)
function preferred(self,peers,leader){
  if(leader&&leader!==self){
    const coach=peers.find(p=>p.rider===leader&&!p.stalled)
    if(coach)return coach
  }
  const target=self==='san'?'yuna':'san'
  return peers.find(p=>p.rider===target)??peers[0]
}
// Projection only. A pair riding the same assisted line would otherwise
// occupy the same wheel. Use the open side, then stagger on narrow trails.
// Only the actual road position can earn a draft or enter the radar.
export function separate(r,raw,occupied,side){
  const gap=raw.s-r.s
  if(Math.abs(gap)>88)return null
  const sample=r.route.sample(raw.s)
  if(!sameCourse(r,sample,gap))return null
  const width=clearLane(r.route,sample)
  const safe=clamp(raw.lane,-width,width)
  const facing=side.get(raw.rider)??(r.lane>=0?-1:1)
  const room=(s,x)=>occupied.every(q=>Math.hypot((q.s-s)/2.42,(q.lane-x)/1.06)>=1)
  let lane=safe,s=raw.s
  const delta=Math.abs(gap)
  if(delta<4.32&&Math.abs(safe-r.lane)<1.26){
    const offset=1.36*facing
    let next=clamp(r.lane+offset,-width,width)
    if(Math.abs(next-r.lane)<1.08)next=clamp(r.lane-offset,-width,width)
    if(Math.abs(next-r.lane)>=1.08){
      side.set(raw.rider,Math.sign(next-r.lane))
      const approach=(1-smooth(2.15,4.32,delta))*(1-smooth(.95,1.26,Math.abs(safe-r.lane)))
      lane=mix(safe,next,approach)
    }
  }else if(delta>5)side.delete(raw.rider)
  const slots=[lane,safe,r.lane+1.32*facing,r.lane-1.32*facing,
    r.lane+2.64*facing,r.lane-2.64*facing,-width,width,0].map(x=>clamp(x,-width,width))
  // Never move a rider across a cut, switchback seam or ski line.
  for(const shift of [0,2.68,-2.68,5.36,-5.36,8.04,-8.04,10.72,13.4]){
    s=raw.s+shift
    if(s<0)continue
    const track=shift?r.route.sample(s):sample
    if(!sameCourse(r,track,s-r.s))continue
    const bound=clearLane(r.route,track)
    const x=slots.map(x=>clamp(x,-bound,bound)).find(x=>room(s,x))
    if(x!==undefined)return {...raw,s,lane:x}
  }
  return null
}

// Resolve the display positions together in lane/station space. An incoming
// packet may put several avatars exactly on the assisted line. Retaining
// their prior offsets prevents an instantaneous lane swap as they overtake.
function glideField(view,ride,actors,now){
  const previous=view.last
  const dt=previous?(now-previous.time)/1000:0
  const ds=previous?ride.s-previous.s:0
  const follow=dt>0&&dt<=.32&&Math.abs(ds)<2+dt*65&&previous.route===ride.route
    &&previous.leg===ride.leg&&previous.lap===ride.lap
  const roll=follow?1-Math.exp(-dt*7):1
  const limits=[]
  for(const p of actors){
    const before=follow&&previous.poses.get(p.rider)
    const width=clearLane(ride.route,ride.route.sample(p.s))
    limits.push(width)
    if(before&&Math.abs(p.s-before.s-ds)<60){
      const z=before.s+ds
      const x=before.lane+(ride.lane-previous.lane)*.36
      p.s=Math.max(0,z+clamp((p.s-z)*roll,-dt*9,dt*9))
      p.lane=clamp(x+clamp((p.lane-x)*roll,-dt*2.55,dt*2.55),-width,width)
    }
  }
  // Project all pairs onto non-overlapping ellipses. The local cyclist is
  // an immovable anchor. This pass cannot change the workout or the wire.
  if(follow)for(let iter=0;iter<18;iter++){
    let hit=false
    for(let i=0;i<actors.length;i++){
      const a=actors[i]
      for(let j=-1;j<i;j++){
        const b=j<0?ride:actors[j]
        let dx=a.lane-b.lane,dz=a.s-b.s
        if(Math.abs(dz)>=2.56||Math.abs(dx)>=1.13)continue
        let d=Math.hypot(dx/1.13,dz/2.56)
        if(d>=.99997)continue
        if(d<.00001){dx=.0113;dz=0;d=.01}
        const move=(1/d-1)*(j<0?1:.5)
        a.lane=clamp(a.lane+dx*move,-limits[i],limits[i])
        a.s=Math.max(0,a.s+dz*move)
        if(j>=0){
          b.lane=clamp(b.lane-dx*move,-limits[j],limits[j])
          b.s=Math.max(0,b.s-dz*move)
        }
        hit=true
      }
    }
    if(!hit)break
  }
  const poses=new Map()
  for(const p of actors){
    const loc=ride.route.sample(p.s)
    const limit=clearLane(ride.route,loc)
    p.lane=clamp(p.lane,-limit,limit)
    poses.set(p.rider,{lane:p.lane,s:p.s})
  }
  view.last={time:now,route:ride.route,s:ride.s,lane:ride.lane,leg:ride.leg,lap:ride.lap,poses}
}

export class RoomRide{
  constructor(client){
    this.client=client
    this.sides=new Map()
    this.styles=new Map()
    this.clear()
  }
  clear(){
    this.sides.clear();this.last=null
    this.primary=null;this.others=[];this.companion=null
    this.draft=false;this.distant=false;this.stalled=false;this.pace=null
  }
  fit(id){
    if(!this.styles.has(id))this.styles.set(id,liveFit(id,this.client.data.kit))
    return this.styles.get(id)
  }
  // Invoked only on an explicit group start or a paused request to regroup.
  // No positions received during normal riding ever write into the simulation.
  meet(ride,now=performance.now()){
    if(ride.mode!==this.client.data.course)return false
    const leader=preferred(this.client.data.rider,this.client.samples(now).filter(p=>!p.stalled).sort(order),this.client.lesson?.leader)
    if(!leader)return false
    const {s,leg,lap}=leader
    if(ride.tour){
      if(!ride.locate(lap,leg,s))return false
    }else ride.seek(s)
    this.clear()
    return true
  }
  project(ride,now){
    const {client}=this
    const samples=client.samples(now)
    const self=client.data?.rider
    const hereNow=samples.filter(p=>here(ride,p)).sort(order)
    const visible=hereNow.filter(p=>Math.abs(p.s-ride.s)<=88&&sameCourse(ride,ride.route.sample(p.s),p.s-ride.s))
    const social=client.data?.together===true
    this.pace=null
    if(social){
      // Median motion avoids letting a single breakaway pull a large field.
      // A paused peer, a route cut or a distant rider has no influence.
      const moving=visible.filter(p=>!p.stalled&&p.speed>1.2&&Math.abs(p.s-ride.s)<72)
      if(moving.length){
        const median=key=>{
          const sorted=moving.map(p=>p[key]).sort((a,b)=>a-b)
          return (sorted[Math.floor((sorted.length-1)/2)]+sorted[Math.floor(sorted.length/2)])*.5
        }
        this.pace={offset:median('s')-ride.s,speed:median('speed')}
      }
    }
    const coach=client.lesson?.leader
    const main=preferred(self,visible,coach)??preferred(self,hereNow,coach)
    const detailed=main&&visible.includes(main)?main:null
    this.primary=main
    this.others=hereNow.filter(p=>p!==main).map(p=>({...p,ink:colors[pilots.indexOf(p.rider)]}))
    this.distant=!!samples.length&&!main
    this.stalled=!!main?.stalled
    this.draft=false
    let guide
    const guests=[],occupied=[ride]
    if(detailed){
      const others=visible.filter(q=>q!==detailed)
      for(const peer of [detailed,...others]){
        const p=separate(ride,peer,occupied,this.sides)
        if(!p)continue
        occupied.push(p)
        if(!social&&!peer.stalled&&peer.s-ride.s>1.8&&peer.s-ride.s<9&&Math.abs(ride.lane-peer.lane)<1.1)this.draft=true
        p.fit=this.fit(p.rider)
        if(peer===detailed)guide=p
        else guests.push(p)
      }
    }
    if(guide)glideField(this,ride,[guide,...guests],now)
    else this.last=null
    this.companion=guide?.rider??null
    return {...ride,networkRide:true,companion:!!guide,guide:guide??ride.guide,guests}
  }
}

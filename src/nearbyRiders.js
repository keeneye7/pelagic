import {Cyclist} from './rider.js'
import {PackMesh} from './packMesh.js'
import {frontView,followView,driveView} from './riderCamera.js'
import {sameCourse} from './formation.js'

// The front lens is a twin portrait. Leave the pair unobstructed and
// return the field to the wide and chase cameras. Never put a rider
// between a chase camera and the back of the local rider's helmet.
export function inShot(pov,delta){
  if(pov===frontView||pov===driveView)return false
  if(pov===1)return delta>=-.35
  if(pov===followView)return delta>=-3.2
  if(pov===0)return delta>=-1.8
  return true
}
function score(m,r,retained){
  const gap=m.s-r.s
  return Math.hypot(gap,m.lane-r.lane)+(gap<0?0:1.4)-(retained.has(m.rider)?2.8:0)
}
const budget=g=>g.level<1?1:g.level<2||g.compactRiders?2:4
function reserve(g,m){
  const slot={bike:new Cyclist(g.scene,false,g.light,m.fit),key:m.rider,fit:m.fit}
  slot.bike.root.visible=false
  g.nearby.push(slot)
  return slot
}
function configure(slot,m){
  if(slot.key!==m.rider||slot.fit!==m.fit){
    slot.key=m.rider;slot.fit=m.fit
    slot.bike.configure(m.fit)
  }
}
// Build known rigs one by one before the departure clock is started.
// A cancelled loading screen must never start a ride later.
export async function prepareField(g,field,allowed){
  const pool=g.nearby??=[]
  const selected=field.slice(0,budget(g))
  for(const m of selected){
    if(!allowed())return
    const slot=pool.find(q=>q.key===m.rider)??pool.find(q=>!selected.some(x=>x.rider===q.key))??reserve(g,m)
    configure(slot,m)
    await new Promise(resolve=>setTimeout(resolve,0))
  }
}
export function updateField(engine,ride,all,menu){
  const g=engine,{route,s}=ride
  const pool=g.nearby??=[]
  for(const slot of pool)slot.bike.root.visible=false
  const field=!menu&&g.companion!==false?all:null
  if(!field?.length){
    if(g.pack){g.pack.root.visible=false;g.pack.visible.length=0}
    return
  }
  if(ride.extreme&&!ride.powder)g.parkWorld(route)
  let distant=field
  if(ride.networkRide||ride.formation){
    const guests=field.filter(m=>inShot(g.pov,m.s-s))
    const keys=new Set(pool.map(slot=>slot.key))
    // Prefer full rider rigs near the lens. Bound cost on small devices
    // and hold on to a selected rig through minor changes in position.
    // The lead club riders stay in the same order. Reserve those seats at
    // departure instead of swapping meshes whenever the speed changes.
    const clubLimit=g.level<2?0:g.compactRiders?1:2
    const limit=ride.networkRide?Math.min(budget(g),pool.length+1):clubLimit
    const detailed=guests.filter(m=>ride.networkRide?Math.abs(m.s-s)<(keys.has(m.rider)?15:11):m.slot<clubLimit)
      .filter(m=>sameCourse(ride,route.sample(m.s),m.s-s))
      .sort((a,b)=>score(a,ride,keys)-score(b,ride,keys)).slice(0,limit)
    const assigned=new Set(detailed.map(m=>m.rider))
    distant=guests.filter(m=>!assigned.has(m.rider))
    for(const m of detailed){
      let slot=pool.find(q=>q.key===m.rider)
      if(!slot)slot=pool.find(q=>!assigned.has(q.key))
      if(!slot)slot=reserve(g,m)
      configure(slot,m)
      const {bike}=slot
      bike.reduced=g.reduced
      bike.close=false
      bike.root.visible=true
      const sample=route.sample(m.s)
      if(ride.powder)g.powder.cyclist(bike,m,sample,g.clock,false)
      else if(ride.extreme)g.freeride.cyclist(bike,m,sample,route.sample(Math.floor(s/90)*90),g.clock)
      else bike.pose(sample,m,g.clock,ride.alpine?0:Math.floor(s/72)*72)
    }
  }
  if(distant.length){
    g.pack??=new PackMesh(g.scene)
    g.pack.update(g,ride,distant)
  }else if(g.pack){g.pack.root.visible=false;g.pack.visible.length=0}
}

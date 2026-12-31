// Generate the next scene in small pieces. At most one destination
// is pending and its meshes stay detached, so preparing an ocean tile
// cannot change the shadows, charts or Three.js resources of a live scene.
export class Staging{
  constructor(){
    this.ready=new Map()
    this.clear()
  }
  clear(){
    this.ready.clear()
    this.pending=null
    this.build=null
    this.renderer=null
    this.key=null
    this.wait=0
  }
  approach(ride){
    const leg=ride.current
    if(ride.inbound!==leg){
      ride.inbound=leg
      this.clear()
    }
    // Only prefetch a distant view after a deliberate jump. An ordinary
    // rider has no need for that extra work until close to a boundary.
    if(ride.scoutNext){
      ride.scoutNext=false
      const point=leg.views?.find(v=>ride.s<leg.start+v-1)
      if(point!==undefined)return {route:leg.route,start:leg.start+point}
    }else if(leg.end-ride.s>=160||ride.staged===leg)return
    ride.staged=leg
    return ride.legs[ride.leg+1]
  }
  plan(key,first,last,build){
    this.clear()
    this.key=key
    this.pending=Array.from({length:last-first+1},(_,i)=>first+i)
    this.build=build
  }
  // Cold light maps and the first pass blocks can be much more expensive
  // than an ordinary track tile. Spread them over the approach, leaving the
  // visible set unchanged. A renderer can still load any missing items.
  prepare(key,ren,maps,rows=[],build=null){
    const pending=maps.filter(t=>t?.isTexture&&ren.properties.get(t).__version!==t.version)
    this.plan(key,0,pending.length+rows.length-1,i=>{
      if(i<pending.length)this.renderer.initTexture(pending[i])
      else build(rows[i-pending.length])
    })
    this.renderer=ren
  }
  handoff(from,to){
    // Keep geometry ready for the next leg. Only unsent texture uploads
    // need a new target after a renderer switch.
    if(this.renderer===from)this.renderer=to
  }
  step(dt){
    if(!this.pending?.length)return
    this.wait-=dt
    if(this.wait>0)return
    const id=this.pending.shift()
    const chunk=this.build(id)
    if(chunk)this.ready.set(id,chunk)
    // Only one piece per frame, spread across ~1 s on fast displays.
    this.wait=.033
    if(!this.pending.length)this.build=null
  }
  take(key,id){
    if(this.key!==key)return
    const item=this.ready.get(id)
    this.ready.delete(id)
    return item
  }
}

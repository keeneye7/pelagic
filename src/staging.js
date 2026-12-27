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
    this.key=null
    this.wait=0
  }
  plan(key,first,last,build){
    this.clear()
    this.key=key
    this.pending=Array.from({length:last-first+1},(_,i)=>first+i)
    this.build=build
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

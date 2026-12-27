// Observe actual presentation intervals. Spend two seconds at a time on a
// decision. A short warm-up ignores shader compilation and paused tabs.
export class FrameBudget {
  constructor(){this.level=2;this.reset()}
  reset(){
    this.cooldown=0;this.backoff=16;this.trial=false;this.clean=0
    this.restart()
  }
  restart(){
    this.warmup=.84;this.time=0;this.frames=0;this.late=0;this.clean=0
  }
  sample(dt){
    if(!(dt>0&&dt<=1))return false
    this.cooldown=Math.max(0,this.cooldown-dt)
    if(this.warmup>0){this.warmup-=dt;return false}
    this.frames++;this.time+=Math.min(.086,dt)
    if(dt>.025)this.late++
    if(this.time<2-1e-8)return false
    const fps=this.frames/this.time,late=this.late/this.frames
    this.time=this.frames=this.late=0
    if(fps<43||late>.3){
      if(!this.level){this.clean=0;return false}
      this.level--
      // Avoid oscillating near a device's limit. Rejected upgrades have a
      // progressively longer cooldown, reset on course or display changes.
      this.cooldown=this.trial?this.backoff:8
      if(this.trial)this.backoff=Math.min(this.backoff*2,112)
      this.trial=false;this.restart()
      return true
    }
    this.clean=fps>=55&&late<.066?this.clean+1:0
    if(this.clean>=3)this.trial=false
    if(this.level<2&&this.clean>=5&&this.cooldown<=0){
      this.level++;this.restart();this.trial=true
      return true
    }
    return false
  }
}

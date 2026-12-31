// SPDX-License-Identifier: MIT
// Native: match the established optical path. Enhanced: spend sustained
// spare presentation time on 5 samples per 4 output pixels along each axis.
// No GPU timestamps, adapter profiling, or changes to simulation time.
export class DetailBudget{
  constructor({mode='auto',compact=false,limit=8192}={}){
    this.mode=['native','enhanced'].includes(mode)?mode:'auto'
    this.compact=compact
    this.limit=limit
    this.reset()
  }
  reset(){
    this.surplus=0
    this.cooldown=0
    this.backoff=16
    this.high=false
    this.elapsed=this.count=this.late=0
  }
  resize(w,h,level){
    if(this.width!==w||this.height!==h||this.level!==level)this.reset()
    this.width=w;this.height=h;this.level=level
    const x=Math.round(w*1.25),y=Math.round(h*1.25)
    const cap=this.compact?1640000:3650000
    this.eligible=this.mode!=='native'&&level>=2&&x<=this.limit&&y<=this.limit&&x*y<=cap
    if(!this.eligible)this.high=false
    if(this.mode==='enhanced'&&this.eligible)this.high=true
    return this.high?[x,y]:[w,h]
  }
  sample(dt){
    if(this.mode!=='auto'||!this.eligible||!Number.isFinite(dt)||dt<=0||dt>1)return false
    this.cooldown=Math.max(0,this.cooldown-dt)
    this.elapsed+=dt
    this.count++
    if(dt>.022)this.late++
    // Back off quickly on overloaded routes, before changing other features.
    if(this.elapsed<.5&&!(this.high&&this.elapsed>=.2&&this.late>=4))return false
    const fps=this.count/this.elapsed,late=this.late/this.count
    const seconds=this.elapsed
    this.elapsed=this.count=this.late=0
    if(this.high){
      if(fps>=53&&late<.12)return false
      this.high=false
      this.surplus=0
      this.cooldown=this.backoff
      this.backoff=Math.min(128,this.backoff*2)
      return true
    }
    this.surplus=fps>=57&&late<.035&&this.cooldown<=0?this.surplus+seconds:0
    if(this.surplus<(this.compact?12:6))return false
    this.surplus=0
    this.high=true
    return true
  }
}

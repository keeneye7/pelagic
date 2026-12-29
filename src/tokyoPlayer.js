// SPDX-License-Identifier: MIT
// Only request the WebGPU bundle when its matching district is installed.
const geometry=()=>document.querySelector('meta[name="pelagic-geometry"][content="sumida"]')
export function tokyoPack(){
  return !!(globalThis.isSecureContext&&navigator.gpu&&geometry())
}

export function resolution(width,height){
  const scale=Math.min(1,1920/Math.max(width,height))
  return [Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale))]
}
export function supported(ride){
  return ride?.route?.mode==='tokyo'&&!ride.networkRide&&ride.companion!==false&&
    ride.formation?.config?.kind==='pair'
}

export class TokyoPlayer{
  constructor(source){
    this.source=source
    this.available=tokyoPack()
    this.active=false
    this.sync(false)
  }
  sync(enabled,own){
    if(!enabled||this.own!==own)this.release()
    this.own=own
    this.enabled=this.available&&enabled
  }
  release(){
    const old=this.player
    this.player=null
    this.active=false
    this.progress=null
    this.warmDelay=0
    this.controller?.abort()
    this.controller=null
    this.arrangement=null
    this.failed=false
    if(!this.canvas)return
    this.canvas.remove()
    this.canvas=null
    try{old?.dispose()}catch(e){console.warn('Tokyo cleanup',e)}
  }
  fallback(error){
    if(this.failed)return
    this.release()
    this.failed=true
    console.warn('Tokyo will use WebGL',error)
  }
  async start(ride){
    const controller=this.controller=new AbortController()
    const {signal}=controller
    const target=this.canvas=document.createElement('canvas')
    target.id='sumida'
    target.setAttribute('aria-hidden','true')
    target.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;visibility:hidden'
    this.source.after(target)
    const [width,height]=resolution(this.source.width,this.source.height)
    target.width=width;target.height=height
    const progress=(stage,n)=>{if(!signal.aborted)this.progress=[stage,n]}
    const failure=e=>{if(!signal.aborted)this.fallback(e)}
    progress('open',0)
    try{
      const url=new URL('sumida/renderer.js',document.baseURI)
      const revision=geometry()?.dataset.build
      if(revision)url.searchParams.set('v',revision)
      const {createTokyo}=await import(/* @vite-ignore */url.href)
      if(signal.aborted)return
      const game=await createTokyo({ride,own:this.own,signal,canvas:target,progress,failure})
      if(signal.aborted)game.dispose()
      else this.player=game
    }catch(error){failure(error)}
  }
  present(ride,dt,g,menu){
    const ready=this.enabled&&!menu&&supported(ride)
    if(!ready){
      if(this.controller||this.failed)this.release()
      return false
    }
    if(this.failed)return false
    const arrangement=ride.formation
    if(this.arrangement!==arrangement){
      this.release()
      this.arrangement=arrangement
      this.start(ride)
    }
    if(!this.player)return false
    try{
      const [w,h]=resolution(this.source.width,this.source.height)
      this.player.size(w,h)
      this.player.draw(ride,dt,{view:g.pov,reduced:g.reduced})
      if(!this.player)return false
      if(!this.active){
        this.canvas.style.visibility='visible'
        this.active=true
        this.progress=null
      }
      return true
    }catch(error){this.fallback(error);return false}
  }
  rideDelta(dt,simulator){
    // A cold driver can block once on shader creation and again on GPU
    // submission. Drop these gaps only while warming a local demo. Bound
    // the total time and keep live power, network and page-hide guards.
    if(simulator&&this.progress&&!this.active&&dt>1&&dt<=5&&this.warmDelay+dt<=8){
      this.warmDelay+=dt
      return 0
    }
    return dt
  }
  label(ko){
    if(this.active)return 'ThreeRT'
    if(this.failed)return 'WebGL'
    if(!this.progress)return ''
    const [step,n]=this.progress
    if(step==='tiles')return 'ThreeRT '+Math.round(80*n)+'%'
    if(step==='compile')return 'ThreeRT '+Math.round(80+19*n)+'%'
    if(step==='frame')return 'ThreeRT 99%'
    return ko?'ThreeRT 준비 중':'Loading ThreeRT'
  }
}

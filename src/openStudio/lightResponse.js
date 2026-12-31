// SPDX-License-Identifier: MIT
import {clamp,smooth} from '../route.js'

// These are artist-calibrated changes relative to Yuna's own gaze. The
// signal is exposure at the rider, not a camera meter or a lux reading.
const iris=x=>.124-.264*x**.74
const lids=x=>.118*smooth(.32,1,x)
const approach=(x,to,dt,tau)=>to+(x-to)*Math.exp(-dt/tau)
const capacity=64

// Catch the short eyelid contraction on leaving shade. A slow sunrise or
// a row of thin railings should not keep triggering a hard squeeze.
function glare(seconds){
  return .343*(1-Math.exp(-Math.max(0,seconds-.055)/.053))*Math.exp(-Math.max(0,seconds-.114)/.334)
}

// One small, bounded history per face. Integrate each delayed target over
// its actual interval, including when several samples arrive during the
// delay. No frame-count assumptions, timers, or allocations while riding.
export class LightResponse{
  constructor(){
    this.time=NaN
    this.times=new Float64Array(capacity)
    this.levels=new Float64Array(capacity)
    this.count=0
    this.start=0
    this.pupil=this.lid=this.rest=this.level=0
    this.onset=-Infinity
    this.rise=this.floor=0
    this.context=null
  }
  follow(x,delay,shape,down,up,t){
    let at=this.time-delay,to=this.levels[this.start]
    const stop=t-delay
    for(let k=1;k<this.count;k++){
      const i=(this.start+k)%capacity,when=this.times[i]
      if(when>stop)break
      if(when>at){
        const target=shape(to)
        x=approach(x,target,when-at,target<x?down:up)
        at=when
      }
      to=this.levels[i]
    }
    const target=shape(to)
    return approach(x,target,stop-at,target<x?down:up)
  }
  sample(t,level,cut=false,context=null){
    const x=clamp(level)
    const dt=t-this.time
    if(cut||context!==this.context||!(dt>=0&&dt<=.45)){
      this.count=1
      this.start=0
      this.times[0]=t
      this.floor=this.levels[0]=x
      this.onset=-Infinity
      this.rise=0
      this.pupil=iris(x)
      this.lid=this.rest=lids(x)
      this.context=context
    }else{
      if(dt>0){
        this.pupil=this.follow(this.pupil,.17,iris,.23,.62,t)
        this.rest=this.follow(this.rest,.055,lids,.181,.083,t)
        while(this.count>1&&this.times[(this.start+1)%capacity]<=t-.17){
          this.start=(this.start+1)%capacity
          this.count--
        }
      }
      if(x!==this.level){
        const i=(this.start+this.count-1)%capacity
        if(this.count===capacity||(this.count>1&&t-this.times[i]<.003)){
          this.levels[i]=x
        }else{
          const j=(i+1)%capacity
          this.times[j]=t
          this.levels[j]=x
          this.count++
        }
      }
      const rise=x-this.floor
      if(x>this.level&&rise>.15&&t-this.onset>.72){
        this.onset=t
        this.rise=rise
      }else if(t-this.onset<.20)this.rise=Math.max(this.rise,rise)
      this.floor=Math.min(x,approach(this.floor,x,dt,.38))
      this.lid=clamp(this.rest+this.rise*glare(t-this.onset))
    }
    this.time=t
    this.level=x
    return this
  }
}

// The portrait key rotates around the subject. Rotating the camera alone
// has no effect. Normalize between the approved softbox shade/sun plates.
export function studioExposure(key,fill){
  const a=key.position,b=key.target.position
  const z=b.z-a.z,d=Math.hypot(a.x-b.x,a.y-b.y,z)
  const frontal=clamp(z/Math.max(.001,d))
  const power=key.intensity*(.20+1.01*frontal)+.32*fill.intensity
  return clamp((power-.744)/2.887)
}

// Sky fill survives a broad bridge shadow. A tunnel suppresses both
// components. eyeLight independently drives actual reflected highlights.
export function riverExposure(direct,sky){
  return clamp((.83*direct+.17*sky-.18)/.82)
}

export function roadExposure(r,light){
  const mist=light?.marine?.value??0,gold=light?.gold?.value??0
  return clamp((.88-.29*gold-.59*mist+.12*(r.snow||0))*(1-.94*clamp(r.cover||0)))
}

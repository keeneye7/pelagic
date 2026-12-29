import {DataTexture,FloatType,RGBAFormat,Vector2} from 'three'
import {mix} from './route.js'

// Share the 25 cm stations and the player-centred 64 m window of GroundContact.
// Store passage times as doubles. Only short ages go to the GPU, so a long
// ride and floating-origin changes cannot move a mark on the water.
const SIZE=256
export const FOAM_LIFETIME=2.45

export class WakeHistory {
  constructor(){
    this.birth=new Float64Array(2*SIZE)
    this.speed=new Float32Array(2*SIZE)
    this.last=[null,null]
    this.span=new Vector2()
    this.data=new Float32Array(4*SIZE)
    this.texture=new DataTexture(this.data,SIZE,1,RGBAFormat,FloatType)
    this.texture.name='Foam at board passage'
    this.texture.needsUpdate=true
    this.reset()
  }
  reset(){
    this.last.fill(null)
    this.birth.fill(-Infinity)
    this.data.fill(0)
    this.span.set(0,0)
    this.until=-Infinity
  }
  clear(channel){
    this.birth.fill(-Infinity,channel*SIZE,(channel+1)*SIZE)
    this.last[channel]=null
  }
  record(channel,rider,t,visible){
    const prev=this.last[channel],start=channel*SIZE
    const at=rider.s*4,speed=Math.max(0,rider.speed),lane=rider.lane
    // Do not connect two disconnected passes, or manufacture a wake on
    // first sight. Match the contact map's seek and lateral jump limits.
    if(!visible||!prev||t<prev.time||t-prev.time>FOAM_LIFETIME||
       at<prev.at||at-prev.at>62||(t===prev.time&&at!==prev.at)||
       Math.abs(lane-prev.lane)>.3+.14*Math.abs(at-prev.at)){
      if(prev)this.clear(channel)
      this.last[channel]=visible?{at,speed,lane,time:t}:null
      return
    }
    // Record only crossed stations. Waiting at a stop must never refresh
    // the foam under the board. A slow frame can cross several stations.
    for(let n=Math.floor(prev.at)+1;n<=Math.floor(at);n++){
      const f=(n-prev.at)/(at-prev.at),i=start+(n&(SIZE-1))
      this.birth[i]=mix(prev.time,t,f)
      this.speed[i]=mix(prev.speed,speed,f)
    }
    if(speed<prev.speed&&speed<9)this.until=t+FOAM_LIFETIME
    prev.at=at;prev.speed=speed;prev.lane=lane;prev.time=t
  }
  update(ride,t,guideVisible){
    this.record(0,ride,t,true)
    this.record(1,ride.guide,t,guideVisible)
    // At cruise the contact shader alone supplies both wakes. No texture
    // upload or additional texture fetches until a board slows.
    this.span.set(0,0)
    if(t>=this.until)return false
    const cut=Math.floor(ride.s*4)-SIZE/2
    let first=SIZE,last=-1
    for(let c=0;c<2;c++){
      const current=this.last[c]?.speed??Infinity
      for(let j=0;j<SIZE;j++){
        const i=c*SIZE+((cut+j)&(SIZE-1)),k=4*j+2*c
        const age=t-this.birth[i],speed=this.speed[i]
        const live=age<FOAM_LIFETIME&&current<9&&speed>current
        this.data[k]=live?speed:0
        this.data[k+1]=Math.min(age,FOAM_LIFETIME)
        if(live){
          first=Math.min(first,j)
          last=Math.max(last,j)
        }
      }
    }
    if(last<0)return false
    // A filtered sample can touch the station just outside the active run.
    // Bound both reads so the rest of the wave skips the history entirely.
    this.span.set(Math.max(0,first-1),Math.min(SIZE-1,last+1))
    this.texture.needsUpdate=true
    return true
  }
}

// Each channel only supplies the foam lost since the board passed. A
// constant speed therefore has exactly the same wake as the live board.
// Old foam disperses with the water noise and carries no hull pressure.
export const residualFoam=`
uniform sampler2D foamHistory;
uniform vec2 foamSpan;
float residualFoam(vec2 gap,vec2 side,vec2 wet,vec2 drive,float drift,float flutter){
  if(foamSpan.y<=0.)return 0.;
  float index=traceOrigin-4.*gap.x;
  if(index<foamSpan.x||index>=foamSpan.y)return 0.;
  int i=int(index);
  vec4 past=mix(texelFetch(foamHistory,ivec2(i,0),0),
                texelFetch(foamHistory,ivec2(i+1,0),0),fract(index));
  vec2 released=max(vec2(0.),smoothstep(vec2(.1),vec2(9.),past.rb)-drive);
  if(!any(greaterThan(released,vec2(0.))))return 0.;
  vec2 age=past.ga;
  vec2 loose=smoothstep(vec2(.12),vec2(1.36),age);
  vec2 torn=smoothstep(.15+.19*loose,.58+.15*loose,vec2(flutter));
  vec2 dissolve=1.-smoothstep(vec2(.2),vec2(${FOAM_LIFETIME}),age);
  vec2 trail=smoothstep(vec2(.12),vec2(.65),gap)*(1.-smoothstep(vec2(11.),vec2(21.),gap));
  vec2 strength=.84*released*wet*trail*dissolve*mix(vec2(1.),.17+.72*torn,loose);
  // Fade the trailing board's remnant before the edge of the history map.
  strength*=1.-smoothstep(30.,31.7,abs(gap.x));
  vec2 spread=age*(3.27+.50*min(past.rb,vec2(14.)));
  vec2 across=side+loose*(drift-.5)*.62;
  vec2 ridge=.341*railWidth+.181*spread+(drift-.48)*(.26+.119*spread);
  vec2 edge=1.-smoothstep(vec2(.011),.18+.132*max(gap,vec2(0.))+.09*loose,abs(abs(across)-ridge));
  vec2 eddy=1.-smoothstep(vec2(.018),.301+.145*max(gap,vec2(0.)),abs(across+(.51-flutter)*.46));
  return dot(strength,.71*edge+.72*eddy);
}
`

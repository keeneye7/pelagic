import * as T from 'three'
import {surfaces} from './riderData.js'
import {clamp,smooth,sin,cos} from './route.js'

// Relative targets leave the edited bind pose and the live collar alone.
// Derive matching normal deltas once, never on a pedal stroke.
export const emotions=['relax','brace','inhale']
export function fitPerformance(geometry){
  if(!surfaces['relax.ids'])return // Head-only tools can inspect the neutral mesh.
  const {position,normal}=geometry.attributes
  const rest=position.array
  const scratch=new T.BufferGeometry()
  scratch.setIndex(geometry.index)
  scratch.setAttribute('position',position.clone())
  const work=scratch.attributes.position.array
  const morph=geometry.morphAttributes
  geometry.morphTargetsRelative=true
  morph.position=[];morph.normal=[]
  const across=new Uint8Array(rest.length).fill(128),along=across.slice()
  for(const [channel,key] of emotions.entries()){
    const ids=surfaces[key+'.ids'],xyz=surfaces[key+'.xyz']
    const unit=surfaces[key+'.step'][0]*.000001
    const strain=surfaces[key+'.strain']
    const dp=new Float32Array(rest.length)
    for(let i=0;i<ids.length;i++){
      const j=ids[i]*3
      across[j+channel]=strain[2*i]
      along[j+channel]=strain[2*i+1]
      for(let d=0;d<3;d++)dp[j+d]=(xyz[i*3+d]-128)*unit
    }
    for(let j=0;j<work.length;j++)work[j]=rest[j]+dp[j]
    scratch.computeVertexNormals()
    const dn=scratch.attributes.normal.array.slice()
    for(let j=0;j<dn.length;j++)dn[j]-=normal.array[j]
    const offset=new T.BufferAttribute(dp,3)
    offset.name=key
    morph.position.push(offset)
    morph.normal.push(new T.BufferAttribute(dn,3))
  }
  geometry.setAttribute('strainX',new T.BufferAttribute(across,3,true))
  geometry.setAttribute('strainY',new T.BufferAttribute(along,3,true))
  scratch.dispose()
}

// Independent time, phase and effort for every rider. A studio frame
// can be scrubbed in either direction. On a ride, short power dropouts
// should never make the skin flash or the brows pop back up.
export class Performance {
  constructor(seed){
    this.seed=seed
    this.time=NaN
    this.load=0
    this.heat=0
  }
  sample(t,cue,morph,effort=0,speed=0,reduced=false,studio=false){
    const dt=t-this.time
    const target=smooth(.21,1.94,effort)
    if(studio||!(dt>=0&&dt<=.45)){
      this.load=target;this.heat=target*.57
    }else{
      this.load+=(target-this.load)*(1-Math.exp(-dt*(this.load<target?3.4:1.6)))
      this.heat+=(target-this.heat)*(1-Math.exp(-dt*(this.heat<target?.286:.12)))
    }
    this.time=studio?NaN:t
    const {load,heat,seed}=this
    const tick=t+seed*1.773
    const phase=(tick%6.91+6.91)%6.91
    const window=(a,b)=>smooth(a,a+.084,phase)*(1.-smooth(b,b+.11,phase))
    const fix=window(.97,1.38)-.74*window(3.88,4.47)+.49*window(5.63,5.79)
    const ease=reduced?0:1
    const attention=studio?1:.39
    const breath=.5-.5*cos(tick*2.21+.42*sin(tick*.99)+.91*load)
    cue.set(reduced?0:(.054*fix+.008*sin(tick*4.1))*attention,
      reduced?0:(-.026*fix+.005*cos(tick*3.71))*attention,.012*ease*sin(tick*.94)+.022*heat,heat)
    if(morph){
      morph[0]=(studio?.16+ease*(.21*window(1.42,2.79)+.126*breath):.098)*(1.-load)
      morph[1]=.66*load+ease*(.063*breath+.101*window(5.36,5.98))
      morph[2]=(studio?.044*ease*breath*(1.-load):0)+clamp(.75*load+.191*heat)*(.67+.33*ease*breath)
    }
    // Stable at rest. Quantise only the small effort squint, never blinks.
    return reduced?0:Math.round(21*load+9*smooth(8,23,speed))/256
  }
}

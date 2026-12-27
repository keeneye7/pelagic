import * as T from 'three'
import {clamp,mix,floor,min,abs,smooth} from './route.js'

// Fixed-size spatial history. Renderers sample the lateral contact of the
// rear wheel every 25 cm, independent of render Hz and floating origins.
// R/G are the rider's offset and pressure. B/A describe the companion.
export const traceShader=`
  uniform sampler2D footprints;
  uniform float traceOrigin;
  vec4 contactAt(float metresAhead){
    float id=clamp(metresAhead*4.+traceOrigin,.0,254.9999);
    int i=int(id);
    return mix(texelFetch(footprints,ivec2(i,0),0),texelFetch(footprints,ivec2(i+1,0),0),fract(id));
  }
`

export class GroundContact {
  constructor(){
    this.memory=new Float32Array(256*4)
    this.data=new Float32Array(256*4)
    this.map=new T.DataTexture(this.data,256,1,T.RGBAFormat,T.FloatType)
    this.origin={value:128}
    this.uniforms={footprints:{value:this.map},traceOrigin:this.origin}
    this.last=[null,null]
  }
  record(index,rider,visible){
    const at=rider.s*4,offset=rider.lane
    const load=visible?1-smooth(.015,.22,rider.flying||0):0
    const k=index*2,prev=this.last[index]
    const write=(n,a,b)=>{
      const i=(n&255)*4+k
      this.memory[i]=a;this.memory[i+1]=b
    }
    if(!prev||prev.visible!==visible||at<prev.at||at-prev.at>62){
      // Teleport, new run or a station preview. Never stretch a mark
      // across a skipped section, or carry it to another mountain.
      for(let i=0;i<256;i++)write(i,offset,load)
    }else{
      for(let i=floor(prev.at)+1;i<=floor(at);i++){
        const f=clamp((i-prev.at)/(at-prev.at))
        write(i,mix(prev.offset,offset,f),mix(prev.load,load,f))
      }
    }
    write(floor(at)+1,offset,load)
    this.last[index]={at,offset,load,visible}
  }
  update(ride){
    this.record(0,ride,true)
    this.record(1,ride.guide,ride.companion!==false)
    const k=ride.s*4,i=(floor(k)-128)&255,cut=i*4
    this.origin.value=128+k-floor(k)
    this.data.set(this.memory.subarray(cut),0)
    this.data.set(this.memory.subarray(0,cut),this.memory.length-cut)
    this.map.needsUpdate=true
  }
}

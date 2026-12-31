// SPDX-License-Identifier: MIT
import * as T from 'three'
import {clamp} from '../../route.js'

// A reusable, periodic height field and its derivatives. Integral spatial
// frequencies make the opposite texel edges neighbours. Mip filtering
// integrates the short waves before they approach sub-pixel size. No
// per-frame CPU wave generation or additional render target.
const size=128
let spectrum
const waves=[
  [2,3,1.1],[4,1,.94],[3,-4,.92],[1,6,.88],[5,3,.77],[7,-2,.7],
  [4,9,.67],[9,5,.63],[11,-5,.51],[3,13,.48],[12,11,.38],[8,15,.36],
  [18,-3,.31],[12,-14,.3],[16,14,.274],[7,21,.252],[23,6,.221],
  [20,-15,.19],[11,24,.171],[27,-8,.143],[28,12,.116],[24,21,.098]
]
function field(){
  const data=new Uint8Array(4*size*size)
  const tmp=new Float32Array(data.length)
  const sine=new Float32Array(size),cosine=new Float32Array(size)
  for(const [k,l,amp] of waves){
    const norm=Math.hypot(k,l),phase=k*7.36+l*3.077
    for(let n=0;n<size;n++){
      const v=phase+n*2*Math.PI/size
      sine[n]=Math.sin(v)*amp/norm
      cosine[n]=Math.cos(v)*amp
    }
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
      const idx=4*(j*size+i),w=(i*k+j*l)&(size-1)
      tmp[idx]+=sine[w]*k
      tmp[idx+1]+=sine[w]*l
      tmp[idx+2]+=cosine[w]
      tmp[idx+3]+=cosine[w]*(norm<6?1:-.39)
    }
  }
  for(let i=0;i<tmp.length;i++)
    data[i]=Math.round(clamp(.5+tmp[i]*(i%4===2?.092:.12))*255)
  return data
}
export function windMap(){
  const map=new T.DataTexture(spectrum??=field(),size,size)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}
export const surfaceWind=`
  // Two advected scales with non-parallel propagation and a broader
  // envelope. Coordinates are absolute to the stage, never the camera.
  float surgeKr=0.,crestKr=0.,gustKr=0.;
  if(krWaterDetail>.5){
    mat2 crossed=mat2(.659,.752,-.752,.659);
    vec4 broad=texture2D(krWind,(crossed*p+krTime*vec2(-3.81,1.09))/342.,-.21)-.5;
    vec2 meander=broad.ba*vec2(7.31,4.7);
    vec4 swell=texture2D(krWind,(p+meander-krTime*vec2(2.37,.74))/73.1,-.64)-.5;
    vec4 ripples=texture2D(krWind,(crossed*p+.91*meander-krTime*vec2(.91,-.7))/20.7,-.44)-.5;
    float shoal=1.-smoothstep(.52,.95,krWet.x);
    gustKr=broad.a+.41*broad.b;
    float gust=clamp(.74+.64*gustKr,.32,1.4);
    float fetch=mix(.58,1.11,sea);
    slope*=.294;
    slope+=fetch*gust*(.071*(broad.rg*crossed)+.276*swell.rg+.239*(ripples.rg*crossed));
    surgeKr=(swell.b+.433*broad.b+.537*ripples.b)*fetch;
    crestKr=smoothstep(.169,.63,swell.b+ripples.b*.74+.33*gustKr+.17*shoal)
        *sea*(.31+.69*shoal)*(1.-smoothstep(112.,365.,dist));
  }else{
    // One sample in place of the two short-wave normal lookups.
    vec4 swell=texture2D(krWind,(p-krTime*vec2(2.37,.74))/83.1)-.5;
    slope=.47*slope+(.171+.166*sea)*swell.rg;
    surgeKr=swell.b*(.39+.26*sea);
  }
`

// A low, transverse cat's-paw pattern on the sheltered Han. Keep its
// phase local to the crossing so the two itineraries see the same drift.
export const seongsuWind=`
  if(krSeongsu>0.){
    vec2 flow=seongsuLocal(p-krSeongsuAxis.xy);
    vec2 wake=vec2(0.);
    if(krWaterDetail>.5){
      vec2 fetch=flow*vec2(.027,.091)+vec2(.034,-.017)*krTime;
      vec2 capillary=texture2D(krWind,fetch+.027*gustKr).rg-.5;
      wake=seongsuLocal(capillary*vec2(.028,.084));
    }
    slope=mix(slope,slope*.492+wake,krSeongsu);
  }
`

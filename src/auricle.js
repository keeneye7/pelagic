import * as T from 'three'
import {smooth,clamp} from './route.js'

// Orthographic chart of the pinna, in millimetres. The ear uses a part
// of the lid coordinate channel that is otherwise zero at the temple.
export function pinnaUV(x,y,z,female){
  return [(.964*z+(female?-2.61:0)+.12*(Math.abs(x)-73)+24)/48,
    (-y*(female?1.038:1)+5)/72]
}
const W=144,H=216
let map
export function cartilage(){
  if(map)return map
  // Round the guides twice. Evaluate a variable-radius ridge along each
  // curve, including a separate occlusion trough under the rolled rim.
  function ridge(points){
    for(let n=0;n<2;n++){
      const q=[points[0]]
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i]
        for(const k of [.25,.75])q.push(a.map((v,j)=>v+k*(b[j]-v)))
      }
      points=[...q,points.at(-1)]
    }
    const grid=new Float32Array(W*H)
    for(let n=1;n<points.length;n++){
      const [x0,y0,r0]=points[n-1],[x1,y1,r1]=points[n]
      const dx=x1-x0,dy=y1-y0,inv=1/(dx*dx+dy*dy)
      const pad=2.3*Math.max(r0,r1)
      const minX=Math.max(0,Math.floor((Math.min(x0,x1)-pad+24)*3))
      const maxX=Math.min(W,Math.ceil((Math.max(x0,x1)+pad+24)*3))
      const minY=Math.max(0,Math.floor((Math.min(y0,y1)-pad+5)*3))
      const maxY=Math.min(H,Math.ceil((Math.max(y0,y1)+pad+5)*3))
      for(let j=minY;j<maxY;j++)for(let i=minX;i<maxX;i++){
        const x=(i+.5)/3-24-x0,y=(j+.5)/3-5-y0
        const t=clamp((dx*x+dy*y)*inv)
        const d2=((x-dx*t)**2+(y-dy*t)**2)/(r0+(r1-r0)*t)**2
        const k=W*j+i
        grid[k]=Math.max(grid[k],Math.exp(-d2))
      }
    }
    return grid
  }
  const rim=ridge([[-1,21,1.24],[-10,19,1.82],[-14,12,2.25],[-11,6,2.24],[-3,3,2.6],
    [6,4,2.6],[13,10,2.9],[16,23,2.4],[14,34,2.18],[11,42,2.08],[7,48,1.53]])
  const scapha=ridge([[-12,13,1.66],[-6,7,2.66],[2,7.5,2.3],[10,12,2.27],
    [12,23,2.55],[10,34,1.94],[7,42,1.92],[3,48,1.45]])
  const stem=ridge([[-2,43,1.91],[4,40,2.74],[7,32,2.85],[7,25,2.61],[2,17,2.46],[-4,15,1.5]])
  const fork=ridge([[4,20,2.55],[3,15,2.38],[-1,10,2.32]])
  const lobe=ridge([[-9,45,2.8],[-3,44,3.4],[2,49,4.25],[1,55,2.3]])
  const tragus=ridge([[-12,28,1.75],[-9.1,32,2.91],[-10,36,1.98]])
  const bottom=ridge([[-12,37,1.6],[-9,41,2.61],[-5,39,2.34]])
  const pixels=new Uint8ClampedArray(W*H*4)
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const k=j*W+i,x=(i+.5)/3-24,y=(j+.5)/3-5
    const bowl=(u,v,a,b)=>Math.exp(-(((x-u)/a)**2+((y-v)/b)**2))
    const ridge=Math.max(stem[k],fork[k])
    const cymba=bowl(-3,24,6.7,4.82)
    const canal=bowl(-5.24+.28*(33-y),32,3.19,5.84)
    const concha=bowl(-.8,31,6.64,8.33)
    const shade=.47*scapha[k]+.38*bottom[k]+.31*cymba+.26*concha+.37*canal+.33*bowl(-4,11.6,4,3)
    const fold=.51*rim[k]+.61*ridge+.86*tragus[k]+.23*lobe[k]
    const height=fold-.84*shade
    pixels[k*4]=127+145*height
    pixels[k*4+1]=255*shade
    pixels[k*4+2]=255*fold
    pixels[k*4+3]=255*canal
  }
  const t=new T.DataTexture(new Uint8Array(pixels.buffer),W,H)
  t.generateMipmaps=t.needsUpdate=true
  t.magFilter=T.LinearFilter
  t.minFilter=T.LinearMipmapLinearFilter
  return map=t
}
export function earHeight(x,y,z,female){
  const [u,v]=pinnaUV(x,y,z,female)
  const i=Math.floor(u*W),j=Math.floor(v*H)
  if(i<0||i>=W||j<0||j>=H)return 0
  return (cartilage().image.data[4*(j*W+i)]-127)/145
    *smooth(63,70,Math.abs(x))*(1-smooth(12,22,z))
}

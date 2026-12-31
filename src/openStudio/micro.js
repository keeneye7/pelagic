// SPDX-License-Identifier: MIT
import {rng} from '../route.js'

// A 24 mm tile in face space. One warped cellular field serves both
// shallow furrows and the tiny changes in oil retention around their edges.
// Store the height and pigment variation separately. Mipmaps average
// both as they get smaller than a pixel.
export const size=384
export function microField(){
  const bytes=new Uint8ClampedArray(size*size*4),rand=rng(281945)
  const n=39
  const seeds=Float32Array.from({length:n*n*3},()=>rand())
  for(let y=0,k=0;y<size;y++)for(let x=0;x<size;x++,k+=4){
    const u=x/size,v=y/size,rad=2*Math.PI
    const a=u*n+.26*Math.sin(rad*5*v)+.2*Math.cos(rad*(3*u-7*v))
    const b=v*n+.31*Math.sin(rad*(6*u+2*v))
    const ix=Math.floor(a),iy=Math.floor(b)
    let first=9,second=9,tone=0
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
      const p=3*(((iy+j+n)%n)*n+(ix+i+n)%n)
      const dx=ix+i+.08+.84*seeds[p]-a,dy=iy+j+.08+.84*seeds[p+1]-b
      const r=dx*dx+dy*dy
      if(r<first){second=first;first=r;tone=seeds[p+2]}
      else if(r<second)second=r
    }
    const distance=Math.sqrt(second)-Math.sqrt(first)
    const line=Math.exp(-distance*distance*49)
    bytes[k]=161-100*line+24*(tone-.5)
    bytes[k+1]=tone*255
    bytes[k+2]=0
    bytes[k+3]=0
  }
  // Sparse, soft-edged translucent sweat retained on an already warm
  // surface. These are stationary menisci, never falling water particles.
  for(let i=0;i<128;i++){
    const cx=rand()*size,cy=rand()*size,r=1.12+rand()**2*3.72
    const strength=.28+.72*rand(),lean=.11*(rand()-.5)
    for(let j=-8;j<=8;j++)for(let l=-6;l<=6;l++){
      const x=Math.floor(cx)+l,y=Math.floor(cy)+j
      const sy=(y-cy)/r,dx=(x-cx)/r+lean*sy,dy=sy*(.84+.1*Math.max(-1,sy))
      const dd=dx*dx+dy*dy
      if(dd>1.35)continue
      const k=4*(((y+size)%size)*size+(x+size)%size)
      const height=strength*Math.max(0,1-dd)**.72
      bytes[k+2]=Math.max(bytes[k+2],height*255)
      bytes[k+3]=Math.max(bytes[k+3],strength*Math.min(1,(1.35-dd)*1.8)*255)
    }
  }
  return new Uint8Array(bytes.buffer)
}

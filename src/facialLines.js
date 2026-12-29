import * as T from 'three'
import {rng} from './route.js'

// Two signed shallow relief fields for each principal direction on the face.
// RG contains a narrow trough with slightly raised shoulders. BA is the
// wider profile of the same lines. Dimensions below are millimetres.
let atlas
export function expressionLines(){
  if(atlas)return atlas
  const n=768,s=n/144,random=rng(52568)
  const data=new Uint8Array(4*n*n).fill(128)
  function stroke(side,x0,y0,x1,y1,x2,y2,width,strength){
    const steps=Math.ceil((Math.hypot(x1-x0,y1-y0)+Math.hypot(x2-x1,y2-y1))*s)
    const phase=random()*6
    const skew=random()-.5
    for(let k=1;k<steps;k++){
      const t=k/steps,b=1-t,m=t*b*2
      let x=x0*b*b+x1*m+x2*t*t,y=y0*b*b+y1*m+y2*t*t
      const dx=b*(x1-x0)+t*(x2-x1),dy=b*(y1-y0)+t*(y2-y1)
      const length=Math.hypot(dx,dy)
      const jitter=skew*.52+.059*Math.sin(t*13+phase)+.032*Math.cos(t*41+phase)
      x=side*(x+jitter*dy/length)*s+n*.5
      y=(y+jitter*dx/length+18)*s+n*.5
      const radius=width*s*(1+.067*Math.sin(19*t+phase))
      const amplitude=119*strength*(4*b*t)**.9*(.94+.06*Math.sin(51*t+phase))
      const channelX=dy*dy/(length*length)
      // Use the point closest to each texel, irrespective of curve length.
      // Stamping the shoulder only along the normal avoids dark endpoints.
      const bound=3.5*radius
      for(let j=Math.ceil(y-bound);j<=y+bound;j++){
        for(let i=Math.ceil(x-bound);i<=x+bound;i++){
          if(i<0||j<0||i>=n||j>=n)continue
          const cross=((i-x)*side*dy-(j-y)*dx)/length
          const along=((i-x)*side*dx+(j-y)*dy)/length
          if(Math.abs(along)>1)continue
          let d=cross*cross/(radius*radius)
          const w=amplitude*(1.-.068*along*along)
          const index=4*(j*n+i)
          for(let a=0;a<4;a+=2){
            const level=w*(.864*d-1)*Math.exp(-d)
            const offset=index+a
            if(Math.abs(data[offset]+data[offset+1]-256)<Math.abs(level)){
              data[offset]=128+Math.round(level*channelX)
              data[offset+1]=128+Math.round(level*(1-channelX))
            }
            d*=.246
          }
        }
      }
    }
  }
  for(const side of [-1,1]){
    // Orbicularis, lower orbital rim and brow. Keep the actual mobile
    // lid margin, tear duct and lashes separate from the skin relief.
    stroke(side,18,-7.7,31,-14.6,47,-6.9,.38,.57)
    stroke(side,24,-11.1,34,-14.8,44,-9.3,.24,.31)
    stroke(side,42,-5.1,50,-5.5,57,-9.1,.31,.56)
    stroke(side,43,-4.8,48,-6.9,55,-11.6,.22,.46)
    stroke(side,44,-3.7,52,-2.1,61,-3.7,.23,.65)
    stroke(side,45,-3.1,53,-2.2,56,1.4,.27,.54)
    stroke(side,3.3,10.4,7.5,19.6,4.6,33,.54,.59)
    stroke(side,6.5,10.7,10.1,20.4,9.1,26,.3,.42)
    stroke(side,7.1,5.2,12.6,11.9,18.2,13.2,.19,.39)
    // Nasolabial folds run around the moving corner of the mouth.
    stroke(side,15.4,-40.2,25,-44.1,29.6,-62.5,.77,.96)
    stroke(side,25.9,-52.2,29.9,-54,31.8,-63,.28,.43)
    stroke(side,27.1,-57.1,31,-66.3,27.1,-70.9,.41,.63)
    stroke(side,25.4,-65,27.1,-68.2,26,-72.8,.24,.44)
    stroke(side,10,-70.2,14,-74.3,16.5,-75.3,.28,.31)
  }
  const field=new T.DataTexture(data,n,n)
  field.minFilter=T.LinearMipmapLinearFilter
  field.magFilter=T.LinearFilter
  field.generateMipmaps=field.needsUpdate=true
  return atlas=field
}

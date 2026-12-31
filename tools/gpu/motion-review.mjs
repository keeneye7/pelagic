// SPDX-License-Identifier: MIT
// A diagnostic for one-frame lag. Do not infer how much image history
// the renderer actually used: aliasing, blur and subpixel edges all count.
import {strict as assert} from 'node:assert'

const value=(data,p)=>data[p]*.2126+data[p+1]*.7152+data[p+2]*.0722
const mean=(data,p,row)=>.25*(value(data,p)+value(data,p+4)+value(data,p+row)+value(data,p+row+4))
const fix=x=>+x.toFixed(6)

// Detect a conspicuous transition only in the common 2x reference. Both
// candidates use the very same mask. Project their errors onto OLD-NEW,
// so a perfect new frame gives zero and a one-frame freeze gives one.
export function lagSamples(native,high,previous,now,w,h){
  assert.ok(Number.isInteger(w)&&w>0&&Number.isInteger(h)&&h>0)
  for(const img of [native,high])assert.equal(img.length,w*h*4)
  for(const img of [previous,now])assert.equal(img.length,w*h*16)
  let count=0,energy=0
  const inputs=[native,high]
  const sum=[0,0],near=[0,0],total=[0,0]
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const j=(y*2*w+x)*8,k=(y*w+x)*4
    const current=mean(now,j,8*w),past=mean(previous,j,8*w)
    const step=past-current
    if(Math.abs(step)<32)continue
    count++
    energy+=step*step
    for(let i=0;i<2;i++){
      const error=value(inputs[i],k)-current
      sum[i]+=error*step
      if(Math.abs(error-step)<Math.abs(error))near[i]++
      total[i]+=Math.abs(error)
    }
  }
  return {count,energy,sum,near,total}
}
export function lagSummary(samples){
  const add=f=>samples.reduce((p,s)=>p+f(s),0)
  const n=add(s=>s.count),energy=add(s=>s.energy)
  if(!n)return {pixels:0,native:null,high:null}
  const stats=i=>({
    nearerPreviousPct:fix(100*add(s=>s.near[i])/n),
    signedProjection:fix(add(s=>s.sum[i])/energy),
    meanAbsoluteLuma:fix(add(s=>s.total[i])/n)
  })
  return {pixels:n,native:stats(0),high:stats(1)}
}

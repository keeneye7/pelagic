// SPDX-License-Identifier: MIT
// Synthetic image test for odd browser sizes. Readback is confined to
// this test, uses SwiftShader, and never participates in a live ride.
import {strict as a} from 'node:assert'
import {writeFile} from 'node:fs/promises'
import {localPage} from '../korea/local-page.mjs'
const report=await localPage(async({call,base,wait,run,clean})=>{
  await call('Page.navigate',{url:base+'/'})
  await wait('document.querySelector("#ride-menu")')
  const rows=await run(async()=>{
    const {display}=await import('/src/gpu/blit.js')
    const adapter=await navigator.gpu.requestAdapter({forceFallbackAdapter:true})
    if(adapter?.info?.architecture!=='swiftshader')throw Error('Software adapter required')
    const device=await adapter.requestDevice()
    const rows=[]
    const U=GPUTextureUsage,format='rgba8unorm'
    const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
    const mix=(x,y,f)=>x+(y-x)*f
    const utilities=new Map()
    for(let id=0;id<16;id++){
      const width=92+id%4,height=52+Math.floor(id/4)
      const w=Math.round(width*1.25),h=Math.round(height*1.25)
      const pixels=new Uint8Array(w*h*4)
      for(let i=0;i<pixels.length;i++)pixels[i]=i%4===3?255:((Math.imul(i+3,0x23d9378f)>>>19)^(i*17))&255
      const src=device.createTexture({size:[w,h],format,usage:U.TEXTURE_BINDING|U.COPY_DST})
      const dst=device.createTexture({size:[width,height],format,usage:U.RENDER_ATTACHMENT|U.COPY_SRC})
      const stride=Math.ceil(width*4/256)*256
      const check=device.createBuffer({size:stride*height,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST})
      device.queue.writeTexture({texture:src},pixels,{bytesPerRow:4*w},[w,h])
      const encoder=device.createCommandEncoder()
      device.pushErrorScope('validation')
      display({device,format,encoder,canvas:{width,height},utilities,
        surface:{getCurrentTexture:()=>dst},screen:{color:{t:{w},view:src.createView()}},stats:{presented:0}})
      encoder.copyTextureToBuffer({texture:dst},{buffer:check,bytesPerRow:stride},[width,height])
      device.queue.submit([encoder.finish()])
      const error=await device.popErrorScope()
      if(error)throw Error(error.message)
      await check.mapAsync(GPUMapMode.READ)
      const raw=new Uint8Array(check.getMappedRange())
      let worst=0,extended=0
      // Independent integration by intersecting each sample's unit
      // square with the exact rational footprint in the source image.
      for(let j=0;j<height;j++)for(let i=0;i<width;i++){
        const x0=i*w/width,y0=j*h/height,x1=(i+1)*w/width,y1=(j+1)*h/height
        const x=Math.floor(x0),y=Math.floor(y0)
        const wx=(x1-x-1)/(x1-x0),wy=(y1-y-1)/(y1-y0)
        if(x1>x+2||y1>y+2)extended++
        for(let k=0;k<3;k++){
          const read=(a,b)=>pixels[(clamp(b,0,h-1)*w+clamp(a,0,w-1))*4+k]
          let lo=255,hi=0,v=0
          for(let b=y;b<y1;b++)for(let a=x;a<x1;a++){
            const dx=Math.min(a+1,x1)-Math.max(a,x0),dy=Math.min(b+1,y1)-Math.max(b,y0)
            const value=read(a,b)
            lo=Math.min(lo,value)
            hi=Math.max(hi,value)
            v+=value*dx*dy
          }
          v/=(x1-x0)*(y1-y0)
          const col=a=>mix(read(a,y),read(a,y+1),wy)
          const row=b=>mix(read(x,b),read(x+1,b),wx)
          const far=(mix(col(x-1),col(x+2),(1+wx)/3)+mix(row(y-1),row(y+2),(1+wy)/3))*.5
          const expected=clamp(v+clamp((v-far)*.287,-.091*255,.091*255),lo,hi)
          const value=raw[(height-1-j)*stride+4*i+k]
          worst=Math.max(worst,Math.abs(expected-value))
        }
      }
      rows.push({width,height,extended,worst:+worst.toFixed(6)})
      check.unmap()
      for(const b of [check,dst,src])b.destroy()
    }
    device.destroy()
    return rows
  })
  clean()
  return rows
},{gpu:true})
a.equal(report.length,16)
a.equal(report[0].extended,0)
a.ok(report.some(r=>r.extended>0))
for(const row of report)a.ok(row.worst<.501,JSON.stringify(row))
console.log(JSON.stringify({sizes:report.length,channels:report.reduce((n,r)=>n+r.width*r.height*3,0),
  worst:Math.max(...report.map(r=>r.worst))}))
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(report,null,2)+'\n')

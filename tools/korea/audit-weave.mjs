// SPDX-License-Identifier: MIT
// Shift the sensor while keeping world, pose, illumination and time fixed.
// The strip includes a real shoulder in each garment. No HUD or device data.
import {localPage} from './local-page.mjs'
import {strict as a} from 'node:assert'
import {writeFile} from 'node:fs/promises'
const report={browser:'SwiftShader WebGL 2',tier:2,samples:[]}
process.env.PELAGIC_TIER='2'
await localPage(async({resize,open,wait,run,still,clean})=>{
  await resize(1344,797)
  await open('korea=people&lang=ko')
  await wait('lab.korea?.panel?.gallery?.actors.length')
  await run(()=>{
    const p=lab.korea.panel
    p.action('person/-1');p.action('fabric/satin')
    if(!p.gallery.portrait)p.action('portrait')
  })
  for(const [role,id,angle,strips] of [
    ['low',9,1.216,{jersey:[266,447,339,505],forelock:[354,77,416,165],cheek:[393,225,438,280]}],
    ['road',-1,1.278,{satin:[53,448,118,496],fringe:[376,122,431,177],temple:[284,123,342,162]}]
  ]){
    const data=await run((role,id,angle,strips)=>{
      const {g,korea}=lab,p=korea.panel,gal=p.gallery
      gal.show(role,id,id===-1?p.plan.profiles[-1]:{},false,true)
      gal.running=false;gal.time=1.78;gal.angle=angle
      const draw=()=>{gal.dirty=true;gal.frame(performance.now())}
      draw()
      const actor=gal.actors[0],cam=gal.cam
      const gl=g.ren.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
      const box=g.canvas.getBoundingClientRect(),scale=w/box.width
      const rect={x:box.x,y:box.y,width:box.width,height:box.height,scale:1}
      const sensor=cam.setViewOffset,update=actor.update
      const frames=[]
      // Rerender the same skinned pose, including its flutter and facial state.
      try{
        actor.update=()=>actor.pose
        for(const shift of [0,.5,1,0]){
          cam.setViewOffset=function(width,height,x,y,...rest){
            return sensor.call(this,width,height,x+shift*width/w,y,...rest)
          }
          draw()
          const image=new Uint8Array(w*h*4)
          gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,image)
          frames.push((x,y)=>{
            const i=4*((h-1-y)*w+x)
            return .2126*image[i]+.7152*image[i+1]+.0722*image[i+2]
          })
        }
      }finally{cam.setViewOffset=sensor;actor.update=update}
      const [start,half,full,back]=frames
      const fields={}
      for(const [name,roi] of Object.entries(strips)){
        const [l,t,r,b]=roi.map(v=>Math.round(v*scale))
        let count=0,step=0,delta=0,shimmer=0,repeat=0,average=0
        for(let y=t;y<b;y++)for(let x=l;x<r;x++){
          const a=start(x,y),next=start(x+1,y)
          average+=a;count++
          step+=Math.abs(a-next)
          delta+=Math.abs(full(x,y)-next)
          shimmer+=Math.abs(half(x,y)-.5*(a+next))
          repeat+=Math.abs(back(x,y)-a)
        }
        const mean=v=>+(v/count).toFixed(4)
        fields[name]={roi,count,luma:mean(average),contrast:mean(step),onePixel:mean(delta),
          halfPixel:mean(shimmer),repeat:mean(repeat)}
      }
      return {role,id,angle,width:w,height:h,fields,shader:lab.shaderError,rect}
    },role,id,angle,strips)
    a.equal(data.shader,'')
    a.ok(Math.abs(data.rect.width-948)<2&&Math.abs(data.rect.height-519)<2)
    for(const r of Object.values(data.fields)){
      a.ok(r.repeat<.03)
      a.ok(r.luma>3&&r.luma<250)
    }
    await still('weave-'+role,data.rect)
    delete data.rect
    clean()
    report.samples.push(data)
    console.log(JSON.stringify(data))
  }
})
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(report,null,2)+'\n')

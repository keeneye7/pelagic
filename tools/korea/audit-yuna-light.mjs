// SPDX-License-Identifier: MIT
// Run against the studio lighting comparison results.json. Camera, pose and
// light inputs only. All geometry, uniforms and draws come from this game.
import assert from 'node:assert/strict'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {dirname,join} from 'node:path'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {createHash} from 'node:crypto'
import {localPage,softwareTitle,testGPU} from './local-page.mjs'

// Small raster differences can come from shared edges. Check all pixels
// of the saved PNGs against the corresponding image from the same backend.
async function compare(bytes,ref){
  const original=await readFile(join(dirname(fixture),ref.name+'.png'))
  assert.equal(createHash('sha256').update(original).digest('hex'),ref.hash)
  if(original.equals(bytes))return {pixels:0,peak:0,rmse:0}
  const rgba=async data=>{
    const image=await loadImage(data)
    const {width,height}=image
    assert.deepEqual([width,height],[960,1032])
    const ctx=createCanvas(width,height).getContext('2d')
    ctx.drawImage(image,0,0)
    return ctx.getImageData(0,0,width,height).data
  }
  const a=await rgba(original),b=await rgba(bytes)
  let pixels=0,peak=0,ss=0
  for(let i=0;i<a.length;i+=4){
    assert.equal(a[i+3],b[i+3])
    const r=Math.abs(a[i]-b[i]),g=Math.abs(a[i+1]-b[i+1]),z=Math.abs(a[i+2]-b[i+2])
    if(!r&&!g&&!z)continue
    peak=Math.max(peak,r,g,z)
    ss+=r*r+g*g+z*z
    pixels++
  }
  return {pixels,peak,rmse:Math.sqrt(ss/(a.length*.75))}
}

const [fixture,out]=process.argv.slice(2)
if(!out)throw Error('Expected the approved renderer results.json and a fresh output directory')
const {renderer,frames,rows}=JSON.parse(await readFile(fixture,'utf8'))
assert.equal(renderer,softwareTitle)
await mkdir(out,{recursive:true})
const shots=frames.filter(f=>f.variant==='both')
assert.equal(shots.length,5)
const report=[]
await localPage(async({open,call,resize,run,wait,requireBackend,clean})=>{
  await resize(704,588)
  await call('Page.addScriptToEvaluateOnNewDocument',{source:
    '(()=>{let n=413;Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)})()'})
  await open('studio=portrait&rider=Yuna&lang=ko')
  await wait('lab.room&&lab.g.ren')
  await requireBackend()
  await run(()=>{
    if(!lab.room.down.high)throw Error('Expected the high-resolution studio')
    const gl=lab.g.ren.getContext()
    if(gl.pelagicGPU)return
    const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
    gl.flush()
    window.readyPlate=()=>{
      const result=gl.clientWaitSync(sync,0,0)
      if(result===gl.WAIT_FAILED)throw Error('WebGL startup fence failed')
      if(result===gl.TIMEOUT_EXPIRED)return false
      gl.deleteSync(sync)
      return true
    }
  })
  if(!testGPU)await wait('window.readyPlate()',3200)
  for(const config of [...shots,shots[0]]){
    const ref=rows.find(row=>row.name===config.name)
    const {data,...entry}=await run(async config=>{
      const {room,g}=lab,{hero,ren,canvas}=g
      const {angle,turn,day,key,fill,exp,w,h,span,x,y,z,t,level}=config
      const a=angle*Math.PI/180,time=1.63
      Object.assign(room,{angle:a,goal:a,portrait:true,exercise:false,standing:true,
        sculpting:false,moving:false,zoom:0,detail:false,kind:'road',pitch:.01,time,study:false,
        bikeOnly:false,azimuth:turn,rig:'soft',expression:exp,dirty:true,inset:0,reduced:false})
      room.light(day)
      room.lights[0].intensity*=key
      room.lights[2].intensity*=fill
      room.lights[3].intensity*=fill
      if(room.target.width!==w||room.target.height!==h){
        room.camera.aspect=w/h
        room.camera.updateProjectionMatrix()
        ren.setSize(w,h,false)
        room.target.setSize(w,h)
      }
      let metered
      room.frame(0,aim=>{
        const f=hero.facial
        metered=f.exposure.level
        // Keep the pose clock fixed. Feed the real delayed response the
        // preceding light samples at 60 Hz up to this exact exposure time.
        if(t!==null&&t>=.8){
          const start=time-(t-.8)
          f.exposure.sample(start-.1,0,true,'studio')
          for(let i=0;i/60<t-.8;i++)f.exposure.sample(start+i/60,level,false,'studio')
          f.adapt(level,false,'studio')
        }else f.adapt(level,true,'studio')
        aim.copy(hero.head.position)
        aim.x+=x;aim.y+=y;aim.z+=z
        return span
      })
      const gl=ren.getContext()
      if(gl.pelagicGPU){gl.flush();await gl.device.queue.onSubmittedWorkDone()}
      const u=hero.facial.face.material.userData
      return {data:canvas.toDataURL('image/png'),metered,pupil:u.cue.z,closure:u.closure.value,
        calls:ren.info.render.calls,triangles:ren.info.render.triangles,
        pose:[...room.camera.position.toArray(),...room.camera.quaternion.toArray(),
          ...hero.head.position.toArray(),...hero.head.quaternion.toArray(),
          ...room.lights.map(l=>l.intensity),...hero.facial.face.morphTargetInfluences]}
    },config)
    clean()
    const bytes=Buffer.from(data.split(',')[1],'base64')
    const hash=createHash('sha256').update(bytes).digest('hex')
    await writeFile(join(out,config.name+'.png'),bytes)
    assert.deepEqual(entry.pose,ref.pose)
    assert.equal(entry.calls,ref.calls)
    assert.equal(entry.triangles,ref.triangles)
    assert.ok(Math.abs(entry.metered-config.level)<.002)
    for(const k of ['pupil','closure'])assert.ok(Math.abs(entry[k]-ref[k])<1e-9,k)
    const difference=await compare(bytes,ref)
    report.push({name:config.name,hash,reference:ref.hash,difference,...entry})
    console.log(config.name,difference,entry.closure,entry.pupil)
  }
})
assert.equal(report[0].hash,report.at(-1).hash)
await writeFile(join(out,'results.json'),JSON.stringify({renderer,report},null,2)+'\n')
for(const {name,difference} of report){
  assert.ok(difference.rmse<.1&&difference.pixels<=10,name+' changed — compare with the same software adapter')
}

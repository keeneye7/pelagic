// SPDX-License-Identifier: MIT
import * as T from 'three/webgpu'
import {streets} from './streets.js'
import {cyclists} from './pair.js'
import {river} from './river.js'
import {bloom} from './fall.js'
import {sumidaLight} from '../../src/atlas/sumidaRide.js'
import {damp} from '../../src/route.js'

// A background tab can throttle a 12 ms timer to a full second. Wake on
// range completion instead. Use a fresh task so the store's own promise
// callbacks finish first and input can run between upload batches.
function uploads(signal){
  const channel=new MessageChannel()
  let resume,clock,queued=false
  function wake(){
    if(!resume||queued)return
    queued=true
    channel.port2.postMessage(1)
  }
  channel.port1.onmessage=()=>{
    clearTimeout(clock)
    const done=resume
    resume=null
    queued=false
    done?.()
  }
  signal?.addEventListener('abort',wake)
  return {wake,
    wait(moved){return new Promise(done=>{
      resume=done
      if(moved)wake()
      else clock=setTimeout(wake,16)
    })},
    close(){
      signal?.removeEventListener('abort',wake)
      channel.port1.close();channel.port2.close()
      clearTimeout(clock)
      resume=null
    }
  }
}

// One district for the native ray-query renderer and the browser's
// raster pipeline. Neither renderer steps the simulation or a trainer.
export async function tokyo(renderer,ride,{web=false,own,signal,progress=()=>{}}={}){
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=.96
  if(web){
    renderer.shadowMap.enabled=true
    renderer.shadowMap.type=T.PCFShadowMap
  }
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(57,1,.085,3600)
  const size=new T.Vector2()
  let queue
  const [water,{store,book,meshes,move},pair]=await Promise.all([
    river(scene,cam,web),streets(renderer,scene,web,signal,()=>queue?.wake()),cyclists(scene,ride,cam,renderer,own,signal)])
  const fall=bloom(scene,book)
  progress('tiles',0)
  let dusk=0,mist=0,previous,disposed=false
  function place(state,dt,{view=0,who=state.formation.config.who,clock=0,reduced=false,light}={}){
    renderer.getDrawingBufferSize(size)
    cam.aspect=size.x/size.y
    cam.userData.pixels=size.y
    const time=state.time+clock
    const cut=!dt||previous==null||Math.abs(state.r.p-previous)>42
    previous=state.r.p
    const gold=light??(state.skyMode?Number(state.skyMode===1):sumidaLight(state.s,state.route.length))
    const grey=Number(state.skyMode===2)
    dusk=cut?gold:damp(dusk,gold,1.84,dt)
    mist=cut?grey:damp(mist,grey,2.3,dt)
    pair.camera(state,view,who,reduced)
    fall(time,reduced)
    move(time,dusk,cam,water.current)
    water(time,dusk,mist)
  }
  function dispose(){
    if(disposed)return
    disposed=true
    const materials=new Set(),geometry=new Set()
    scene.traverse(o=>{
      if(o.geometry&&!meshes.includes(o))geometry.add(o.geometry)
      if(o.material)for(const mat of [].concat(o.material))materials.add(mat)
      if(o.shadow)o.shadow.dispose()
    })
    store.dispose()
    for(const o of geometry)o.dispose()
    for(const o of materials)o.dispose()
    scene.clear()
  }
  try{
    place(ride,0)
    if(web)queue=uploads(signal)
    const begin=performance.now()
    let loaded=-1,coarse,firstDemand,faces=-1
    while(true){
      if(signal?.aborted)throw Error('Tokyo closed')
      store.update(cam,size.y,1/60)
      const count=meshes.reduce((n,o)=>n+Number(Boolean(o.geometry.resident)),0)
      // The first resident cut is a silhouette. Wait for the foreground
      // before revealing the scene, so the bridge piers and rails do not
      // assemble on screen. Do not wait for every distant roof on slow I/O.
      const {triangles,behind}=store.stats
      const moved=triangles!==faces
      faces=triangles
      let amount=count/meshes.length*.67
      // The SDK measures demand before installing this frame's uploads.
      if(count===meshes.length&&store.stats.resident===meshes.length){
        coarse??=performance.now()
        firstDemand??=Math.max(1,behind)
        if(!behind||performance.now()-coarse>(web?870:271))break
        amount+=.32*Math.max(0,1-behind/firstDemand)
      }
      if(amount>loaded)progress('tiles',(loaded=amount))
      if(performance.now()-begin>(web?40000:14000))throw Error('Tokyo geometry timed out')
      if(web)await queue.wait(moved)
      else await new Promise(done=>setTimeout(done,4))
    }
    scene.add(...meshes)
    // Compile shader variants off the synchronous first draw. WebGL can
    // continue advancing the same ride while the driver builds pipelines.
    if(web){
      progress('compile',0)
      await renderer.compileAsync(scene,cam,null,({loaded,total})=>{
        if(total)progress('compile',loaded/total)
      })
      signal?.throwIfAborted()
    }
    progress('frame',1)
  }catch(error){dispose();throw error}
  finally{queue?.close();queue=null}
  return {book,store,dispose,
    frame(state,dt,options){
      if(disposed)return
      place(state,dt,options)
      store.update(cam,size.y,Math.max(dt,.0001))
      renderer.render(scene,cam)
    }
  }
}

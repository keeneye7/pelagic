// SPDX-License-Identifier: MIT
import * as T from 'three/webgpu'
import {load} from './assets.js'
import {tokyo} from './world.js'
import {Session} from './session.js'
import {loading,display} from './hud.js'
import {AtlasRoute} from '../../src/atlas/route.js'

const proof=__VIEW__
const s=new Session(new AtlasRoute(await load('route.json')),proof)
const cover=loading(s)
try{
  const renderer=new T.WebGPURenderer({antialias:true})
  function size(){
    renderer.setSize(Math.max(1,innerWidth),Math.max(1,innerHeight))
    s.dirty=true
  }
  size()
  window.addEventListener('resize',size)
  document.body.appendChild(renderer.domElement)
  await renderer.init()
  console.log('Pelagic Tokyo',T.REVISION,globalThis.ThreeRT?.capabilities?.streaming)
  const district=await tokyo(renderer,s.ride,{progress:cover.progress})
  console.log('Sumida',district.book.plots,district.book.meshes.length,district.book.storage.triangles)
  const show=display(s)
  // Build-time smoke checks exercise the native DOM bridge and the network
  // stack in a disposable --view session. No controls fire in a normal build.
  if(__CHECK_CONTROLS__){
    const refresh=()=>show(performance.now(),s.ride)
    const click=name=>{document.querySelector('button[data-act="'+name+'"]').click();refresh()}
    const {theme,front,view,who,ko}=s
    refresh()
    for(const name of ['menu','theme','order','rider','kit','reduced','view','lang','pause'])click(name)
    if(!s.pause||!s.reduced||s.ride.formation.config.kit!=='coral'||s.front===front||s.view===view||s.theme===theme||s.who===who||s.ko===ko||
      document.getElementById('paused').hidden||document.getElementById('inspector').hidden||
      !document.querySelector('#inspector button[data-act="rider"] em').textContent)throw Error('HUD interaction failed')
    click('pause');click('view');click('view');click('menu')
    console.log('HUD interaction OK')
  }
  if(__CHECK_METER__)s.action('sensor')
  let last,first=true,announced=false
  renderer.setAnimationLoop(now=>{
    const dt=last==null?0:Math.min(.1,Math.max(0,(now-last)*.001))
    last=now
    if(s.pause&&!s.dirty)return
    const pose=s.step(dt)
    if(__CHECK_METER__&&!announced&&s.live){
      console.log('Power received',s.meter.latest.watts,s.meter.latest.cadence)
      announced=true
    }
    district.frame(pose,s.pause?0:dt,{view:s.view,who:s.who,reduced:s.reduced,clock:proof?.clock,light:proof?.dusk})
    if(first){
      first=false
      cover.hide()
      console.log('Tokyo',JSON.stringify(district.store.stats))
    }
    show(now,pose)
    s.dirty=false
  })
}catch(error){cover.fail(error);throw error}

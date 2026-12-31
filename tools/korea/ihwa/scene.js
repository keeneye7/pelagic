// SPDX-License-Identifier: MIT
import {loadArt} from '../../../src/world.js'
import {loadRiders} from '../../../src/riderData.js'
import {Engine} from '../../../src/engine.js'
import {KoreaWorld} from '../../../src/korea/world.js'
import {loadIndex,StageStore} from '../../../src/korea/course.js'
import {textures} from '../../../src/korea/ihwa/materials.js'
import {makeTake,stage} from '../../../src/korea/ihwa/pass.js'
import {matchKit,mountainPrint} from '../../../src/korea/ihwa/film.js'
import {compareDistricts} from '../../../src/korea/ihwa/district.js'

// This review never enters an ocean district. Skip its two 4 MiB FFT tiles.
class ReviewEngine extends Engine{
  baseAssets(){return Promise.all([loadArt(),loadRiders()])}
}

export async function setup(canvas,progress){
  const g=new ReviewEngine()
  const small=matchMedia('(pointer: coarse)').matches&&Math.min(screen.width,screen.height)<1000
  const budget=small?1090000:2310000
  const scale=()=>Math.min(1,Math.sqrt(budget/(canvas.clientWidth*canvas.clientHeight))/
    (window.devicePixelRatio||1))
  g.pixelScale=scale()
  const [bundle,tex]=await Promise.all([
    loadIndex().then(index=>new StageStore(index).load(stage)).then(v=>{progress('route');return v}),
    textures().then(v=>{progress('textures');return v}),
    g.load(canvas).then(()=>progress('engine'))
  ])
  g.korea=new KoreaWorld(g)
  g.korea.prepare(bundle)
  const take=makeTake(bundle.route)
  const passes=compareDistricts(g,bundle,tex)
  g.korea.rider(g,take.ride,false)
  matchKit(g.hero)
  const film=mountainPrint(g,take.ride)
  progress('world')
  function resize(px=scale()){
    g.pixelScale=px
    g.resize()
  }
  function draw(t,variant,view='chase',dt=0){
    const ride=take.seek(t,view==='pilot'?4:0)
    passes.select(variant==='b',view==='wide'?ride:null)
    film.value=Number(variant==='b')
    g.sun.shadow.radius=variant==='b'?2.13:.926
    g.clock=ride.time-dt
    g.render(ride,dt,view==='wide')
    return ride
  }
  return {g,take,bundle,passes,draw,resize}
}

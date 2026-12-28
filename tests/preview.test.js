import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Ride} from '../src/ride.js'
import {Freeride} from '../src/trailLine.js'
import {Descent} from '../src/descent.js'
import {Powder} from '../src/powderLine.js'
import {Preview} from '../src/preview.js'
import {ko,en} from '../src/ui.js'
import {atMarker} from '../src/places.js'
import {tour,titles,duration,position} from '../src/takes.js'

const data=name=>Uint8Array.from(readFileSync(new URL('../public/'+name,import.meta.url))).buffer
const pass=new Descent(new Float32Array(data('bernard/road.bin')))
const powder=new Powder(data('verbier/arcs.bin'))
function course(mode){
  if(mode==='powder'){powder.storm=true;return powder}
  if(mode==='bernard'||mode==='winter'){pass.snow=mode==='winter';return pass}
  if(mode==='freeride'||mode==='snowpark')return new Freeride(mode==='snowpark')
  return null
}
function session(t=ko){
  const output={done:false,point:null,frames:0}
  const ui={innerHTML:'',querySelector:()=>({style:{}}),firstElementChild:{classList:{toggle(){}}}}
  const g={effects:{},render(ride,dt){
    assert.ok(Number.isFinite(ride.s+ride.r.x+ride.r.y+ride.speed+ride.watts+this.clock))
    this.clock+=dt
    output.frames++
  }}
  const aud={active:true,stop(){this.stopped=true},unlock(){this.stopped=false},update(){},accent(){}}
  const preview=new Preview({g,aud,t,ui,course,auto:false,budget:{restart(){}},
    done(point){output.point=point;output.done=true}})
  return {preview,output,ui,aud,g}
}

test('Preview follows the 19 game takes in 120 seconds and returns without a workout',()=>{
  const {preview:p,output:o}=session()
  assert.equal(tour.length,19)
  assert.equal(titles.length,tour.length)
  assert.equal(duration,120)
  const seen=[]
  let elapsed=0
  while(!o.done&&o.frames<4000){
    const i=p.index
    if(seen.at(-1)!==i)seen.push(i)
    assert.equal(p.ride.mode,tour[i].route)
    const before=p.ride.time
    p.tick(1/24)
    if(i===p.index)elapsed+=p.ride.time-before
  }
  assert.deepEqual(seen,tour.map((_,i)=>i))
  assert.equal(o.done,true)
  assert.equal(o.point,null)
  assert.ok(Math.abs(elapsed-duration)<1e-6)
  assert.equal(position(tour.length-1,Infinity),duration)
})

test('Choosing any preview scene carries location, lens and sky into a new zero-work ride',()=>{
  for(const [i,clip] of tour.entries()){
    const {preview:p,output:o,g}=session()
    p.action('cut-'+i)
    for(let j=0;j<90;j++)p.tick(1/60)
    assert.ok(p.ride.distance>1&&p.ride.samples.length)
    p.action('cutPick')
    const point=o.point
    assert.deepEqual(Object.keys(point).sort(),['clock','index','light','mode','pov','s'])
    const fresh=atMarker(new Ride({mode:clip.route,route:course(clip.route)}),point)
    assert.equal(fresh.s,p.ride.s)
    assert.equal(fresh.startView,clip.pov)
    assert.equal(point.clock,g.clock)
    assert.equal(fresh.skyMode,clip.light||0)
    for(const n of ['time','distance','joules','speed','watts','maxPower','points','topSpeed','drop','crank']){
      assert.equal(fresh[n],0)
    }
    assert.equal(fresh.samples.length,0)
    assert.equal(fresh.csv().trim().split('\n').length,1)
    assert.equal(fresh.pace.context,null)
    fresh.step(1,{watts:121})
    assert.equal(fresh.samples[0][2],121)
    assert.ok(fresh.distance>0)
  }
})

test('Paused and muted preview can change chapters without motion or sensor input',()=>{
  const {preview:p,output:o,ui,aud,g}=session(en)
  assert.ok(ui.innerHTML.includes(titles[0][1]))
  p.action('cutPause')
  assert.ok(aud.stopped)
  p.action('cutPrev')
  assert.equal(p.index,tour.length-1)
  const start=p.ride.s
  p.tick(.2)
  assert.equal(p.ride.s,start)
  p.action('cutNext')
  assert.equal(p.index,0)
  p.action('cutSound')
  assert.equal(aud.active,false)
  assert.equal(aud.stopped,true)
  p.action('cutCamera')
  assert.equal(g.pov,(tour[0].pov+1)%en.views.length)
  p.action('cutClose')
  assert.equal(o.done,true)
  assert.equal(o.point,null)
})

test('A location selected on the coast never overrides an alpine start',()=>{
  const ride=new Ride({mode:'bernard',route:pass})
  atMarker(ride,{mode:'surf',s:565,light:2,pov:1})
  assert.equal(ride.s,0)
  assert.equal(ride.skyMode,0)
  assert.equal(ride.startView,undefined)
})

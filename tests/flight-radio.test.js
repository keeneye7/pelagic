// SPDX-License-Identifier: MIT
import test from 'node:test'
import {strict as a} from 'node:assert'
import {readFile} from 'node:fs/promises'
import {PerspectiveCamera,Scene,Vector3} from 'three'
import {aerialCamera,roofOpening,surfOpening} from '../src/aerial.js'
import {swellAt} from '../src/surfFlow.js'
import {Shower,rainEnvelope} from '../src/rain.js'
import {readSky,rainMode} from '../src/weather.js'
import {fmStation,stations} from '../src/radio.js'
import {cameraCount,driveView,droneView,birdView} from '../src/riderCamera.js'
import {KoreaRide,views} from '../src/korea/journey.js'
import {StageStore,loadIndex} from '../src/korea/course.js'
import {positionCamera} from '../src/korea/camera.js'
import {capture,restore} from '../src/korea/bookmark.js'
import {bridgePasses} from '../src/korea/places/crossings.js'
import {RoadIndex,at} from '../src/korea/places/station.js'

const read=async id=>JSON.parse(await readFile(new URL('../public/korea/db/'+id+'.json',import.meta.url)))
const index=await loadIndex(read)
const store=new StageStore(index,read)
test('Previous camera numbers survive and the two new booms remain stable at zero speed',()=>{
  a.deepEqual([driveView,droneView,birdView,cameraCount],[5,6,7,8])
  a.deepEqual(views,['chase','side','high','front','rider','drone','bird'])
  const route={sample:s=>({x:0,z:-s,dx:0,dn:1})}
  const ride={s:50,speed:0,route,lane:0,r:route.sample(50)}
  const cam=new PerspectiveCamera(56,16/9,.075,300)
  for(const bird of [false,true]){
    aerialCamera(cam,ride,new Vector3(1,3,-50),bird,true)
    a.ok(cam.position.y>(bird?20:8))
    a.ok(cam.position.z>-50)
    a.ok(Math.abs(cam.quaternion.length()-1)<1e-8)
  }
})
test('Both banks and both ratios keep a projected rider and lower the boom for Seongsu',async()=>{
  for(const id of ['kr-river-01','kr-cross-03']){
    const b=await store.load(id),{route}=b
    const crossings=bridgePasses({...b,index:new RoadIndex(route,route.spans)})
    const p=JSON.parse(await readFile(new URL('../docs/korea/han-crossings.json',import.meta.url))).points
    const station=p.find(i=>Math.abs(i.stageMeters['kr-river-01']-7614.6)<1).stageMeters[id]
    for(const aspect of [744/1133,1133/744])for(const view of [5,6]){
      const ride=new KoreaRide(route,{config:{view}})
      const cam=new PerspectiveCamera(56,aspect,.075,1500)
      for(let d=-108;d<=114;d+=3){
        ride.seek(station+d);ride.speed=10
        const before=ride.s
        positionCamera(cam,ride,{crossings})
        const rider=new Vector3(...at(ride.r,ride.lane,.86))
        const height=cam.position.y-rider.y+.86
        a.ok(rider.project(cam).toArray().every(n=>Math.abs(n)<1),[id,d,aspect,view].join(' '))
        a.equal(before,ride.s)
        if(!d){
          a.ok(height<3)
          a.equal(rainEnvelope(ride,crossings),0)
        }else if(d===-108){
          a.ok(height>(view===5?5:17))
          a.equal(rainEnvelope(ride,crossings),1)
        }
      }
    }
  }
})
test('The folded wave cannot hide the foil from above and a pause or seek gives the same angle',()=>{
  const ride={r:{surf:1},speed:10,lane:0,s:765}
  a.equal(surfOpening(ride,3.6),0)
  ride.s=310
  a.equal(surfOpening(ride,3.6),1)
  for(const speed of [0,4,10,15,22,30]){
    let last,under=0,high=0
    for(let i=0;i<7200;i++){
      const t=i/60
      const s=310+t*speed
      const state={s,speed,lane:2.2*Math.sin(t*.8),r:ride.r}
      const room=surfOpening(state,t)
      if(room>.9)high++
      if(swellAt(s,t).span>=3.11){a.ok(room<.03);under++}
      if(last!==undefined)a.ok(Math.abs(room-last)<.026)
      last=room
    }
    a.ok(under>0&&high>0)
  }
  a.equal(surfOpening(ride,3.6),1)
  a.equal(surfOpening({...ride,r:{surf:0}},3.6),1)
})
test('Road roofs shield drops without opening the lens early',()=>{
  for(const [route,start,finish] of [[{atlas:true,mode:'tokyo'},175,199],
    [{korea:true,spans:[['tunnel',64,151]]},64,151],
    [{roadside:Uint8Array.from({length:256},(_,i)=>+(i>=30&&i<120))},30,120]]){
    a.equal(roofOpening(route,start+6,10),0)
    a.equal(roofOpening(route,finish+5,10),1)
    a.equal(roofOpening(route,finish+5,10,[],true),0)
    a.equal(roofOpening(route,finish+100,10,[],true),1)
  }
})
test('Rain fades independently from wet asphalt and never edits bike effort',async()=>{
  const {route}=await store.load('kr-cross-01')
  const ride=new KoreaRide(route)
  ride.speed=9;ride.watts=107;ride.skyMode=readSky('rain')
  const g={scene:new Scene(),optics:{},light:{rain:{value:0},wetRoad:{value:0}}}
  const rain=new Shower(g)
  rain.step(ride,0)
  a.equal(g.scene.children.length,1)
  a.equal(g.light.rain.value,1)
  a.equal(g.light.wetRoad.value,1)
  ride.skyMode=readSky('clear')
  rain.step(ride,1)
  a.ok(g.light.wetRoad.value>g.light.rain.value)
  for(let i=0;i<32;i++)rain.step(ride,1)
  a.deepEqual([g.light.rain.value,g.light.wetRoad.value,ride.speed,ride.watts],[0,0,9,107])
  a.ok(rain.mesh.material.depthTest&&!rain.mesh.material.depthWrite)
})
test('Both flight views and five skies round trip in a paused, device-free Korean bookmark',async()=>{
  const {route}=await store.load('kr-cross-03')
  for(const view of [5,6])for(let skyMode=0;skyMode<=rainMode;skyMode++){
    const ride=new KoreaRide(route,{start:157,config:{view}})
    ride.skyMode=skyMode
    const save=capture(ride,167,{sound:false})
    const {ride:resumed,settings}=restore(route,save)
    a.deepEqual([resumed.korea.view,resumed.skyMode,settings.sound,resumed.launched,resumed.speed],
      [view,skyMode,false,false,0])
    save.frame.skyMode=rainMode+1
    a.throws(()=>restore(route,save),/Invalid/)
  }
})
test('The FM dial only resolves Seoul presets to official HTTPS pages',()=>{
  a.equal(stations.length,9)
  a.equal(new Set(stations.map(s=>s.url)).size,stations.length)
  let f=0
  for(const s of stations){
    const u=new URL(s.url)
    a.equal(u.protocol,'https:')
    a.ok(['onair.kbs.co.kr','miniwebapp.imbc.com','www.sbs.co.kr'].includes(u.hostname))
    a.match(u.pathname,/^\/(?:index(?:\.html)?|live\/S0[78])$/)
    a.ok(+s.mhz>f)
    a.equal(fmStation(s.mhz),s)
    f=Number(s.mhz)
  }
  a.equal(fmStation('javascript:bad'),stations[0])
})

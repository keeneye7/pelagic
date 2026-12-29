import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {AtlasRoute,places,atlasNames,isAtlas} from '../src/atlas/route.js'
import {films,atlasFilm,filmStart} from '../src/atlas/films.js'
import {locationTitle} from '../src/atlas/titles.js'
import {stepOffset} from '../src/atlas/footways.js'
import {roadClearance} from '../src/atlas/verge.js'
import {decodeRelief} from '../src/atlas/relief.js'
import {Ride} from '../src/ride.js'
import {racingLine,corridorLean} from '../src/pacing.js'
import {modes,atMarker,readPlace,bookmark} from '../src/places.js'
import {en,ko,routeGallery} from '../src/ui.js'
import {director} from '../src/atlas/camera.js'
import {PerspectiveCamera} from 'three'

const bytes=name=>readFileSync(new URL('../public/'+name,import.meta.url))
const data=Object.fromEntries(atlasNames.map(id=>[id,JSON.parse(bytes('atlas/'+id+'.json'))]))
const courses=atlasNames.map(id=>new AtlasRoute(data[id]))
const distance=[5981,8675,4441,9894,20338]

test('Five local course databases agree with selector order, route extents and credits',()=>{
  assert.equal(isAtlas('constructor'),false)
  assert.equal(isAtlas('tour'),false)
  assert.throws(()=>new AtlasRoute({id:'fake'}),/Unknown/)
  assert.deepEqual(modes.slice(11),atlasNames)
  assert.deepEqual(courses.map(r=>r.length),distance)
  assert.equal(distance.reduce((a,b)=>a+b),49329)
  for(const t of [en,ko]){
    const html=routeGallery(t,12)
    assert.equal((html.match(/aria-pressed="true"/g)||[]).length,1)
    assert.equal((html.match(/data-action="route\d+"/g)||[]).length,16)
    assert.ok(html.includes(t===ko?'#atlas-ko':'#atlas'))
    assert.equal(html.includes('undefined'),false)
  }
  const text=bytes('credits.html').toString()
  for(const id of ['atlas','atlas-ko'])assert.ok(text.includes('id="'+id+'"'))
  for(const name of ['seoul.json','seoul-bank.bin']){
    assert.ok(text.includes('href="./atlas/'+name+'" download='))
    assert.ok(bytes('atlas/'+name).length>500000)
  }
  assert.match(text,/ODbL 1\.0/)
  assert.deepEqual([data.nyc,data.seoul,data.tokyo].map(v=>v.buildings.length),[7722,5581,8509])
  assert.equal(data.tokyo.trees.length,600)
  assert.equal(data.tokyo.trees.filter(t=>t[3]).length,283)
  for(let n=0;n<modes.length;n++)assert.equal(bytes('cards/'+n+'.webp').toString('ascii',8,12),'WEBP')
})

test('All 25 shots stay on the resident course. Each trailer is 24 seconds and the full reel is two minutes',()=>{
  assert.equal(atlasFilm.length,25)
  assert.equal(atlasFilm.reduce((s,t)=>s+t.seconds,0),120)
  for(const route of courses){
    const mode=route.mode,film=films[mode]
    assert.equal(film.shots.reduce((s,t)=>s+t.seconds,0),24)
    assert.equal(film.shots.length,film.titles.length)
    assert.equal(new Set(film.shots.map(x=>x.pov)).size,3)
    for(const [i,t] of film.shots.entries()){
      assert.equal(t.route,mode)
      assert.equal(film.titles[i].length,2)
      assert.ok(film.titles[i].every(v=>typeof v==='string'&&v.trim().length>1))
      assert.ok(t.s>=0&&t.s+30*t.seconds<route.length)
      const ride=new Ride({mode,route,start:t.s})
      ride.speed=t.speed
      ride.step(.4,{watts:t.watts})
      const m=bookmark(ride,mode,t.pov,t.t)
      assert.ok(!('snow' in m)&&!('samples' in m))
      const b=readPlace({getItem:()=>JSON.stringify(m)})
      const fresh=atMarker(new Ride({mode,route}),b)
      assert.equal(fresh.s,ride.s)
      assert.equal(fresh.startView,t.pov)
      assert.equal(fresh.time+fresh.speed+fresh.distance+fresh.samples.length,0)
    }
  }
})

test('A link to the Tokyo lanterns restores the same dusk as the film without power or speed',()=>{
  const start=filmStart(new URLSearchParams('route=tokyo&scene=5&lang=ko&power=400&speed=15'))
  assert.deepEqual(start,{mode:'tokyo',index:4,s:3211,pov:0,light:1,clock:1.8})
})

test('Skip visits each translated stop exactly once and wraps without claiming distance',()=>{
  for(const route of courses){
    const mode=route.mode,ride=new Ride({mode,route,start:0})
    assert.equal(route.starts.length,places[mode].stops.length)
    for(let n=0;n<route.starts.length*2;n++){
      const i=n%route.starts.length
      assert.equal(ride.r.ch,i)
      assert.ok(Math.abs(ride.r.p-route.starts[i])<.00001)
      for(const ko of [false,true])assert.ok(locationTitle(mode,i,ko).length>1)
      ride.skip()
    }
    assert.equal(ride.distance+ride.joules+ride.time,0)
    const start=route.sample(0,true,true),end=route.sample(route.length,true,true)
    if(route.loop){
      for(const field of ['x','y','z','yaw','grade'])assert.equal(start[field],end[field])
    }else assert.ok(Math.hypot(start.x-end.x,start.z-end.z)>100)
  }
})

test('Every mapped camera rail stays finite and the protected road margin follows the physical spline',()=>{
  const cam=new PerspectiveCamera(65,16/9,.085,16500)
  for(const route of courses){
    const ride=new Ride({route,mode:route.mode}),space=roadClearance(route)
    for(let s=0;s<route.length;s+=37.23){
      ride.seek(s)
      director(cam,ride,s/12,false,false)
      assert.ok([...cam.position.toArray(),...cam.quaternion.toArray(),cam.fov].every(Number.isFinite))
      const a=route.at(s,route.widthAt(s)+.34)
      assert.equal(space(a[0],-a[1],6),0)
      assert.ok(ride.r.limit>0&&ride.r.metric>0&&Math.abs(ride.r.grade)<=13)
      assert.ok(Math.abs(racingLine(route,s,12,true))<ride.r.width)
    }
  }
})

test('City edge steering stops at the edge and leaves head clearance through a 420 W turn',()=>{
  for(const route of courses.slice(0,3)){
    for(const steer of [-1,1]){
      const ride=new Ride({mode:route.mode,route,start:route.mode==='nyc'?5860:800})
      for(let frame=0;frame<1100;frame++){
        ride.step(1/120,{steer,watts:420,cadence:92})
        const {lane,lean,r}=ride
        assert.ok(Math.abs(lane)<=r.width-.62)
        const outward=lane-1.354*Math.sin(lean+r.bank)
        assert.ok(Math.abs(outward)<r.width-.469)
        assert.ok(Math.abs(corridorLean(r,lane,lean)-lean)<1e-6)
      }
      assert.ok(Math.abs(ride.steer)<.02)
    }
  }
})

test('Planted feet have no drift in world distance, at walking and running speeds',()=>{
  for(const jog of [false,true])for(const sign of [-1,1]){
    const stride=jog?2.15:1.282
    const start=sign>0?stride*.5:0
    const foot=stepOffset(start,stride,sign,jog)
    for(let n=0;n<=20;n++){
      const ds=foot.contact*stride*n/20
      const sample=stepOffset(start+ds,stride,sign,jog)
      assert.ok(Math.abs(ds+sample.ahead-foot.ahead)<1e-7)
      assert.ok(Math.abs(sample.height)<1e-7)
    }
    assert.ok(stepOffset(start+stride*.77,stride,sign,jog).height>.05)
  }
})

test('Both valley height predictors decode into bounded, non-flat relief',()=>{
  for(const d of [data.zion,data.yosemite]){
    const buf=gunzipSync(bytes('atlas/'+d.id+'-height.bin'))
    const z=decodeRelief(d.grid,buf)
    assert.equal(z.length,d.grid[0]*d.grid[1])
    let min=Infinity,max=0
    for(const h of z){min=Math.min(min,h);max=Math.max(max,h)}
    assert.ok(max-min>5300&&min>=4000&&max<=43000)
    assert.throws(()=>decodeRelief(d.grid,buf.subarray(1)),/dimensions/)
  }
})

test('All 25 scene links select an authored view and start a fresh ride',()=>{
  let count=0
  for(const route of courses){
    for(const [index,t] of films[route.mode].shots.entries()){
      const p=filmStart(new URLSearchParams({route:route.mode,scene:index+1,lang:'ko',watts:'800',control:'on'}))
      assert.deepEqual(p,{mode:route.mode,index,s:t.s,pov:t.pov,light:t.light??0,clock:t.t})
      const r=atMarker(new Ride({mode:route.mode,route}),p)
      assert.equal(r.s,t.s)
      assert.equal(r.startView,t.pov)
      assert.deepEqual([r.watts,r.distance,r.time,r.speed,r.samples.length,r.joules],[0,0,0,0,0,0])
      count++
    }
  }
  assert.equal(count,25)
  for(const q of ['route=nyc&scene=6','route=seoul&scene=-1','route=tokyo&scene=0',
    'route=toString&scene=1','route=__proto__&scene=1','route=zion&scene=1.5','route=tokyo&scene=1e1',
    'route=surf&scene=1','scene=2','route=seoul','route=nyc&scene=01']){
    assert.equal(filmStart(new URLSearchParams(q)),null)
  }
})

test('Course switches and skips preserve the exact last partial CSV interval until the next tick',()=>{
  const make=(id,start=0)=>new Ride({mode:id,route:courses[atlasNames.indexOf(id)],start})
  const ride=make('seoul',1310)
  ride.step(.75,{watts:214,cadence:92})
  const before=ride.csv()
  assert.match(before,/,214,92,[0-9.]+,SEOUL,3\./)
  ride.skip()
  assert.equal(ride.csv(),before)
  const changed=make('yosemite').continueFrom(ride)
  assert.equal(changed.csv(),before)
  const last=make('tokyo').continueFrom(changed)
  last.skip()
  last.step(.001,{watts:102})
  assert.equal(last.csv(),before)
  last.step(.249,{watts:102,cadence:80})
  assert.equal(last.samples.length,1)
  assert.equal(last.samples[0][2],186)
  assert.equal(last.samples[0][3],89)
  assert.equal(last.samples[0][5],'TOKYO')
  const whole=last.csv()
  assert.equal(make('zion').continueFrom(last).csv(),whole)
  last.step(.1,{watts:246,cadence:70})
  assert.match(last.csv(),/1\.1,[\d.]+,246,70,[\d.]+,TOKYO,/)
})

test('Reverse-facing group cameras see an approach beyond the start of an open road',async()=>{
  const {leadInHeight}=await import('../src/atlas/road.js')
  for(const s of [-100,0])assert.equal(leadInHeight(s),0)
  for(let i=1;i<108;i++)assert.ok(Math.abs(leadInHeight(i)-leadInHeight(i-1))<.29)
  // A low camera up to 12m ahead should never see the terminal edge.
  for(const h of [1.35,2.5,4])for(const advance of [0,5,12,35,82]){
    const sight=h+(leadInHeight(108)-h)*(49+advance)/(108+advance)
    assert.ok(leadInHeight(49)>sight)
  }
})

test('Backdrop paving clears the actual bank triangles behind each urban start',async()=>{
  const {Group}=await import('three')
  const {readBanks}=await import('../src/atlas/city.js')
  const {sampleBanks}=await import('../src/atlas/banksSample.js')
  const {leadInHeight}=await import('../src/atlas/road.js')
  for(const route of courses.filter(x=>!x.park)){
    const id=route.mode,kit={data:{id},route,root:new Group(),beam(){},face(){}}
    readBanks(kit,{grass:null},Uint8Array.from(gunzipSync(bytes('atlas/'+id+'-bank.bin'))).buffer)
    const {ground}=sampleBanks(kit)
    const p=route.sample(0)
    let count=0
    for(let s=0;s<=58;s+=.5)for(let i=-4;i<=4;i++){
      const x=p.width*i/4
      const soil=ground(p.x-s*p.dx+x*p.dn,-p.z-s*p.dn-x*p.dx)
      if(soil===null)continue
      const road=p.y+leadInHeight(s,id==='tokyo')+p.bank*x-.012
      assert.ok(road-soil>.05,id+' approach '+s+' m, offset '+x)
      count++
    }
    assert.ok(count>50)
  }
})

// SPDX-License-Identifier: MIT
import test from 'node:test'
import {strict as a} from 'node:assert'
import {readFile} from 'node:fs/promises'
import {PerspectiveCamera,Vector3} from 'three'
import {StageStore,loadIndex,regions,stageId} from '../src/korea/course.js'
import {approaches,cataloguePose,fitCommuter,visit} from '../src/korea/approach.js'
import {KoreaRide} from '../src/korea/journey.js'
import {stageTitle,courseName,locationName,placeNotes,rideAs} from '../src/korea/locale.js'
import {cursorText,elevation,inProfile,project,roadMap} from '../src/korea/maps.js'
import {ceilingWeight,positionCamera,timingLine} from '../src/korea/camera.js'
import {wearingOrigin} from '../src/korea/places/asphalt.js'
import {settings} from '../src/korea/elements.js'
import {framePlace} from '../src/korea/places/guide.js'
import {eyeLight,skyDistrict,sunSetting} from '../src/korea/daylight.js'
import {RoadIndex,at} from '../src/korea/places/station.js'
import {bridgePasses,shadeAt} from '../src/korea/places/crossings.js'
import {coat,removeCoat,skinTag} from '../src/korea/lens.js'
import {HalfFloatType,UnsignedByteType,Mesh,PlaneGeometry,ShaderMaterial} from 'three'

const read=async id=>JSON.parse(await readFile(new URL('../public/korea/db/'+id+'.json',import.meta.url),'utf8'))
const index=await loadIndex(read)
const lib=new StageStore(index,read)
const near=(x,y,eps=1e-6)=>a.ok(Math.abs(x-y)<=eps,`${x} vs ${y}`)
const camera=aspect=>new PerspectiveCamera(51,aspect,.075,16500)

test('Both dictionaries cover all course, station and landmark names',()=>{
  for(const lm of index.landmarks)a.ok(placeNotes[lm.type]?.length>12,lm.type)
  const label=(fn,item)=>{
    a.match(fn(item,true),/[가-힣]/)
    a.doesNotMatch(fn(item,false),/[가-힣]|undefined|[<>]/)
    a.ok(fn(item,false).length>=2)
  }
  index.stages.forEach(s=>label(stageTitle,s))
  index.groups.forEach(g=>label(courseName,g))
  index.landmarks.forEach(l=>label(locationName,l))
})

test('Elevation, grade, cursor and selected road stay finite across all 87 map extents',()=>{
  const bounds=[124.6,33.14,130.3,38.71]
  const {xy}=project(bounds,820,460)
  a.ok(+xy([127,37])[0]>+xy([126,37])[0])
  a.ok(+xy([127,37])[1]<+xy([127,36])[1])
  for(const leg of index.stages.values()){
    const chart=elevation(leg,true)
    const map=roadMap(index,leg,false,359,251,true)
    a.match(map.svg,new RegExp('stage/'+leg.id))
    for(const ui of [chart.svg,map.svg])a.doesNotMatch(ui,/NaN|undefined|Infinity/)
    let old=-1
    for(let f=0;f<=20;f++){
      const s=leg.routeLength*f/20
      const [,lon,lat,h,g]=inProfile(leg,s)
      const marker=cursorText(leg,s,false)
      const [x,y]=map.xy(marker.xy).map(Number)
      a.ok(x>0&&x<359&&y>0&&y<251)
      a.ok(lon>124&&lon<131&&lat>33&&lat<39)
      a.ok(Number.isFinite(h)&&Math.abs(g)<=13.01)
      a.ok(chart.x(s)>old)
      old=chart.x(s)
      a.match(marker.value,/km.*m.*%/)
      a.match(marker.note,/° N .*° E/)
    }
  }
})

test('A 19 m opening shot around every Seoul landmark keeps its orientation and clears the moving rider',async()=>{
  let seen=0
  for(const id of regions.seoul){
    const {route}=await lib.load(stageId(id))
    for(const focus of route.landmarks){
      seen++
      for(const aspect of [.52,1.72]){
        const cam=camera(aspect)
        const shot=framePlace(route,focus,{aspect})
        const ride=new KoreaRide(route,{start:shot.s})
        const input={focus,menu:true}
        const first=positionCamera(cam,ride,input)
        near(first.eye.distanceTo(new Vector3(...shot.eye)),0,1e-3)
        const bearing=new Vector3(...shot.target).sub(cam.position).normalize()
        near(bearing.angleTo(cam.getWorldDirection(new Vector3())),0,1e-5)
        let prev=cam.quaternion.clone()
        for(let i=0;i<=80;i++){
          ride.seek(Math.min(route.length,shot.s+.25*i))
          const {eye,aim,lens}=positionCamera(cam,ride,{focus})
          const centre=new Vector3(...at(ride.r,ride.lane,1))
          a.ok(eye.distanceTo(centre)>2.1,focus.name)
          a.ok(aim.distanceTo(eye)>2&&lens>=35&&lens<89)
          a.ok(cam.quaternion.angleTo(prev)<.21,focus.name+' abrupt turn')
          prev.copy(cam.quaternion)
        }
      }
    }
  }
  a.equal(seen,32)
})

test('Both south-bank courses use the same 10 Han bridge anchors, sky direction and overhead clearance',async()=>{
  const data=JSON.parse(await readFile(new URL('../docs/korea/han-crossings.json',import.meta.url)))
  a.equal(data.points.length,10)
  for(const id of ['kr-river-01','kr-cross-03']){
    const b=await lib.load(id)
    const {route}=b
    const list=bridgePasses({...b,index:new RoadIndex(route,route.spans)})
    a.equal(skyDistrict(route),'river')
    near(sunSetting(skyDistrict(route),0),.4)
    const cam=camera(1.6)
    for(const p of data.points){
      const s=p.stageMeters[id]
      const point=approaches(id).find(t=>t.name===p.name)
      near(point.station,s)
      const plan={view:0}
      const spec=visit({id,start:0,watts:144},plan,index,new URLSearchParams({bridge:point.key}))
      a.equal(plan.view,4)
      a.equal(spec.passage.name,p.name)
      near(spec.start+58,s,.51)
      a.equal(spec.watts,144)
      const local=list.find(c=>c.start<s&&c.finish>s&&c.profile)
      a.ok(local,p.name)
      const ride=new KoreaRide(route,{start:s,config:{view:2}})
      ride.speed=16
      a.equal(ceilingWeight(route,s,16,list),0)
      a.ok(shadeAt(list,s)>.89)
      const {eye}=positionCamera(cam,ride,{crossings:list})
      a.ok(eye.y-ride.r.y<3.5)
      const side=positionCamera(cam,ride,{view:1,crossings:list})
      const rider=new Vector3(...at(ride.r,ride.lane,1))
      a.ok(side.eye.distanceTo(rider)<4.7)
      a.ok(side.eye.sub(rider).dot(new Vector3(ride.r.dn,0,ride.r.dx))>1.9)
      near(s+wearingOrigin(route),p.stageMeters['kr-river-01'],.02500001)
    }
  }
})

test('An aerial shot retracts earlier with speed and waits for the rear boom to clear a portal',()=>{
  const route={spans:[['tunnel',340,412]]}
  a.equal(ceilingWeight(route,26,0),1)
  a.ok(ceilingWeight(route,314,18)<ceilingWeight(route,314,4))
  for(let i=337;i<=425;i++)a.equal(ceilingWeight(route,i,18),0)
  a.equal(ceilingWeight(route,540,18),1)
  const ride={launched:true,s:99.99,speed:12,route:{next:'next',length:100}}
  a.equal(timingLine(ride,true),0)
  a.ok(timingLine(ride,false)>.98)
  ride.s=1;ride.time=5.1;ride.crossedAt=5
  a.ok(timingLine(ride,false)>.5)
  ride.time=5.6
  a.equal(timingLine(ride,false),0)
})

test('Eye reflection admits sky under a bridge, with less direct sun and a separate tunnel response',()=>{
  const open=eyeLight(new Vector3(),0,0,0)
  const shade=eyeLight(new Vector3(),1,0,0)
  const bore=eyeLight(new Vector3(),0,1,0)
  a.equal(open.x,1);a.equal(open.y,1)
  a.ok(bore.x<shade.x&&shade.x<shade.y&&shade.y<open.y)
  a.ok(eyeLight(new Vector3(),1,1,1).x>0)
})

test('No skin tag reaches the 8-bit or ungraded path, and disposing the finish leaves the original optics intact',()=>{
  const main={texture:{type:UnsignedByteType}}
  const opt={main,U:{},finish:new Mesh(new PlaneGeometry(),new ShaderMaterial({
    fragmentShader:'vec3 base(vec2 uv){color=expose(color,uv);color=mix(color,vec3(.814,.851,.902),liftFade);}'
  }))}
  const g={optics:opt,level:2},ride={korea:{film:true,view:3}},rig={facial:{stage:{value:0}}}
  a.equal(skinTag(g,ride,rig),null)
  g.optics.main.texture.type=HalfFloatType
  a.equal(skinTag(g,ride,rig),rig.facial.stage)
  ride.korea.film=false
  a.equal(skinTag(g,ride,rig),null)
  ride.korea.film=true
  ride.korea.view=0
  a.equal(skinTag(g,ride,rig),null)
  coat(opt)
  const pass=opt.koreaFinish
  coat(opt)
  a.equal(pass,opt.koreaFinish)
  a.match(pass.material.fragmentShader,/opaqueTex/)
  a.doesNotMatch(opt.finish.material.fragmentShader,/opaqueTex/)
  let disposed=0
  pass.material.addEventListener('dispose',()=>disposed++)
  removeCoat(opt);removeCoat(opt)
  a.equal(disposed,1)
  a.equal(opt.koreaFinish,null)
  opt.finish.material.dispose();opt.finish.geometry.dispose()
})

test('Links accept only the bounded station on the chosen course and cannot set wattage or device options',()=>{
  const current={id:'kr-jeju-01',watts:202,start:0}
  const plan={view:3}
  a.equal(approaches(current.id).length,0)
  for(const raw of ['../secret','4e29','-2','NaN','0xff','730981','[43]','200.378']){
    const query=new URLSearchParams({bridge:'banpo',m:raw,resistance:1,power:996})
    a.equal(visit(current,plan,index,query),current)
  }
  a.deepEqual(plan,{view:3})
  const next=visit(current,plan,index,new URLSearchParams({m:'429.63',camera:'rider',device:'true'}))
  a.deepEqual(next,{...current,start:429.63})
  a.deepEqual(plan,{view:4})
})

test('A fixed cast remains distinguishable from background density in both languages',()=>{
  const pilot={view:1,film:true,density:2}
  a.doesNotMatch(settings(pilot,false),/Just five/)
  const plan={...pilot,cast:{only:true}}
  a.match(settings(plan,true),/value="4" selected>다섯 명만/)
  a.match(settings(plan,false),/value="4" selected>Just five/)
  a.match(settings({...plan,density:0},false),/value="0" selected>/)
})

test('Local review links use catalogue numbers, remove duplicates and cannot select arbitrary actors or control a sensor',()=>{
  const spec={id:'kr-river-01',watts:156,start:0}
  const plan={pilot:{id:-1,role:'road'},cast:{ids:[0,1,2,3,4],only:true},view:4}
  const next=visit(spec,plan,index,new URLSearchParams('camera=side&bike=city&person=club-03&m=7291.6&start=1&watts=360'))
  a.deepEqual(next,{...spec,start:7291.6})
  a.deepEqual(plan,{pilot:{id:2,role:'city'},cast:{ids:[0,1,5,3,4],only:true},view:1})
  const before=structuredClone(plan)
  for(const q of ['person=club-00&bike=walk&camera=bogus','person=club-25&bike=fan','bike=none&person=-1','person=club-1&camera=3','person=__proto__&device=1']){
    visit(spec,plan,index,new URLSearchParams(q))
    a.deepEqual(plan,before)
  }
  visit(spec,plan,index,new URLSearchParams('person=yuna&bike=low&camera=high'))
  a.deepEqual(plan.pilot,{id:-1,role:'low'})
  a.equal(plan.view,2)
})

test('A local commuter close-up only adds equipment to the selected person in the catalogue',()=>{
  const plan={pilot:{id:8,role:'city'},profiles:{8:{height:186,weight:73,cheer:'flag',face:'heart'},2:{height:166}}}
  a.equal(rideAs('준',true),'준으로 주행')
  a.equal(rideAs('솔',true),'솔로 주행')
  a.equal(rideAs('유나',true),'유나로 주행')
  a.equal(rideAs('Yuna',false),'Ride as Yuna')
  const link='korea=people&look=commuter&person=club-09&bike=city'
  for(const change of [{bike:'low'},{person:'yuna'},{person:'club-00'},{person:'__proto__'},
      {look:'__proto__'},{look:'anything'},{korea:'seongsu'},{korea:'01'}]){
    const q=new URLSearchParams(link),before=structuredClone(plan)
    for(const [key,value] of Object.entries(change))q.set(key,value)
    a.equal(fitCommuter(plan,q),false)
    a.deepEqual(plan,before)
  }
  const old=plan.profiles[8]
  a.ok(fitCommuter(plan,new URLSearchParams(link+'&height=10&power=990&accessory=watch&start=1')))
  a.notEqual(plan.profiles[8],old)
  a.deepEqual(plan.profiles,{8:{...old,clothes:'windbreaker',accessory:'sling',jersey:'glacier',
    shorts:'graphite',inseam:'midCut'},2:{height:166}})
  const yuna={pilot:{id:-1,role:'city'},profiles:{}}
  a.ok(fitCommuter(yuna,new URLSearchParams(link.replace('club-09','yuna'))))
  a.equal(yuna.profiles[-1].clothes,'windbreaker')
  a.equal(yuna.profiles[-1].height,undefined)
})

test('Linked club poses never appoint a spectator as the rider or mutate a saved party',()=>{
  const spec={id:'kr-city-01',start:0,watts:180}
  const initial={pilot:{id:-1,role:'road'},cast:{ids:[0,1,2,3,4],only:true},view:4}
  for(const look of ['portrait','walk','fan'])for(let n=0;n<=24;n++){
    const member=n?'club-'+String(n).padStart(2,'0'):'yuna'
    const query=new URLSearchParams({korea:'people',person:member,look,watts:'990',trainer:'1'})
    const portrait=look==='portrait'
    if(!n&&!portrait){a.equal(cataloguePose(query),null);continue}
    const plan=structuredClone(initial)
    a.deepEqual(cataloguePose(query),{actorId:n-1,role:portrait?'road':look,portrait})
    a.equal(visit(spec,plan,index,query),spec)
    a.deepEqual(plan,initial)
  }
  for(const url of ['korea=people&person=club-25','korea=routes&person=club-02','korea=people',
    'korea=people&person=club-08&bike=road','korea=people&person=club-01&m=822',
    'korea=people&person=club-12&bridge=seongsu','korea=people&person=__proto__'])
    a.equal(cataloguePose(new URLSearchParams(url+'&look=walk')),null)
})

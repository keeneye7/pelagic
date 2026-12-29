import test from 'node:test'
import assert from 'node:assert/strict'
import {Ride} from '../src/ride.js'
import {course} from '../tools/ride-fixture.mjs'
import {loadingFor,simulation} from '../src/ftms.js'
import {Formation} from '../src/formation.js'
import {RoomClient,PoseHistory} from '../src/roomClient.js'
import {RoomRide} from '../src/roomRide.js'
import {encodePose,decodePose,validPose,pilots,tracks,nativeOrigin,invite} from '../src/roomWire.js'
import {inShot} from '../src/nearbyRiders.js'
import {frontView,followView} from '../src/riderCamera.js'
import {onlineSheet} from '../src/roomMenu.js'

const remote=(r,id,change={})=>({...decodePose(encodePose(r)),rider:id,...change})
const fake=(r,samples)=>({data:{course:r.mode,kit:'coral',rider:'san'},samples})

test('Motion packets whitelist only the ten visible channels, including every Tour leg',()=>{
  for(const id of tracks){
    const r=course(id)
    for(let i=0;i<(r.legs?.length??1);i++){
      if(r.tour)r.locate(0,i,r.legs[i].start)
      for(let n=0;n<400;n++)r.tick({watts:314,cadence:79},1/120)
      const motion=encodePose(r)
      assert.ok(validPose(motion,id))
      assert.deepEqual(encodePose({...r,watts:35,rpm:10,source:'device',profile:{},joules:0,secret:'A'}),motion)
      assert.equal(motion.length,10)
      assert.ok(Math.abs(decodePose(motion).s-r.s)<=.00501)
      assert.equal(motion[8],i)
    }
  }
})
test('Draft state cannot change a single byte sent to FTMS for a pair, a group or an online rider',()=>{
  const command=r=>{
    const {grade,crr,cw}=loadingFor(r,.75)
    return simulation(grade,crr,cw)
  }
  for(const id of tracks){
    const r=course(id)
    const expected=command(r)
    for(const opt of [{formation:new Formation({kind:'pair'})},{formation:new Formation({kind:'group'})},{networkRide:true}]){
      const shown={...r,...opt,draft:true,liveDraft:true,guests:[{grade:24,speed:45,control:true}]}
      assert.deepEqual(command(shown),expected)
      assert.deepEqual(command({...shown,draft:false}),expected)
    }
  }
})
test('Remote pose history handles wheel turns, jitter, stops, cuts, sharp outliers and expiration',()=>{
  const h=new PoseHistory()
  const r=new Ride()
  for(let n=0;n<30;n++){
    const t=n*100
    const p=encodePose({...r,s:20+.02*t,crank:5.91+.008*t,wheel:5.81+.02*t/.356,speed:20})
    h.push(p,t+(n%2)*5)
  }
  assert.equal(h.frames.length,9)
  const x=h.read(2905),y=h.read(2920)
  assert.ok(x.s>77.7&&x.s<78.2)
  assert.ok(y.s>x.s&&y.s<x.s+.5)
  assert.ok(y.crank>x.crank&&y.crank<x.crank+.2)
  assert.ok(y.wheel>x.wheel&&y.wheel<x.wheel+1)
  assert.ok(h.read(3500).stalled)
  assert.equal(h.read(3500).s,h.read(4500).s)
  assert.equal(h.read(5000),null)
  h.push(encodePose({...r,s:2300,leg:2}),5010)
  assert.equal(h.frames.length,1)
  assert.equal(h.read(5010).leg,2)
  h.push(encodePose({...r,s:10,leg:2}),5110)
  assert.equal(h.frames.length,1)
  assert.equal(h.read(5110).s,10)
})
test('Six synchronized players separate for display without creating artificial drafting or moving the local rider',()=>{
  for(const id of tracks){
    const r=course(id)
    const live=new RoomRide(fake(r,()=>pilots.slice(1).map(id=>remote(r,id))))
    for(const station of [23,112,356,726,1612]){
      r.seek(station)
      const keep=[r.s,r.lane,r.guide.s,r.distance,r.crank,r.joules,r.speed]
      const frame=live.project(r,1000)
      assert.deepEqual([r.s,r.lane,r.guide.s,r.distance,r.crank,r.joules,r.speed],keep)
      assert.equal(frame.guide.rider,'yuna')
      assert.equal(frame.guide.fit.face,'five')
      assert.equal(frame.guide.fit.jersey,'coral')
      assert.equal(frame.guests.length,4,id)
      const all=[r,frame.guide,...frame.guests]
      for(let i=1;i<all.length;i++)for(let j=0;j<i;j++){
        const a=all[i],b=all[j]
        assert.ok(Math.hypot((a.s-b.s)/2.42,(a.lane-b.lane)/1.06)>=1-1e-8)
      }
      assert.equal(live.draft,false)
    }
  }
})
test('Stale and off-course riders, disconnections and paused sessions cannot create a draft',()=>{
  const r=course('tour')
  let frames=[remote(r,'yuna',{s:r.s+4,lane:r.lane})]
  const live=new RoomRide(fake(r,()=>frames))
  const project=()=>live.project(r,1000)
  assert.equal(project().companion,true)
  assert.equal(live.draft,true)
  frames[0].stalled=true
  project()
  assert.equal(live.draft,false)
  frames=[remote(r,'yuna',{leg:1,s:r.s+4,lane:r.lane})]
  assert.equal(project().companion,false)
  assert.equal(live.distant,true)
  assert.equal(live.draft,false)
  frames=[]
  assert.deepEqual(project().guests,[])
  assert.equal(project().companion,false)
  assert.equal(live.primary,undefined)
  assert.equal(live.draft,false)
})
test('Only explicit regroup changes a station. It does not award new time, work or distance, including a different leg',()=>{
  const r=course('tour')
  for(let n=0;n<400;n++)r.tick({watts:193},1/120)
  const key=()=>[r.time,r.distance,r.joules,r.ticks,r.speed,r.watts,r.samples.length]
  const keep=key(),before=r.s
  let frames=[remote(r,'yuna',{leg:1,s:r.legs[1].start+11})]
  const live=new RoomRide(fake(r,()=>frames))
  live.project(r,100)
  assert.equal(r.s,before)
  assert.equal(live.meet(r,200),true)
  assert.deepEqual(key(),keep)
  assert.equal(r.leg,1)
  frames=[remote(r,'yuna',{leg:4,s:1e9})]
  assert.equal(live.meet(r,300),false)
  assert.equal(r.leg,1)
  assert.deepEqual(key(),keep)
})
test('Links never open a socket until joining. Sending stays near 10 Hz and a stale socket cannot write to a new session',()=>{
  const calls=[]
  const socket=()=>({readyState:1,bufferedAmount:0,send:data=>calls.push(JSON.parse(data)),close(){this.readyState=3}})
  const c=new RoomClient('https://ride.example/',()=>{},socket)
  const request={op:'join',code:'abcdefgHIJKLMNOPQRSTUV',rider:'yuna'}
  const room={op:'room',code:request.code,rider:'yuna',kit:'tide',course:'coast',together:false,peers:[['yuna','lobby']]}
  assert.equal(c.socket,null)
  c.connect(request)
  const old=c.socket
  old.onopen()
  old.onmessage({data:JSON.stringify(room)})
  assert.equal(c.connected,true)
  const r=course('coast')
  for(let i=0;i<600;i++)c.publish(r,i*1000/60)
  assert.equal(calls.filter(m=>m.op==='pose').length,100)
  c.pause()
  assert.deepEqual(calls.at(-1),{op:'pause'})
  c.end()
  c.connect(request)
  old.onmessage({data:JSON.stringify(room)})
  old.onerror()
  assert.equal(c.state,'connecting')
  c.socket.onmessage({data:JSON.stringify({...room,course:'untrusted'})})
  assert.equal(c.state,'error')
  assert.equal(c.error,'invalid')
  c.end()
  assert.equal(c.data,null)
})
test('The join field escapes pasted text and unsupported origins show local options without trying to connect',()=>{
  const malicious={rider:'san',kit:'tide',code:'"><img src=x onerror="1">'}
  const local=new RoomClient('file:///local/game/index.html')
  for(const ko of [true,false]){
    const staticHTML=onlineSheet(local,malicious,ko,tracks,'sky',false,false)
    assert.doesNotMatch(staticHTML,/live-create|live-join/)
    assert.match(staticHTML,/team-kind-group/)
    const markup=onlineSheet(new RoomClient('https://ride.example'),malicious,ko,tracks,'coast',false,false)
    assert.doesNotMatch(markup,/<img src=x/)
    assert.match(markup,/live-join/)
    assert.match(markup,/live-create/)
  }
})

test('Group pace needs power and a moving peer on this leg. Braking, flight and route cuts end the assist',()=>{
  const r=course('tour')
  r.networkRide=true
  r.speed=8
  let frames=[]
  const c=fake(r,()=>frames)
  c.data.together=true
  const live=new RoomRide(c)
  const accept=(opts={})=>{
    frames=[remote(r,'yuna',{s:r.s+5,speed:11,...opts})]
    live.project(r,100)
    r.paceGroup=live.pace
  }
  for(const excluded of [{s:r.s+78},{speed:0},{stalled:true},{leg:1},{lap:1}]){
    accept(excluded)
    assert.equal(r.paceGroup,null)
  }
  accept()
  assert.ok(r.paceGroup.offset>4)
  assert.equal(live.draft,false)
  const tick=(watts,brake=false)=>r.tick({watts,brake,source:'power'},1/120)
  tick(170)
  assert.ok(r.paceForce>0&&r.paceForce<=2.4)
  tick(0)
  assert.equal(r.paceForce,0)
  tick(170,true)
  assert.equal(r.paceForce,0)
  r.flying=1
  tick(170)
  assert.equal(r.paceForce,0)
  r.liveDraft=true
  r.changeLeg()
  assert.equal(r.liveDraft,false)
  assert.equal(r.paceGroup,null)
  assert.equal(r.paceForce,0)
})
test('Gliding a crowded lane changes only the rendered poses, and resets across cuts',()=>{
  const r=course('coast',406)
  let x=r.lane-1.5
  const c=fake(r,()=>pilots.slice(1).map((id,i)=>remote(r,id,{lane:x,s:r.s+3+i*3})))
  const live=new RoomRide(c)
  let frame=live.project(r,100)
  const last=frame.guide.lane
  x=r.lane+1.5
  frame=live.project(r,100+1000/60)
  assert.ok(Math.abs(frame.guide.lane-last)<.1)
  assert.ok(Math.abs(live.primary.lane-x)<.01)
  r.seek(2644)
  frame=live.project(r,100+2000/60)
  assert.ok(Math.abs(frame.guide.s-r.s-3)<.01)
  live.clear()
  assert.equal(live.last,null)
})
test('The pair lens keeps a clear portrait and the chase keeps the nearest lane behind clear',()=>{
  assert.equal(inShot(frontView,12),false)
  assert.equal(inShot(followView,-4),false)
  assert.equal(inShot(followView,-2.2),true)
  assert.equal(inShot(0,-2),false)
  assert.equal(inShot(1,-1),false)
  assert.equal(inShot(1,1),true)
})
test('A physical Apple client accepts HTTPS roots and full invites, simulator HTTP only on loopback',()=>{
  const root='https://ride.example'
  assert.equal(nativeOrigin(root),root)
  assert.equal(nativeOrigin(invite(root,'AAAAAAAAAAAAAAAAAAAAAA','tokyo')),root)
  for(const addr of ['http://127.0.0.1:4982','http://ride.example','https://a:b@ride.example',
      'https://ride.example/other','https://ride.example/?route=sky','https://ride.example/#room=xyz']){
    assert.equal(nativeOrigin(addr),'')
  }
  assert.equal(nativeOrigin('http://127.0.0.1:4982',true),'http://127.0.0.1:4982')
  assert.equal(nativeOrigin('http://127.0.0.1:80',true),'')
  assert.equal(nativeOrigin('http://ride.example:4982',true),'')
})

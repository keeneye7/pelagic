// A reproducible two-way exercise with actual pose quantization, interpolation,
// 120 Hz local rides and a delayed, jittery position stream. No wall-clock waits.
import assert from 'node:assert/strict'
import {course as startRide} from './ride-fixture.mjs'
import {RoomRide} from '../src/roomRide.js'
import {RoomClient} from '../src/roomClient.js'
import {pilots,encodePose,tracks} from '../src/roomWire.js'
import {rng} from '../src/route.js'
import {loadingFor} from '../src/ftms.js'

function run(course,together,efforts,seconds=120){
  const random=rng(3703),ids=pilots.slice(0,efforts.length),packets=[]
  const riders=efforts.map((watts,i)=>{
    const client=new RoomClient('https://ride.invalid')
    client.state='joined'
    client.data={rider:ids[i],course,kit:'tide',together}
    client.peers=ids.map(id=>[id,'riding'])
    const r=startRide(course,406)
    r.networkRide=true;r.companion=false
    return {r,live:new RoomRide(client),watts,client,id:ids[i]}
  })
  const spreads=[]
  let peak=0,legs=0,maxX=0,maxZ=0,clearance=Infinity,spikes=0,steps=0,lastFrame=new Map()
  for(let frame=0;frame<seconds*60;frame++){
    const now=frame*1000/60
    if(frame%6===0&&random()>.04){
      const at=now+44+random()*45
      packets.push({at,states:riders.map(({r,id})=>[id,encodePose(r)])})
    }
    while(packets.length&&packets[0].at<=now){
      const {states,at}=packets.shift()
      for(const {client,id} of riders)assert.ok(client.accept({op:'states',states:states.filter(x=>x[0]!==id)},null,at))
    }
    for(const {r,watts,live} of riders){
      r.step(1/60,{watts,cadence:78,source:'power'})
      const view=live.project(r,now)
      if(together&&riders[0].r===r&&view.companion){
        const all=[r,view.guide,...view.guests]
        for(let i=1;i<all.length;i++){
          const p=all[i],prev=lastFrame.get(p.rider)
          if(prev){
            const x=Math.abs(p.lane-prev.lane),z=Math.abs(p.s-prev.s)
            maxX=Math.max(maxX,x);maxZ=Math.max(maxZ,z)
            steps++
            if(x>.4||z>1)spikes++
          }
          for(let j=0;j<i;j++){
            const q=all[j]
            clearance=Math.min(clearance,Math.hypot((q.s-p.s)/2.42,(q.lane-p.lane)/1.06))
          }
        }
        lastFrame=new Map(all.slice(1).map(p=>[p.rider,p]))
      }
      r.liveDraft=live.draft
      r.paceGroup=live.pace
      if(together)assert.equal(r.liveDraft,false)
      peak=Math.max(peak,Math.abs(r.paceForce))
      if(r.paceForce)legs++
      assert.equal(r.ticks,2*(frame+1))
      if(frame%30===0){
        const same=loadingFor({...r,paceGroup:null,paceForce:0,draft:false},.3)
        assert.deepEqual(loadingFor(r,.3),same)
      }
    }
    const ss=riders.map(({r})=>r.s)
    spreads.push(Math.max(...ss)-Math.min(...ss))
  }
  const last=spreads.at(-1)
  spreads.sort((a,b)=>a-b)
  for(const {r,watts} of riders)assert.ok(Math.abs(r.joules-watts*seconds)<1e-5)
  assert.ok(peak<=2.4)
  if(!together)assert.equal(legs,0)
  const round=x=>Math.round(x*100)/100
  return {course,riders:efforts.length,together,last:round(last),p95:round(spreads[Math.floor(spreads.length*.95)]),
    max:round(spreads.at(-1)),peak:round(peak),maxX:round(maxX),maxZ:round(maxZ),steps,spikes,
    clearance:together?round(clearance):null,workKJ:riders.map(({r})=>round(r.joules/1000)).join('/')}
}
const report=[],all=process.argv.includes('--all')
for(const watts of [[120,240],[120,144,168,192,216,240]]){
  for(const course of all?tracks:['coast','surf','sky','trail']){
    const open=run(course,false,watts),social=run(course,true,watts)
    report.push(open,social)
    assert.equal(social.workKJ,open.workKJ)
  }
}
console.table(report)
for(const row of report)if(row.together){
  assert.ok(row.steps>0,row.course+' missing observations')
  assert.equal(row.spikes,0,row.course+' visible jump')
  assert.ok(row.clearance>=.99,row.course+' visual overlap')
}
const coast=report.filter(row=>row.course==='coast'&&row.riders===2)
assert.ok(coast[1].p95<coast[0].p95*.2,'Coast pace assistance lost contact')

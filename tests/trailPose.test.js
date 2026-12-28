import test from 'node:test'
import assert from 'node:assert/strict'
import {Ride} from '../src/ride.js'
import {Freeride} from '../src/trailLine.js'
import {stepForDisplay} from '../src/displayPose.js'
import {airBlend,trailPitch,trailCameraOffset} from '../src/trailPose.js'

test('the apex has no sign cut in the bike or trailing lens',()=>{
  const state={speed:16,launchPitch:.18,airTime:.38,landing:0}
  for(const pitch of [-.44,-.16,.02])for(const flying of [.1,1.6,3,5]){
    const rising={...state,flying,flyV:.00001},falling={...rising,flyV:-.00001}
    const frame={pitch}
    assert.ok(Math.abs(trailPitch(rising,pitch)-trailPitch(falling,pitch))<1e-5)
    assert.ok(Math.abs(trailCameraOffset(rising,frame,1,4)-trailCameraOffset(falling,frame,1,4))<1e-5)
    const down={...state,flying:.0001,flyV:-12}
    assert.ok(airBlend(down,pitch)<.00001)
    assert.ok(Math.abs(trailPitch(down,pitch)-pitch)<1e-5)
    assert.equal(trailCameraOffset({...state,flying:0},frame,1.27,4),1.27)
  }
})

test('the display clock crosses repeated launches and touchdowns without smearing impulses',()=>{
  const route=new Freeride()
  for(const hz of [90,144,165,240]){
    const live=new Ride({route,start:930}),baseline=new Ride({route,start:930})
    let launches=0,landings=0,wasFlying=false
    for(let i=0;i<hz*52;i++){
      const input={watts:250,cadence:82}
      const frame=stepForDisplay(live,1/hz,input)
      baseline.step(1/hz,input)
      if(!wasFlying&&frame.flying>0){
        launches++
        assert.ok(frame.airTime<=1/hz+.00001)
        assert.ok(frame.flyV>0)
      }
      if(frame.flying>0&&live.flying===0){
        assert.equal(frame.landing,0)
        assert.ok(frame.flyV<0)
      }
      if(wasFlying&&!frame.flying)landings++
      wasFlying=frame.flying>0
    }
    assert.ok(launches>=2&&landings>=2)
    assert.deepEqual(live.events,baseline.events)
    assert.equal(live.s,baseline.s)
    assert.equal(live.joules,baseline.joules)
    assert.equal(live.csv(),baseline.csv())
  }
})

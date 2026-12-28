#!/usr/bin/env node
// Numerical replay, no renderer, clock dependency, storage or sensors.
// Walk all four descents, including the frames between physics ticks.
import assert from 'node:assert/strict'
import {Freeride,RUN} from '../src/trailLine.js'
import {Ride} from '../src/ride.js'
import {smooth} from '../src/route.js'
import {stepForDisplay} from '../src/displayPose.js'
import {trailPitch,trailCameraOffset} from '../src/trailPose.js'

const decimals=x=>Math.round(x*100)/100
const input={watts:250,cadence:84}
const frames=[24,30,60,90,120,144,165,240]
const route=new Freeride()
let count=0
for(const hz of frames){
  const live=new Ride({route,mode:'freeride'})
  let lastAngle,lastOffset,framesSeen=0,landings=0,peakAngle=0,peakOffset=0
  let worst=0,step=0
  while(live.s<4*RUN){
    const pose=stepForDisplay(live,1/hz,input)
    const {s,r,flying,lane}=pose
    const angle=trailPitch(pose,r.pitch)
    const distance=4.05+.94*smooth(.02,1.68,flying)
    const back=route.sample(s-distance)
    const side=lane+Math.max(-.38,Math.min(.38,5*r.curvature))
    const drop=back.y-r.y+back.bank*side-r.bank*lane
    const offset=trailCameraOffset(pose,r,drop,distance)
    if(framesSeen){
      const change=Math.abs(angle-lastAngle)*180/Math.PI
      if(change>step){step=change;worst=s}
      peakAngle=Math.max(peakAngle,hz*change)
      peakOffset=Math.max(peakOffset,hz*Math.abs(offset-lastOffset))
    }
    lastAngle=angle
    lastOffset=offset
    for(const [event] of live.events)if(event==='land')landings++
    live.events.length=0
    if(++framesSeen>hz*2400)throw Error('Stopped at '+s)
  }
  console.log(JSON.stringify({hz,frames:framesSeen,landings,peakDegreesPerStep:decimals(step),
    peakDegreesPerSecond:decimals(peakAngle),peakRelativeMps:decimals(peakOffset),at:decimals(worst)}))
  count+=framesSeen
  assert.ok(landings>=100&&peakAngle<180&&peakOffset<17,'Discontinuity at '+worst+' m')
}
console.log(JSON.stringify({frames:count,metres:4*RUN,watts:input.watts,frequencies:frames.length}))

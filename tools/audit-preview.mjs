#!/usr/bin/env node
// Start a fresh in-browser demo from every shot using the real UI handlers.
import {run,scene,sample} from './local-lab.mjs'
import {tour} from '../src/takes.js'

async function handoff(lab,i){
  if(!lab||lab.trainer.connected||lab.screen!=='home')throw Error('Expected an unpaired home screen')
  const click=id=>{
    const button=document.querySelector('[data-action="'+id+'"]')
    if(!button)throw Error('Missing action '+id)
    button.click()
  }
  lab.fixed=true
  click('preview')
  // All four worlds were loaded by scene('tour'). Flush their cached
  // promises without depending on hidden-tab timer wakeups.
  for(let j=0;j<32&&!lab.preview;j++)await Promise.resolve()
  if(!lab.preview)throw Error('Preview did not start')
  click('cut-'+i)
  const {preview,g}=lab
  for(let j=0;j<18;j++)preview.tick(1/15)
  const station=lab.ride.s,view=g.pov,sky=lab.ride.skyMode,distance=lab.ride.distance
  click('cutPause')
  preview.tick(.1)
  if(lab.ride.s!==station||!preview.paused)throw Error('Preview did not pause')
  click('cutPick')
  if(lab.screen!=='home'||lab.ride.s!==station)throw Error('Home lost the selected station')
  click('go')
  const {ride}=lab
  if(lab.screen!=='ride'||ride.s!==station||g.pov!==view||sky!==ride.skyMode||distance<1||
     ride.time||ride.joules||ride.distance||ride.speed||ride.samples.length||ride.watts||
     ride.pace.context||lab.trainer.connected)throw Error('Invalid workout handoff '+i)
  ride.step(1,{watts:155})
  g.render(ride,1)
  if(ride.samples.length!==1||ride.samples[0][2]!==155||!(ride.distance>0))throw Error('First second not independent')
  if(g.ren.getContext().getError()||lab.shaderError)throw Error('Rendering error '+lab.shaderError)
  click('pause')
  click('finish')
  click('home')
  return JSON.stringify({i,mode:ride.mode,station,view,sky,distanceExempt:distance})
}
let passed=false
try{
  run('task','start','실시간 미리보기의 19가지 출발점 검증')
  scene('tour')
  const clips=[]
  for(const [i,take] of tour.entries()){
    const row=sample(handoff,i)
    if(row.mode!==take.route||row.view!==take.pov||row.sky!==(take.light||0))throw Error('Wrong route or camera '+i)
    clips.push(row)
    console.error(i+1,take.route,Math.round(row.station)+' m')
  }
  passed=true
  console.log(JSON.stringify({passed,clips},null,2))
}finally{
  try{run('task','done',passed?'19개 출발점의 위치, 시점과 운동 기록을 검증했습니다.':'시점 전환을 추가 확인 중입니다.')}catch{}
  try{run('release')}catch{}
}

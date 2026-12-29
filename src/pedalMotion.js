import {PI,TAU,clamp,mod,smooth,sin,cos} from './route.js'

// The simulator uses the same estimate in the game and fitting room.
// A cadence reported by a sensor, including zero, always takes precedence.
export const cadenceForPower=watts=>watts>0?clamp(42+Math.sqrt(watts)*3.05,25,144):0
export const previewRpm=(watts,cadence)=>cadence??cadenceForPower(watts)
export const rhythmPresets=Object.freeze({
  coast:{watts:0,cadence:null},
  tempo:{watts:149,cadence:null},
  grind:{watts:293,cadence:57},
  sprint:{watts:445,cadence:111}
})
const speedForPower=watts=>8*Math.cbrt(watts/149)
const tyreRadius=.356
const circle=x=>mod(x,TAU)
export const phaseFraction=crank=>circle(crank-PI/2)/TAU

// A v1 card encodes one crank revolution per 1/1.02 seconds.
// Resolve that exact pose before starting the new independent clocks.
export function previewSpin(time,watts,cadence=null){
  return {
    crank:circle(1.21+time*TAU*1.02),wheel:circle(time*TAU*2.13),
    rpm:previewRpm(watts,cadence),speed:speedForPower(watts),loadWatts:watts
  }
}

export function setSpinRate(spin,watts,cadence){
  return {...spin,rpm:previewRpm(watts,cadence),speed:speedForPower(watts),loadWatts:watts}
}

// Integrate the whole exponential within one display step. A freewheel
// slows more gradually than the pedals. Neither depends on refresh rate.
function advance(rate,goal,k,dt){
  const delta=rate-goal
  // Integrate up to the same stop threshold at every refresh rate.
  const stop=goal===0?Math.log(Math.max(1,rate/.001))/k:Infinity
  const drift=-Math.expm1(-k*Math.min(stop,dt))
  const next=stop<=dt?0:rate-drift*delta
  return [next,goal*dt+delta*drift/k]
}
export function advanceSpin(spin,dt,watts,cadence=null){
  if(!(dt>0))return spin
  const [rpm,turns]=advance(spin.rpm,previewRpm(watts,cadence),6,dt)
  const [speed,metres]=advance(spin.speed,speedForPower(watts),1.78,dt)
  const [loadWatts]=advance(spin.loadWatts,watts,4.3,dt)
  return {crank:circle(spin.crank+turns*TAU/60),wheel:circle(spin.wheel+metres/tyreRadius),rpm,speed,loadWatts}
}

export function scrubSpin(spin,f){
  const crank=circle(PI/2+TAU*clamp(f))
  // At zero rpm the cassette is free, but the pose control still
  // positions a leg. Scrubbing never advances the backdrop or the clock.
  return {...spin,crank}
}

export function validSpin(s){
  return s!=null&&Number.isFinite(s.crank)&&s.crank>=0&&s.crank<TAU&&
    Number.isFinite(s.wheel)&&s.wheel>=0&&s.wheel<TAU&&
    Number.isFinite(s.rpm)&&s.rpm>=0&&s.rpm<=150&&
    Number.isFinite(s.speed)&&s.speed>=0&&s.speed<=20&&
    Number.isFinite(s.loadWatts)&&s.loadWatts>=0&&s.loadWatts<=500
}

// Artist-tuned pose weights in bicycle space. Power is normalized to the
// selected reference, never a prescription. Read only the filtered inputs
// already available to the rider, with no changes to steering or physics.
export function effortPose(state,r,brake=0,road=!!r.alpine){
  const watts=state.loadWatts??state.watts??state.power??0
  const rpm=state.rpm??cadenceForPower(watts)
  const effort=watts/Math.max(65,state.reference??165)
  const moving=smooth(5,44,rpm)
  const lean=state.lean||0
  const traction=(1-smooth(.083,.39,Math.abs(lean)))*(1-clamp(brake))*
    (1-smooth(.015,.16,state.flying||0))
  const land=(1-smooth(.04,.68,r.surf||0))*(1-smooth(.04,.56,r.air||0))*(r.powder?0:1)
  const grade=r.grade??100*Math.tan(r.pitch||0)
  const hill=smooth(.65,8.3,grade)
  const climb=(1-smooth(68,106,rpm))*smooth(.89,1.73,effort+.37*hill)
  const attack=smooth(1.31,2.39,effort)*(.73+.27*smooth(61,99,rpm))
  const rise=(1-(1-climb)*(1-attack))*traction*land*moving*
    (1-.69*smooth(12,23,state.speed))*(r.snow?.37:road?1:.68)
  const rest=(1-smooth(3,32,rpm))*(1-smooth(.03,.29,effort))
  const fast=smooth(7,17,state.speed)
  const down=smooth(1,9,-grade)
  const fold=rest*fast*(.52+.48*down)*land*traction
  // Offset the shoulder pull from the near pedal. The frame rocks
  // underneath the rider when load transfers to the opposite side.
  const side=sin(state.crank-.53),push=cos(2*state.crank-.29)
  const sprint=rise*smooth(68,107,rpm)
  const rock=(.038*rise+.016*sprint)*side
  return {rpm,effort,moving,rise,sprint,side,push,rock,fold,rest,load:effort*moving}
}

import {sin,cos,TAU,smooth} from './route.js'

// Normalised pedal effort, independent of trainer power and body settings.
export const portraitLoads={rest:0,tempo:1.19,sprint:2}
export const expressions=Object.keys(portraitLoads)

// A stable clock for each face. Evaluate from absolute studio time, so
// scrubbing backward and reopening a saved pose agree with forward play.
export function timing(profile){
  if(profile.face==='six')return profile.model==='male'?11:10
  if(profile.face==='five')return profile.model==='male'?9:8
  const face=['one','two','three','four'].indexOf(profile.face)
  return face+(profile.model==='male'?4:0)
}
export function blinkAt(time,seed){
  const period=8.56+seed*.167
  const phase=time%period
  const first=1.147+.374*seed
  const second=first+2.78+.227*cos(3.8*seed)
  const close=t=>smooth(0,.071,t)*(1-smooth(.082,.194,t))
  return close(phase-first)+close(phase-second)+(seed%3===0?.74*close(phase-second-.312):0)
}
export function headMotion(euler,time,bend,balance,seed){
  const offset=seed*1.39*smooth(.44,1.35,time)
  const cycle=time*(1+.021*seed)
  const ease=seed===8?(1-bend):0
  euler.set(.005-.037*ease-.164*bend+.016*sin(1.5*cycle+offset),
    .057*sin(1.17*cycle+offset)+.012*sin(2.06*time+offset),
    -.103*ease+.019*balance+.013*sin(.854*cycle-offset))
}
export function tailMotion(time,bend){
  // Derivative of the same eased squat used in Showroom. A loose tip
  // follows the change in speed, while the band stays on the skull.
  const theta=TAU*time/4.25
  const t=.5-.5*cos(theta)
  const rate=bend>0?3*t*(1-t)*sin(theta)*TAU/4.25:0
  return {sway:.012*sin(2.17*time)+.004*sin(3.87*time),lift:.125*bend-.023*rate}
}

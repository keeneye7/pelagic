import {clamp,damp,sin,smooth} from './route.js'

export const rainMode=4
export const skyModes=['auto','gold','mist','clear','rain']
export function readSky(value,otherwise=0){
  const requested=skyModes.indexOf(value)
  return requested<0?otherwise:requested
}

// Weather travels with the route rather than the wall clock. Independent
// wavelengths keep a later visit to a headland different from the first.
// The rate of change on an ordinary ride is measured in minutes. V selects
// a sky directly, with the same blend in the sun, fog, water and cloud passes.
export function seaWeather(s,mode=0){
  if(mode)return [Number(mode===1),Number(mode===2)]
  const warm=sin(s*.000792-2.2)+.26*sin(s*.0013+1.2)
  const cold=sin(s*.00076-3.11)+.33*sin(s*.00179+.16)
  const gold=smooth(.32,.96,warm)
  const mist=smooth(.25,1.04,cold)*(1-gold)
  return [gold,mist]
}
export function updateWeather(light,mode,r,dt){
  const [gold,mist]=r.alpine||r.extreme?[0,0]:seaWeather(r.s,mode)
  const jump=dt<=0||Math.abs(light.atStation-r.s)>60||light.atStation===undefined||r.alpine||r.extreme
  light.atStation=r.s
  light.gold.value=jump?gold:clamp(damp(light.gold.value,gold,2.43,dt))
  light.marine.value=jump?mist:clamp(damp(light.marine.value,mist,2.43,dt))
}

// The wing unfolds in about 100 m. Solar elevation follows a much longer
// section of the coast so the sun cannot pivot across the sky at launch.
// On dedicated courses phase() returns a fixed position inside the chapter.
export function flightLight(r){
  if(!Number.isFinite(r.p))return r.air||0
  return smooth(16110,17392,r.p)*(1-smooth(23890,25206,r.p))
}

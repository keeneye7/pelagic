import {sin,cos,smooth,clamp} from './route.js'

// Follow only on the open side of the curl. The camera overtakes the
// board, frames the wake, then falls back into a trailing view. The paths
// of the lens and wave are intentionally on different clocks.
export function surfCamera(time,aspect,water,flight,active){
  if(!active||water<.54||flight>.47)return null
  const strength=smooth(.54,.973,water)*(1-smooth(.026,.47,flight))
  if(!strength)return null
  const phase=.233*time-1.06+.18*sin(.118*time)
  const arc=clamp(1.59+.967*sin(phase)+.158*sin(.634*time+.29),.511,2.69)
  const portrait=1-smooth(.45,1.51,aspect)
  const distance=4.95+.52*cos(.49*time-1.9)+.638*cos(.227*time+.82)+2.34*portrait
  const height=1.43+.426*sin(.517*time-.93)+.219*cos(.823*time+1.741)
  return {strength,arc,distance,height,fov:51.3+8*portrait+2.3*cos(.429*time)}
}

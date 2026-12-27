import {cos,sin,smooth,mix,mod} from './route.js'

// The phase of individual waves and the energy envelope of a group move
// at different rates. A rider can overtake a shoulder and find a second
// hollow section, even if they never change speed. Units are metres / s.
export function swellAt(s,time,amount=1){
  const u=s*.0091+time*.137-.68
  const v=s*.0172+time*.071-.593
  const energy=.68*cos(u)+.35*sin(v+.79)+.18*cos(s*.035-time*.17-1.64)
  const set=smooth(-.74,.49,energy)
  const phase=mod(time*.116+s*.00766+.103*sin(u)+.048*sin(v)
    +.083*sin(time*.435+s*.019)+.039*cos(s*.045-time*.71)+.072,1)
  // The entry ramps into the surf. Folding a mesh before it has enough
  // height would drive the lip through the road, the camera or both.
  const sea=smooth(.50,.97,amount)
  const fold=sea*(.108+.892*set)
  const round=smooth(.026,.519,phase)*(1-smooth(.798,.992,phase))
  const curl=round*fold
  const fall=fold*smooth(.508,.809,phase)*(1-smooth(.898,.998,phase))
  const crash=fold*smooth(.695,.825,phase)*(1-smooth(.894,.998,phase))
  // On the unbroken shoulder, lift the rider closer to the crest. Keep a
  // continuous supporting arc under the board while the lip falls beyond it.
  const shoulder=sea*(1.-set)*(.56+.44*round)
  const toe=mix(-2.67-2.62*curl-.57*sin(.67*time+.052*s)-.13*crash,
                  -5.57+.29*sin(s*.032-.68*time),shoulder)
  const width=8.31-.59*curl+.32*cos(s*.117+1.64*time)-1.29*shoulder
  const shift=1.98+.45*sin(.048*s+.73*time)
  // Even an outside steering input must remain on the supporting face.
  // Use a smooth maximum to keep the forward pitch continuous here.
  const lower=3.51-width-shift
  const front=.5*(toe+lower+Math.hypot(toe-lower,.23))
  const span=1.54+2.47*curl+1.88*fall
  const heave=.18*sin(.253*s-2.34*time)+.063*cos(.551*s+2.93*time)+.19*sin(.128*s+time*1.09)
  const raw=(2.27+2.13*curl+.52*sin(.034*s+time*.86)+.37*sin(s*.111+1.33*time)
    +.82*shoulder)*(1-crash*.17)
  const tide=amount*(.172+heave)-(1-amount)*.79
  // When the lip folds back its outer surface must pass above the head
  // and chase lens. Low swells roll over only after growing into a tube.
  const clearance=3.32*smooth(.026,.337,fold)*smooth(.32,.91,amount)
  const radius=amount===0?0:.5*(raw*amount+clearance+Math.hypot(raw*amount-clearance,.21*amount))
  return {front,width,shift,radius,span,phase,tide,curl,fall,crash}
}

// Pump up the face on a sustained effort, then cut back across the trough.
// Caller handles manual steering and a physical lateral acceleration limit.
export function surfLine(s,time,effort){
  const thrust=smooth(.28,1.58,effort)
  const phase=time*.854+s*.0253+.91*sin(s*.013+time*.218)
  const arc=.5+.5*sin(phase)
  return mix(-1.26+.71*thrust,.81+2.24*thrust,arc)+.39*sin(.73*time+s*.054)
}

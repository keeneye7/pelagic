import {PI,clamp,smooth,cos} from './route.js'

// Pedal phase starts at the rear horizontal, in bicycle coordinates.
// The envelope peaks are artistic controls, in radians from top centre.
// Power sets the amount. None of these are measurements of muscle activity.
const pulse=(a,p,n)=>Math.pow(.5+.5*cos(a-p),n)
export function pedalTone(phase,effort,target){
  const angle=phase-.5*PI
  const load=Math.sqrt(clamp(effort/1.85))
  // Anterior thigh, posterior chain, calf, opposing shoulder/forearm.
  return target.set(
    load*(.845*pulse(angle,.72,3.64)+.155*pulse(angle,-.69,4.7)),
    load*pulse(angle,2.18,3.87),
    load*(.81*pulse(angle,2.41,3.51)+.19*pulse(angle,1.15,4.32)),
    load*(.214+.62*pulse(angle,3.87,2.31))
  )
}

// An analytical, critically damped garment support response for the two halves of the torso.
// The transient solves the second order equation for a locally constant
// target. A time cut starts at rest, never with an impulse from the last shot.
export class Support {
  constructor(scale){
    this.scale=scale
    this.omega=31/scale
    this.reset(0,0,0)
  }
  reset(time,x,y){
    this.time=time;this.x=x;this.y=y;this.vx=this.vy=0
    return this
  }
  step(time,bend,roll,effort,contact,breath){
    const dt=time-this.time
    const load=clamp(effort/2)
    const x=this.scale*.0028*Math.tanh(2.2*roll)
    const y=this.scale*(-.0021*smooth(0,1,bend)+.0016*clamp(breath,-1,1)
      -.0042*Math.tanh(contact)+.00077*load)
    if(!Number.isFinite(dt)||dt<0||dt>.144)return this.reset(time,x,y)
    if(!dt)return this
    this.time=time
    const w=this.omega
    const decay=Math.exp(-w*dt)
    const dx=this.x-x,dy=this.y-y
    const ax=this.vx+w*dx,ay=this.vy+w*dy
    this.x=x+decay*(dx+ax*dt);this.y=y+decay*(dy+ay*dt)
    this.vx=decay*(this.vx-w*ax*dt);this.vy=decay*(this.vy-w*ay*dt)
    return this
  }
}

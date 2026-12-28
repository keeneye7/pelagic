// Keep the simulation and trainer on fixed ticks. The renderer sees the
// preceding complete tick plus the accumulator remainder, so a 120 Hz
// display with rounded timestamps can still move between physics updates.
const body=['time','distance','s','speed','lane','lean','steer','wheel','crank',
  'flying','flyV','landing','airTime','fromHere','lift','fade']
const front=['s','speed','lane','lean','steer','wheel','crank','flying','flyV','power']
const samples=new WeakMap()

function between(out,prev,keys,f){
  for(const key of keys){
    const a=prev[key],b=out[key]
    if(Number.isFinite(a)&&Number.isFinite(b))out[key]=a+(b-a)*f
  }
}
class Interval{
  constructor(){this.rider={};this.front={}}
  capture(ride){
    this.route=ride.route
    this.guide=ride.guide
    this.track=ride.r
    this.tick=ride.ticks
    for(const key of body)this.rider[key]=ride[key]
    for(const key of front)this.front[key]=ride.guide[key]
  }
  present(ride){
    // A seek or a new tour leg replaces the guide. Do not draw a chord
    // across a restart, a line change, a dropped history or a teleport.
    if(this.guide!==ride.guide||this.route!==ride.route||this.tick+1!==ride.ticks||
       this.track.line!==ride.r.line||Math.abs(ride.s-this.rider.s)>1||
       (!ride.route.loop&&(ride.alpine||ride.powder)&&this.track.p>ride.r.p))return ride
    const f=Math.min(1,Math.max(0,ride.acc*120))
    // Renderers also spread this object when posing the rider in snow.
    // Retain all own fields, excluding any mutations to the live state.
    const pose={...ride,guide:{...ride.guide}}
    between(pose,this.rider,body,f)
    if(Math.abs(ride.guide.s-this.front.s)<1)between(pose.guide,this.front,front,f)
    pose.r=pose.s===ride.s?ride.r:ride.route.sample(pose.s)
    if(pose.splash&&pose.splash.time>pose.time)pose.splash=null
    return pose
  }
}

export function stepForDisplay(ride,dt,input){
  let interval=samples.get(ride)
  if(!interval){interval=new Interval();samples.set(ride,interval)}
  ride.step(dt,input,interval)
  return interval.present(ride)
}

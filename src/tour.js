import {Ride} from './ride.js'
import {Route,LENGTH,clamp,smooth} from './route.js'
import {Freeride} from './trailLine.js'

// Each leg is an interval in its own world coordinates. A change of local
// origin must never add elapsed time, distance or energy to the ride log.
export function itinerary({pass,powder},lap=0){
  const ocean=new Route('voyage'),park=new Freeride()
  const sea=lap*LENGTH,run=2*lap*park.length,end=powder.arcs[2].start
  return [
    {route:ocean,start:sea,end:sea+24600,views:[10980,17340]},
    {route:powder,start:end,end:powder.length,storm:true},
    {route:pass,start:0,end:pass.length,snow:!!(lap%2)},
    {route:park,start:run,end:run+park.length,snow:false},
    {route:park,start:run+park.length,end:run+2*park.length,snow:true},
    {route:powder,start:0,end,storm:false},
    {route:ocean,start:sea+24600,end:sea+LENGTH,views:[7788]}
  ]
}

export class GrandTour extends Ride{
  constructor(worlds,config={}){
    const legs=itinerary(worlds)
    super({...config,mode:'tour',route:legs[0].route,start:legs[0].start})
    this.worlds=worlds;this.legs=legs;this.lap=0;this.leg=0
    this.tour=true;this.reveal=0;this.fade=0
  }
  get current(){return this.legs[this.leg]}
  // Resuming a landscape always starts with a new workout and a cold
  // controller. Reject a stale station instead of jumping into a wrong leg.
  locate(lap,leg,s){
    if(!Number.isInteger(lap)||lap<0||lap>25000||!Number.isInteger(leg)||!Number.isFinite(s))return false
    const legs=itinerary(this.worlds,lap)
    if(!legs[leg]||s<legs[leg].start||s>=legs[leg].end)return false
    this.legs=legs;this.lap=lap;this.leg=leg
    this.enter(s)
    return true
  }
  enter(s){
    const {route,snow,storm}=this.current
    if(snow!==undefined)route.snow=snow
    if(storm!==undefined)route.storm=storm
    this.route=route
    this.alpine=!!route.alpine;this.extreme=!!route.extreme
    this.powder=!!route.powder;this.mountain=this.alpine||this.extreme
    this.energy=0;this.combo=0;this.braking=false;this.draft=false
    this.seek(s)
  }
  changeLeg(skipped=false){
    if(++this.leg===this.legs.length){
      this.legs=itinerary(this.worlds,++this.lap)
      this.leg=0
    }
    delete this.startView
    this.enter(this.current.start)
    this.reveal=this.fade=skipped?.34:1
    this.events.push(['world',this.leg])
  }
  skip(){
    this.scoutNext=true
    const next=this.current.views?.find(v=>this.s<this.current.start+v-1)
    if(next!==undefined){
      this.seek(this.current.start+next)
      this.combo=0
      this.events.push(['chapter',this.r.ch])
    }else this.changeLeg(true)
  }
  tick(input,dt){
    super.tick(input,dt)
    if(this.s>=this.current.end){this.changeLeg();return}
    this.reveal=Math.max(0,this.reveal-dt*1.365)
    const timeLeft=(this.current.end-this.s)*this.r.metric/Math.max(1.4,this.speed)
    const cover=(1-smooth(.18,.86,timeLeft))*smooth(.08,2.31,this.speed)
    this.fade=clamp(Math.max(cover,this.reveal))
  }
}

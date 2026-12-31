import {mod,clamp,smooth,mix,sin,cos,max,min,floor,abs} from './route.js'

// Derived from swisstopo's swissTLM3D centreline. Coordinates are stored
// in metres relative to LV95 (2580000,1080000). The render basis is E,up,-N.
export class Descent {
  constructor(data,snow=false){
    this.data=data
    this.alpine=true
    this.starts=[0,2850,6620,11740]
    this.length=data.length/4-1
    this.mode='bernard';this.snow=snow;this.seed=0
    if(this.length<15000||this.length>17000||!Number.isInteger(this.length))throw Error('Invalid descent track')
    this.bends=new Float32Array(this.length+1)
    this.limits=new Float32Array(this.length+1)
    this.winterLimits=new Float32Array(this.length+1)
    this.roadside=new Float32Array(this.length+1)
    for(let i=0;i<=this.length;i++){
      const a=max(i-4,0), b=min(i+4,this.length)
      const u=this.bearing(a),v=this.bearing(b)
      const turn=Math.atan2(sin(v-u),cos(v-u))/(b-a)
      this.bends[i]=turn
      // Virtual cornering envelopes, expressed as v²/r. Let the racing line
      // carry speed on tarmac, retaining the conservative packed-snow curve.
      // These only affect the simulation, never the trainer's resistance caps.
      const radius=1/max(.0001,abs(turn))
      this.limits[i]=clamp(Math.sqrt(8.21*radius),6.75,29)
      this.winterLimits[i]=clamp(Math.sqrt(4.95*radius),6.75,29)
      this.roadside[i]=this.data[i*4+3]
    }
    // Filter visibility of daylight over the length of the bike and
    // a few more metres. The actual roof edge stays at the survey mark.
    this.cover=new Float32Array(this.length+1)
    this.bore=new Float32Array(this.length+1)
    this.opening=new Float32Array(this.length+1)
    let portal=this.length
    for(let i=this.length;i>=0;i--){
      if(!this.roadside[i])portal=i
      this.opening[i]=portal-i
      for(let j=-9;j<=9;j++){
        const type=this.roadside[clamp(i+j,0,this.length)]
        if(type){
          const w=(10-abs(j))*.01
          this.cover[i]+=w
          if(type>1)this.bore[i]+=w
        }
      }
    }
    // The inside lane of a right-hand hairpin is much shorter than the
    // mapped centreline. Reserve lead distance for two full bicycles and
    // ramp into that allowance well before reaching the bend.
    this.spacing=new Float32Array(this.length+1)
    for(let i=0;i<=this.length;i++){
      const k=Math.max(this.bends[i],this.bends[Math.min(i+3,this.length)])
      this.spacing[i]=clamp(2.62/(1-Math.min(.55,2.45*k)),3.05,5.82)
      if(i)this.spacing[i]=max(this.spacing[i],this.spacing[i-1]-.103)
    }
    for(let i=this.length-1;i>=0;i--)this.spacing[i]=max(this.spacing[i],this.spacing[i+1]-.084)
    // The co-pilot brakes *before* a blind hairpin, accounting for the
    // finite deceleration available over each metre of approach.
    for(let i=this.length-1;i>=0;i--){
      this.limits[i]=min(this.limits[i],Math.sqrt(this.limits[i+1]**2+5.9))
      this.winterLimits[i]=min(this.winterLimits[i],Math.sqrt(this.winterLimits[i+1]**2+5.9))
    }
  }
  axis(s,k){
    s=clamp(s,0,this.length)
    const i=min(floor(s),this.length-1),n=i*4+k
    return mix(this.data[n],this.data[n+4],s-i)
  }
  bearing(s){
    return Math.atan2(this.axis(s+2,0)-this.axis(s-2,0),this.axis(s+2,1)-this.axis(s-2,1))
  }
  station(s){return mod(s,this.length)}
  x(s){return this.axis(this.station(s),0)}
  y(s){return this.axis(this.station(s),2)-2000}
  section(s){return s<this.starts[1]?0:s<this.starts[2]?1:s<this.starts[3]?2:3}
  sample(s,full=true,lock=false){
    const u=lock?clamp(s,0,this.length):this.station(s)
    const i=min(this.length-1,floor(u)),t=u-i
    const bearing=this.bearing(u)
    const dx=sin(bearing),dn=cos(bearing)
    const dy=(this.axis(u+4,2)-this.axis(u-4,2))/(min(u+4,this.length)-max(u-4,0))
    const curvature=mix(this.bends[i],this.bends[i+1],t)
    const grade=clamp(100*dy/Math.sqrt(max(.4,1-dy*dy)),-14,6)
    const gallery=this.roadside[i],limit=this.snow?this.winterLimits:this.limits
    const width=3.15+1.05*smooth(6200,6598,u)-.58*smooth(11650,11890,u)
    return {alpine:true,paved:!this.snow,snow:+this.snow,s,p:u,x:this.axis(u,0),z:-this.axis(u,1),y:this.axis(u,2)-2000,
      dx,dy,dn,yaw:-bearing,pitch:Math.asin(clamp(dy,-.3,.3)),curvature,
      bank:clamp(-curvature*1.1,-.046,.046),metric:1,grade,width,
      cover:mix(this.cover[i],this.cover[i+1],t),bore:mix(this.bore[i],this.bore[i+1],t),
      opening:mix(this.opening[i],this.opening[i+1],t),gallery,spacing:mix(this.spacing[i],this.spacing[i+1],t),limit:mix(limit[i],limit[i+1],t),ch:this.section(u),
      surf:0,air:0,trail:0,seaReach:0,water:0}
  }
  gate(i){
    const s=i*66+52,r=this.sample(s)
    return {...r,lane:.86+clamp(r.curvature*7,-.68,.65),i}
  }
}
export function realAcceleration(ride,power,input){
  const {r,speed:v,route,draft}=ride
  if(power>0)ride.launched=true
  // Only the Incheon–Busan itinerary can follow an actual speed packet.
  // Use the same integrator as the power model for wheels, scenery, time
  // and distance. Never feed this target back into measured work or FTMS.
  if(ride.korea&&route.info.group==='cross'){
    const sensed=input.trainerSpeed
    // Some power meters leave zero in the mandatory speed field even
    // while pedalling. Allow a real stop only after following the wheel.
    const usable=Number.isFinite(sensed)&&sensed>=0&&sensed<=100/3.6&&
      (sensed>.14||!power&&ride.usingTrainerSpeed)
    ride.usingTrainerSpeed=!!(ride.launched&&usable&&!input.brake)
    if(ride.usingTrainerSpeed){
      const target=min(r.limit,sensed)
      ride.braking=v>r.limit+.24||sensed>r.limit+.05
      return clamp((target-v)*3,-4.4,3.8)
    }
  }
  if(!ride.launched)return 0
  const mass=83,gravity=9.80665
  const density=1.225*Math.exp(-(r.altitude??(2000+r.y))/9000)
  const tuck=smooth(8,19,v)
  const drag=.5*density*mix(.387,.275,tuck)*(draft?.69:1)*v*v
  const rolling=mass*gravity*(route.snow?.009:.0045)*cos(r.pitch)
  const drive=min(327,.965*power/max(.78,v))
  const forces=(drive-drag-rolling)/mass-gravity*sin(r.pitch)
  const vmax=r.limit*(route.snow?.90:1)
  ride.braking=input.brake||v>vmax+.24
  return input.brake?-5.2:clamp(min(forces,(vmax-v)*3),-4.4,3.8)
}
export function point(r,off=0,y=0,zBase=0){
  return [r.x+off*(r.dn??1),r.y+y+r.bank*off,r.alpine?r.z+r.dx*off:zBase-r.s]
}

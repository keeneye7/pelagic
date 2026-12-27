// Contact constraints in bike space, in metres. The drops and hoods have
// different reach and stack. The hand model uses the same targets as IK.
import {sin,cos,clamp,smooth,mix,damp} from './route.js'
import {Vector3} from 'three'
export const hoodWrist=[.239,1.014,-.503]
export const dropWrist=[.265,.913,-.52]
export function gripCentre(snow,side){
  const [x,y,z]=snow?hoodWrist:dropWrist
  return new Vector3(side*x,y,z)
}
export const relativeAngle=(from,to)=>Math.atan2(sin(to-from),cos(to-from))

// A damped mount with separate yaw, pitch and roll tracking. Work in
// angles relative to the moving road. Never smooth a cut or cross the
// world origin by interpolating old world-space positions.
export class ChestCamera{
  constructor(){
    this.last=-2
  }
  position(camera,root,ride,now,reduce){
    const {s,r,route,speed,crank,lean}=ride
    const fast=smooth(.3,21,speed)
    const dt=now-this.last
    const continuity=dt>0&&dt<.19&&Math.abs(s-this.station)<.13+dt*(speed*1.81+4)
      &&r.snow===this.snow&&reduce===this.reduce
    this.last=now;this.station=s;this.snow=r.snow;this.reduce=reduce
    const settle=(a,b,frequency)=>continuity?damp(a,b,frequency,dt):b
    const cadence=Math.min(1,ride.rpm/64)*Math.min(1,ride.watts/Math.max(65,ride.reference))
    const movement=(reduce?0:1)*smooth(.5,7,speed)
    const impulse=continuity?clamp((this.speed-speed)/dt,-3.8,5.8):0
    this.speed=speed
    const braking=Math.max(ride.braking?.52:0,impulse/5.8)
    this.brace=settle(this.brace,Math.max(0,braking),9)
    const near=route.sample(r.p+1.79+speed*.18,true,true)
    const apex=route.sample(r.p+5.6+speed*.5,true,true)
    const yawA=relativeAngle(r.yaw,near.yaw),yawB=relativeAngle(r.yaw,apex.yaw)
    const lead=clamp(.419*yawA+.108*yawB,-.247,.247)
    const pitch=clamp((apex.pitch-r.pitch)*.34,-.052,.052)
    this.yaw=settle(this.yaw,lead,20)
    this.pitch=settle(this.pitch,pitch,14)
    const roll=lean+r.bank
    this.bank=settle(this.bank,roll,12.5)
    // The torso pedals on a different axis from the steering column.
    // Vibration follows distance so slowing down also slows the bumps.
    const rough=(sin(s*1.867+.65*sin(s*.31))*.00148+sin(s*.804)*.00209+cos(s*3.51)*.00079)
    const shift=movement*(.024*sin(crank)*cadence+.0065*sin(s*.277)+.0054*cos(s*.118))
    const bob=movement*(rough+.0056*cadence*sin(crank*2+.27)+.003*cos(s*.136))
    const loading=movement*this.brace
    const effort=ride.watts/Math.max(65,ride.reference)
    this.push=settle(this.push,smooth(1.08,2.67,effort)*smooth(26,71,ride.rpm),4.12)
    const surge=movement*this.push
    const tip=smooth(.263,.683,Math.abs(this.bank))*(r.snow?.44:1.)
    const stack=(r.snow?1.323:1.283)-.023*fast*movement+.017*tip+.037*surge
    const forward=(r.snow?-.186:-.148)+.008*loading-.022*movement*fast-.038*tip-.103*surge
    // Slightly counter the lateral swing of the frame. Actual roll is
    // retained by the bars while the view tracks the horizon.
    const side=(.044+.124*tip)*this.bank+shift-.026*movement*sin(s*.102)+.043*surge*sin(crank-.57)
    camera.position.set(side,stack+bob+.009*loading,forward)
      .applyQuaternion(root.quaternion).add(root.position)
    const rotational=movement*rough
    const bank=(reduce?.031:.153)*this.bank-.118*shift+.54*rotational+.026*surge*sin(crank-.14)
    const dip=(r.snow?-.135:-.106)+.013*fast*movement-.014*loading+.008*tip-.066*surge
    camera.rotation.set(r.pitch+dip+movement*this.pitch+.49*bob-.24*rotational,
      r.yaw+this.yaw*(reduce?.46:1.-.28*tip)-ride.steer*.028-.102*shift,bank,'YXZ')
    camera.fov=mix(75.7,80.33,fast*movement)+(camera.aspect<1.16?6.8:0)
  }
}

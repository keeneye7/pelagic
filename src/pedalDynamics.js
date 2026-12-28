import {clamp,smooth,TAU} from './route.js'

// Read-only model for the visible rider. Metres, seconds, radians and
// normalized muscle forces. A wattmeter does not measure individual muscles.
// Work and cadence set the total demand, the solved joints set excursion.
const {sin,cos,sqrt,exp,abs,max,atan2,tanh}=Math
const groups=7
const VASTI=0,HAM=1,CALF=2,HIP=3,SHIN=4,SHOULDER=5,ARM=6
const length=groups*2
const phase=(x,n)=>Math.pow(.5+.5*cos(x),n)
const vector=n=>new Float64Array(n)
const forceScale=[.0068,.0057,.0054,.0056,.0026,.0035,.0032]
const freeRate=[50,45,57,40,68,54,62]
const coupling=[.35,.28,.43,.23,.49,.32,.39]
const spans=[.34,.355,.27,.213,.29,.22,.291]
const insertion=[.422,.413,.713,.127,.735]
const belly=[.615,.422,.64,.47,.57,.46,.63]
const radiusAtRest=[.065,.053,.044,.081,.026,.044,.035]
export const stations=7
const section=Float64Array.from({length:stations},(_,i)=>sin(Math.PI*i/(stations-1)))
// Normalized geodesic along the muscle, from distal to proximal insertion.
// The arm uses the sleeve coordinate because the bind pose has bent elbows.
export function tissuePoint(g,y,sleeve){
  const s=g===SHOULDER?.214-sleeve:g===ARM?.398-sleeve:
    y+insertion[g]
  return clamp(s/spans[g])*(stations-1)
}
const atom=(a,b,c)=>{
  const x=a.x-b.x,y=a.y-b.y,z=a.z-b.z
  const u=b.x-c.x,v=b.y-c.y,w=b.z-c.z
  const den=sqrt((x*x+y*y+z*z)*(u*u+v*v+w*w))
  return Math.acos(clamp((x*u+y*v+z*w)/max(den,1e-10),-1,1))
}

// Studio stills use the live skeleton. Temporarily retain only simulation
// state in memory. Never serialize these histories into a rider or a card.
export function holdState(owner,keys=Object.keys(owner)){
  const values=keys.map(key=>ArrayBuffer.isView(owner[key])?owner[key].slice():owner[key])
  return ()=>{
    for(let j=0;j<keys.length;j++){
      if(ArrayBuffer.isView(values[j]))owner[keys[j]].set(values[j])
      else owner[keys[j]]=values[j]
    }
  }
}

// One scalar implicit mass-spring-damper solve. Equivalent to solving
// (m+h*c+h²*k) v' = m*v + h*(k*(goal-x)+f), with m divided out.
export function damped(q,v,i,h,goal,omega,ratio,acc=0){
  const x=q[i],k=omega*omega
  v[i]=(v[i]+h*(k*(goal-x)+acc))/(1+h*(2*omega*ratio+h*k))
  return q[i]=x+h*v[i]
}

// Index the left and right sides by the same sign as the crank and skin.
// Each leg owns an array of measured joint angles and motion samples.
const KNEE=0,THIGH=1,ANKLE=2,ELBOW=3,KNEEY=4,ELBOWY=5,STRIDE=6
const PELVIS=12,LATERAL=13,HEADX=14,HEADY=15,HEADZ=16,ROLL=17,LOAD=18,
  CADENCE=19,WIND=20,RISE=21,IMPACT=22,TUCK=23,PITCH=24,BANK=25,CURVE=26,GROUND=27,COUNT=28

// Steady periodic response of x'' + 2*zeta*w*x' + w²*x = w²*sin(theta).
// The exact phase lag makes saved poses portable without hidden velocities.
function harmonic(theta,rate,w,zeta){
  const r=rate/w,a=1-r*r,b=2*zeta*r
  return (a*sin(theta)-b*cos(theta))/(a*a+b*b)
}

export class PedalDynamics {
  constructor(){
    this.source=vector(COUNT);this.prior=vector(COUNT);this.sample=vector(COUNT)
    this.velocity=vector(COUNT);this.accel=vector(COUNT)
    this.activation=vector(length);this.fiber=vector(length);this.tension=vector(length)
    this.radius=vector(length);this.velocityR=vector(length)
    this.skin=vector(length);this.skinV=vector(length)
    this.shear=vector(length);this.shearV=vector(length)
    this.knee=vector(2);this.hip=vector(2)
    this.glide=vector(length*stations);this.glideV=vector(length*stations)
    this.radial=vector(length*stations)
    this.upper=vector(stations);this.rhs=vector(stations)
    this.balance=vector(3)
    this.time=NaN;this.crank=0;this.serial=0;this.reset=true
    this.heat=0;this.breath=0;this.ventilation=0
  }
  joint(side,shoulder,elbow,wrist,hip,knee,foot,pitch){
    const i=side<0?0:STRIDE,x=this.source
    x[i+KNEE]=atom(hip,knee,foot)
    x[i+THIGH]=atan2(hip.z-knee.z,hip.y-knee.y)
    x[i+ANKLE]=atan2(foot.z-knee.z,knee.y-foot.y)-pitch
    x[i+ELBOW]=atom(shoulder,elbow,wrist)
    x[i+KNEEY]=knee.y
    x[i+ELBOWY]=elbow.y
  }
  // Small pre-IK load transfer. Opposed pedal torques act on a seated
  // lateral support and on a slower, counter-rotating shoulder girdle.
  // Solve before pinning hands and feet so neither can leave the bike.
  brace(state,effort,pressure){
    const rpm=clamp(effort.rpm,0,240)
    const watts=clamp(state.loadWatts??state.watts??state.power??0,0,4000)
    const rate=rpm*TAU/60,theta=state.crank-Math.PI*.5
    const load=smooth(2,24,rpm)*tanh(watts/max(100,rpm*3.75))*(1-.86*pressure)
    const support=load*(.64+.36*effort.rise)
    const x=this.balance
    x[0]=.0058*support*(.96*harmonic(theta,rate,34,.8)+.08*harmonic(2*theta,2*rate,34,.8))
    x[1]=-.031*support*(.96*harmonic(theta,rate,23,.69)+.08*harmonic(2*theta,2*rate,23,.69))
    x[2]=-.006*support*(1-harmonic(2*theta+Math.PI*.5,2*rate,31,.68))-.009*pressure
    return x
  }
  // Evaluate from the post-IK pose in bicycle space. Origin rebasing,
  // camera changes and the world displacement never enter the acceleration.
  step(time,state,effort,torso,head,bend,impact,lean,road){
    const x=this.source,b=this.prior,pose=torso.position,nape=head.position
    x[PELVIS]=pose.y;x[LATERAL]=pose.x
    x[HEADX]=nape.x;x[HEADY]=nape.y;x[HEADZ]=nape.z
    x[ROLL]=lean;x[LOAD]=clamp(state.loadWatts??state.watts??state.power??0,0,4000)
    x[CADENCE]=clamp(effort.rpm,0,240)
    x[WIND]=clamp(state.speed||0,0,42)
    x[RISE]=effort.rise;x[IMPACT]=clamp(impact,0,2);x[TUCK]=bend
    x[PITCH]=road?.pitch??0;x[BANK]=road?.bank??0;x[CURVE]=road?.curvature??0
    x[GROUND]=1-smooth(.001,.082,state.flying??0)
    const crank=state.crank,dt=time-this.time
    const delta=atan2(sin(crank-this.crank),cos(crank-this.crank))
    const expected=TAU*(x[CADENCE]+b[CADENCE])*dt/120
    // A still preview may be redrawn many times by the camera and by
    // the six-view tool. Never spend another simulation step for a draw.
    if(dt===0&&abs(delta)<1e-8){
      let same=true
      for(let i=0;i<COUNT;i++)if(abs(x[i]-b[i])>1e-7){same=false;break}
      if(same)return false
    }
    const cut=!(dt>0&&dt<=.15)||abs(delta-expected)>.385||
      abs(x[PELVIS]-b[PELVIS])>.113||abs(x[HEADY]-b[HEADY])>.176
    this.reset=cut
    this.dt=cut?0:dt
    this.steps=cut?1:Math.max(1,Math.ceil(dt*120-1e-6))
    const h=this.dt/this.steps
    if(cut){
      this.velocity.fill(0);this.accel.fill(0)
      this.velocityR.fill(0);this.skinV.fill(0);this.shearV.fill(0)
      this.shear.fill(0)
    }else{
      // Two successive first-order filters avoid differentiating a
      // noisy optical pose twice. Limit shocks after a forced course cut.
      const rate=1-exp(-32*dt)
      for(let j=0;j<COUNT;j++){
        const prev=this.velocity[j]
        const v=this.velocity[j]=prev+rate*((x[j]-b[j])/dt-prev)
        this.accel[j]+=rate*(clamp((v-prev)/dt,-45,45)-this.accel[j])
      }
    }
    // Resolve apparent gravity in the bicycle frame. In a balanced turn
    // lean cancels lateral acceleration, but the extra normal load remains.
    // Use road slope and speed, never absolute world or camera positions.
    const angle=x[BANK]+x[ROLL],speed=x[WIND],slope=x[PITCH],contact=x[GROUND]
    const lateral=clamp(x[CURVE]*speed*speed,-17,17)
    const normal=9.81*cos(slope)+clamp(speed*this.velocity[PITCH],-9.81,14)
    this.frameX=contact*(lateral*cos(angle)+normal*sin(angle))
    this.frameY=contact*(normal*cos(angle)-lateral*sin(angle))-9.81
    this.frameZ=contact*(9.81*sin(slope)+clamp(this.velocity[WIND],-10,7))
    this.ax=this.accel[LATERAL]+this.frameX
    this.ay=this.accel[PELVIS]+this.frameY
    for(let j=1;j<=this.steps;j++){
      const t=j/this.steps
      for(let i=0;i<COUNT;i++)this.sample[i]=cut?x[i]:b[i]+(x[i]-b[i])*t
      this.solve(crank-delta*(1-t),h,cut)
    }
    this.time=time;this.crank=crank;this.serial++
    this.speed=x[WIND];this.roll=x[ROLL];this.rise=x[RISE];this.impact=x[IMPACT];this.bend=bend
    this.headX=this.accel[HEADX]+this.frameX;this.headY=this.accel[HEADY]+this.frameY
    this.headZ=this.accel[HEADZ]-this.frameZ
    this.headVX=this.velocity[HEADX];this.rollRate=this.velocity[ROLL]
    // Slower pressure change in the rib cage is independent of left/right drive.
    this.breath=sin(time*2.6+.21*sin(time*1.22))*(.46+.54*this.ventilation)
    b.set(x)
    return true
  }
  solve(crank,h,cut){
    const s=this.sample,rpm=s[CADENCE],power=s[LOAD],omega=rpm*TAU/60
    const active=smooth(2,24,rpm)
    const torque=power/max(omega,3.12)
    const drive=active*(1-exp(-torque/29.5))
    const spin=active*smooth(32,137,rpm)
    const rise=s[RISE],load=clamp(power/394)*active
    this.torque=active*torque
    const warmth=clamp(.63*load+.29*drive+.14*spin)
    this.heat=cut?warmth:this.heat+(warmth-this.heat)*(1-exp(-h*(warmth>this.heat?.58:.26)))
    this.ventilation=cut?warmth:this.ventilation+(warmth-this.ventilation)*(1-exp(-h*1.63))
    for(let d=0;d<2;d++){
      const a=d*STRIDE,k=d*groups
      const knee=s[a+KNEE],thigh=s[a+THIGH],ankle=s[a+ANKLE],elbow=s[a+ELBOW]
      this.knee[d]=knee;this.hip[d]=thigh
      // Advance excitation at higher cadence. The two calf components
      // straddle the bottom of the stroke. The return fires the shin.
      const theta=crank-Math.PI*.5+d*Math.PI
      const u=theta+clamp((rpm-70)*.0046,-.14,.36)
      const q=knee-1.39,b=thigh-.84,c=ankle-.25,e=elbow-.58
      const kneeA=this.accel[a+KNEEY],seatA=this.ay
      const shock=s[IMPACT]
      const weight=(d?1:-1)*this.ax
      const down=phase(u-.72,3.24),pull=phase(u-2.23,3.45)
      this.unit(k+VASTI,h,cut,
        drive*(.925*down+.16*phase(u+.46,4.1))+.164*spin*down,
        1+.103*q, .28*kneeA+.22*seatA+1.46*shock)
      this.unit(k+HAM,h,cut,
        drive*(.83*pull+.16*phase(u-3.35,4.32))+.15*spin*pull,
        1-.079*q+.081*b,-.29*kneeA+.15*weight)
      this.unit(k+CALF,h,cut,
        drive*(.64*phase(u-2.19,3.94)+.34*phase(theta-2.68,3.6))+.1*spin*pull,
        1-.034*q+.086*c,-.34*kneeA+2.15*shock)
      this.unit(k+HIP,h,cut,
        drive*(.84+.23*rise)*phase(u-.986,2.74)+.05*spin,
        1+.119*b+.047*(s[TUCK]-.82),.81*seatA-.36*weight+4.5*shock)
      this.unit(k+SHIN,h,cut,
        (.47*drive+.37*spin)*phase(u-4.77,3.86),
        1-.084*c,.18*kneeA)
      const brace=.068+.098*s[TUCK]+.28*rise+.091*shock
      const armA=this.accel[a+ELBOWY]
      this.unit(k+SHOULDER,h,cut,brace+(.23+.42*rise)*drive*phase(u-3.91,2.12),
        1+.049*(s[TUCK]-.82)-.023*e,.62*armA+.24*weight+1.1*shock)
      this.unit(k+ARM,h,cut,brace+(.18+.31*rise)*drive*phase(u-.89,2.38),
        1+.072*e,.37*armA-.11*weight+1.64*shock)
    }
  }
  // Normalized series-elastic muscle. Use the shortening and velocity
  // of the fibre, not a direct sinusoidal radius, to drive skin tension.
  unit(i,h,cut,excitation,path,inertia){
    const group=i%groups,u=clamp(excitation),a0=this.activation[i]
    const scale=.5+1.5*a0,tau=u>a0?.010*scale:.040/scale
    const a=this.activation[i]=cut?u:u+(a0-u)*exp(-h/tau)
    const base=clamp(path,.80,1.21)
    let fiber=cut?base:this.fiber[i]
    // Monotone, implicit force balance. Tendon strain lengthens the
    // series element, while shortening resists contraction. Dimensionless
    // stiffness and attachment weights are tuned for the game meshes.
    const passive=2.15*max(0,base-1.12)**2
    const previous=fiber
    for(let iter=0;iter<3;iter++){
      const speed=cut?0:clamp((fiber-previous)/(h*8.6),-1,1)
      const fl=exp(-((fiber-1)**2)/.165)
      const active=a*fl
      const fv=1+.44*speed
      const residual=6.4*(fiber-base)+active*fv+passive
      const slope=6.4+active*(abs(speed)<1&&!cut?.44/(h*8.6):0)-active*fv*(fiber-1)*12.12
      fiber=clamp(fiber-residual/max(3.2,slope),.64,1.24)
    }
    this.fiber[i]=fiber
    const force=this.tension[i]=clamp((base-fiber)*6.4,0,1.42)
    // Constant volume of a shortening spindle gives r proportional to
    // the inverse square root of length. Resting shape is already skinned.
    const targetRadius=forceScale[group]*clamp((sqrt(base/fiber)-1)*10.72,0,1.25)
    if(cut){
      this.skin[i]=this.radius[i]=targetRadius
      this.fascia(i,group,h,true,base-fiber,force)
      return
    }
    const w=freeRate[group]*(1+.38*force)
    const radius=damped(this.radius,this.velocityR,i,h,targetRadius,w*1.68,.84)
    const acceleration=clamp(-inertia,-13,13)
    damped(this.skin,this.skinV,i,h,radius,w,.65,acceleration*coupling[group])
    damped(this.shear,this.shearV,i,h,(radius-targetRadius)*.28,w*.91,.72,acceleration*.29)
    this.skin[i]=clamp(this.skin[i],-.0029,.009)
    this.shear[i]=clamp(this.shear[i],-.0034,.0034)
    this.fascia(i,group,h,false,base-fiber,force)
  }
  // A longitudinal elastic strip between pinned tendons. The muscle belly
  // entrains neighbouring skin and fascia through drag. Solve the five
  // interior sites together by tridiagonal elimination, including on cuts.
  fascia(i,group,h,cut,shortening,force){
    const {glide:q,glideV:v,radial,upper,rhs}=this,offset=i*stations
    const span=spans[group],w=freeRate[group]*(.87+.41*force)
    const m=cut?0:1+1.31*w*h,dt2=cut?1:h*h
    const k=w*w*dt2,tie=dt2*(11.4/span)**2,diag=m+k+2*tie
    const pull=.326*span*shortening
    const end=stations-1
    for(let j=1;j<end;j++){
      const a=offset+j
      const goal=section[j]*(this.shear[i]+pull*(belly[group]-j/end))
      const inv=1/(diag-tie*upper[j-1])
      upper[j]=tie*inv
      rhs[j]=((cut?0:m*q[a]+h*v[a])+k*goal+tie*rhs[j-1])*inv
    }
    for(let j=end-1;j>0;j--){
      const a=offset+j
      const x=clamp(rhs[j]+upper[j]*q[a+1],-.0056,.0056)
      v[a]=cut?0:(x-q[a])/h
      q[a]=x
    }
    // Partial transverse recovery under longitudinal compression. The
    // deeper muscle already supplies most of the volume change.
    const scale=-.26*radiusAtRest[group]*end/(2*span)
    for(let j=1;j<end;j++){
      const a=offset+j
      radial[a]=clamp(scale*(q[a+1]-q[a-1]),-.0013,.0013)
    }
  }
  travel(i,t){
    const x=clamp(t)*(stations-1),j=Math.min(stations-2,Math.floor(x))
    const k=i*stations+j
    return this.glide[k]+(x-j)*(this.glide[k+1]-this.glide[k])
  }
}

import {sin,cos,TAU,PI,hash,noise,smooth,clamp,mix,abs,max,min,floor,mod,damp} from './route.js'

// Each 7.2 km descent visits four terrain families. Four completely different
// centrelines concatenate before any geometry cycles. Dressing uses unbounded
// world distance, including the planted trees, wildflowers and snow lines.
export const RUN=7200, LEG=1800, PART=225
const PERIOD=RUN*4, RES=2
const N=PERIOD*RES
const patterns=[
  ['ridge','cliff','park','spine','forest','canyon','ridge','slalom'],
  ['forest','slalom','park','cedars','bridge','glade','cliff','park'],
  ['spine','park','canyon','bridge','glade','park','ridge','slalom'],
  ['slalom','cliff','forest','glade','bridge','park','cedars','spine']
]
export const sections=['Windwall','Fir Run','Glacier Park','Blue Ravine']
const typology={
  // exposure left/right (-ve = wall), forest, shoulder, slalom, gradient, crest kickers
  ridge: [1,.86,.19,1.74,.57,-.27,[105]],
  cliff: [-.86,1,.18,1.55,.7,-.242,[145]],
  park: [.08,.12,.27,2.38,.3,-.194,[46,122,197]],
  spine: [1,1,.106,1.47,.81,-.314,[77,164]],
  forest: [.32,-.19,1,1.66,.95,-.202,[85]],
  canyon: [-1,-.72,.22,1.87,.61,-.303,[128]],
  slalom: [.22,.19,.48,2.15,1,-.254,[55,160]],
  bridge: [.97,.89,.42,1.64,.46,-.19,[178]],
  glade: [-.18,.53,.44,2.11,.54,-.327,[133]],
  cedars: [.65,-.52,.88,1.61,.8,-.229,[57,154]]
}

function motif(index){
  index=mod(index,128)
  const leg=floor(mod(index,32)/8),cycle=floor(index/32),j=mod(index,8)
  const order=patterns[leg]
  return order[mod(j+cycle*3,8)]
}
const pulse=(a,b,c,d,x)=>smooth(a,b,x)*(1-smooth(c,d,x))
export function profile(s) {
  const i=mod(floor(s/PART),128), t=mod(s,PART)
  const kind=motif(i),prev=motif(i-1)
  const now=typology[kind],last=typology[prev]
  const fraction=smooth(0,26,t), get=k=>mix(last[k],now[k],fraction)
  const swap=hash(i+161)>.48?0:1
  const lastSwap=hash(mod(i-1,128)+161)>.48?0:1
  const exposure=k=>mix(last[k^lastSwap],now[k^swap],fraction)
  let jump=t+PART-last[6].at(-1)
  for(const position of now[6]){
    const d=t-position
    if(abs(d)<abs(jump))jump=d
  }
  const suspension=kind==='bridge'?pulse(26,54,128,151,t):0
  return {
    kind,id:i,t,jump,suspension,
    exposureL:exposure(0),exposureR:exposure(1),
    forest:get(2),width:get(3),slalom:get(4),tilt:get(5),
    park:mix(+(prev==='park'),+(kind==='park'),fraction),
    rock:mix(+(prev==='canyon'||prev==='cliff'),+(kind==='canyon'||kind==='cliff'),fraction)
  }
}

let baked
function bake(){
  // Store a true arc-length-parameterised heading, rather than a lateral
  // sine offset. Even on a heavily banked turn speed stays in metres/sec.
  const xyz=new Float64Array((N+1)*3)
  const bearing=new Float32Array(N)
  const pitch=new Float32Array(N)
  const limit=new Float32Array(N)
  const turn=new Float32Array(N)
  const width=new Float32Array(N)
  const bank=new Float32Array(N)
  const jump=new Float32Array(N)
  let x=0,y=0,z=0
  const lips=[]
  // Exact periodic harmonics keep the final join smooth.
  const k=TAU/PERIOD
  for(let i=0;i<N;i++){
    const s=i/RES,m=profile(s),q=k*s
    const omega=sin(q*182+.78*sin(q*47)+.48*sin(q*107)+.32)
    const slalom=sin(q*337+.55*sin(q*93)-.18)
    const gate=.45+.55*cos(q*32)
    const long=.43*sin(q*66+.33)+.27*sin(q*35+1.7)
    const short=.62*omega+.47*slalom+.12*sin(q*556-.62)
    const turnwall=Math.tanh(omega*2.24)*.86+.23*slalom
    let theta=mix(short,turnwall,gate)
    theta=long*.52+theta*(.47+.78*m.slalom)
    theta=1.26*Math.tanh(theta*1.089)
    // Pitches have broad gravity bowls and smaller terrain ripples.
    // Every launch has an explicit lip, steep runout and flat landing.
    const d=m.jump
    if(d===0)lips.push(s)
    theta=mix(theta,.22,.94*m.suspension)
    let gradient=m.tilt+.109*cos(q*112+.48)+.073*sin(q*186-1.2)+.032*sin(q*409+.27)
    gradient-=.178*smooth(.47,.93,cos(q*74-.2))
    gradient=clamp(gradient,-.621,-.037)
    gradient=mix(gradient,-.117+.063*sin((m.t-84)*.059),m.suspension)
    const kick=hash(81+m.id)*.092+.092+m.park*.055
    gradient=mix(gradient,kick,pulse(-11,-.56,.03,2.22,d))
    gradient=mix(gradient,-.422-kick*.54,pulse(.03,2.21,10,22,d))
    gradient=mix(gradient,-.133,pulse(14.5,23,31,40,d))
    gradient+=.0085*sin(q*2481+1.3)+.005*sin(q*3311)
    const angle=Math.atan(gradient)
    bearing[i]=theta;pitch[i]=angle
    const trailWidth=m.width+.17*cos(q*72)+.082*sin(q*215)
    const deckWidth=mix(trailWidth,min(2.01,trailWidth),pulse(-16,-11,.5,5,d))
    width[i]=mix(deckWidth,1.84,m.suspension)
    jump[i]=d
    // Trapezoidal integration is performed after evaluating both ends.
  }
  // Lay out the landing line first. A bicycle can yaw a little on a jump
  // but cannot turn a hairpin in mid-air. Give the fastest lines a little
  // more runout and blend neighbouring takeoffs across the park.
  const heading=s=>.75*sin(s*k*49)+.07*cos(s*k*83)
  for(let i=0;i<lips.length;i++){
    const begin=lips[i],end=lips[i+1]??lips[0]+PERIOD
    const startBend=begin+47
    const endBend=end-5
    for(let j=begin*RES;j<end*RES;j++){
      const s=j/RES,index=j%N
      const turn=smooth(startBend,endBend,s)
      const corridor=mix(heading(begin),heading(end),turn)
      const curve=pulse(startBend,startBend+23,endBend-23,endBend,s)
      bearing[index]=mix(corridor,bearing[index],curve)
    }
  }
  for(let pass=0;pass<4;pass++){
    const b=bearing.slice()
    for(let i=0;i<N;i++)bearing[i]=.29*b[i]+.235*(b[(i+2)%N]+b[mod(i-2,N)])+.12*(b[(i+5)%N]+b[mod(i-5,N)])
  }
  for(let i=0;i<N;i++){
    const j=(i+1)%N
    const angle=.5*(pitch[i]+pitch[j]),theta=.5*(bearing[i]+bearing[j])
    const dx=sin(theta)*cos(angle),dz=-cos(theta)*cos(angle)
    xyz[i*3]=x;xyz[i*3+1]=y;xyz[i*3+2]=z
    x+=dx/RES;y+=sin(angle)/RES;z+=dz/RES
    const bend=(bearing[(i+6)%N]-bearing[mod(i-6,N)])*RES/12
    turn[i]=bend
    bank[i]=clamp(-bend*4.8,-.349,.349)
    // The trail banks carry some of the centripetal loading.
    const lateral=9.8+12*abs(bank[i])
    const cap=jump[i]>-7&&jump[i]<=0?21.1+.87*sin(i/RES*k*109):28.65
    limit[i]=clamp(Math.sqrt(lateral/max(.001,abs(bend))),9,cap)
  }
  xyz[3*N]=x;xyz[3*N+1]=y;xyz[3*N+2]=z
  // Finite braking distance for hairpins and their predecessors.
  for(let i=N+180;i>=0;i--){
    const j=i%N
    limit[j]=min(limit[j],Math.sqrt(limit[(j+1)%N]**2+8.5/RES))
  }
  return {xyz,bearing,pitch,turn,width,bank,limit,jump,delta:[x,y,z]}
}
export class Freeride{
  constructor(snow=false){
    this._data=baked??=bake()
    this.extreme=true;this.snow=!!snow;this.alpine=false;this.seed=51
    this.mode='freeride';this.length=RUN;this.starts=[0,1800,3600,5400]
  }
  section(s){return floor(this.station(s)/LEG)}
  station(s){
    const p=mod(s,RUN)
    return p===RUN?0:p
  }
  coord(s,k){
    const {xyz,delta}=this._data
    const lap=floor(s/PERIOD)
    const m=(s-lap*PERIOD)*RES,i=min(N-1,floor(m)),j=3*i+k
    return mix(xyz[j],xyz[j+3],m-i)+lap*delta[k]
  }
  x(s){return this.coord(s,0)}
  y(s){return this.coord(s,1)}
  z(s){return this.coord(s,2)}
  altitude(s){return 3354+this.y(s)-this.y(s-this.station(s))}
  axis(s,k){return k===2?this.altitude(clamp(s,0,RUN-.001)):k===1?-this.z(s):this.x(s)}
  sample(s){
    const d=this._data,lap=floor(s/PERIOD)
    const m=(s-lap*PERIOD)*RES,i=min(N-1,floor(m)),j=(i+1)%N,k=m-i
    const axis=n=>mix(d.xyz[i*3+n],d.xyz[i*3+3+n],k)+lap*d.delta[n]
    const get=a=>mix(a[i],a[j],k)
    const yaw=-get(d.bearing),pitch=get(d.pitch),p=this.station(s)
    const y=axis(1),dn=cos(yaw),dx=-sin(yaw)
    const drop=d.jump[i]+k/RES
    return {s,p,x:axis(0),y,z:axis(2),dx,dn,dy:sin(pitch),pitch,yaw,
      altitude:3354+y-this.y(s-p),grade:100*Math.tan(pitch),
      curvature:get(d.turn),limit:get(d.limit),bank:get(d.bank),width:get(d.width),
      extreme:true,metric:1,snow:+this.snow,ch:floor(p/LEG),drop,
      ramp:drop>=-9&&drop<=.25,
      surf:0,air:0,trail:1,seaReach:0,water:0,gallery:0}
  }
  gate(i){
    const s=i*66+52,r=this.sample(s)
    return {...r,lane:clamp(r.curvature*7,-.58,.58),i}
  }
}

// Terrain-driven downhill propulsion. Nothing moves from standstill until the
// first power sample arrives. Removing power allows a proper freewheel.
export function freerideAcceleration(ride,power,input){
  if(power>0)ride.launched=true
  const {r,speed:v}=ride
  if(!ride.launched)return 0
  const top=r.limit*(ride.route.snow?.982:1)
  const limit=(top-v)*2.4
  const drive=power*.973/(83*max(.34,v))
  const drag=.00254*(ride.draft?.77:1)*v*v
  const roll=(ride.route.snow?.156:.126)*cos(r.pitch)
  ride.braking=!!input.brake||v>top+.1
  if(ride.flying>.01)return clamp(-drag*.6,-1.6,0)
  if(input.brake)return -6
  const hill=-9.80665*sin(r.pitch)
  // Permit a walking-pace restart after braking to a stop on a takeoff.
  // With no watts on the trainer there is no assistance.
  const crawl=power>0&&v<1.13?.48*clamp(power/80)*(1.-smooth(.31,1.13,v)):-6
  return clamp(max(crawl,min(drive+hill-drag-roll,limit)),-5.4,5.8)
}

export function airborne(state,was,r,dt,events){
  if(!was||r.s-was.s>1||r.s<was.s){
    state.flying=state.flyV=state.airTime=state.landing=0
    return
  }
  const speed=state.speed
  state.landing=max(0,(state.landing??0)-dt*3.84)
  if(was.drop<0&&r.drop>=0&&r.drop<1&&speed>6&&!state.flying){
    state.flyV=sin(was.pitch)*speed+1.23+clamp((state.watts??0)/620)*1.29
    state.airTime=0
    state.flying=.001
    state.launchPitch=was.pitch
    // Keep the feet level off the lip. The display offset never changes
    // the measured crank cadence or the power integration.
    state.popCrank=(state.crank||0)+(state.poseOffset||0)
    state.standCrank=Math.round(state.popCrank/PI)*PI
    state.effort=clamp((state.watts??state.power??0)/580)
    if(events)events.push(['jump'])
  }
  if(state.flying>0){
    state.airTime+=dt
    state.flying+=state.flyV*dt-.5*9.80665*dt*dt+was.y-r.y
    state.flyV-=9.80665*dt
    if(state.flying<=0||state.airTime>4){
      state.flying=state.flyV=0
      state.poseOffset=((state.standCrank??0)-(state.crank||0))%TAU
      state.landing=1
      if(events)events.push(['land'])
    }
  }
}
export function advanceFreeride(ride,lastR,dt){
  airborne(ride,lastR,ride.r,dt,ride.events)
  const g=ride.guide
  if(!g||ride.formation?.line)return
  // Keep the companion in sight on the far side of a jump. The ordinary
  // corner forecast brakes the guide a little earlier than the player.
  const pace=ride.speed+min(1.3,1.68*(5.15-(g.s-ride.s)))
  if(g.speed<pace){g.s+=dt*(pace-g.speed);g.speed=pace}
  const next=ride.route.sample(g.s)
  airborne(g,g.lastTrail,next,dt)
  g.lastTrail=next
  g.lean=damp(g.lean||0,clamp(-next.curvature*g.speed*g.speed*.038,-.425,.425),7,dt)
  g.lane=clamp(g.lane,-.49,.49)
}

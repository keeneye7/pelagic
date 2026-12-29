// Position along the course stays in route metres. Crew state never owns a
// device, a recording, the local rider's speed or a resistance controller.
import {clamp,damp,mix,sin,smooth,TAU,rng} from './route.js'
import {profile,choices,kits} from './fit.js'
import {starterByName} from './wardrobe.js'
import {Paceline,clearLane} from './paceline.js'
import {airborne} from './trailLine.js'
import {corridorLean} from './pacing.js'
import {kitsForTwo,pilots} from './roomWire.js'

export const teamKey='pelagic.team.v1'
export const teamKits=kitsForTwo
export const roles=['climber','sprinter','tempo','diesel']
export const starters=pilots
export const sizes=[2,4,6,8]
export function plan(input={},own=null,enabled=true){
  const isSan=own?.model==='male'&&own.face==='six'
  const isYuna=own?.model==='female'&&own.face==='five'
  const kind=['pair','group','pacer','solo'].includes(input?.kind)?input.kind:
    own&&!isSan&&!isYuna?'pacer':'pair'
  const who=['san','yuna','self'].includes(input?.who)?input.who:own?'self':'san'
  return {
    kind:enabled?kind:'solo',who,
    order:input?.order==='lead'?'lead':'follow',
    picks:validPicks(input?.picks),
    kit:teamKits.includes(input?.kit)?input.kit:'tide',
    size:sizes.includes(input?.size)?input.size:6,
    seed:Number.isSafeInteger(input?.seed)?Math.abs(input.seed%100000):7,
    pace:['social','rolling','surge'].includes(input?.pace)?input.pace:'rolling'
  }
}
export function readPlan(own,enabled,storage){
  try{return plan(JSON.parse((storage??localStorage).getItem(teamKey)),own,enabled)}
  catch{return plan({},own,enabled)}
}
export function savePlan(next,storage){
  try{(storage??localStorage).setItem(teamKey,JSON.stringify(plan(next)));return true}
  catch{return false}
}
// Match the kit without silently replacing either of the two frames.
export function equipment(base,selected=base){
  const {bike,mtb,pavement,paint,snowWear}=selected
  return profile({...base,bike,mtb,pavement,paint,snowWear})
}
export function teamFit(base,kit='tide'){
  return profile({...base,jersey:teamKits.includes(kit)?kit:'tide',outfit:'raceKit',
    shorts:'matching',inseam:'bibCut',helmetHair:base.hair==='wave'?'tie':base.helmetHair,
    visor:'clearView'})
}
export function partners(config,own){
  const self=config.who==='self'
  const rider=self?own:starterByName(config.who).fit
  const other=config.who==='yuna'||self&&rider.model==='female'?'san':'yuna'
  const mate=starterByName(other)
  const pair=own||rider
  return {other,hero:equipment(teamFit(rider,config.kit),pair),partner:equipment(teamFit(mate.fit,config.kit),pair)}
}

// These are fictional call signs, independent of any local profile.
// Their appearance, pedalling and specialities follow them across groups.
const pool=[
  ['Ara','아라'],['Milo','마일로'],['Liv','리브'],['Rio','리오'],
  ['Rin','린'],['Theo','테오'],['Noa','노아'],['Ari','아리'],
  ['June','준'],['Kai','카이'],['Lua','루아'],['Sol','솔'],
  ['Nia','니아'],['Eden','이든'],['Rhea','레아'],['Haru','하루'],
  ['Sora','소라'],['Lou','루'],['Emi','에미'],['Hugo','휴고'],
  ['Maya','마야'],['Leon','레온'],['Zuri','주리'],['Ian','이안']
]
const pick=(array,rnd)=>array[Math.floor(rnd()*array.length)]
function shuffle(array,rnd){
  for(let i=array.length-1;i>0;i--){
    const j=Math.floor(rnd()*(i+1)),p=array[j]
    array[j]=array[i];array[i]=p
  }
  return array
}
// All 24 club members have a permanent face and riding style. The seed
// changes who turns up together. Four roles share eight distinct kit
// colours per rotation, with both models in every discipline.
const colors=['lagoon','iris','azalea','solar','glacier','ember','mist','midnight']
const tones=['sand','cocoa','lily','umber','ebony','porcelain','honey','rose']
const tints=['espresso','gold','copper','ink','umber','copper','silver','umber',
  'gold','ink','espresso','umber','ink','silver','umber','gold',
  'espresso','ink','umber','copper','copper','ink','espresso','espresso']
const identityColumn=id=>id%8^(id>=8&&id<16?1:0)
function makeMember(id,slot){
  const dice=rng(4529+id*313),male=id%2,model=male?'male':'female'
  const column=identityColumn(id)
  const role=roles[(column+Math.floor(column/4))%4]
  const fit=profile({model,face:choices.face[(Math.floor(id/2)+male*2)%choices.face.length],
    build:role==='sprinter'?'sprint':role==='climber'?'climb':pick(['race','sculpt'],dice),
    height:Math.round((male?170:158)+dice()*21),skin:tones[column],iris:pick(choices.iris,dice),
    hair:(male?['crop','swell','knot','crop','swell','crop']:['tail','braid','bob','cascade','crop','wave'])[Math.floor(id/2)%6],
    tint:tints[id],fringe:pick(choices.fringe,dice),
    jersey:colors[column],paint:pick(choices.paint,dice),footwear:pick(choices.footwear,dice),
    bike:['summit','arch','aero','gravel'][roles.indexOf(role)],mtb:choices.mtb[id%3],outfit:'raceKit',shoulders:Math.round(dice()*64-32),
    thighs:Math.round(dice()*50)-18,cheeks:Math.round(dice()*68)-34,smile:Math.round(25+dice()*34)})
  const tempo={sprinter:91,climber:80,tempo:85,diesel:74}[role]+Math.round(dice()*8-4)
  return {id,rider:'club'+id,name:pool[id],slot,role,fit,ink:kits[fit.jersey][0],
    tempo,strength:.87+dice()*.28,phase:TAU*dice(),response:1.36+dice()*.97}
}
export function club(){
  return pool.map((_,id)=>makeMember(id,id))
}
function validPicks(list){
  if(!Array.isArray(list)||list.length>6||new Set(list).size!==list.length||
    !list.every(id=>Number.isInteger(id)&&id>=0&&id<pool.length))return []
  return [...list]
}
export function peloton(seed=7,count=4,picks=[]){
  const dice=rng((seed%100000)*313+621)
  const pairs=Array.from({length:4},()=>shuffle([0,8,16],dice))
  const buckets=colors.map((_,i)=>pairs[Math.floor(i/2)].map(offset=>offset+identityColumn(offset+i)))
  const order=[]
  for(let j=0;j<3;j++){
    const sets=shuffle([[0,1,2,3],[4,5,6,7]],dice)
    for(const set of sets)for(const i of shuffle(set,dice))order.push(buckets[i][j])
  }
  for(const [i,id] of validPicks(picks).entries()){
    const at=order.indexOf(id)
    order[at]=order[i]
    order[i]=id
  }
  return order.slice(0,Math.min(24,Math.max(0,count))).map(makeMember)
}
export function replaceMember(config,slot,id){
  const group=peloton(config.seed,config.size-2,config.picks).map(m=>m.id)
  if(!Number.isInteger(slot)||slot<0||slot>=group.length||!validPicks([id]).length)return config
  const at=group.indexOf(id)
  if(at!==-1)group[at]=group[slot]
  group[slot]=id
  return {...config,picks:group}
}

export {clearLane}
export function sameCourse(ride,r,delta){
  if(ride.powder&&r.line!==ride.r.line)return false
  if((ride.alpine||ride.powder)&&!ride.route.loop&&Math.abs((r.p-ride.r.p)-delta)>2)return false
  if(ride.tour){
    const leg=ride.legs[ride.leg],s=ride.s+delta
    if(s<leg.start||s>=leg.end)return false
  }
  return true
}

export class Formation{
  constructor(config){
    this.config=plan(config)
    this.members=this.config.kind==='group'?peloton(this.config.seed,this.config.size-2,this.config.picks):[]
    if(this.config.kind==='pair'||this.config.kind==='group'&&this.config.size===2)
      this.line=new Paceline(this.config)
    this.together=0
    this.drafting=0
    this.pulls=0
  }
  swap(ride){
    if(this.config.kind!=='pair'||ride.networkRide)return false
    this.config.order=this.config.order==='lead'?'follow':'lead'
    this.line=new Paceline(this.config)
    ride.resetGuide()
    this.reset(ride)
    return true
  }
  reset(ride){
    this.front=ride.guide
    if(this.line){
      this.line.reset(ride)
      this.gap=ride.guide.s-ride.s
      this.line.visible=sameCourse(ride,ride.guide.lastTrail,this.gap)
      ride.draft=false
      this.pulling=false
      return
    }
    this.side=ride.lane<0?1:-1
    this.front.s=ride.s+(ride.extreme?7.8:ride.r.water>.05?5.6:3.6)
    this.front.speed=ride.speed
    this.front.lane=clamp(ride.lane+this.side*1.42,-clearLane(ride.route,ride.r),clearLane(ride.route,ride.r))
    this.pulling=false
    this.gap=this.front.s-ride.s
    for(const member of this.members){
      const gap=8+member.slot*4.3
      Object.assign(member,{gap,s:ride.s+gap,lane:0,speed:ride.speed,lean:0,steer:0,
        power:0,rpm:0,crank:member.phase,wheel:member.phase,lastTrail:null,flying:0,flyV:0,airTime:0,landing:0})
    }
  }
  // Ease shoulder-to-shoulder on open roads. File in behind before a
  // hairpin, narrow section or change of surface. Trails retain their own
  // ballistic guide and the ski line retains its carve and wake model.
  partner(ride,dt){
    const g=ride.guide,{s,r,route,speed,time}=ride
    const outlook=route.sample(s+clamp(3+speed*.57,4,16))
    const width=Math.min(clearLane(route,r),clearLane(route,outlook))
    const alpine=ride.alpine
    const air=Math.max(r.air||0,outlook.air||0),water=Math.max(r.surf||0,outlook.surf||0)
    const close=Math.max(air,water,r.trail||0,outlook.trail||0,1-smooth(.74,1.32,width),
      smooth(.009,.048,Math.max(Math.abs(r.curvature),Math.abs(outlook.curvature))))
    const file=clamp(close)
    const p=this.config.pace
    const surge=p==='surge'?1:p==='rolling'?.6:.22
    const turn=smooth(.19,.9,sin(time*.239-1.18))*surge
    const open=1-file
    const lane=ride.lane
    if(Math.abs(lane)>.56&&this.side*lane>0&&this.gap>2.76)this.side=-Math.sign(lane)
    const other=clamp(lane+this.side*(1.4+.12*sin(time*.493)),-width,width)
    const line=mix(lane,other,open*(1-turn))
    const separation=Math.abs(other-lane)
    const safe=smooth(.96,1.34,separation)
    const closeGap=mix(3.45,.46+.29*sin(time*.679),safe)
    const stage=Math.max(turn,file)
    const approaching=this.side*(ride.steer||0)
    const crossing=smooth(.18,1.7,approaching)
    const lead=mix(closeGap,4.33+.88*sin(.257*time)+2.28*air+1.38*water,stage)
    const move=smooth(.01,2.4,speed)
    // Change lane only when there is longitudinal space for the crossing.
    const travel=clamp(this.gap-1.56,0,1)
    const target=mix(other,mix(line,clamp(lane+.43*this.side,-width,width),file),travel)
    const last=g.lane
    const room=clearLane(route,route.sample(g.s))
    const step=Math.min(1.82,.48*speed)*dt
    g.lane=clamp(damp(last,target,3.6,dt),last-step,last+step)
    g.lane=clamp(g.lane,-room,room)
    const lateral=Math.abs(g.lane-lane)
    const avoid=1-smooth(.91,1.19,lateral)
    const initial=this.gap
    const wanted=Math.max(lead,avoid*3.04,crossing*4.16,alpine&&file>.76?(r.spacing||2.8):0)
    const rate=clamp((wanted-initial)*(1.48+crossing*2),-Math.min(speed,1.4),1.95+crossing*2)*move
    this.gap=clamp(initial+rate*dt,.12,9)
    // Resolve the two bicycle envelopes on the follower only. Steering
    // into a shoulder cannot push the player's wheel, clock or lane.
    if(this.gap<2.41){
      const sign=Math.sign(g.lane-lane)||this.side
      const minY=1.04*Math.sqrt(Math.max(0,1-(this.gap/2.41)**2))
      if(lateral<minY)g.lane=clamp(lane+sign*minY,-room,room)
      const d=Math.abs(g.lane-lane)
      this.gap=Math.max(this.gap,2.41*Math.sqrt(Math.max(0,1-(d/1.04)**2)))
    }
    g.s=s+this.gap
    g.speed=Math.max(0,speed+clamp((this.gap-initial)/dt,-speed,6)*(r.metric||1))
    g.steer=(g.lane-last)/dt
    const ahead=route.sample(g.s)
    const bank=clamp(-Math.atan(ahead.curvature*g.speed*g.speed/9.81)-.08*g.steer,-.6,.6)
    g.lean=damp(g.lean,bank*(1-.76*(ahead.water||0)),6.6,dt)
    if(route.atlas&&!route.park)g.lean=corridorLean(ahead,g.lane,g.lean)
    const pulling=this.gap>=2.9&&lateral<1&&speed>1
    if(pulling&&!this.pulling)this.pulls++
    this.pulling=pulling
    const cadence=alpine?smooth(0,4,g.speed)*(1-smooth(12,17,g.speed))*(1-smooth(.026,.06,Math.abs(ahead.curvature))):move
    g.power=ride.reference*clamp(ride.pace.forecast,.49,1.85)*cadence*(.92+.1*turn)
    const rhythm=clamp(ride.rpm*.62+32+sin(time*.79)*3+turn*8,49,113)
    g.rpm=damp(g.rpm||0,cadence*rhythm,4,dt)
    g.crank+=dt*g.rpm*TAU/60
    g.wheel+=dt*g.speed/(alpine?.343:.356)
  }
  step(ride,dt){
    if(this.front!==ride.guide)this.reset(ride)
    if(this.line){
      this.line.step(ride,dt)
      this.gap=ride.guide.s-ride.s
      this.line.visible=sameCourse(ride,ride.guide.lastTrail,this.gap)
      const pulling=this.line.visible&&ride.speed>1&&this.gap>0&&Math.abs(ride.guide.lane-ride.lane)<1
      if(pulling&&!this.pulling)this.pulls++
      this.pulling=pulling
    }else if(!ride.extreme)this.partner(ride,dt)
    const gap=ride.guide.s-ride.s
    const moving=ride.speed>.55
    if(moving&&Math.abs(gap)<12&&(this.line?this.line.visible:gap>=0))this.together+=dt
    if(ride.draft&&moving)this.drafting+=dt
    if(this.line)return
    const {pace}=this.config
    const effort=pace==='surge'?1:pace==='rolling'?.63:.25
    const climb=clamp((ride.r.grade??100*Math.tan(ride.r.pitch))*.12,-1,1)
    const drive=clamp(ride.pace.forecast,.4,1.7)
    let previous=Math.max(gap,3.2)
    for(const m of this.members){
      const t=ride.time,attack=smooth(.31,.99,sin(.268*t+m.phase+.84*m.slot))
      const bias=m.role==='sprinter'?attack:m.role==='climber'?climb:m.role==='diesel'?.14:.4*sin(.12*t+m.phase)
      const interval=3.53+effort*(1.2+.92*bias)+.63*(ride.r.air||0)
      const goal=previous+interval
      const change=clamp((goal-m.gap)*m.response,-Math.min(2.9,ride.speed),3.66)*smooth(0,1.76,ride.speed)
      m.gap=Math.max(previous+2.53,m.gap+dt*change)
      previous=m.gap
      m.s=ride.s+m.gap
      m.speed=Math.max(0,ride.speed+change)
      const pedal=smooth(0,2,m.speed)*(ride.alpine?1-smooth(13,18,m.speed):1)
      const pull=clamp(1+.28*effort*bias+.16*climb,.55,1.5)
      m.power=damp(m.power,ride.reference*drive*pull*m.strength*pedal,2,dt)
      m.rpm=damp(m.rpm,(m.tempo+6.4*bias+4*sin(.83*t+m.phase))*pedal,3,dt)
      m.crank+=m.rpm*dt*TAU/60
      m.wheel+=m.speed*dt/.35
      const prev=m.lane
      const station=ride.route.sample(m.s)
      if(ride.extreme&&!ride.powder){
        airborne(m,m.lastTrail,station,dt)
        m.lastTrail=station
      }
      const width=clearLane(ride.route,station)
      const center=ride.route.atlas&&!ride.route.park?0:ride.lane*.58
      const side=m.slot%2?-1:1
      const lateral=center+side*(.75+.28*sin(t*.52+m.phase))+.14*sin(t*.89+m.phase)
      m.lane=damp(m.lane,clamp(lateral,-width,width),m.response*pedal+.65,dt)
      m.steer=(m.lane-prev)/dt
      m.lane=clamp(m.lane,-width,width)
      m.lean=damp(m.lean,clamp(-Math.atan(station.curvature*m.speed*m.speed/9.81)-.074*m.steer,-.67,.67),6,dt)
      if(ride.route.atlas&&!ride.route.park)m.lean=corridorLean(station,m.lane,m.lean)
    }
  }
}

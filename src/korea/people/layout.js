// Course-local positions are separate from trainer and Ride state. Anchors
// are plain JSON, so entering the same bookmark gives the same crowd.
import {persona,random,riverWear,validId} from './identity.js'
import {pedestrianMotion} from './motion.js'
import {population} from './population.js'
import {seongsuOffset,seongsuWeight} from '../places/seongsu.js'
import {smooth} from '../../route.js'

const {abs,ceil,floor,min,max,hypot,PI}=Math
const wrap=(v,n)=>(v%n+n)%n
// role, lateral metres, m/s, nominal spacing. Travel is signed for
// positioning only. Each bike's wheels always rotate in its own direction.
export const lanes=Object.freeze([
  ['road',-1.03, 8.33,72],['city', 2.37, 4.05,53],['low',-2.42,-6.11,62],
  ['walk', 4.25, 1.26,21],['walk',-4.25,-1.35,24],
  ['fan',  5.81, 0,28],['fan',-5.81,0,32]
].map(Object.freeze))
const initial=[[0,9.5],[1,6.3],[2,10.5],[3,9.6],[6,11.7]]
export function selectFive(seed=7,skip=-1){
  const ids=Array.from({length:24},(_,i)=>i).filter(x=>x!==skip)
  for(let j=0;j<5;j++){
    const k=j+floor(random(433+seed*137+j)*(ids.length-j))
    const tmp=ids[j];ids[j]=ids[k];ids[k]=tmp
  }
  return ids.slice(0,5)
}
export function swapPerson(ids,slot,id){
  if(!validId(id)||!Number.isInteger(slot)||slot<0||slot>=ids.length)return ids
  const old=ids.indexOf(id)
  if(old>=0)ids[old]=ids[slot]
  ids[slot]=id
  return ids
}
export function excludePilot(cast,id){
  if(cast?.ids?.length!==5||!validId(id))return cast
  const old=cast.ids.indexOf(id)
  if(old<0)return cast
  let next=(id+1)%24
  while(cast.ids.includes(next))next=(next+1)%24
  cast.ids[old]=next
  return cast
}
export function placeCast(cast,s,clock){
  if(cast){cast.entrance=s;cast.clock=clock}
  return cast
}
function slot(uid,i,actor,p,v,travel,elapsed,seed,chosen=false){
  const [type,lane]=lanes[i]
  return {uid,actor,type,p,v,lane,seed,elapsed,travel:abs(travel),chosen,
    angle:type==='fan'?Math.sign(lane)*PI/2:v<0?PI:0}
}
function dressing(settings,id,role,fallback=null){
  const value=settings.profiles?.[id]??fallback
  return persona(role,id,value)
}
// The fenced bank has no right-hand footway. A chosen walker starting
// here stays on the river side even after leaving the bridge district.
// Someone already on the right upstream doubles back at the path end,
// following a semicircle by distance, without crossing the cycle lanes.
function footpath(route,o,start){
  const from=seongsuOffset(route,start)
  if(from>372)return
  const d=seongsuOffset(route,o.p)
  if(o.lane>0&&from< -202){
    if(d< -194||o.type!=='walk')return
    const radius=.68,travel=d+194,angle=min(PI,travel/radius)
    o.p+=radius*Math.sin(angle)-travel-max(0,travel-PI*radius)
    o.lane+=radius*(1-Math.cos(angle))
    o.angle=-angle
    o.v*=Math.cos(angle)
    return
  }
  if(o.lane>0)o.lane=-o.lane
  if(o.type==='fan')o.angle=-PI/2
  const t=promenadeBand(d)
  o.lane+=((o.type==='fan'?-4.71:-4.37)-o.lane)*t
}
function guest(uid,k,id,start,elapsed,settings,opts,route){
  const [type,,speed]=lanes[k]
  const a=dressing(settings,id,type,opts)
  const seed=random(id+888)
  const delta=type==='walk'?pedestrianMotion(a,elapsed,seed):{travel:speed*elapsed,speed}
  const o=slot(uid,k,id,start+delta.travel,delta.speed,delta.travel,elapsed,seed,true)
  o.person=a
  if(a.foot&&route)footpath(route,o,start)
  return o
}
export function frontFive(cast,s,n,t,settings={},route=null){
  if(!cast?.ids||cast.ids.length!==5)return []
  // Start beside or just behind the rider near a finish. Shift the
  // entire formation once, retaining the relative gaps and travel.
  const entrance=min(cast.entrance??s,n-13.5)
  // On the shared river pavement keep the stationary fan behind the
  // moving walker. Otherwise a passing guest would dislodge the fan.
  const single=route&&seongsuWeight(route,entrance+initial[3][1])>0
  const out=[],delta=t-(cast.clock??t)
  for(let j=0;j<5;j++){
    const [k,offset]=initial[j],actor=cast.ids[j]
    const at=single&&j===4?6.65:offset
    if(!validId(actor))continue
    const o=guest(-40000-j,k,actor,entrance+at,delta,settings,null,route)
    if(o.p>.3&&o.p<n-.3&&o.p>s-35&&o.p<s+126)out.push({...o,front:true})
  }
  return out
}
// The two approaches share a physical path and a clock. Index the sparse
// river traffic from the crossing, never from the user's current view.
// Walkers arrive in loose pairs. Keep the next commuter well behind the
// first so there is room to overtake under the deck.
const promenadeBand=d=>smooth(-202,-186,d)*(1-smooth(365,372,d))
// Stagger the switch over each ramp. A stationary spectator stays solid,
// and a slow walker doesn't spend the whole length of the ramp half visible.
function promenadePresence(d,seed,speed){
  if(d<=-202||d>=372)return 0
  if(d>=-186&&d<=365)return 1
  const station=d<0?d+202:372-d
  const threshold=2+(d<0?12:3)*seed
  const edge=.18*abs(speed)
  return edge?smooth(threshold-edge,threshold+edge,station):Number(station>=threshold)
}
// Commuters brake for the raised crossing, then pedal up to cruising
// speed again. u is where a bike would be without braking. Use the
// integral of a smoothstep in u, so velocity is C1 and the position and
// crank agree after an arbitrary seek. Preserve order for every density.
// Minimum speed 2.44 m/s. Maximum lag 10.04 m, never a catch-up sprint.
function easedDistance(d,width){
  if(d<=0)return 0
  if(d>=width)return d-width*.5
  const u=d/width
  return width*u*u*u*(1-.5*u)
}
const queueLag=u=>u<=0?0:u>=37?10.0375:.365*(easedDistance(u,8)-easedDistance(u-26,11))
const stroll={jersey:'midnight',shorts:'graphite',accessory:'cap',clothes:'jacket',walkStyle:'stroll'}
const passing=[
  // slot, initial offset, metres/second, gaps at each density, roster phase
  [1,-16,3.85,[0,162,102,48],0],
  [3,3,0,[0,117,69,29],6],
  [0,316,-6.8,[0,0,504,137],11]
]
function promenade(route,centre,s,behind,range,level,clock,settings,blocked,out){
  const roster=[]
  for(let j=0;j<24;j++){
    const id=wrap((settings.seed??7)-6+j*11,24)
    if(!blocked.has(id))roster.push(id)
  }
  if(!roster.length)return
  for(const [i,at,v,gaps,phase] of passing){
    const gap=gaps[level],walk=i===3
    if(!gap)continue
    for(let j=0;j<roster.length;j++){
      const id=roster[(j+phase)%roster.length]
      const seed=random(id+357*i+711)
      const person=walk?dressing(settings,id,'walk',j===0?stroll:null):null
      const move=walk?pedestrianMotion(person,clock,seed):null
      // The pair at the approach has already passed each other, one
      // returning along the rail, the other heading towards the bridge.
      const returning=walk&&j===roster.length-1
      const direction=returning?-1:1
      const travel=move?direction*move.travel:clock*v
      const first=centre+at+travel
      // One complete roster spans more than the entire visible range.
      const k=ceil(((s-behind-first)/gap-.31-j)/roster.length)*roster.length+j
      const jitter=walk?(k%2?.22:-.22)+.08*(seed-.5):k===0?0:.34*(seed-.5)
      let p=first+gap*(k+jitter)
      let speed=move?direction*move.speed:v
      let rolled=travel
      if(i===1){
        const from=at+gap*(k+jitter),u=from+travel
        const lag=queueLag(u)
        p-=lag
        rolled+=queueLag(from)-lag
        speed*=1-.365*(smooth(0,8,u)-smooth(26,37,u))
      }
      if(p<s-behind||p>s+range)continue
      const presence=promenadePresence(seongsuOffset(route,p),seed,speed)
      if(presence<.001)continue
      const o=slot('river:'+i+':'+k,i,id,p,speed,rolled,clock,seed)
      if(i===1)o.cruise=v
      if(returning)o.angle=PI
      o.lane=walk?-4.54+direction*(.09+.13*seed):i===1?2.43+.1*seed:-1.35-.61*seed
      o.presence=presence
      if(walk)o.person=person
      if(i===1&&j===0)o.person=dressing(settings,id,'city',riverWear)
      out.push(o)
    }
  }
}
function background(route,state,level,clock,settings,blocked,out){
  const s=state.s,n=route.length
  const range=level===1?73:level===2?96:116
  const behind=level===1?24:33
  const d=seongsuOffset(route,s)
  const riverside=d+range> -202&&d-behind<372
  if(riverside){
    promenade(route,s-d,s,behind,range,level,clock,settings,blocked,out)
    if(d-behind>=-186&&d+range<=365)return
  }
  const start=out.length
  const offset=(settings.seed??7)+floor(n)*17
  const roster=[]
  for(let j=0;j<24;j++){
    const id=wrap(offset+j*11,24)
    if(!blocked.has(id))roster.push(id)
  }
  if(!roster.length)return
  const field=population(route,settings.roadside)
  const urban=field.han||field.city,dense=level===3
  for(let i=0;i<lanes.length;i++){
    const [type,lane,v,gap]=lanes[i]
    const density=level===1?1.74:dense?.702:1
    const step=density*(type==='walk'&&urban?gap*.71:
      type==='city'&&urban?gap*.546:type==='low'?gap*1.229:
      type==='fan'?gap*1.39:type==='road'&&field.pass?gap*1.324:gap)
    const lead=step*random(offset*47+i*1111)
    const jitter=step*.286
    if(type==='walk'){
      // A slot repeats only after the entire roster. Search in the reference
      // frame moving with each walker so custom speeds, jogs and photo stops
      // use precisely the travel used by the foot solver, even after a seek.
      const direction=Math.sign(v)
      for(let j=0;j<roster.length;j++){
        const id=roster[wrap(j+i*4,roster.length)]
        const a=dressing(settings,id,type)
        const seed=random(i*761+id+offset*29)
        const delta=pedestrianMotion(a,clock,seed)
        const first=lead+direction*delta.travel
        const k0=ceil(((s-behind-first-jitter)/step-j)/roster.length)*roster.length+j
        for(let k=k0;first+k*step-jitter<s+range;k+=roster.length){
          const uid=k*127+i*13+366231,key=uid+offset*29
          const p=first+k*step+jitter*(2*random(key+46)-1)
          if(p<.32||p>n-.32||p<s-behind||p>s+range)continue
          const rank=random(key+67),alpha=field.local(type,p,lane,rank)
          if(alpha<.015)continue
          const o=slot(uid,i,id,p,direction*delta.speed,delta.travel,clock,seed)
          o.person=a;o.density=alpha;o.rank=rank
          o.lane+=.31*(random(key+1847)-.5)
          o.angle=direction<0?PI:0
          out.push(o)
        }
      }
      continue
    }
    const first=lead+clock*v
    const fans=type==='fan',club=type==='road'
    for(let k=ceil((s-behind-19-first-jitter)/step);first+k*step-jitter<s+range;k++){
      const tag=k*127+i*13+366231,key=tag+offset*29
      // Two sides of the road and all stages have independent anchor phases.
      // A family stays together and an entire paceline shares one velocity.
      let pos=first+k*step+jitter*(2*random(key+46)-1)
      const rank=random(key+67),chance=field.local(type,min(n,max(0,pos)),lane,rank)
      if(chance<.015||fans&&random(key+71)>chance)continue
      const dice=random(key+359)
      const count=level===1?1:club?(field.pass?(dice<.78?1:2):
        dice<.27?1:dice<.569?2:dense&&dice>.8?4:3):fans?
        1+floor((.52+chance*(dense?5.78:3.86))*dice):1
      for(let j=0;j<count;j++){
        const uid=tag+j
        if(j)pos+=club?3.46+1.68*random(key+918+j):1.592+1.043*random(key+263+j)
        if(pos<.32||pos>n-.32||pos<s-behind||pos>s+range)continue
        if(fans&&field.local(type,pos,lane,0)===0)continue
        const actor=roster[wrap(i*4+k*7+j,roster.length)]
        const o=slot(uid,i,actor,pos,v,v*clock,clock,random(key+381+j))
        o.lane+=(fans?.539:club?.229:.299)*(random(key+393+j)-.5)
        o.density=fans?1:chance;o.rank=rank
        o.cheering=fans&&chance>.45
        o.paceline=club&&count>1
        out.push(o)
      }
    }
  }
  // Fade the ordinary two-way paths before the fence, never transport a
  // walker from one pavement to the other. Guests have their own path.
  if(riverside){
    let cursor=start
    for(let j=start;j<out.length;j++){
      const o=out[j],t=promenadePresence(seongsuOffset(route,o.p),o.seed,o.v)
      if(t>=.999)continue
      if(t>0)o.presence=1-t
      out[cursor++]=o
    }
    out.length=cursor
  }
}

// A swept line capsule in the local XZ plane accounts for the different
// wheelbases. The long axis follows each bicycle, not its route station.
// A bridge deck above an underpass does not evict people on the lower deck.
export function footprint(o){
  // Fans face the road. Their outstretched arms and flags therefore extend
  // along the road axis, the same direction as a runner's heel and toe.
  const flag=o.type==='fan'&&(!o.person||o.person.motion.cheer==='flag')
  const wide=o.type==='fan'&&['both','wave'].includes(o.person?.motion.cheer)
  const arm=o.type==='low'?.90:o.type==='walk'?.40:o.type==='fan'?(flag?.42:wide?.26:.135):.70
  const w=o.type==='fan'?.635:o.type==='walk'?.504:.465
  const dx=o.r?.dx??0,dn=o.r?.dn??1
  if(o.type==='walk'&&o.angle<0&&o.angle>-PI){
    const c=arm*Math.cos(o.angle),s=arm*Math.sin(o.angle)
    return {x:o.x,y:o.y,z:o.z,w,dx:dx*c-dn*s,dz:-dn*c-dx*s}
  }
  return {x:o.x,y:o.y,z:o.z,w,dx:dx*arm,dz:-dn*arm}
}
function endDistance(x,z,dx,dz){
  const d=dx*dx+dz*dz
  const t=d?max(-1,min(1,(x*dx+z*dz)/d)):0
  return hypot(x-dx*t,z-dz*t)
}
export function clearance(a,b){
  if(abs(a.y-b.y)>2.65)return Infinity
  const x=b.x-a.x,z=b.z-a.z
  const determinant=a.dx*b.dz-b.dx*a.dz
  if(abs(determinant)>1e-10&&abs(x*b.dz-z*b.dx)<abs(determinant)&&abs(x*a.dz-z*a.dx)<abs(determinant))
    return -a.w-b.w
  return min(endDistance(x+b.dx,z+b.dz,a.dx,a.dz),endDistance(x-b.dx,z-b.dz,a.dx,a.dz),
    endDistance(x+a.dx,z+a.dz,b.dx,b.dz),endDistance(x-a.dx,z-a.dz,b.dx,b.dz))-a.w-b.w
}
export function pavementHeight(r,lane){
  const h=r.walkHeight
  const value=typeof h==='number'?h:h?.[lane<0?'left':'right']
  return Number.isFinite(value)?value:.145
}
export function ridingPosition(r,lane,sidewalk=false){
  return {x:r.x+lane*r.dn,y:r.y+lane*r.bank+(sidewalk?pavementHeight(r,lane):0),z:r.z+lane*r.dx}
}
// Keep hand-picked subjects visible when a lamp, bench or pillar occupies
// the exact entrance. Use local lanes first, then the nearest clear station.
// Shifts are bounded to stay inside the original road or pavement band.
function placement(route,o,occupied){
  const foot=o.type==='walk'||o.type==='fan'
  let steer=0
  // Approach a static obstruction gradually. A street lamp should not
  // displace a pedestrian sideways for a single frame as they pass it.
  if(foot)for(const x of occupied){
    if(x.s==null||x.lane==null)continue
    const ahead=abs(x.s-o.p)
    if(ahead>3.8)continue
    const gap=o.lane-x.lane
    const into=(o.type==='fan'?.635:.504)+x.w+.094-abs(gap)
    if(into<=0)continue
    const u=min(1,(3.8-ahead)/2.27)
    const correction=(gap<0?-1:1)*min(.245,into)*u*u*(3-2*u)
    if(abs(correction)>abs(steer))steer=correction
  }
  const lateral=o.chosen?[0,-.16,.16,-.29,.29]:[0]
  const along=o.chosen?[0,1.5,-1.5,3,-3]:[0]
  for(const shift of along){
    const p=o.p+shift
    if(p<.3||p>route.length-.3)continue
    const r=route.sample(p,true,true)
    for(const side of lateral){
      const bound=o.type==='walk'?.242:.29
      const nominal=o.lane+max(-bound,min(bound,side+steer))
      let lane=foot?Math.sign(nominal)*max(4.005,min(6.28,abs(nominal))):nominal
      if(foot&&lane<0)lane+=(max(-4.81,min(-4.27,lane))-lane)*promenadeBand(seongsuOffset(route,p))
      if(abs((r.curvature??0)*lane)>.76)continue
      const point=ridingPosition(r,lane,foot)
      const hull=footprint({...point,r,type:o.type,person:o.person,angle:o.angle})
      if(occupied.some(q=>abs(q.x-point.x)<q.w+2.4&&abs(q.z-point.z)<q.w+2.4&&clearance(hull,q)<.025))continue
      return {...o,p,lane,...point,r,hull}
    }
  }
  return null
}
export function layout(route,state,s0=0,level=2,clock=state.time??0,pilot=null,cast=null,settings={}){
  if(level<=0)return []
  const actors=[],candidates=frontFive(cast,state.s,route.length,clock,settings,route)
  const blocked=new Set(cast?.ids??[])
  if(validId(pilot?.id))blocked.add(pilot.id)
  const visitor=settings.guest??pilot
  if(validId(visitor?.id)&&(visitor.role==='walk'||visitor.role==='fan')){
    blocked.add(visitor.id)
    const k=visitor.role==='walk'?3:5
    const anchor=min(visitor.anchor??s0+8,route.length-2)
    candidates.unshift(guest(-70000,k,visitor.id,anchor,clock-(visitor.clock??0),settings,visitor.options,route))
  }
  if(!cast?.only)background(route,state,level,clock,settings,blocked,candidates)
  const r=state.r??route.sample(state.s,true,true)
  const local=footprint({...ridingPosition(r,state.lane??.647),r,type:pilot?.role==='low'?'low':'road'})
  const occupied=[local]
  for(const a of settings.obstacles??[]){
    if(Number.isFinite(a.x)&&Number.isFinite(a.z))occupied.push({x:a.x,y:a.y??r.y,z:a.z,w:a.radius??.5,dx:0,dz:0,s:a.s,lane:a.lane})
    else if(Number.isFinite(a.s)){
      const sample=route.sample(a.s,true,true)
      occupied.push(footprint({...ridingPosition(sample,a.lane??0),r:sample,type:a.type??'road'}))
    }
  }
  const rider=validId(pilot?.id)&&!['walk','fan'].includes(pilot.role)?pilot.id:null
  for(const o of candidates){
    if(o.actor===rider||o.p<.3||o.p>route.length-.3||o.p<state.s-36||o.p>state.s+126)continue
    if(actors.some(q=>q.actor===o.actor&&(o.chosen||q.chosen||abs(o.p-q.p)<30)))continue
    if(o.type==='fan')o.person??=dressing(settings,o.actor,'fan')
    const place=placement(route,o,occupied)
    if(!place)continue
    occupied.push(place.hull)
    actors.push(place)
  }
  return actors
}

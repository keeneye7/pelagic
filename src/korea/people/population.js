// SPDX-License-Identifier: MIT
// Population is an absolute, stage-local field. It never depends on the
// player's station, the render budget, time step, or bookmark of entry.
// Each moving person has one stable rank in that field. They thin gradually
// at a settlement edge or a tunnel portal, without re-rolling every frame.
const {min,max,abs,floor,round}=Math
const clamp=t=>min(1,max(0,t))
const smooth=t=>clamp(t)**2*(3-2*clamp(t))
const roads=new WeakMap()
const highlands=new Set(['misi','hangye','jungmi','daegwal','bugak','namsan'])
const populated=new Set(['homes','shops'])
const promenade=new Set(['sea','river','lake','park','sand'])
const rest=/휴게소|쉼터|전망대|팔각정|공원|광장|광화문|흥인지문|인증센터|약수터|목장|정상/
const step=26

export function region(route){
  const info=route.info??{},id=info.group
  const pass=highlands.has(id)||id==='cross'&&info.n===13
  const han=id==='river'||id==='seoulwest'||id==='cross'&&(info.n===2||info.n===3)
  return {pass,han,city:id==='city',park:id==='namsan'||id==='bugak'}
}
function places(route,pass){
  const {length:n,info={},group}=route
  const keyPoints=[]
  const toStation=m=>m*n/(info.length||n)
  for(const row of group?.marks??[]){
    const s=toStation(row.m-info.start)
    if(s>=0&&s<n&&rest.test(row.name))keyPoints.push(s)
  }
  for(const site of route.landmarks??[])if(rest.test(site.name))keyPoints.push(site.s)
  // The source peak is measured along the map. Refine its estimated game
  // station on the smoothed axis, which may be shorter near a hairpin.
  if(pass&&Number.isFinite(info.peak)){
    let best=round(toStation(info.peak)),high=-Infinity
    const end=min(n,best+418)
    for(let s=max(0,best-418);s<=end;s+=4){
      const y=route.y?route.y(s):route.sample(s,true,true).y
      if(y>high){high=y;best=s}
    }
    keyPoints.push(best)
  }
  return keyPoints
}
function distance(list,p){
  let best=Infinity
  for(const [a,b] of list){
    if(a>p+best)break
    best=min(best,max(0,a-p,p-b))
  }
  return best
}
function make(route,roadside){
  const {pass,han,city,park}=region(route)
  const highlights=places(route,pass)
  const tunnel=[],bridge=[]
  for(const [kind,a,b] of route.spans??[]){
    if(kind==='bridge')bridge.push([a,b])
    if(kind==='tunnel')tunnel.push([a,b])
  }
  const cells=new Map(),n=route.length
  function cell(k,side){
    const key=2*k+Number(side>0)
    if(cells.has(key))return cells.get(key)
    const p=min(n,max(0,k*step))
    const r=route.sample(p,true,true),grade=abs(r.grade??0)
    const row=roadside?.read(p)
    const cover=side<0?row?.left:row?.right
    const urban=city||populated.has(cover)
    const path=row?.type==='path'||row?.type==='cycleway'
    const paved=!row||!!(row.walk&(side<0?1:2))
    const river=han||promenade.has(cover)
    const highway=row?.type==='highway'
    const incline=smooth((grade-1.98)/4.72)
    // A rising finish is always an event, independent of facilities. The
    // pass itself stays quiet between its summit and its next rest stop.
    let stop=smooth((246-(n-p))/213)
    for(const s of highlights)stop=max(stop,smooth((187-abs(s-p))/134))
    let walk=pass?(park?.52:.016):han?.984:city?.939:urban?.773:
      path?(river?.712:.359):paved?.528:river?.286:.067
    let cityBike=pass?(park?.132:.013):han?.994:city?.932:urban?.8:
      path?(river?.627:.323):paved?.536:river?.289:.109
    let low=pass?.048:han?.908:path?.664:urban?.392:.308
    let fan=pass?(park?.136:.007):urban?.175:han?.188:river&&path?.119:.026
    if(highway&&!paved){walk*=.11;cityBike*=.57;fan*=.13}
    const slope=r.grade>3?incline:0
    if(!pass){
      fan+=slope*(paved?.609:.133)
      walk*=1-.429*incline
    }else fan+=slope*(park?.235:.067)
    walk=max(walk,stop*(pass?.763:.936))
    cityBike=max(cityBike*(1-.79*incline),stop*(pass?.177:.862))
    low*=1-.72*incline
    fan=max(fan,stop)
    const slot={walk,city:cityBike,low,fan,stop,slope,
      footBridge:han||city||urban||paved||path}
    cells.set(key,slot)
    return slot
  }
  function local(type,p,side,rank){
    if(type==='road')return 1
    const gate=smooth((distance(tunnel,p)-1.8)/13)
    if(!gate)return 0
    const k=floor(p/step),u=smooth(p/step-k)
    const a=cell(k,side),b=cell(k+1,side)
    let chance=a[type]+(b[type]-a[type])*u
    if(type==='fan')return distance(bridge,p)<6||gate<1?0:chance
    if(type==='walk'||type==='city'){
      // On a bridge the continuing path is decisive. Open mountain roads
      // have no ambient foot traffic across an isolated carriageway.
      const allowed=Number(a.footBridge)*(1-u)+Number(b.footBridge)*u
      chance*=max(allowed,smooth((distance(bridge,p)-2)/12))
    }
    const fade=min(.11,chance,1-chance)
    if(fade<1e-6)return chance>=.5?gate:0
    return gate*smooth((chance+fade-rank)/(2*fade))
  }
  return {local,pass,han,city,park,roadside}
}
export function population(route,roadside){
  let field=roads.get(route)
  if(!field||field.roadside!==roadside){
    field=make(route,roadside)
    roads.set(route,field)
  }
  return field
}

// A district's probability of finding a walker is not that walker's
// opacity. In a long uniform park even a rare visitor must be solid.
// Fade only on crossing the placement threshold within 180 ms of travel.
// Sampling in station space makes scrubbing and a bookmark deterministic.
export function entranceCover(field,o){
  const range=.18*abs(o.v)
  if(o.density==null||o.density>=.999||!range||o.rank==null)return 1
  const {type,p,lane,rank}=o
  const next=field.local(type,p+range,lane,rank)
  const prev=field.local(type,p-range,lane,rank)
  const low=min(next,prev)
  if(low>=.015)return 1
  const direction=next<prev?1:-1
  // The local probability curve flattens at a tunnel entrance. Bisect
  // only inside that narrow horizon instead of scaling by its slope.
  let a=0,b=1
  for(let i=0;i<5;i++){
    const t=(a+b)*.5
    if(field.local(type,p+direction*t*range,lane,rank)>=.015)a=t
    else b=t
  }
  return smooth((a+b)*.5)
}

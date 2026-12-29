// Exercise the same physics as a paired trainer without requesting one.
import {readFileSync} from 'node:fs'
import {Ride} from '../src/ride.js'
import {Formation,sameCourse} from '../src/formation.js'
import {Descent} from '../src/descent.js'
import {GrandTour} from '../src/tour.js'
import {Powder} from '../src/powderLine.js'
import {Freeride} from '../src/trailLine.js'
import {modes} from '../src/places.js'
import {AtlasRoute,atlasNames} from '../src/atlas/route.js'

const read=file=>readFileSync(new URL('../public/'+file,import.meta.url))
const bytes=file=>Uint8Array.from(read(file)).buffer
const pass=new Descent(new Float32Array(bytes('bernard/road.bin')))
const powder=new Powder(bytes('verbier/arcs.bin'))
const seconds=process.argv.includes('--long')?240:29
const reports=[]
const formations=['group','follow','lead']
for(const order of formations)for(const mode of modes){
  const route=atlasNames.includes(mode)?new AtlasRoute(JSON.parse(read('atlas/'+mode+'.json'))):
    ['winter','bernard'].includes(mode)?pass:mode==='powder'?powder:
    ['snowpark','freeride'].includes(mode)?new Freeride(mode==='snowpark'):null
  if(route===pass)pass.snow=mode==='winter'
  const r=mode==='tour'?new GrandTour({pass,powder}):new Ride({mode,route})
  const pair=order!=='group'
  const f=r.formation=new Formation(pair?{kind:'pair',order}:{kind:'group',size:8})
  let closest=Infinity,farthest=0
  let min=99,overlap=0,maxLane=-99,maxStep=0,joules=0,side=0,above=0
  const starts=r.tour?r.legs.map((_,i)=>i):r.route.starts||[0,765,10824,16884,25213]
  for(const [index,start] of starts.entries()){
    if(pair)f.line.pace=['social','rolling','surge'][index%3]
    if(r.tour)r.locate(0,start,r.legs[start].start)
    else r.seek(start)
    let last=r.guide.s
    for(let i=0;i<seconds*120;i++){
      const prior=r.guide,track=r.r
      const t=i/120,w=t<1||t%26>21?0:t%12<8?168:386
      r.tick({watts:w,steer:t%26>12&&t%26<12.81?(index%2?1:-1):0,brake:t%26>24},1/120)
      joules+=w/120
      const g=r.guide,ds=g.s-r.s,d=Math.abs(g.lane-r.lane)
      if(![ds,d,g.power,g.speed,g.wheel,g.lean,g.crank].every(Number.isFinite))throw Error('Non-finite '+mode+' at '+r.s)
      const front=r.route.sample(g.s)
      const visible=sameCourse(r,front,ds)
      if(pair){
        const signed=order==='lead'?-ds:ds
        if(signed<2.81||signed>9.6||f.line.visible!==visible||order==='lead'&&r.draft||
          !Number.isFinite(g.rpm)||g.speed<0)throw Error('Pair order '+JSON.stringify({order,mode,leg:r.leg,i,s:r.s,signed,visible,draft:r.draft,rpm:g.rpm,speed:g.speed}))
        if(g===prior&&g.s<last-.000001)throw Error('Reverse '+order+' '+mode+' at '+r.s)
        closest=Math.min(signed,closest)
        farthest=Math.max(signed,farthest)
      }
      if(visible){
        const margin=Math.hypot(ds/2.24,d/.92)
        if(margin<1)overlap++
        if(Math.abs(ds)<1.5)side++
        if(Math.abs(ds)>3)above++
        min=Math.min(min,margin)
        maxLane=Math.max(maxLane,Math.abs(g.lane)-front.width)
      }
      let before=ds
      for(const m of f.members){
        if(!Number.isFinite(m.s+m.lane+m.rpm+m.speed+m.crank+m.power)||m.s-r.s-before<2.51)throw Error('Separation '+mode+' at '+r.s)
        before=m.s-r.s
      }
      if(g===prior&&track.line===r.r.line&&track.p<=r.r.p)maxStep=Math.max(maxStep,Math.abs(g.s-last))
      last=g.s
    }
  }
  if(Math.abs(r.joules-joules)>.00001)throw Error('Changed workout')
  reports.push({order,mode,ticks:r.ticks,closest:pair?+closest.toFixed(3):null,farthest:pair?+farthest.toFixed(3):null,min:+min.toFixed(2),overlap,maxLane:+maxLane.toFixed(2),maxStep:+maxStep.toFixed(2),side,above})
}
console.table(reports)
if(reports.some(x=>x.overlap||x.maxLane>0||x.order!=='group'&&x.side))process.exitCode=1
console.log(JSON.stringify({cases:reports.length,ticks:reports.reduce((n,r)=>n+r.ticks,0),
  inline:reports.filter(x=>x.order!=='group').reduce((n,r)=>n+r.ticks,0),
  minimum:Math.min(...reports.filter(x=>x.order!=='group').map(x=>x.closest)),
  maximum:Math.max(...reports.map(x=>x.farthest)),overlaps:reports.reduce((n,x)=>n+x.overlap,0)}))

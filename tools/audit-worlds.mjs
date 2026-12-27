// Sample shipped assets at native one-metre spacing and unroll two
// consecutive expeditions. A station delta and distance travelled differ.
import {audit} from '../skills/ride-worlds/scripts/audit-route.mjs'
import {readFileSync} from 'node:fs'
import {Descent} from '../src/descent.js'
import {Freeride} from '../src/trailLine.js'
import {Powder} from '../src/powderLine.js'
import {Route,LENGTH} from '../src/route.js'
import {itinerary} from '../src/tour.js'

const bytes=file=>Uint8Array.from(readFileSync(new URL('../public/'+file,import.meta.url))).buffer
const pass=new Descent(new Float32Array(bytes('bernard/road.bin')))
const powder=new Powder(bytes('verbier/arcs.bin'))
function* samples(route,from,to){
  for(let s=from;s<=to;s++){
    const r=route.sample(s,true,true)
    yield {s,x:r.x,y:r.y,z:r.z??-s,reset:!!r.powder&&s>from&&r.progress===0}
  }
}
const round=n=>Math.round(n*100)/100
const reports=[]
for(const [route,len] of [[new Route(),2*LENGTH],[new Route('coast'),2*LENGTH],
    [new Route('trail'),LENGTH],[new Route('surf'),LENGTH],[new Route('sky'),LENGTH],
    [pass,pass.length],[new Freeride(),28800],[powder,powder.length-1]]){
  const a=audit(samples(route,0,len))
  reports.push({name:route.mode,samples:a.samples,metres:round(a.metres),
    steepestPct:round(a.steepest.pct),maxTurnDegM:round(a.tightest.degreesPerMetre),
    maxStretch:round(a.maxStretch.ratio),faults:a.faults})
  if(a.faults){console.error(a.examples);process.exitCode=1}
}
console.table(reports)
for(const lap of [0,1]){
  const legs=itinerary({pass,powder},lap)
  let d=0
  for(const {route,start,end} of legs){
    d+=route.mode==='voyage'?audit(samples(route,start,end)).metres:end-start
  }
  console.log('Expedition',lap+1,round(d),'m')
}

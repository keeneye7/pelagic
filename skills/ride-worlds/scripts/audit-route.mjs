#!/usr/bin/env node
// Centreline metrics. All distances are metres and angles in radians unless
// the field name specifies degrees. A reset row starts a new interval.
import {readFileSync,realpathSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {parseArgs} from 'node:util'

export function audit(rows,{maxStretch=4,maxTurn=24,minCamera=.12,maxContact=.08}={}){
  const config={maxStretch,maxTurn,minCamera,maxContact}
  if(!Object.values(config).every(n=>Number.isFinite(n)&&n>=0))throw Error('Invalid thresholds')
  const stats={samples:0,intervals:0,metres:0,climb:0,descent:0,resets:0,
    steepest:{pct:0},tightest:{degreesPerMetre:0},maxStretch:{ratio:0},faults:0,examples:[]}
  let prev,bearing
  function flag(s,reason,value){
    stats.faults++
    if(stats.examples.length<16)stats.examples.push({s,reason,value})
  }
  for(const row of rows){
    stats.samples++
    if(!row||!['s','x','y','z'].every(k=>Number.isFinite(row[k]))){
      flag(row?.s,'invalid coordinate',stats.samples)
      prev=null;bearing=null;continue
    }
    const {s,x,y,z}=row
    for(const [field,limit] of [['edge',0],['cameraClearance',minCamera],['groundError',maxContact]]){
      if(!(field in row))continue
      const v=row[field]
      if(!Number.isFinite(v)||(field==='groundError'?Math.abs(v)>limit:v<limit))flag(s,field,v)
    }
    if('reset' in row&&typeof row.reset!=='boolean')flag(s,'invalid reset',row.reset)
    if(row.reset===true){
      stats.resets++
      prev=null;bearing=null
    }
    if(prev){
      const dx=x-prev.x,dy=y-prev.y,dz=z-prev.z,ds=s-prev.s
      const step=Math.hypot(dx,dy,dz),run=Math.hypot(dx,dz)
      if(ds<=0||run<1e-6||!Number.isFinite(step)){
        flag(s,'station or horizontal distance',ds)
        bearing=null;prev=row;continue
      }
      const next=Math.atan2(dx,-dz)
      const pct=dy*100/run
      stats.metres+=step
      stats.climb+=Math.max(0,dy)
      stats.descent+=Math.max(0,-dy)
      stats.intervals++
      if(Math.abs(pct)>Math.abs(stats.steepest.pct))stats.steepest={s,pct}
      if(step/ds>stats.maxStretch.ratio)stats.maxStretch={s,ratio:step/ds}
      if(step/ds>maxStretch)flag(s,'distance / station',step/ds)
      if(bearing!=null){
        const a=next-bearing
        const degrees=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))*180/Math.PI
        const rate=degrees/step
        if(rate>stats.tightest.degreesPerMetre)stats.tightest={s:prev.s,degreesPerMetre:rate}
        if(rate>maxTurn)flag(prev.s,'heading degrees / metre',rate)
      }
      bearing=next
    }
    prev=row
  }
  if(!stats.intervals)flag(null,'no valid interval',0)
  return stats
}

// Older Node versions can retain a symlink in argv while resolving the module.
const main=import.meta.main??(process.argv[1]&&existsSync(process.argv[1])&&
  realpathSync(process.argv[1])===fileURLToPath(import.meta.url))
if(main){
  const {values,positionals}=parseArgs({allowPositionals:true,options:{
    'max-stretch':{type:'string',default:'4'},'max-turn':{type:'string',default:'24'},
    'min-camera':{type:'string',default:'.12'},'max-contact':{type:'string',default:'.08'}
  }})
  if(positionals.length!==1)throw Error('Pass one local JSON array, or - for stdin')
  const rows=JSON.parse(readFileSync(positionals[0]==='-'?0:positionals[0],'utf8'))
  if(!Array.isArray(rows))throw Error('Expected an array')
  const result=audit(rows,{maxStretch:Number(values['max-stretch']),maxTurn:Number(values['max-turn']),
    minCamera:Number(values['min-camera']),maxContact:Number(values['max-contact'])})
  console.log(JSON.stringify(result,null,2))
  if(result.faults)process.exitCode=1
}

#!/usr/bin/env node
// Offline, dependency-free triage of paired boundary samples and loop peaks.
import {readFileSync,realpathSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {parseArgs} from 'node:util'
const positive=n=>Number.isFinite(n)&&n>0
const count=n=>Number.isSafeInteger(n)&&n>=0
function triple(a){
  return Array.isArray(a)&&a.length===3&&a.every((x,i)=>Number.isFinite(x)&&x>=0&&x<=(i===2?255:100))
}
export function boundaries(rows,{ratio=3,upper=.8,whole=1.4}={}){
  if(!Array.isArray(rows)||!rows.length||![ratio,upper,whole].every(positive))throw Error('Invalid boundary series or thresholds')
  const warnings=[]
  let upperMax=0,wholeMax=0
  for(const [i,r] of rows.entries()){
    if(!Number.isFinite(r?.s)||!['metres','seconds'].includes(r.axis)||
      ![r.before,r.across,r.after].every(triple))throw Error('Invalid boundary row '+i)
    const exceeds=(k,margin)=>r.across[k]>margin+ratio*Math.max(r.before[k],r.after[k])
    if(exceeds(0,upper)||exceeds(1,whole))warnings.push(r)
    upperMax=Math.max(upperMax,r.across[0])
    wholeMax=Math.max(wholeMax,r.across[1])
  }
  return {checked:rows.length,upperMax,wholeMax,warnings}
}
export function endurance(loops,growth=.10){
  if(!Array.isArray(loops)||loops.length<2||!Number.isFinite(growth)||growth<0)throw Error('Compare at least two complete laps with a non-negative margin')
  const keys=Object.keys(loops[0]?.peak??{})
  if(!keys.length)throw Error('Missing peak resource counts')
  let meters=0,elapsed=0
  const warnings=[]
  for(const [i,l] of loops.entries()){
    if(!count(l?.lap)||i&&l.lap!==loops[i-1].lap+1||!count(l.frames)||!l.frames||
       !positive(l.elapsed)||!positive(l.meters)||l.elapsed<=elapsed||l.meters<=meters||
       !l.peak||Object.keys(l.peak).length!==keys.length)throw Error('Invalid or incomplete lap '+i)
    for(const key of keys){
      const initial=loops[0].peak[key],value=l.peak[key]
      if(!count(value))throw Error('Invalid peak '+key+' on lap '+i)
      if(value>initial*(1+growth))warnings.push({lap:l.lap,key,initial,value})
    }
    elapsed=l.elapsed;meters=l.meters
  }
  return {laps:loops.length,growth,warnings}
}
// Older Node versions can retain a symlink in argv while resolving the module.
const main=import.meta.main??(process.argv[1]&&existsSync(process.argv[1])&&
  realpathSync(process.argv[1])===fileURLToPath(import.meta.url))
if(main){
  try{
    const {values:a}=parseArgs({options:{origins:{type:'string'},session:{type:'string'},
      growth:{type:'string',default:'0.10'},help:{type:'boolean'}}})
    if(a.help||!a.origins&&!a.session){
      console.log('node scripts/audit-continuity.mjs [--origins origins.json] [--session session.json] [--growth 0.10]')
      process.exit(a.help?0:2)
    }
    const read=file=>JSON.parse(readFileSync(file,'utf8'))
    const result={}
    const origins=a.origins&&read(a.origins),session=a.session&&read(a.session)
    if(a.origins)result.origins=boundaries(origins.rows)
    if(a.session)result.session=endurance(session.loops,Number(a.growth))
    const passed=origins?.passed!==false&&session?.passed!==false&&Object.values(result).every(r=>!r.warnings.length)
    console.log(JSON.stringify({...result,passed},null,2))
    if(!passed)process.exitCode=1
  }catch(e){console.error(e.message);process.exitCode=2}
}

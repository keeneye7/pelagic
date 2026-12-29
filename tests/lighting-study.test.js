import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {prepareStudy,reflectionSweep} from '../tools/lighting-study.mjs'
import {survey} from '../tools/fall-study.mjs'

const root=new URL('../docs/light-lab/',import.meta.url)
const json=name=>JSON.parse(readFileSync(new URL('measurements/'+name+'.json',root),'utf8'))
const script=readFileSync(new URL('light.js',root),'utf8')
const keys=['winter-1280','surf-1280','winter-794','surf-794']
const repeated=json('repeats')
const profiles=['base','surface','grade','both']

function validateCost(cost,variants,rounds){
  assert.equal(cost.rounds,rounds)
  assert.equal(cost.frames,12)
  assert.deepEqual(Object.keys(cost.timings).sort(),[...variants].sort())
  for(const name of variants){
    const runs=cost.timings[name]
    assert.equal(runs.length,rounds)
    assert.ok(runs.every(row=>row.length===12&&row.every(n=>Number.isFinite(n)&&n>0)))
    const ms=runs.flat().sort((a,b)=>a-b)
    const q=value=>ms[Math.ceil(value*ms.length)-1]
    assert.deepEqual(cost.summary[name],{n:ms.length,p50:q(.5),p90:q(.9),p95:q(.95)})
    const r=cost.reports[name],base=cost.reports.base
    for(const k of ['width','height','calls','triangles'])assert.equal(r[k],base[k])
  }
}

test('all four fixed-camera comparisons restore the source and report measured GPU percentiles',()=>{
  for(const key of keys){
    const first=json('timing-'+key)
    assert.equal(repeated[key].length,3)
    for(const {compare,cost} of [first,...repeated[key]]){
      assert.equal(compare.route+'-'+compare.width,key)
      assert.deepEqual(compare.clip,first.compare.clip)
      assert.deepEqual(compare.clip,cost.clip)
      assert.equal(compare.scores.restore.mae,0)
      assert.equal(compare.scores.restore.changed,0)
      for(const part of profiles.slice(1))assert.ok(compare.scores[part].changed>0)
      validateCost(cost,profiles,8)
    }
    const {compare,cost:{summary:{base,both}}}=first
    const row=[compare.route==='surf'?0:1,"'"+compare.width+' × '+compare.height+"'",base.p50,both.p50,base.p95,both.p95]
    assert.ok(script.includes('['+row.join(',')+']'),'Check the comparison table against '+key)
    for(const result of repeated[key])assert.deepEqual(result.compare,repeated[key][0].compare)
  }
})

function checkMotion(motion){
  assert.equal(motion.clip.speed,0)
  assert.equal(motion.clip.watts,0)
  assert.deepEqual(motion.result.map(s=>s.dt),[0,.5,1,0])
  assert.equal(motion.result.at(-1).mae,0)
  for(const step of motion.result.slice(1,3))assert.ok(step.changed>0&&step.changed<=1)
}

test('water moves at rest, and the separate foam experiment disables grading',()=>{
  for(const width of [794,1280]){
    for(const run of [json('motion-'+width),...repeated['surf-'+width].map(t=>t.motion)]){
      assert.equal(run.baseline.variant,'base')
      assert.equal(run.metrics.variant,'surface')
      checkMotion(run.baseline)
      checkMotion(run.metrics)
    }
  }
  const trials=json('foam')
  assert.equal(trials.length,3)
  for(const trial of trials){
    assert.equal(trial.reference,'surface')
    validateCost(trial.cost,['base','reuse','surface'],6)
    assert.equal(trial.motion.variant,'reuse')
    checkMotion(trial.motion)
    for(const view of ['day','dusk']){
      assert.equal(trial[view].scores.restore.mae,0)
      assert.ok(trial[view].scores.reuse.changed>0)
      assert.deepEqual(trial[view],trials[0][view])
    }
  }
})

test('fall coverage, the off-road camera and the distance-only reflection gate stay distinct',()=>{
  const {rows,view}=json('coverage')
  assert.equal(view,1)
  assert.equal(rows.length,102)
  assert.ok(rows.every(([s,n],i)=>s===200*i&&n>=0))
  assert.equal(rows.filter(([,n])=>n>0).length,26)
  assert.deepEqual(rows.reduce((a,b)=>a[1]>b[1]?a:b),[1400,305])
  const {scenes,stats,width,height}=json('falls')
  for(const [label,stage,n,mae] of stats){
    if(stage!=='surface'){assert.equal(n,0);assert.equal(mae,0);continue}
    assert.equal((100*n/(width*height)).toFixed(2),scenes[label].inspection?'4.13':'0.21')
  }
  const samples=json('reflections')
  assert.deepEqual(samples.map(s=>s.speed),[0,3,4,15])
  for(const {min,max,eligible} of samples){
    assert.ok(max<Math.sqrt(.003)||min>=Math.sqrt(.003))
    assert.equal(eligible,max<Math.sqrt(.003)?60:0)
  }
})

test('light studies refuse an active ride, paired hardware or an open studio',()=>{
  for(const fn of [prepareStudy,reflectionSweep,survey]){
    for(const state of [{screen:'ride'},{trainer:{connected:true}},{trainer:{device:{}}},{room:{}}]){
      const lab={screen:'home',trainer:{},ride:{mode:'seoul'},...state}
      assert.throws(()=>fn(lab),/unpaired/)
    }
  }
})

test('bilingual gallery carries all 12 observed labels and exactly the expected self-contained frame set',()=>{
  const ledger=readFileSync(new URL('../lighting-sources.csv',root),'utf8')
  const terms=[...script.matchAll(/\['(\d\d\.\d)','([A-Za-z ]+)'/g)]
  assert.equal(terms.length,12)
  for(const [i,[,time,name]] of terms.entries()){
    assert.ok(ledger.includes('"'+String(i+1).padStart(2,'0')+' '+name+'"'))
    assert.ok(ledger.includes('"seen","'+time+'초"'))
  }
  const expected=[]
  for(const scene of ['surf','sunset','winter','ridge','falls','riverside']){
    const count=['surf','sunset'].includes(scene)?5:['winter','ridge'].includes(scene)?4:2
    for(const [i,variant] of [...profiles,'reuse'].slice(0,count).entries())expected.push(scene+'-'+i+'-'+variant+'.webp')
  }
  for(let i=0;i<3;i++)expected.push('wave-time-1280-'+i+'.webp')
  assert.deepEqual(readdirSync(new URL('frames/',root)).sort(),expected.sort())
  for(const file of expected){
    const image=readFileSync(new URL('frames/'+file,root))
    assert.equal(image.toString('ascii',8,12),'WEBP')
    assert.equal(image.readUInt32LE(4)+8,image.length)
  }
})

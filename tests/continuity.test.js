import test from 'node:test'
import {strict as assert} from 'node:assert'
import {boundaries,endurance} from '../skills/ride-studio/scripts/audit-continuity.mjs'

test('Local motion distinguishes a seam from rapid motion on both sides',()=>{
  const row={s:92160,axis:'metres',before:[.02,.1,.6],across:[10,14,7],after:[.01,.03,.5]}
  const wave={...row,s:86400,axis:'seconds',before:[11,19,10],after:[15,18,10]}
  const result=boundaries([row,wave])
  assert.equal(result.checked,2)
  assert.deepEqual(result.warnings,[row])
  assert.throws(()=>boundaries([{...row,across:[0,null,2]}]))
  assert.throws(()=>boundaries([{...row,across:[.1,110,2]}]))
  assert.throws(()=>boundaries([]))
})

test('Lap comparison flags growth and rejects missing, reordered or invalid evidence',()=>{
  const a={lap:0,frames:60,meters:1500,elapsed:182,peak:{textures:10,programs:15}}
  const b={lap:1,frames:70,meters:3000,elapsed:392,peak:{textures:10,programs:17}}
  assert.deepEqual(endurance([a,b]).warnings,[{lap:1,key:'programs',initial:15,value:17}])
  assert.equal(endurance([a,b],.2).warnings.length,0)
  assert.throws(()=>endurance([a]))
  assert.throws(()=>endurance([b,a]))
  assert.throws(()=>endurance([a,{...b,peak:{textures:10}}]))
  assert.throws(()=>endurance([a,{...b,meters:0}]))
})

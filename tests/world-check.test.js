import {audit} from '../skills/ride-worlds/scripts/audit-route.mjs'
import {strict as assert} from 'node:assert'
import test from 'node:test'

test('Route checker rejects a string reset and reports a sharp corner at the vertex',()=>{
  const points=[
    {s:0,x:0,z:0,y:0},
    {s:1,x:0,z:-1,y:0},
    {s:2,x:1,z:-1,y:0,groundError:'0'},
    {s:3,x:100,z:-1,y:0,reset:'false'},
    {s:4,x:200,z:-1,y:0,reset:true}]
  const a=audit(points)
  assert.equal(a.resets,1)
  assert.equal(a.tightest.s,1)
  assert.equal(a.maxStretch.ratio,99)
  assert.equal(a.faults,4)
  assert.equal(a.metres,101)
})

test('Seam between plus and minus pi is not a full turn',()=>{
  const a=audit([{s:0,x:0,y:0,z:0},{s:1,x:.001,y:0,z:1},{s:2,x:0,y:0,z:2}])
  assert.equal(a.faults,0)
  assert.ok(a.tightest.degreesPerMetre<.2)
})

// SPDX-License-Identifier: MIT
import {test} from 'node:test'
import {strict as a} from 'node:assert'
import {lagSamples,lagSummary} from '../tools/gpu/motion-review.mjs'

const gray=(...levels)=>Uint8Array.from(levels.flatMap(x=>[x,x,x,255]))
test('The motion measure distinguishes a held frame from a matching edge on a shared spatial mask',()=>{
  // Deliberately mix four different values in each 2x2 cell. Only the two
  // diagonal pixels change enough to qualify, one in each direction.
  const old=gray(9,11,36,36,8,12,36,36,75,75,91,89,75,75,92,88)
  const now=gray(49,51,46,46,48,52,46,46,75,75,51,49,75,75,52,48)
  const q=lagSamples(gray(10,198,38,90),gray(50,214,202,50),old,now,2,2)
  a.deepEqual(lagSummary([q]),{pixels:2,
    native:{nearerPreviousPct:100,signedProjection:1,meanAbsoluteLuma:40},
    high:{nearerPreviousPct:0,signedProjection:0,meanAbsoluteLuma:0}})
  const r=lagSamples(gray(30,59,51,50),gray(60,67,14,40),old,now,2,2)
  a.equal(lagSummary([r]).high.signedProjection,-.25)
  a.equal(lagSummary([r,q]).pixels,4)
})
test('A static frame contributes no evidence for or against lag',()=>{
  const bg=gray(30,80,90,110)
  const row=lagSamples(gray(22),gray(25),bg,bg,1,1)
  a.deepEqual(lagSummary([row]),{pixels:0,native:null,high:null})
  a.throws(()=>lagSamples(gray(1),gray(2),bg,bg,1,2))
})

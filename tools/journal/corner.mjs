// Run from the release checkout with another checkout of tag v0.9.0.
// The two engines read their own road data. No browser or trainer needed.
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {tour,titles} from '../../src/takes.js'

if(!process.argv[2])throw Error('node tools/journal/corner.mjs PATH_TO_0.9_CHECKOUT')
const power=[0,160,300]
const profiles=[]
for(const [tag,folder] of [['0.9',process.argv[2]],['1.0',process.cwd()]]){
  const file=path=>pathToFileURL(resolve(folder,path))
  const {Ride}=await import(file('src/ride.js'))
  const {Descent}=await import(file('src/descent.js'))
  const {setupTake,shot}=await import(file('src/takes.js'))
  const data=Uint8Array.from(readFileSync(file('public/bernard/road.bin')))
  const route=new Descent(new Float32Array(data.buffer))
  const runs=[]
  for(const watts of power){
    const ride=new Ride({route})
    setupTake(ride,{effects:{}},shot('bernard',673,1,10,67/3.6,watts,1.42,false))
    const values=[]
    for(let frame=0;frame<=600;frame++){
      if(frame%6===0)values.push([+ride.s.toFixed(2),+(ride.speed*3.6).toFixed(2),+ride.braking])
      ride.step(1/60,{watts})
    }
    assert.equal(values.length,101)
    assert.ok(values.every(p=>p.every(Number.isFinite)))
    runs.push(values)
  }
  profiles.push({tag,runs})
}
let time=0
const chapters=tour.map(({seconds},i)=>{
  const chapter=[time,...titles[i]]
  time+=seconds
  return chapter
})
assert.equal(time,120)
process.stdout.write(JSON.stringify({power,profiles,chapters})+'\n')

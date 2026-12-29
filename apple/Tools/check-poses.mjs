// Compare every vertex, normal, tangent and cloth channel with the ordinary
// game. No reference pictures, personal fits or live sensor data.
import {execFileSync} from 'node:child_process'
import {build} from 'esbuild'
import {readFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {Group,Vector3} from 'three'
import {attachPose} from '../Web/deform.js'
import {op} from '../Web/commands.js'
import {catalog} from '../../src/wardrobe.js'
import {PedalDynamics} from '../../src/pedalDynamics.js'
import assert from 'node:assert/strict'

const apple=new URL('../',import.meta.url)
process.chdir(fileURLToPath(apple))
mkdirSync('Generated',{recursive:true})
execFileSync('xcrun',['clang++','-O3','-std=c++17','Tools/compare-poses.cpp','-o','Generated/compare-poses'])
await build({absWorkingDir:process.cwd(),stdin:{contents:[
  'athlete','groom','riderData'].map(k=>"export * from '../src/"+k+".js'").join('\n'),
  resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',packages:'external',
  define:{'import.meta.env.MODE':'"ipad"'},outfile:'Generated/pose-game.mjs'})
const {athlete,rideHair,surfaces,unpack}=await import('../Generated/pose-game.mjs')
for(const key of ['heads','body','surface','cloth','forms']){
  const bytes=readFileSync('../public/rider/'+key+'.bin')
  Object.assign(surfaces,unpack(Uint8Array.from(bytes).buffer))
}
const stream={
  packets:new Map(),
  reserve(code,length){
    this.u=new Uint32Array(length)
    this.f=new Float32Array(this.u.buffer)
    this.packets.set(code,this.u)
    return 0
  }
}
const packet=data=>[Buffer.from(Uint32Array.of(data.length).buffer),Buffer.from(data.buffer,data.byteOffset,data.byteLength)]
const yuna=catalog().find(row=>row.name==='Yuna').fit
const san=catalog().find(row=>row.name==='San Kim').fit
const result=[]
const cases=['wave','cascade','braid','tail','twins','sideTail','long','half'].map((hair,i)=>
  [hair,{...yuna,outfit:i%2?'hardtop':'contour'}])
// The harness compares a strand packet and a suit packet independently.
// San's short style is static. Use a separate control strand for this packet.
cases.push(['tail',san])
for(const [hair,fit] of cases){
  const strands=rideHair(new Group(),new Group(),hair,0x332222,0xffffff,false,false).strands
  const body=athlete(new Group(),fit)
  const kit=body.mesh.geometry.attributes.position.array.pelagicPose
  let id=1
  for(const target of [strands.surface,kit]){
    for(const a of target.arrays)attachPose(stream,a,id++)
    const project=target.project
    target.project=(...args)=>{
      assert.ok(project(...args))
      return false // Also evaluate the web reference implementation.
    }
  }
  const d=new PedalDynamics()
  for(let frame=0;frame<=40;frame++){
    const t=frame/60
    const crank=t*9,rise=.5+.5*Math.sin(t*8)
    const state={crank,watts:320,speed:16},effort={rpm:86,rise}
    for(const side of [-1,1]){
      const x=side*.12,angle=crank+(side===1?Math.PI:0)
      d.joint(side,{x,y:1.29,z:-.13},{x,y:1.1,z:-.22},{x,y:.92,z:-.54},
        {x,y:1,z:.156},{x,y:.72+.14*Math.cos(angle),z:-.15-.07*Math.sin(angle)},
        {x,y:.404+.17*Math.cos(angle),z:.128-.17*Math.sin(angle)},.08*Math.sin(angle))
    }
    d.brace(state,effort,0)
    d.step(t,state,effort,{position:{x:.021*Math.sin(crank),y:1,z:.1}},
      {position:{x:0,y:1.43,z:-.35}},.94,.04,.12*Math.sin(crank))
    body.surface.apply(d)
    strands.step(t,1.2,.1,new Vector3(.014*Math.sin(t*7),.03,.018),-1.034,d)
  }
  const frames=[op.bindStrands,op.moveStrands,op.bindSuit,op.moveSuit].map(code=>stream.packets.get(code))
  for(const [i,a] of [...strands.surface.arrays,...kit.arrays].entries())
    assert.ok(a.every(Number.isFinite),hair+' NaN channel '+i)
  const input=[...frames,...strands.surface.arrays,...kit.arrays].flatMap(packet)
  result.push(...input)
  body.dispose()
}
console.log(execFileSync('Generated/compare-poses',[],{input:Buffer.concat(result),encoding:'utf8'}).trim())

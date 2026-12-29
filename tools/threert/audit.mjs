#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// Launch the actual JSC/Metal host with synthetic power on loopback.
// Check controls in its DOM, all four deforming streams in three poses,
// and the transfer from a temporary WebSocket sender to the game.
import assert from 'node:assert/strict'
import {execFileSync,execFile} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,rmSync,copyFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {promisify} from 'node:util'
import {WebSocket} from 'ws'
import {relay} from './meter.mjs'
import {project} from './sdk.mjs'

if(process.platform!=='darwin'||process.arch!=='arm64')throw Error('Use an Apple Silicon Mac for the native audit.')
const out=mkdtempSync(join(tmpdir(),'pelagic-native-test-'))
const run=(tool,args)=>execFileSync(tool,args,{stdio:'inherit'})
let server,link,timer
try{
  run(process.execPath,['tools/threert/check.mjs'])
  run(process.execPath,['tools/threert/build.mjs','--out',out,'--view','2456,0,.076',
    '--check-pose','--check-controls','--check-meter'])
  const path=join(out,'Pelagic')
  copyFileSync(join(out,'threert-hybrid'),path)
  run('codesign',['--force','--sign','-','--options','runtime','--timestamp=none','--entitlements',
    join(project,'Pelagic.entitlements'),path])
  run('codesign',['--verify','--strict',path])
  server=await relay()
  link=new WebSocket(new URL('meter',server.url.replace(/^http:/,'ws:')),{origin:new URL(server.url).origin})
  await once(link,'open')
  link.on('error',()=>link.terminate())
  timer=setInterval(()=>{
    if(link.readyState===WebSocket.OPEN)link.send(JSON.stringify({watts:227,cadence:92}))
  },124)
  const {stdout,stderr}=await promisify(execFile)(path,['--offscreen-bench','--frames','180',
    '--timeout','120','--size','1280x720'],{cwd:out,timeout:139000})
  const output=stdout+'\n'+stderr
  assert.match(output,/HUD interaction OK/)
  assert.match(output,/Power received 227 92\b/)
  const checks=[...output.matchAll(/Pose check [^\r\n]+/g)].map(m=>Number(m[0].split(' ').at(-1)))
  assert.equal(checks.length,12)
  assert.ok(Math.max(...checks)<.00001)
  const stats=JSON.parse(output.match(/\[log\] Tokyo (\{[^\n]+\})/)[1])
  assert.equal(stats.resident,stats.meshes)
  const pass=JSON.parse(output.match(/\[log\] entry (\{[^\n]+\})/)[1])
  assert.ok(pass.active)
  const frames=JSON.parse(output.match(/\[offscreen-us\] (\[[^\n]+\])/)[1])
  assert.equal(frames.length,180)
  console.log('Passed · ThreeRT hybrid, controls, jersey change and loopback meter',{
    poses:checks.length,maxPositionError:Math.max(...checks),resident:stats.resident,frames:frames.length})
}finally{
  clearInterval(timer)
  link?.terminate()
  await server?.close()
  rmSync(out,{recursive:true,force:true})
}

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,symlinkSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'

const root=fileURLToPath(new URL('../skills/',import.meta.url))
const scripts=['ride-studio/scripts/audit-continuity.mjs',
  'ride-worlds/scripts/audit-route.mjs','indoor-trainer-game/scripts/virtual-trainer.mjs']
const run=(args,input='')=>execFileSync(process.execPath,args,{input,encoding:'utf8'})

test('standalone skills run when a package is reached through a symlink',t=>{
  const folder=mkdtempSync(join(tmpdir(),'pelagic-tools-'))
  t.after(()=>rmSync(folder,{recursive:true,force:true}))
  const alias=join(folder,'Installed skills')
  symlinkSync(root,alias,process.platform==='win32'?'junction':'dir')
  const [continuity,route,trainer]=scripts.map(name=>join(alias,name))
  assert.match(run([continuity,'--help']),/--origins/)
  const data=JSON.stringify([{s:0,x:0,y:1,z:0},{s:1,x:0,y:1,z:-1}])
  const result=JSON.parse(run([route,'-'],data))
  assert.equal(result.faults,0)
  assert.equal(result.intervals,1)
  assert.match(run([trainer]),/Virtual trainer passed/)
})

test('standalone skill modules are silent when imported from standard input',()=>{
  const code=scripts.map(p=>'import '+JSON.stringify(pathToFileURL(join(root,p)).href)).join('\n')
  assert.equal(run(['--input-type=module','-'],code),'')
})

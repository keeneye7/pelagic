// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {copyFile,mkdtemp,mkdir,readFile,rm,symlink,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {unzipSync,strFromU8} from 'three/addons/libs/fflate.module.js'
import {prepareSite} from '../tools/vercel-site.mjs'

async function site(t){
  const dir=await mkdtemp(join(tmpdir(),'pelagic-site-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  return dir
}

test('only static files can enter the Vercel package',async t=>{
  const dir=await site(t)
  const root=join(dir,'index.html')
  await writeFile(root,'<html/>')
  await assert.rejects(prepareSite(dir),/build:pages/)
  const dot=join(dir,'.env')
  await writeFile(dot,'test')
  await assert.rejects(prepareSite(dir),/Unexpected site entry/)
  await rm(dot)
  await mkdir(join(dir,'assets'))
  const source=join(dir,'assets/main.js.map')
  await writeFile(source,'{}')
  await assert.rejects(prepareSite(dir),/Unexpected file type/)
  await rm(source)
  await symlink(root,join(dir,'assets/test.js'))
  await assert.rejects(prepareSite(dir),/Unexpected site entry/)
})

test('the static site supplies machine-readable map data and all 344 additional Seongsu footprints',async t=>{
  const dir=await site(t)
  const index=join(dir,'index.html')
  const root=join(dir,'korea/db')
  const data=new URL('../public/korea/db/',import.meta.url)
  const names=JSON.parse(await readFile(new URL('index.json',data))).groups.flatMap(g=>g.stages.map(s=>s.id))
  await writeFile(index,'<meta name="pelagic-host" content="static"><canvas id="ride"></canvas>')
  await copyFile(new URL('../public/credits.html',import.meta.url),join(dir,'credits.html'))
  await mkdir(join(root,'stages'),{recursive:true})
  await mkdir(join(root,'terrain'))
  for(const f of ['index.json','CREDITS.txt'])await copyFile(new URL(f,data),join(root,f))
  await assert.rejects(prepareSite(dir),/Missing stages/)
  for(const name of names)for(const folder of ['terrain','stages'])
    await writeFile(join(root,folder,name+'.json'),JSON.stringify({name}))
  const info=await prepareSite(dir)
  const zip=unzipSync(await readFile(join(dir,info.download)))
  const blocks=JSON.parse(strFromU8(zip['seongsu.json']))
  assert.equal(blocks.seongsuBlocks.length,344)
  assert.match(blocks.license,/odbl/)
  assert.ok(blocks.seongsuBlocks.every(row=>row.length===blocks.fields.length))
  assert.equal(JSON.parse(strFromU8(zip['db/stages/kr-cross-27.json'])).name,'kr-cross-27')
  assert.match(await readFile(join(dir,'credits.html'),'utf8'),/korea\/database.zip/)
  assert.equal(await readFile(index,'utf8'),'<meta name="pelagic-host" content="static"><canvas id="ride"></canvas>')
})

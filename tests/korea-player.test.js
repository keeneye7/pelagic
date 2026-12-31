// SPDX-License-Identifier: MIT
import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {fileURLToPath} from 'node:url'
import {koreaPlayer} from '../tools/korea/play.mjs'
import {serve} from '../tools/serve.js'
import {mkdtemp,rm,mkdir,writeFile,copyFile} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'

const dir=fileURLToPath(new URL('../public/',import.meta.url))
test('Korea exchange files open from the local player with their binary glTF type',async t=>{
  const mini=await mkdtemp(join(tmpdir(),'kr-glb-'))
  t.after(()=>rm(mini,{recursive:true,force:true}))
  await mkdir(join(mini,'korea/db'),{recursive:true})
  await mkdir(join(mini,'korea/models/people/city'),{recursive:true})
  await writeFile(join(mini,'index.html'),'Korea · local GLB')
  for(const name of ['korea/db/CREDITS.txt','korea/models/people/city/club-08.glb'])
    await copyFile(join(dir,name),join(mini,name))
  const server=await serve(0,mini)
  t.after(()=>server.close())
  const root='http://127.0.0.1:'+server.address().port
  const r=await fetch(root+'/korea/models/people/city/club-08.glb')
  assert.equal(r.status,200)
  assert.equal(r.headers.get('content-type'),'model/gltf-binary')
  assert.equal(new DataView(await r.arrayBuffer()).getUint32(0,true),0x46546c67)
  const map=await fetch(root+'/korea/db/CREDITS.txt')
  assert.match(await map.text(),/OpenStreetMap/)
  assert.equal((await fetch(root+'/src/korea/world.js')).status,404)
})

test('The review player reuses its own local origin and keeps the language selectable',async t=>{
  const sample=await mkdtemp(join(tmpdir(),'kr-port-'))
  t.after(()=>rm(sample,{recursive:true,force:true}))
  await mkdir(join(sample,'korea/db'),{recursive:true})
  await writeFile(join(sample,'index.html'),'Korea · review')
  await writeFile(join(sample,'korea/db/index.json'),'{}')
  const {server,url}=await koreaPlayer({port:0,dir:sample})
  t.after(()=>server.close())
  const port=server.address().port
  assert.equal(url,'http://127.0.0.1:'+port+'/?korea=01')
  const reused=await koreaPlayer({port,dir:sample,ko:true})
  assert.equal(reused.url,url+'&lang=ko')
  assert.equal(reused.server,null)
  for(const ko of [false,true]){
    const home=await koreaPlayer({port,dir:sample,home:true,ko})
    assert.equal(home.url,'http://127.0.0.1:'+port+'/'+(ko?'?lang=ko':''))
    assert.equal(home.server,null)
    assert.equal(new URL(home.url).origin,new URL(url).origin)
    const feature=await koreaPlayer({port,dir:sample,seongsu:true,ko})
    assert.equal(feature.url,'http://127.0.0.1:'+port+'/?korea=seongsu'+(ko?'&lang=ko':''))
    assert.equal(feature.server,null)
  }
  await assert.rejects(koreaPlayer({port:-1,dir:sample}),/Invalid review port/)
})

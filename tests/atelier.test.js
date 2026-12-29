import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {loadImage} from '@napi-rs/canvas'
import {atelier} from '../tools/atelier.mjs'
import {serve} from '../tools/serve.js'

// A new contact sheet with a different grid silently shows the wrong
// subject or a neighbouring bike. Verify the exact private images we ship.
test('the offline and served galleries have the same five plates and point at their own game',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'pelagic-gallery-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  await atelier(dir)
  const standalone=await readFile(join(dir,'index.html'),'utf8')
  assert.ok(!standalone.includes('%%')&&standalone.includes('href="./Pelagic.html"'))
  assert.ok(!standalone.includes('<script src='))
  const plates=Array.from(standalone.matchAll(/data:image\/jpeg;base64,([^"]+)/g),m=>m[1])
  const sizes=[[1600,944],[2496,744],[1800,1440],[1536,2112],[1920,1216]]
  assert.equal(plates.length,sizes.length)
  for(const [i,b64] of plates.entries()){
    const img=await loadImage(Buffer.from(b64,'base64'))
    assert.deepEqual([img.width,img.height],sizes[i])
  }
  await writeFile(join(dir,'index.html'),'Game')
  await atelier(dir,true)
  const server=await serve(0,dir)
  t.after(()=>server.close())
  const origin='http://127.0.0.1:'+server.address().port
  const served=await fetch(origin+'/atelier.html')
  assert.equal(served.status,200)
  const text=await served.text()
  assert.ok(text.includes('href="./index.html"')&&text.includes('<script src="./atelier.js"></script>'))
  assert.ok(!text.includes('<script>')&&plates.every(p=>text.includes(p)))
  assert.equal(await (await fetch(origin+'/')).text(),'Game')
  assert.ok(standalone.includes(await (await fetch(origin+'/atelier.js')).text()))
})

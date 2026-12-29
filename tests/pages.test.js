import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm,readFile,writeFile,mkdir} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pages} from '../tools/pages.mjs'

async function prepare(t){
  const dir=await mkdtemp(join(tmpdir(),'pelagic-pages-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const file=join(dir,'index.html')
  const source='<html><head></head><body><canvas id="ride"></canvas></body></html>'
  await writeFile(file,source)
  return {dir,file,source}
}
test('Public site keeps the WebGL canvas, static room notice and seven-frame gallery',async t=>{
  const {dir,file}=await prepare(t)
  await pages(dir)
  await pages(dir)
  const html=await readFile(file,'utf8')
  assert.equal(html.match(/name="pelagic-host" content="static"/g).length,1)
  assert.match(html,/id="ride"/)
  assert.doesNotMatch(html,/pelagic-geometry|sumida\/|renderer=threert/)
  assert.match(await readFile(join(dir,'atelier.html'),'utf8'),/id="garage"/)
  assert.match(await readFile(join(dir,'atelier.js'),'utf8'),/coil/)
})
test('A stale research pack cannot silently turn the WebGL site back into a second renderer',async t=>{
  const {dir,file,source}=await prepare(t)
  await writeFile(file,source.replace('</head>','<meta name="pelagic-geometry" content="sumida"></head>'))
  await assert.rejects(pages(dir),/clean build/)
  await writeFile(file,source)
  await mkdir(join(dir,'sumida'))
  await assert.rejects(pages(dir),/clean build/)
  assert.equal(await readFile(file,'utf8'),source)
})

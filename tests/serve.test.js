import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,mkdirSync,symlinkSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {request} from 'node:http'
import {serve} from '../tools/serve.js'

test('Loopback launch serves only the game and its credits under the intended host',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'pelagic-http-')),build=join(dir,'game')
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  mkdirSync(build)
  writeFileSync(join(dir,'outside.html'),'outside')
  writeFileSync(join(build,'index.html'),'riding')
  writeFileSync(join(build,'terms.txt'),'MIT')
  writeFileSync(join(build,'road.bin'),Buffer.alloc(273))
  writeFileSync(join(build,'keys.local'),'outside')
  if(process.platform!=='win32')symlinkSync(join(dir,'outside.html'),join(build,'link.html'))
  const server=await serve(0,build)
  t.after(()=>server.close())
  const {address,port}=server.address()
  assert.equal(address,'127.0.0.1')
  const get=(path,method='GET',headers={})=>new Promise((ok,fail)=>{
    const q=request({host:address,port,path,method,headers},res=>{
      const data=[]
      res.on('data',block=>data.push(block))
      res.on('end',()=>ok({status:res.statusCode,body:Buffer.concat(data),headers:res.headers}))
    })
    q.on('error',fail);q.end()
  })
  const index=await get('/?route=tour')
  assert.equal(index.status,200)
  assert.equal(index.body.toString(),'riding')
  assert.equal(index.headers['x-pelagic'],'1')
  assert.match(index.headers['permissions-policy'],/bluetooth=\(self\)/)
  assert.match((await get('/terms.txt')).headers['content-type'],/^text\/plain/)
  const bytes=await get('/road.bin','HEAD')
  assert.equal(bytes.status,200)
  assert.equal(bytes.headers['content-length'],'273')
  assert.equal(bytes.body.length,0)
  for(const path of ['/../outside.html','/..%2foutside.html','/link.html','/keys.local','/%x','/src/main.js']){
    assert.ok([403,404].includes((await get(path)).status))
  }
  assert.equal((await get('/','POST')).status,405)
  assert.equal((await get('/','GET',{Host:'other.test'})).status,403)
})

test('Tokyo geometry uses exact single byte ranges and permits the two WASM decoders only on packed pages',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'pelagic-tokyo-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  mkdirSync(join(dir,'sumida'))
  writeFileSync(join(dir,'index.html'),'tokyo')
  writeFileSync(join(dir,'sumida/renderer.js'),'')
  writeFileSync(join(dir,'sumida/tiles.bin'),'123456789')
  const server=await serve(0,dir)
  t.after(()=>server.close())
  const url='http://127.0.0.1:'+server.address().port+'/'
  const csp=(await fetch(url)).headers.get('content-security-policy')
  assert.match(csp,/script-src 'self' 'wasm-unsafe-eval'/)
  assert.doesNotMatch(csp,/'unsafe-eval'/)
  const get=range=>fetch(url+'sumida/tiles.bin',{headers:{Range:'bytes='+range}})
  for(const [request,start,end,expect] of [['0-0',0,0,'1'],['2-5',2,5,'3456'],['-3',6,8,'789'],
    ['6-',6,8,'789'],['5-11',5,8,'6789'],['-23',0,8,'123456789']]){
    const r=await get(request)
    assert.equal(r.status,206)
    assert.equal(r.headers.get('accept-ranges'),'bytes')
    assert.equal(r.headers.get('content-range'),'bytes '+start+'-'+end+'/9')
    assert.equal(+r.headers.get('content-length'),expect.length)
    assert.equal(await r.text(),expect)
  }
  for(const invalid of ['-','-0','10-','7-2','1-2,3-4','broken']){
    const r=await get(invalid)
    assert.equal(r.status,416)
    assert.equal(r.headers.get('content-range'),'bytes */9')
  }
})

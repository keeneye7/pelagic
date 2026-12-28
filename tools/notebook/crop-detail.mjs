#!/usr/bin/env node
// Extract actual RGB sample windows from the reserved test. The window is
// chosen from the reference alone, without looking at either contender.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

if(!process.argv[2])throw Error('Pass the directory with the 18 reserved PNG triplets')
const src=resolve(process.argv[2])
const folder=fileURLToPath(new URL('../../docs/qa/horizon/',import.meta.url))
const dest=join(folder,'detail')
const report=JSON.parse(readFileSync(join(folder,'flip-test-67.json')))
assert.equal(report.reservedSet,true)
assert.equal(report.checks.length,18)
const [width,height]=report.size,w=192,h=108
assert.deepEqual([width,height],[1920,1080])
const ff=(file,args)=>execFileSync('ffmpeg',['-nostdin','-v','error','-i',file,'-frames:v','1',...args],{maxBuffer:16<<20})
const raw=file=>ff(file,['-pix_fmt','rgb24','-f','rawvideo','pipe:1'])
const sha=b=>createHash('sha256').update(b).digest('hex')
function windowFromReference(file){
  const rgb=raw(file),stride=width+1
  const sat=new Float64Array(stride*(height+1))
  let best=-1,pos
  const lum=i=>.2126*rgb[i]+.7152*rgb[i+1]+.0722*rgb[i+2]
  for(let y=1;y<height;y++){
    let row=0
    for(let x=1;x<width;x++){
      const i=3*(x+y*width),a=lum(i)
      // Clipping the contribution of a single pixel favours complex
      // texture over one very bright outline. All units are sRGB codes.
      row+=Math.min(60,Math.abs(a-lum(i-3))+Math.abs(a-lum(i-3*width)))
      sat[(y+1)*stride+x+1]=row+sat[y*stride+x+1]
    }
  }
  for(let y=108;y+h<=height-108;y+=6)for(let x=192;x+w<=width-192;x+=6){
    const a=y*stride+x,b=a+h*stride
    const score=sat[b+w]-sat[b]-sat[a+w]+sat[a]
    if(score>best){pos={x,y,w,h};best=score}
  }
  return pos
}
mkdirSync(dest,{recursive:true})
const index=[]
for(const v of report.checks){
  assert.match(v.id,/^[0-9]{2}-[a-z]+$/)
  const name=k=>join(src,v.id+'-'+k+'.png')
  const box=windowFromReference(name('target'))
  const {x,y}=box,images={}
  for(const k of ['raw','resolved','target']){
    const source=name(k),f=join(dest,v.id+'-'+k+'.png')
    assert.equal(sha(readFileSync(source)),v.digest[k])
    const input=raw(source)
    assert.equal(input.length,width*height*3)
    ff(source,['-vf','format=rgb24,crop='+[w,h,x,y].join(':'),'-compression_level','9','-y',f])
    const output=raw(f)
    assert.equal(output.length,w*h*3)
    for(let j=0;j<h;j++){
      const p=3*((j+y)*width+x)
      assert.ok(input.subarray(p,p+3*w).equals(output.subarray(j*w*3,(j+1)*w*3)))
    }
    images[k]=sha(readFileSync(f))
  }
  const locator=join(dest,v.id+'-map.jpg')
  ff(name('target'),['-vf','scale=384:216:flags=lanczos','-q:v','3','-update','1','-y',locator])
  images.map=sha(readFileSync(locator))
  index.push({id:v.id,...box,source:v.digest,images})
}
writeFileSync(join(dest,'windows.json'),JSON.stringify(index,null,2)+'\n')
console.log(index.length+' views, '+3*index.length+' RGB windows verified against source pixels')

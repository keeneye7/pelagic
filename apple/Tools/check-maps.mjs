// Compare native RGBA samples with the actual WKWebView canvas upload on
// an iOS test simulator. Only a disposable simulator app copy is modified.
import {execFileSync} from 'node:child_process'
import {cpSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const [, ,id,source]=process.argv
assert.ok(id&&source,'Pass a test simulator and a Release-iphonesimulator Pelagic.app')
const app=resolve(source)
const data=join(app,'PelagicData')
const bundle=execFileSync('plutil',['-extract','CFBundleIdentifier','raw',join(app,'Info.plist')],{encoding:'utf8'}).trim()
assert.equal(execFileSync('plutil',['-extract','DTPlatformName','raw',join(app,'Info.plist')],{encoding:'utf8'}).trim(),'iphonesimulator')
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
execFileSync('clang++',['-std=c++17','-O2','-fobjc-arc','-framework','Foundation','-framework','CoreGraphics',
  '-framework','ImageIO','Tools/map-samples.mm','-o','Generated/map-samples'],{stdio:'inherit'})
const list=execFileSync('Generated/map-samples',[data],{encoding:'utf8',maxBuffer:4<<20}).trim().split('\n')
const maps=list.map(line=>{
  const [name,...numbers]=line.split(' ')
  return [name,...numbers.map(Number)]
})
assert.equal(maps.length,21)
async function compare(maps,run){
  const report=d=>webkit.messageHandlers.probe.postMessage({...d,validation:run})
  try{
    const canvas=document.createElement('canvas')
    const ctx=canvas.getContext('2d',{willReadFrequently:true})
    let worst=0,n=0,peak=0,largest=''
    const details=[]
    for(const [name,w,h,...samples] of maps){
      const img=new Image()
      img.src=name
      await img.decode()
      if(w!==img.naturalWidth||h!==img.naturalHeight)throw Error('Unexpected size '+name)
      let k=0,err=0,high=0
      for(const flip of [false,true]){
        canvas.width=w;canvas.height=h
        if(flip)ctx.setTransform(1,0,0,-1,0,h)
        ctx.drawImage(img,0,0,w,h)
        const pixels=ctx.getImageData(0,0,w,h).data
        for(let j=0;j<19;j++)for(let i=0;i<19;i++){
          const x=Math.floor(i*(w-1)/18),y=Math.floor(j*(h-1)/18)
          const idx=(y*w+x)*4
          for(let c=0;c<3;c++){
            const delta=Math.abs(samples[k++]-pixels[idx+c])
            err+=delta
            peak=Math.max(peak,delta);high=Math.max(high,delta)
          }
          if(samples[k++]!==255||pixels[idx+3]!==255)throw Error('Alpha '+name)
          n++
        }
      }
      if(k!==samples.length)throw Error('Sample count '+name)
      const mae=err/(19*19*2*3)
      details.push([name,Math.round(mae*100)/100,high])
      if(mae>worst){worst=mae;largest=name}
      canvas.width=canvas.height=1
      await new Promise(resolve=>requestAnimationFrame(resolve))
    }
    report({maps:{count:maps.length,n,worst,largest,peak,details}})
  }catch(e){report({mapError:String(e)})}
}

const tmp=mkdtempSync(join(tmpdir(),'pelagic-maps-'))
const fixture=join(tmp,'Pelagic.app')
const sim=(cmd,...args)=>execFileSync('xcrun',['simctl',cmd,id,...args],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()
const run=Date.now()
try{
  cpSync(app,fixture,{recursive:true})
  const script='('+compare.toString()+')('+JSON.stringify(maps)+','+run+')'
  writeFileSync(join(fixture,'PelagicData/index.html'),'<!doctype html><title>Map test</title><script>'+script+'</script>')
  sim('install',fixture)
  const path=join(sim('get_app_container',bundle,'data'),'Documents/browser.json')
  execFileSync('xcrun',['simctl','launch','--terminate-running-process',id,bundle,'--inspect'],{stdio:'ignore'})
  let result
  for(let i=0;i<180;i++){
    await new Promise(resolve=>setTimeout(resolve,250))
    try{ result=JSON.parse(readFileSync(path,'utf8')) }catch{continue}
    if(result.validation===run)break
  }
  assert.equal(result?.validation,run,'Timed out waiting for a map check')
  assert.ok(!result.mapError,result.mapError)
  if(result.maps.peak>0)console.log(result.maps.details.filter(d=>d[2]>0))
  console.log(maps.length,'JPEGs,',result.maps.n,'samples, maximum channel difference',result.maps.peak)
  assert.equal(result.maps.n,maps.length*19*19*2)
  assert.equal(result.maps.peak,0,'Native map differs from WebKit in '+result.maps.largest)
}finally{
  sim('install',app)
  rmSync(tmp,{recursive:true,force:true})
}

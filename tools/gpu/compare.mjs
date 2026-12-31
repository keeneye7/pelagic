// SPDX-License-Identifier: MIT
// Offline comparison of screen PNGs produced by cases.mjs. RGB values refer
// to 8-bit display channels after presentation, not linear scene radiance.
// A single directory compares its two passes. With two directories, retain
// both repeat controls and report the range of every independent pairing.
import {strict as assert} from 'node:assert'
import {createHash} from 'node:crypto'
import {readFile,writeFile} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {parseArgs} from 'node:util'
import {createCanvas,loadImage} from '@napi-rs/canvas'

const numericRange=a=>({min:Math.min(...a),max:Math.max(...a)})
const round=x=>Math.round(x*1e6)/1e6
const mean=a=>a.reduce((tot,value)=>tot+value,0)/a.length
function percentile(bins,count,q){
  const end=Math.ceil(q*count)
  for(let i=0,total=0;i<bins.length;i++)if((total+=bins[i])>=end)return i
  throw Error('Incomplete error histogram')
}

// Per-channel histogram and per-pixel maximum deliberately have different
// denominators. The centre window is a fixed region, not a subject mask.
export function difference(a,b,w,h){
  assert.ok(Number.isInteger(w)&&Number.isInteger(h)&&w>0&&h>0)
  const n=w*h
  assert.equal(a.length,n*4)
  assert.equal(b.length,n*4)
  const histogram=new Uint32Array(256)
  const regions=[[0,0,w,h],[w*.23,h*.17,w*.77,h*.97],[0,0,w,h*.33],[0,h*.67,w,h]]
    .map(row=>row.map(Math.floor))
  const sums=[0,0,0,0],signed=[0,0,0]
  let square=0,changed=0,four=0,sixteen=0,peak=0,at=null
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
    let total=0,maximum=0
    for(let c=0;c<3;c++){
      const signedDelta=b[i+c]-a[i+c]
      signed[c]+=signedDelta
      const d=Math.abs(signedDelta)
      histogram[d]++
      total+=d
      square+=d*d
      if(d>maximum)maximum=d
      if(d>peak){peak=d;at={x,y,channel:'RGB'[c]}}
    }
    if(maximum>0)changed++
    if(maximum>=4)four++
    if(maximum>=16)sixteen++
    sums[0]+=total
    if(x>=regions[1][0]&&x<regions[1][2]&&y>=regions[1][1]&&y<regions[1][3])sums[1]+=total
    if(y<regions[2][3])sums[2]+=total
    if(y>=regions[3][1])sums[3]+=total
  }
  const [mae,centre,top,bottom]=sums.map((s,i)=>{
    const [x,y,r,b]=regions[i]
    return round(s/Math.max(1,(r-x)*(b-y)*3))
  })
  return {mae,rmse:round(Math.sqrt(square/(n*3))),peak,at,
    p95:percentile(histogram,n*3,.95),p99:percentile(histogram,n*3,.99),
    signedRGB:signed.map(s=>round(s/n)),regionMAE:{centre,top,bottom},
    pixels:n,changed,atLeast4:four,atLeast16:sixteen}
}

export function mismatches(a,b){
  // Ignore only double-roundoff in serialized matrices. Screen size, MSAA,
  // simulation time, pilot, lighting and physical coordinates are included.
  const keys=new Set([...Object.keys(a),...Object.keys(b)])
  const equal=(x,y)=>typeof x==='number'&&typeof y==='number'?Math.abs(x-y)<=1e-8:
    Array.isArray(x)&&Array.isArray(y)?x.length===y.length&&x.every((v,i)=>equal(v,y[i])):
    JSON.stringify(x)===JSON.stringify(y)
  return [...keys].filter(k=>!equal(a[k],b[k]))
}
export async function load(dir){
  const m=JSON.parse(await readFile(join(dir,'manifest.json'),'utf8'))
  assert.equal(m.format,'pelagic-stills-1')
  assert.equal(m.status,'complete','Capture has not finished')
  assert.ok(m.renderer==='webgl2'?/SwiftShader/.test(m.browser.adapter):
    m.renderer==='webgpu'&&m.browser.adapter==='swiftshader','Expected the verified software renderer')
  assert.ok([1,2].includes(m.repeat)&&m.scenes.length>0)
  assert.equal(m.records.length,m.scenes.length*m.repeat)
  const {width:w,height:h}=m.settings
  const canvas=createCanvas(w,h),ctx=canvas.getContext('2d')
  const get=async id=>{
    const shots=[]
    for(let pass=1;pass<=m.repeat;pass++){
      const rec=m.records.find(r=>r.id===id&&r.pass===pass)
      assert.ok(/^[a-z0-9-]+$/.test(id)&&rec?.file===id+'-'+pass+'.png','Missing or invalid still '+id)
      const png=await readFile(join(dir,rec.file))
      assert.equal(createHash('sha256').update(png).digest('hex'),rec.sha256,rec.file+' checksum')
      const image=await loadImage(png)
      assert.equal(image.width,w,rec.file+' width')
      assert.equal(image.height,h,rec.file+' height')
      ctx.clearRect(0,0,w,h)
      ctx.drawImage(image,0,0)
      const data=ctx.getImageData(0,0,w,h).data
      let low=255,high=0,total=0
      for(let i=0;i<data.length;i+=4){
        const l=(54*data[i]+183*data[i+1]+19*data[i+2])/256
        low=Math.min(low,l);high=Math.max(high,l);total+=l
      }
      const luma={low:round(low),high:round(high),mean:round(total/(w*h))}
      shots.push({data,state:rec.state,luma,file:rec.file})
    }
    return shots
  }
  return {m,get}
}

export async function compare(ref,other,{only=[],maxMAE,maxPeak}={}){
  assert.ok(ref,'Provide a reference directory')
  const a=await load(ref)
  const b=other&&resolve(ref)!==resolve(other)?await load(other):null
  if(!b)assert.equal(a.m.repeat,2,'A single directory needs two independent captures')
  const {width:w,height:h}=a.m.settings
  const ids=m=>m.scenes.map(s=>s.id)
  const selected=only.length?only:ids(a.m)
  assert.equal(new Set(selected).size,selected.length,'Duplicate cases')
  if(b){
    assert.deepEqual({detail:'native',...b.m.settings},{detail:'native',...a.m.settings},'Different dimensions, quality, seed or draw count')
    if(!only.length)assert.deepEqual(ids(b.m),selected,'Different cases or order. Use --only to select IDs.')
  }
  const report={unit:'8-bit screen RGB, 0..255',reference:a.m.renderer,candidate:b?.m.renderer??a.m.renderer,
    browser:[a.m.browser.version,b?.m.browser.version??a.m.browser.version],
    self:!b,settings:a.m.settings,limits:{maxMAE,maxPeak},issues:[],cases:[]}
  const problems=report.issues
  const control=shots=>shots.length>1?difference(shots[0].data,shots[1].data,w,h):null
  for(const id of selected){
    const left=await a.get(id)
    const right=b?await b.get(id):[]
    if(b)assert.deepEqual(a.m.scenes.find(x=>x.id===id),b.m.scenes.find(x=>x.id===id),'Different inputs for '+id)
    const first=left[0].state
    for(const item of [...left,...right]){
      const fields=mismatches(first,item.state)
      if(fields.length)problems.push({id,file:item.file,reason:'state',fields})
      if(item.luma.high-item.luma.low<1)problems.push({id,file:item.file,reason:'blank'})
    }
    const referenceRepeat=control(left),candidateRepeat=control(right)
    const pairs=b?left.flatMap((x,i)=>right.map((y,j)=>({
      passes:[i+1,j+1],...difference(x.data,y.data,w,h)
    }))):[{passes:[1,2],...referenceRepeat}]
    const mae=numericRange(pairs.map(p=>p.mae)),peak=numericRange(pairs.map(p=>p.peak))
    if(mae.max>maxMAE)problems.push({id,reason:'mae',max:mae.max})
    if(peak.max>maxPeak)problems.push({id,reason:'peak',max:peak.max})
    const controls=[referenceRepeat,candidateRepeat].filter(Boolean)
    report.cases.push({id,mae,peak,referenceRepeat,candidateRepeat,pairs,
      referenceLuma:left.map(x=>x.luma),candidateLuma:right.map(x=>x.luma),
      excessMAE:b&&controls.length?round(mae.max-Math.max(...controls.map(x=>x.mae))):null})
  }
  const all=report.cases.flatMap(c=>c.pairs)
  report.summary={cases:report.cases.length,pairs:all.length,meanMAE:round(mean(all.map(c=>c.mae))),
    mae:numericRange(all.map(c=>c.mae)),peak:numericRange(all.map(c=>c.peak)),
    changed:numericRange(all.map(c=>c.changed)),identical:all.filter(c=>c.changed===0).length}
  return report
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const {positionals,values:v}=parseArgs({allowPositionals:true,options:{
    out:{type:'string'},'max-mae':{type:'string'},'max-peak':{type:'string'},only:{type:'string'},help:{type:'boolean'}
  }})
  if(v.help)console.log('node tools/gpu/compare.mjs REF [OTHER] [--out report.json] [--only id,id] [--max-mae N] [--max-peak N]')
  else{
    assert.ok(positionals.length===1||positionals.length===2,'Expected REF [OTHER]')
    const threshold=s=>{
      if(s==null)return
      const n=Number(s)
      assert.ok(Number.isFinite(n)&&n>=0&&n<=255,'Expected an RGB error in 0..255')
      return n
    }
    const report=await compare(positionals[0],positionals[1],{only:v.only?.split(','),
      maxMAE:threshold(v['max-mae']),maxPeak:threshold(v['max-peak'])})
    if(v.out)await writeFile(v.out,JSON.stringify(report,null,2)+'\n',{flag:'wx'})
    console.table(report.cases.map(({id,mae,peak,pairs,referenceRepeat,candidateRepeat})=>({
      id,maeMin:mae.min,maeMax:mae.max,peak:peak.max,p99:Math.max(...pairs.map(p=>p.p99)),
      changed:Math.max(...pairs.map(p=>p.changed)),refMAE:referenceRepeat?.mae,testMAE:candidateRepeat?.mae
    })))
    console.log(JSON.stringify(report.summary))
    if(report.issues.length){console.error(report.issues);process.exitCode=1}
  }
}

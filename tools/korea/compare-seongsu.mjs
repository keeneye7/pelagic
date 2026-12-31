// SPDX-License-Identifier: MIT
// Two strips kept clear of the speedometer in both versions. Reduce a
// locally supplied POV reference to aggregate measurements only, without
// downloading, writing or embedding any third-party images.
import {strict as a} from 'node:assert'
import {readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {createCanvas,loadImage} from '@napi-rs/canvas'

const [source,before,after,destination]=process.argv.slice(2)
a.ok(destination&&destination.endsWith('.json'),
  'Usage: node tools/korea/compare-seongsu.mjs PRIVATE_LOCAL_STILLS OLD_GAME CURRENT_GAME METRICS.json')
const load=async dir=>JSON.parse(await readFile(join(dir,'passage.json'),'utf8'))
const base=await load(before),now=await load(after)
a.equal(base.station,now.station)
a.equal(base.route,now.route)
a.deepEqual(base.settings,now.settings)
a.deepEqual(base.anchors,now.anchors)
a.equal(base.rows.length,base.anchors?21:36)
a.equal(base.rows.length,now.rows.length)
const round=x=>+x.toFixed(3)
const avg=values=>round(values.reduce((s,v)=>s+v,0)/values.length)
const median=values=>{
  values.sort((a,b)=>a-b)
  const half=values.length>>1
  return round((values[half]+values[(values.length-1)>>1])*.5)
}
// Fractions of frame, not a road segmentation. The old cockpit has its
// bike computer higher. Avoid the right corner of the source and subtitle
// area. Keep every station with a direct observation, even occluded ones.
const roi=[[.391,.612,.459,.731],[.541,.612,.609,.731]]
const upper=[.02,.02,.799,.392]
async function probe(path){
  const image=await loadImage(path)
  const {width:w,height:h}=image
  a.equal(w*9,h*16)
  const c=createCanvas(w,h).getContext('2d')
  c.drawImage(image,0,0)
  const pixels=c.getImageData(0,0,w,h).data
  function samples([left,top,right,bottom],f){
    for(let y=Math.ceil(h*top);y<h*bottom;y++)for(let x=Math.ceil(w*left);x<w*right;x++){
      const p=(w*y+x)*4
      const r=pixels[p],g=pixels[p+1],b=pixels[p+2]
      f(r*.2126+g*.7152+b*.0722,b-r)
    }
  }
  const values=[],tint=[],sky=[]
  for(const strip of roi)samples(strip,(y,br)=>{values.push(y);tint.push(br)})
  samples(upper,y=>sky.push(y))
  return {road:median(values),blueMinusRed:median(tint),upper:avg(sky)}
}
// Table keeps the first 19 cockpit stations in route order. The seven
// alternate brackets from the visual guide never affect the summary.
// West lies between observations and is not assigned an interpolated value.
const ids=['forest','inlet','willow','lift','plate','limit','shadow','pier',
  'workout','crosswalk','out','bank','posts','ramp','fork','turn','rail','slow']
const rows=[]
for(const id of base.anchors?base.rows.map(r=>r.id):ids){
  const o=base.rows.find(r=>r.id===id),n=now.rows.find(r=>r.id===id)
  a.equal(o.view,4);a.equal(n.view,4)
  for(const k of ['d','seconds'])a.equal(o[k],n[k])
  for(const k of ['rpm','watts','s','time','speed','lane'])a.deepEqual(o.state[k],n.state[k])
  rows.push({id,d:n.d,seconds:n.seconds,
    reference:await probe(join(source,n.seconds+'.jpg')),
    before:await probe(join(before,id+'.png')),
    after:await probe(join(after,id+'.png'))})
}
const result={
  source:'https://www.youtube.com/watch?v=H-yIy8rNl0s',
  method:rows.length+' broad landmark brackets, not time synchronisation, GPS or spatial registration. One frame per observation. Traffic and painted markings remain. No image is stored here.',
  anchors:base.anchors,
  units:'Display RGB8. Median Y709 and median blue minus red across two near-road strips. Average Y709 in the upper window. MAE across viewpoints with equal weights. No semantics, lens or exposure calibration.',
  rectangles:{roi,upper},station:now.station,route:now.route,
  summary:{},rows
}
for(const key of ['road','blueMinusRed','upper']){
  const err=(r,s)=>Math.abs(r[s][key]-r.reference[key])
  result.summary[key]={
    beforeMAE:avg(rows.map(r=>err(r,'before'))),
    afterMAE:avg(rows.map(r=>err(r,'after'))),
    closer:rows.filter(r=>err(r,'before')>err(r,'after')).length,
    farther:rows.filter(r=>err(r,'before')<err(r,'after')).map(r=>r.id)
  }
}
await writeFile(destination,JSON.stringify(result,null,2)+'\n')
console.table(result.summary)
console.table(rows.map(r=>[r.id,r.d,...['reference','before','after'].map(k=>Math.round(r[k].road))]))

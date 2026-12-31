// SPDX-License-Identifier: MIT
// Prepare gallery pairs and a small public-source ledger without copying
// a single frame from the reference video or a local filesystem path.
import {strict as a} from 'node:assert'
import {readFile,copyFile,mkdir,writeFile} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {createHash} from 'node:crypto'

const args=process.argv.slice(2)
a.equal(args.length,5,'Use review-seongsu.mjs BASE GL THROUGH WEBGPU_HIGH NEW_DIR')
const [baseline,gl,through,fine,output]=args.map(p=>resolve(p))
const input=[baseline,gl,through,fine]
const names=['before','after','through','fine']
const gallery=['willow','lift','plate','pier','workout','crest','approach','under','side','water']
const tables=await Promise.all(input.map(async dir=>JSON.parse(await readFile(join(dir,'passage.json'),'utf8'))))
const target=tables[1]
const gh='fff8fbc169ddae343547ab3e3673803b4e2e6999'
const report={
  base:gh,settings:target.settings,
  method:'Cold pose at each station, two zero-delta draws. Same route, view, input, simulated speed and time in the paired images. The camera, sunlight and scenery were revised together. No FPS measurement.',
  units:'Offset and road station in metres. Luma is mean encoded Y709, 0 to 255. Road region is 32–68% of width and 52.2–65.3% of height in cockpit views. No semantic mask.',
  comparison:'YouTube links suggest visual landmarks, not GPS, camera calibration or video alignment. Only the game supplies image data.',
  captures:{},gallery,views:[]
}
a.equal(target.route,'kr-river-01')
a.equal(target.station,7614.6)
a.equal(target.rows.length,36)
a.equal(new Set(target.rows.map(x=>x.id)).size,target.rows.length)
for(const [n,t] of tables.entries()){
  a.deepEqual(t.settings,{...target.settings,detail:n===3?'enhanced':'native'})
  a.equal(t.route,n===2?'kr-cross-03':'kr-river-01')
  a.equal(t.station,n===2?13501.68:7614.6)
  a.match(t.info.adapter,/swiftshader/i)
  a.equal(t.software,n===3?'SwiftShader WebGPU':'SwiftShader WebGL 2')
  a.equal(t.rows.length,target.rows.length)
  report.captures[names[n]]={station:t.station,route:t.route,software:t.software,
    version:t.info.version,cache:t.cache,warnings:t.warnings}
}
await mkdir(output,{recursive:true})
const digest=b=>createHash('sha256').update(b).digest('hex')
for(const {id,d,view,seconds,state} of target.rows){
  const out={id,d,view,station:state.s,t:state.time}
  if(seconds>0){
    out.seconds=seconds
    out.reference='https://www.youtube.com/watch?v=H-yIy8rNl0s&t='+Math.floor(seconds)+'s'
  }
  for(const [n,t] of tables.entries()){
    const row=t.rows.find(o=>o.id===id)
    const key=names[n],r=row.state
    for(const [expected,actual] of [[d,row.d],[view,row.view],[seconds,row.seconds],[t.station+d,r.s],
      [t.route,r.route],[180,r.watts],[84,r.rpm],[6.5,r.speed],[state.time,r.time],[state.crank,r.crank],
      [state.wheel,r.wheel],[state.pilot,r.pilot],[state.pixels,r.pixels],[state.lane,r.lane]])
      a.deepEqual(actual,expected,key+' '+id+' input mismatch')
    if(n===3)for(const k of ['camera','rider','projection','sun','road','position','light','ambient'])
      a.deepEqual(r[k],state[k],id+' different '+k)
    a.deepEqual(r.buffer,n===3?[1200,675]:[960,540])
    const f=join(input[n],id+'.png'),img=await readFile(f)
    a.equal(img.readUInt32BE(16),960)
    a.equal(img.readUInt32BE(20),540)
    const {luma,black,white}=row.frame
    out[key]={sha256:digest(img),frame:luma,black,white,road:row.road?.luma,shade:+row.walk.shade.toFixed(5)}
    if(n<2&&gallery.includes(id))await copyFile(f,join(output,key+'-'+id+'.png'))
  }
  if(gallery.includes(id))a.notEqual(out.before.sha256,out.after.sha256)
  report.views.push(out)
}
report.views.sort((a,b)=>b.view-a.view||a.d-b.d)
await writeFile(join(output,'passage.json'),JSON.stringify(report,null,2)+'\n')
console.log('Checks',report.views.length*4,'pairs',gallery.length,'reference points',report.views.filter(x=>x.seconds).length)

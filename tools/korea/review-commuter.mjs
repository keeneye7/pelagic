// SPDX-License-Identifier: MIT
// Compare the same simulated instant and lens in two --landmarks surveys.
// We publish game images and links to the POV only, never the reference.
import {strict as a} from 'node:assert'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'

const [prior,now,out,option]=process.argv.slice(2)
if(option!==undefined&&option!=='--avenue')throw Error('Unknown option '+option)
const avenue=option==='--avenue'
if(!prior||!now||!out)throw Error('Expected <previous survey> <current survey> <output directory>')
const [first,last]=await Promise.all([prior,now].map(async dir=>
  JSON.parse(await readFile(join(dir,'passage.json'),'utf8'))))
const {software,settings,route,station,anchors}=last
a.deepEqual(anchors,[[4009,14],[4049,316.5]])
for(const k of ['software','settings','route','station','anchors'])a.deepEqual(first[k],last[k],k)
a.equal(software,'SwiftShader WebGL 2')
a.equal(route,'kr-river-01')
a.equal(station,7614.60)
const shots=[]
const files=new Map()
const survey=avenue?[['forest',3983,-182.625]]:[['pier',4005,-16.25],['out',4009,14]]
for(const [id,seconds,d] of survey){
  const [p,q]=[first,last].map(doc=>doc.rows.find(o=>o.id===id))
  for(const row of [p,q]){
    a.equal(row.seconds,seconds)
    a.equal(row.d,d)
    a.equal(row.view,4)
    a.equal(row.state.s,station+d)
    a.deepEqual(row.state.pilot,{role:'road',id:-1})
    a.deepEqual(row.state.pixels,[settings.width,settings.height])
  }
  // Materials, clothes, scenery and the commuter's own clock-to-distance
  // function changed. The player's motion, camera and draw settings match.
  for(const k of ['route','s','lane','view','position','road','time','ticks','clock','speed','watts','rpm',
    'crank','wheel','sky','cast','pilot','rider','camera','projection','fov','near','far','level','reduced',
    'pixels','buffer','samples','shadow','film']){
    a.ok(Object.hasOwn(q.state,k))
    a.deepEqual(p.state[k],q.state[k],id+' '+k)
  }
  const {s,time,watts,rpm,speed,lane,camera,projection}=q.state
  const images={}
  for(const [label,root] of Object.entries({prior,now})){
    const file=avenue?(label==='prior'?'forest-road-before':'forest-road-now'):label+'-commute-'+id
    const buf=await readFile(join(root,id+'.png'))
    a.equal(buf.readUInt32BE(0),0x89504e47)
    a.deepEqual([buf.readUInt32BE(16),buf.readUInt32BE(20)],[settings.width,settings.height])
    images[label]={file,sha256:createHash('sha256').update(buf).digest('hex')}
    files.set(file+'.png',buf)
  }
  a.notEqual(images.prior.sha256,images.now.sha256)
  shots.push({id,d,s,time,watts,rpm,speed,lane,camera,projection,images,
    reference:'https://www.youtube.com/watch?v=H-yIy8rNl0s&t='+seconds+'s'})
}
await mkdir(out,{recursive:true})
for(const [file,buf] of files)await writeFile(join(out,file),buf)
await writeFile(join(out,avenue?'avenue.json':'commute.json'),JSON.stringify({software,settings,route,station,anchors,shots},null,2)+'\n')
console.log(shots.map(o=>[o.id,o.s,o.time]))

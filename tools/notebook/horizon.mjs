#!/usr/bin/env node
// Build a bilingual, self-contained visual log. The large movie, the
// offline game and optional archives stay as siblings of the generated file.
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {parseArgs} from 'node:util'
import {dirname,resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {AtlasRoute,places} from '../../src/atlas/route.js'
import {locationTitle} from '../../src/atlas/titles.js'
import {films,filmStart} from '../../src/atlas/films.js'

const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..')
const {values}=parseArgs({options:{
  out:{type:'string',default:'recordings/Horizon.html'},
  film:{type:'string'},help:{type:'boolean'}
}})
if(values.help){
  console.log('node tools/notebook/horizon.mjs --film path/to/Pelagic-Horizon-1080p60.mp4 --out folder/Horizon.html')
  process.exit()
}
const dest=resolve(values.out),media=resolve(values.film||resolve(dirname(dest),'Pelagic-Horizon-1080p60.mp4'))
if(!existsSync(media))throw Error('Supply the chaptered 120 second film with --film. See docs/VERIFY-HORIZON.md.')
const read=p=>readFileSync(resolve(root,p))
const str=p=>read(p).toString('utf8')
const json=p=>JSON.parse(str(p))
const encode=(type,b)=>'data:'+type+';base64,'+b.toString('base64')
const jpeg=p=>encode('image/jpeg',read(p))
const font=p=>encode('font/woff2',read('node_modules/@fontsource'+p+'.woff2'))
const plateNames=json('tools/notebook/plates.json')
const plates=plateNames.map(p=>({...p,before:jpeg('docs/plates/'+p.id+'-before.jpg'),after:jpeg('docs/plates/'+p.id+'-after.jpg')}))
const info=JSON.parse(execFileSync('ffprobe',['-v','error','-show_chapters','-show_streams','-of','json',media]))
const stream=info.streams.find(x=>x.codec_type==='video')
assert.equal(+stream.nb_frames,7200)
assert.equal(+stream.duration,120)
assert.equal(info.chapters.length,25)
function frame(t,width,q){
  const buf=execFileSync('ffmpeg',['-nostdin','-loglevel','error','-ss',t.toFixed(4),'-threads','4','-i',media,
    '-map','0:v:0','-frames:v','1','-vf','scale='+width+':-2:flags=lanczos','-q:v',String(q),
    '-c:v','mjpeg','-f','image2pipe','pipe:1'],{maxBuffer:12<<20})
  assert.equal(buf.readUInt16BE(0),0xffd8)
  return encode('image/jpeg',buf)
}
const round=n=>Math.round(n*10)/10
let time=0,count=0
const courses=Object.entries(films).map(([id,film])=>{
  const route=new AtlasRoute(json('public/atlas/'+id+'.json'))
  const {length,loop}=route
  const point=s=>{
    const p=route.sample(s,true,true)
    return [round(s),round(p.x),round(-p.z),round(p.altitude),round(p.grade),p.ch]
  }
  const path=Array.from({length:501},(_,i)=>point(length*i/500))
  const chapters=film.shots.map((take,i)=>{
    const query=new URLSearchParams({route:id,scene:i+1})
    assert.equal(filmStart(query).s,take.s)
    const title=[...film.titles[i]].reverse(),start=time
    const chapter=info.chapters[count++]
    assert.equal(+chapter.start_time,start)
    assert.ok(chapter.tags.title.includes(title[1])||chapter.tags.title.includes(title[0]))
    time+=take.seconds
    assert.equal(+chapter.end_time,time)
    const image=frame(start+.43*take.seconds,1440,3)
    return {title,point:point(take.s),start,end:time,image}
  })
  const stops=places[id].stops.map((s,i)=>[s,locationTitle(id,i,false),locationTitle(id,i,true)])
  console.log(id,length,stops.length,chapters.length)
  return {id,stops,chapters,loop,length,path}
})
assert.equal(time,120)
assert.equal(courses.reduce((s,c)=>s+c.length,0),49329)
assert.equal(courses.reduce((s,c)=>s+c.stops.length,0),41)
// The source ledger stores one strictly quoted record per line. Keep
// the translations keyed by topic so a reordered row cannot mislabel a link.
const en=json('tools/notebook/reading.json')
const entries=str('docs/horizon-sources.csv').trimEnd().split(/\r?\n/)
assert.equal(entries.shift(),'topic,source,evidence,time,observed,experiment,result,primary')
const references=entries.map(line=>{
  const fields=Array.from(line.matchAll(/"((?:[^"]|"")*)"/g),m=>m[1].replaceAll('""','"'))
  assert.equal(fields.length,8)
  assert.equal(line,fields.map(s=>'"'+s.replaceAll('"','""')+'"').join(','))
  const [key,url,kind,,,action,result,primary]=fields
  assert.ok(Object.hasOwn(en,key),key)
  const [title,note]=en[key]
  const links=[url,primary].filter(Boolean)
  for(const href of links){
    const addr=new URL(href)
    assert.ok(addr.protocol==='https:'&&!addr.username&&!addr.password)
  }
  assert.ok(['author','seen','docs'].includes(kind))
  return {title:[title,key],note:[note,action+' '+result],kind,links}
})
assert.equal(new Set(references.map(r=>r.title[1])).size,Object.keys(en).length)
assert.equal(references.length,Object.keys(en).length)
// Include lossless native-pixel triplets with the reports they came from.
const detailPath='docs/qa/horizon/detail/'
const reports=[67,38].map(n=>json('docs/qa/horizon/flip-test-'+n+'.json'))
const detail=json(detailPath+'windows.json').map((p,i)=>{
  assert.match(p.id,/^[0-9]{2}-[a-z]+$/)
  const {route,s}=reports[0].checks[i]
  const errors=reports.map(r=>{
    const v=r.checks[i]
    assert.ok(r.reservedSet&&p.id===v.id)
    assert.deepEqual(v.digest,p.source)
    return [v.raw.mean,v.resolved.mean]
  })
  const images=['map','raw','resolved','target'].map(k=>{
    const isMap=k==='map',ext=isMap?'jpg':'png'
    const b=read(detailPath+p.id+'-'+k+'.'+ext)
    assert.equal(createHash('sha256').update(b).digest('hex'),p.images[k])
    return encode('image/'+(isMap?'jpeg':'png'),b)
  })
  assert.ok(p.x>=0&&p.y>=0&&p.x+p.w<=1920&&p.y+p.h<=1080&&p.w===192&&p.h===108)
  return {id:p.id,route,s,images,errors,x:p.x,y:p.y}
})
assert.equal(detail.length,18)
const notes={courses,plates,references,detail,cover:frame(118.2,1920,2),version:json('package.json').version,
  light:json('docs/relight-atlas.json').test,
  motion:json('docs/qa/horizon/movement.json').score,
  live:json('docs/qa/horizon/live.json').checks,
  full:json('docs/qa/horizon/full.json').score,
  credits:['pelagic','space-grotesk','fontsource-space','barlow'].map(f=>str('public/licenses/'+f+'.txt')).join('\n\n')}
const vars={
  SCRIPT:str('tools/notebook/horizon-ui.js'),
  STYLE:str('tools/notebook/horizon.css'),
  SPACE:font('-variable/space-grotesk/files/space-grotesk-latin-wght-normal'),
  BARLOW:font('/barlow-condensed/files/barlow-condensed-latin-800-italic'),
  LOGO:encode('image/svg+xml',read('public/logo.svg')),
  DATA:JSON.stringify(notes).replaceAll('<','\\u003c')
}
const page=str('tools/notebook/horizon.template').replace(/\{\{([A-Z]+)\}\}/g,(_,k)=>{
  assert.ok(Object.hasOwn(vars,k),k)
  return vars[k]
})
mkdirSync(dirname(dest),{recursive:true})
writeFileSync(dest,page)
console.log('Notebook',dest,(Buffer.byteLength(page)/1048576).toFixed(1),'MiB')

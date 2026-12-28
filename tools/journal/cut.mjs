// Chaptered distribution cuts and optional scene labels, all taken from
// the exact same native-resolution frame capture. Requires FFmpeg + x264.
import {execFileSync,spawnSync} from 'node:child_process'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {tour as classic,titles as classicTitles} from '../../src/takes.js'
import {atlasFilm,films} from '../../src/atlas/films.js'
import assert from 'node:assert/strict'

const [src,folder,variant]=process.argv.slice(2)
const horizon=process.argv.includes('--atlas')
const routes={nyc:['뉴욕','New York'],seoul:['서울','Seoul'],tokyo:['도쿄','Tokyo'],zion:['자이언','Zion'],yosemite:['요세미티','Yosemite']}
const tour=horizon?atlasFilm:classic
const titles=horizon?Object.entries(films).flatMap(([id,film])=>film.titles.map(row=>
  row.map((title,i)=>routes[id][i]+' · '+title))):classicTitles
const duration=tour.reduce((sum,take)=>sum+take.seconds,0)
const presets={
  '1080p60':['Pelagic-1.0-1080p60.mp4',1920,60,18.75,32000,'fast'],
  '4K60':['Pelagic-1.0-4K60.mp4',3840,60],
  web:['ride.mp4',1280,30,22.8,4650,'medium']
}
if(!src||!folder||!Object.hasOwn(presets,variant))throw Error('node tools/journal/cut.mjs CAPTURE OUTPUT_DIR 1080p60|4K60|web [--atlas]')
const [legacy,width,fps,crf,peak,quality]=presets[variant]
const name=horizon?'Pelagic-Horizon-'+variant+'.mp4':legacy
assert.equal(duration,120)
assert.equal(titles.length,tour.length)
function read(file){
  return JSON.parse(execFileSync('ffprobe',['-v','error','-of','json','-show_streams','-show_chapters',file]))
}
function check(file,w,hz,chapters){
  const info=read(file)
  const video=info.streams.find(t=>t.codec_type==='video')
  const audio=info.streams.find(t=>t.codec_type==='audio')
  assert.equal(video.width,w)
  assert.equal(video.height,w*9/16)
  assert.equal(Number(video.nb_frames),duration*hz)
  assert.equal(video.avg_frame_rate,hz+'/1')
  assert.equal(Number(video.duration),duration)
  assert.equal(audio.channels,2)
  assert.equal(audio.sample_rate,'48000')
  assert.ok(Math.abs(Number(audio.duration)-duration)<.024)
  if(chapters)assert.equal(info.chapters.length,tour.length)
}
check(src,3840,60,false)
mkdirSync(folder,{recursive:true})
const meta=resolve(folder,'chapters-'+variant+'.txt')
const list=horizon?[';FFMETADATA1','title=Pelagic Horizon · Five rides',
  'comment=25 in-game scenes · Step capture · Original ride sound · Adapted city, road and river geometry, terrain, buildings and vegetation',
  'copyright=Pelagic contributors · NYC Open Data · © OpenStreetMap contributors via Overture Maps Foundation ODbL 1.0 https://www.openstreetmap.org/copyright · © respective local public bodies, MLIT Project PLATEAU FY2025 · Utah roads © UGRC SGID · CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ · USGS 3DEP and NHD · USDA FSA NAIP · NPS · SRTM USGS'
]:[';FFMETADATA1','title=Pelagic 1.0 · An endless cycling adventure','comment=In-game capture · 19 scenes · Original ride sound','copyright=Pelagic contributors · Derived from © swisstopo. USGS 3DEP. Contains modified Copernicus Sentinel data 2021, 2023, 2025.']
const labels=[['WEBVTT',''],['WEBVTT','']]
function stamp(t){return new Date(1000*t).toISOString().slice(11,23)}
let t=0
const times=[]
tour.forEach((clip,i)=>{
  const end=t+clip.seconds
  list.push('[CHAPTER]','TIMEBASE=1/1000','START='+t*1000,'END='+end*1000,'title='+titles[i][1])
  for(let k=0;k<2;k++)labels[k].push(stamp(t)+' --> '+stamp(end),titles[i][k],'')
  times.push(t)
  t=end
})
writeFileSync(meta,list.join('\n')+'\n')
if(horizon?variant==='4K60':variant==='web')for(const [i,code] of ['ko','en'].entries())writeFileSync(resolve(folder,(horizon?'Pelagic-Horizon.':'')+code+'.vtt'),labels[i].join('\n').trimEnd()+'\n')
const dest=resolve(folder,name)
const filters=[]
// Derive constant gain from the game mix so wind, water and tyres keep
// their relative levels. Leave AAC peak headroom and never boost silence.
function level(path){
  const output=spawnSync('ffmpeg',['-hide_banner','-nostdin','-nostats','-i',path,
    '-map','0:a:0','-af','loudnorm=I=-19.5:LRA=8:TP=-2.3:print_format=json','-f','null','-'],
    {encoding:'utf8',stdio:['ignore','pipe','pipe']})
  assert.equal(output.status,0)
  const stats=JSON.parse(output.stderr.match(/\{[^{}]*"input_i"[^{}]*\}/)?.[0]||'{}')
  const value=Math.floor(10*Math.min(-19.5-Number(stats.input_i),-2.3-Number(stats.input_tp)))/10
  assert.ok(Number.isFinite(value)&&value<30,'Missing or silent audio')
  console.log('Measured input',stats.input_i,'LUFS,',stats.input_tp,'dBTP. Applying',value,'dB')
  return value
}
const gain=horizon?level(resolve(src)):7.5
if(fps!==60)filters.push('fps='+fps)
if(width!==3840)filters.push('scale='+width+':-2:flags=lanczos')
execFileSync('ffmpeg',[
  '-nostdin','-n','-loglevel','error','-i',resolve(src),'-f','ffmetadata','-i',meta,
  '-map','0:v:0','-map','0:a:0','-map_metadata','1','-map_chapters','1',
  ...(filters.length?['-vf',filters.join(',')]:[]),
  ...(variant==='4K60'?['-c:v','copy']:['-c:v','libx264','-threads','10','-crf',String(crf),'-preset',quality,'-pix_fmt','yuv420p',
  '-maxrate',peak+'k','-bufsize',2*peak+'k','-g',String(fps*2),'-force_key_frames',times.join(',')]),
  '-af','volume='+gain+'dB','-c:a','aac','-b:a','256k','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
  '-movflags','+faststart',dest
],{stdio:'inherit'})
check(dest,width,fps,true)
console.log('Verified',name,width,fps,tour.length,'scenes',duration*fps,'frames')

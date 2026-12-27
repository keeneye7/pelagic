// Chaptered distribution cuts and optional scene labels, all taken from
// the exact same native-resolution frame capture. Requires FFmpeg + x264.
import {execFileSync} from 'node:child_process'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {tour,titles,duration} from '../../src/takes.js'
import assert from 'node:assert/strict'

const [src,folder,variant]=process.argv.slice(2)
const presets={
  '1080p60':['Pelagic-1.0-1080p60.mp4',1920,60,18.75,32000,'fast'],
  '4K60':['Pelagic-1.0-4K60.mp4',3840,60],
  web:['ride.mp4',1280,30,22.8,4650,'medium']
}
if(!src||!folder||!Object.hasOwn(presets,variant))throw Error('node tools/journal/cut.mjs CAPTURE OUTPUT_DIR 1080p60|4K60|web')
const [name,width,fps,crf,peak,quality]=presets[variant]
assert.equal(duration,120)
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
const list=[';FFMETADATA1','title=Pelagic 1.0 · An endless cycling adventure','comment=In-game capture · 19 scenes · Original ride sound','copyright=Pelagic contributors · Derived from © swisstopo. USGS 3DEP. Contains modified Copernicus Sentinel data 2021, 2023, 2025.']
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
if(variant==='web')for(const [i,code] of ['ko','en'].entries())writeFileSync(resolve(folder,code+'.vtt'),labels[i].join('\n').trimEnd()+'\n')
const dest=resolve(folder,name)
const filters=[]
if(fps!==60)filters.push('fps='+fps)
if(width!==3840)filters.push('scale='+width+':-2:flags=lanczos')
execFileSync('ffmpeg',[
  '-nostdin','-n','-loglevel','error','-i',resolve(src),'-f','ffmetadata','-i',meta,
  '-map','0:v:0','-map','0:a:0','-map_metadata','1','-map_chapters','1',
  ...(filters.length?['-vf',filters.join(',')]:[]),
  ...(variant==='4K60'?['-c:v','copy']:['-c:v','libx264','-threads','10','-crf',String(crf),'-preset',quality,'-pix_fmt','yuv420p',
  '-maxrate',peak+'k','-bufsize',2*peak+'k','-g',String(fps*2),'-force_key_frames',times.join(',')]),
  // The capture measures -27.3 LUFS and -10.3 dBTP. Constant gain
  // preserves the level changes on each surface and through the cuts.
  '-af','volume=7.5dB','-c:a','aac','-b:a','256k','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
  '-movflags','+faststart',dest
],{stdio:'inherit'})
check(dest,width,fps,true)
console.log('Verified',name,width,fps,tour.length,'scenes',duration*fps,'frames')

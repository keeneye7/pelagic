#!/usr/bin/env node
// Local development builds only. No network media, browser profile export,
// microphone, Bluetooth connection or production debug API is involved.
import {execFileSync,execFile,spawn} from 'node:child_process'
import {atlasFilm} from '../src/atlas/films.js'
import {riderFilm,projection} from './rider/film.mjs'
import {receiveFrames} from './frames.mjs'
import {homedir} from 'node:os'
import {resolve} from 'node:path'
import {existsSync,mkdirSync,writeFileSync,renameSync,appendFileSync,unlinkSync} from 'node:fs'
import {once} from 'node:events'
import {parseArgs,promisify} from 'node:util'
import {pass,water,flight,powder,coast,tide,surf,orbit,tour,shot} from '../src/takes.js'

const {values:args}=parseArgs({options:{
  port:{type:'string',default:'5173'},fps:{type:'string',default:'60'},width:{type:'string',default:'1920'},
  shot:{type:'string',default:'tour'},audio:{type:'boolean'},out:{type:'string',default:'replay'},help:{type:'boolean'}
}})
if(args.help){
  console.log('node tools/replay.mjs --port 5173 --shot tour --width 1920 --fps 60 --audio --out NEW_DIRECTORY')
  console.log('Shots: tour, rider, rider-proof, atlas, atlas-sweep, pass, one-pass, water, flight, powder, coast, still-water, surf, orbit, compare, sweep, smoke. See the shot list in this file.')
  process.exit()
}
const fps=Number(args.fps),width=Number(args.width),height=width*9/16,port=Number(args.port)
if(![24,30,60].includes(fps)||!Number.isInteger(width/32)||width<640||width>3840||!Number.isInteger(port)||port<1||port>65535)throw Error('Use 24/30/60 fps and 640..3840 pixels in steps of 32')
const base='http://127.0.0.1:'+port+'/'
const destination=resolve(args.out)
const cli=process.env.NABITAB_BIN||resolve(homedir(),'.nabitab','nabitab')
const space='pelagic-film-'+process.pid
function command(...params){
  return execFileSync(cli,['--space',space,...params],{maxBuffer:16<<20,timeout:30000,encoding:'utf8'}).trim()
}
const ev=expr=>command('eval',expr)
const shots=({tour,rider:riderFilm,'rider-proof':riderFilm.map(c=>({...c,seconds:.5})),atlas:atlasFilm,'atlas-sweep':atlasFilm.map(s=>({...s,seconds:1})),pass,water,flight,'one-pass':[shot('bernard',460,1,48,19,121,2.83)],powder:[powder],coast:[coast],'still-water':[tide],surf:[surf],orbit:[orbit],compare:[tide,surf],
  sweep:tour.map(s=>({...s,seconds:1.5})),smoke:[{...tide,seconds:.5},{...powder,seconds:.5}]})[args.shot]
if(!Array.isArray(shots))throw Error('Unknown shot')
if(args.audio&&shots.some(clip=>clip.view))throw Error('The rider studio film is silent. Omit --audio.')
if(existsSync(destination))throw Error('Choose a new output directory')
if(!existsSync(cli))throw Error('Nabitab CLI not found, set NABITAB_BIN')
execFileSync('ffmpeg',['-version'])
const response=await fetch(base,{redirect:'error'})
if(!response.ok||!(await response.text()).includes('/src/main.js'))throw Error('Start Pelagic with npm run dev on this port')
mkdirSync(destination,{recursive:true})
const temp=resolve(destination,'rendering.mp4'),target=resolve(destination,'pelagic.mp4')
const pcm=resolve(destination,'world.pcm')
const record={fps,width,height,audio:args.audio?'stereo 48 kHz, generated in-game':'none',clips:[]}
const output=spawn('ffmpeg',['-nostdin','-v','error','-n','-f','image2pipe','-framerate',String(fps),
  '-vcodec','mjpeg','-i','pipe:0','-an','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709',
  '-c:v','libx264','-crf','16','-preset','fast','-pix_fmt','yuv420p','-colorspace','bt709',
  '-color_trc','bt709','-color_primaries','bt709','-movflags','+faststart',temp],{stdio:['pipe','ignore','inherit']})
const finished=once(output,'close')
let frame=0,done=false
let receiver
try{
  receiver=await receiveFrames(base,output.stdin)
  const invoke=promisify(execFile)
  command('task','start','실제 게임 주행 프레임 녹화')
  for(const clip of shots){
    const url=base+'?route='+clip.route+(clip.view?'&studio=kit&model=female&outfit=duo':'')
    command('go',url+'&take='+frame)
    command('wait','js=!!window.lab||!!window.pelagicError','--timeout','16000')
    // Keep the view fixed in the stationary water experiment. Only absolute
    // game time advances. Other takes run the same 120 Hz integrator as play.
    const status=ev(`(async()=>{
      if(!window.lab||location.origin!==${JSON.stringify(base.slice(0,-1))})return window.pelagicError||'Not a Pelagic development scene';
      const {ride,g}=lab,clip=${JSON.stringify(clip)};
      lab.fixed=true;g.reduced=false;g.level=3;
      g.cam.aspect=16/9;g.optics.resize(${width}/devicePixelRatio,${height}/devicePixelRatio,3);
      if(clip.looks&&!clip.view)g.hero.configure(clip.looks[0]);
      const print=clip.looks?await (${projection.toString()})(lab,clip,${width},${height}):null;
      lab.setupTake(ride,g,clip);
      if(!clip.view)g.render(ride,0);
      if(clip.hold){
        const camera=g.cam.clone(),ocean=g.world.ocean,prepare=ocean.prepare.bind(ocean);
        ocean.prepare=(cam,...args)=>{cam.copy(camera);prepare(cam,...args)};
      }
      let i=0,sfx;
      if(${!!args.audio}){
        const length=Math.round(clip.seconds*${fps})*48000/${fps};
        const ctx=new OfflineAudioContext(2,length,48000);
        sfx=new lab.RideSound(ctx);sfx.unlock();
        if(!sfx.fx)throw Error('Offline sound unavailable');
        lab.soundtrack=async()=>{
          const buffer=await ctx.startRendering(),samples=new Int16Array(length*2);
          for(let ch=0;ch<2;ch++){
            const wave=buffer.getChannelData(ch);
            for(let n=0;n<length;n++){
              const fade=Math.min(1,n/1440,(length-n-1)/4320);
              if(!Number.isFinite(wave[n])||Math.abs(wave[n])>=1.)throw Error('Audio clipping or invalid sample');
              samples[2*n+ch]=Math.round(32767*wave[n]*fade);
            }
          }
          const bytes=new Uint8Array(samples.buffer);
          let data='';
          for(let j=0;j<bytes.length;j+=24576)data+=btoa(String.fromCharCode(...bytes.subarray(j,j+24576)));
          lab.audioTrack=data;
          return String(data.length);
        }
      }
      lab.replay=async frame=>{
        if(frame!==i||!lab.fixed)throw Error('Capture clock interrupted');
        const dt=1/${fps};
        if(!clip.hold&&!clip.view)ride.step(dt,{watts:clip.watts});
        if(sfx){
          for(const [event] of ride.events)sfx.accent(event);
          sfx.update(ride,g.clock+dt,i*dt);
        }
        if(!clip.view)g.render(ride,dt);
        const canvas=print?print(i*dt):g.canvas;
        ride.events.length=0;
        if(lab.shaderError)throw Error(lab.shaderError.slice(0,160));
        i++;
        // Background tabs throttle asynchronous canvas encoders severely
        // at 4K. Capture this exact frame before the drawing buffer clears.
        const uri=canvas.toDataURL('image/jpeg',.966),prefix='data:image/jpeg;base64,';
        if(!uri.startsWith(prefix))throw Error('JPEG encoding failed');
        const raw=uri.slice(prefix.length);
        const jpeg=Uint8Array.fromBase64?Uint8Array.fromBase64(raw):
          Uint8Array.from(atob(raw),c=>c.charCodeAt(0));
        const ack=await fetch(${JSON.stringify(receiver.url)},{method:'POST',body:jpeg,
          credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
          headers:{'Content-Type':'image/jpeg','X-Pelagic-Frame':String(${frame}+frame)}});
        if(!ack.ok)throw Error('Frame receiver returned '+ack.status);
      };
      lab.logReplay=()=>JSON.stringify([ride.s,ride.speed,g.clock,g.cam.position.toArray(),g.cam.quaternion.toArray(),g.ren.getContext().getError()]);
      return print?'${width}x${height}':g.canvas.width+'x'+g.canvas.height;
    })()`)
    if(status!==width+'x'+height)throw Error('Could not prepare clip. '+status.slice(0,250))
    const begin=JSON.parse(ev('lab.logReplay()'))
    const count=Math.round(fps*clip.seconds)
    console.log(clip.route,'at',clip.s,'m,',count,'frames')
    const first=frame
    const chunk=width>=3000?Math.min(fps,12):Math.min(fps,30)
    for(let i=0;i<count;i+=chunk){
      const end=Math.min(i+chunk,count)
      await receiver.batch(first+end,async()=>{
        const expr='(async()=>{for(let i='+i+';i<'+end+';i++)await lab.replay(i);return "ok"})()'
        const result=await invoke(cli,['--space',space,'eval',expr],{timeout:32000,encoding:'utf8'})
        if(result.stdout.trim()!=='ok')throw Error('Capture was interrupted')
      })
      frame=receiver.frame
      if(end===count||Math.floor(frame/(2*fps))!==Math.floor((first+i)/(2*fps)))console.log(frame,'/',(frame/fps).toFixed(1)+'s')
    }
    if(args.audio){
      const length=Number(ev('lab.soundtrack()'))
      if(length!==Math.ceil(count*48000*4/fps/3)*4)throw Error('Audio capture failed')
      // Avoid a multi-megabyte response from the browser for long takes.
      let data=''
      for(let i=0;i<length;i+=1048576)data+=ev('lab.audioTrack.slice('+i+','+(i+1048576)+')')
      const bytes=Buffer.from(data,'base64')
      if(bytes.length!==count*48000*4/fps)throw Error('Incomplete audio')
      appendFileSync(pcm,bytes)
    }
    const end=JSON.parse(ev('lab.logReplay()'))
    if(end[5]||begin[5])throw Error('WebGL error at clip boundary')
    if(clip.hold&&JSON.stringify(begin.slice(3,5))!==JSON.stringify(end.slice(3,5)))throw Error('Camera drifted while locked')
    record.clips.push({...clip,firstFrame:frame-count,count,begin,end})
    writeFileSync(resolve(destination,'timeline.json'),JSON.stringify(record,null,2)+'\n')
  }
  output.stdin.end()
  const [exit]=await finished
  if(exit!==0)throw Error('FFmpeg encoder failed')
  if(args.audio){
    execFileSync('ffmpeg',['-nostdin','-v','error','-n','-i',temp,'-f','s16le','-ar','48000','-ac','2','-i',pcm,
      '-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','224k','-movflags','+faststart',target])
    unlinkSync(temp);unlinkSync(pcm)
  }else renameSync(temp,target)
  done=true
  console.log('Saved',target,'frames',frame)
}finally{
  receiver?.close()
  if(!done)output.stdin.destroy()
  try{command('task','done',done?'주행 영상과 시간표를 저장했습니다.':'녹화를 마치지 못해 진단 정보를 남겼습니다.')}catch{}
  try{command('release')}catch{}
}

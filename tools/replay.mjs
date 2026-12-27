#!/usr/bin/env node
// Local development builds only. No network media, browser profile export,
// microphone, Bluetooth connection or production debug API is involved.
import {execFileSync,spawn} from 'node:child_process'
import {homedir} from 'node:os'
import {resolve} from 'node:path'
import {existsSync,mkdirSync,writeFileSync,renameSync,appendFileSync,unlinkSync} from 'node:fs'
import {once} from 'node:events'
import {parseArgs} from 'node:util'

const {values:args}=parseArgs({options:{
  port:{type:'string',default:'5173'},fps:{type:'string',default:'60'},width:{type:'string',default:'1920'},
  shot:{type:'string',default:'tour'},audio:{type:'boolean'},out:{type:'string',default:'replay'},help:{type:'boolean'}
}})
if(args.help){
  console.log('node tools/replay.mjs --port 5173 --shot tour --width 1920 --fps 60 --audio --out NEW_DIRECTORY')
  console.log('Shots: tour, pass, water, flight, powder, coast, still-water, surf, orbit, compare, sweep, smoke. See the shot list in this file.')
  process.exit()
}
const fps=Number(args.fps),width=Number(args.width),height=width*9/16,port=Number(args.port)
if(![24,30,60].includes(fps)||!Number.isInteger(width/32)||width<640||width>2560||!Number.isInteger(port)||port<1||port>65535)throw Error('Use 24/30/60 fps and 640..2560 pixels in steps of 32')
const base='http://127.0.0.1:'+port+'/'
const destination=resolve(args.out)
const cli=process.env.NABITAB_BIN||resolve(homedir(),'.nabitab','nabitab')
const space='pelagic-film-'+process.pid
function command(...params){
  return execFileSync(cli,['--space',space,...params],{maxBuffer:16<<20,timeout:30000,encoding:'utf8'}).trim()
}
const ev=expr=>command('eval',expr)
const shot=(route,s,pov,seconds,speed=16,watts=187,t=1.1,companion=true,hold=false)=>({route,s,pov,seconds,speed,watts,t,companion,hold})
const powder=shot('powder',7178,1,8.5,14)
const surf=shot('surf',765,2,6,15,164,1.75,false)
const orbit=shot('surf',765,2,32,15,187,.2,false)
const tide=shot('surf',765,2,9,0,0,1.,false,true)
const coast=shot('voyage',99,0,5.5,17,186)
const pass=[
  shot('bernard',490,1,5,17,201,2.81),
  shot('bernard',673,1,9.5,19,66,1.42),
  shot('bernard',3925,1,6,14,0,2.71),
  shot('bernard',6528,1,7,20,112,3.1),
  shot('bernard',7880,0,3.5,19,0,3.42)
]
const water=[
  shot('voyage',10752,0,6,16,198,2.41,false),
  shot('surf',698,0,6,15,178,1.29,false),
  {...shot('surf',910,2,5.5,16,174,.91,false),light:2}
]
const flight=[
  shot('voyage',16709,0,7.,18,234,2,false),
  shot('voyage',17321,0,6.,20,167,2.34),
  {...shot('voyage',19600,2,4.5,19,167,2.,false),light:3},
  shot('voyage',24563,0,6,21,214,2.4)
]
const tour=[
  powder, ...pass,
  shot('winter',4660,0,3.,16,129),
  shot('freeride',448,0,4.5,17,183),
  shot('snowpark',1662,1,5.,19,182),
  coast,
  {...shot('voyage',707,1,4.5,14,165),light:1},
  ...water,surf,...flight
]
const shots=({tour,pass,water,flight,powder:[powder],coast:[coast],'still-water':[tide],surf:[surf],orbit:[orbit],compare:[tide,surf],
  sweep:tour.map(s=>({...s,seconds:1.5})),smoke:[{...tide,seconds:.5},{...powder,seconds:.5}]})[args.shot]
if(!Array.isArray(shots))throw Error('Unknown shot')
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
try{
  command('task','start','실제 게임 주행 프레임 녹화')
  for(const clip of shots){
    const url=base+'?route='+clip.route
    command('go',url+'&take='+frame)
    command('wait','js=!!window.lab||!!window.pelagicError','--timeout','16000')
    // Keep the view fixed in the stationary water experiment. Only absolute
    // game time advances. Other takes run the same 120 Hz integrator as play.
    const status=ev(`(()=>{
      if(!window.lab||location.origin!==${JSON.stringify(base.slice(0,-1))})return window.pelagicError||'Not a Pelagic development scene';
      const {ride,g}=lab,clip=${JSON.stringify(clip)};
      lab.fixed=true;g.reduced=false;g.level=3;g.pov=clip.pov;g.clock=clip.t;
      g.cam.aspect=16/9;g.optics.resize(${width}/devicePixelRatio,${height}/devicePixelRatio,3);
      g.companion=ride.companion=clip.companion;ride.collect=g.effects.collect=false;ride.assist=true;
      ride.reference=165;ride.speed=clip.speed;ride.seek(clip.s);ride.skyMode=clip.light||0;
      ride.watts=clip.watts;ride.rpm=clip.watts?80:0;ride.launched=clip.speed>0;
      ride.guide.speed=clip.speed;ride.crank=1.1;
      g.render(ride,0);
      if(clip.hold){
        const camera=g.cam.clone(),ocean=g.world.ocean,prepare=ocean.prepare.bind(ocean);
        ocean.prepare=(cam,...args)=>{cam.copy(camera);prepare(cam,...args)};
      }
      let i=0,last=null,sfx;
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
          return 'audio:'+data;
        }
      }
      lab.replay=frame=>{
        if(frame===i-1)return last;
        if(frame!==i||!lab.fixed)throw Error('Capture clock interrupted');
        const dt=1/${fps};
        if(!clip.hold)ride.step(dt,{watts:clip.watts});
        if(sfx){
          for(const [event] of ride.events)sfx.accent(event);
          sfx.update(ride,g.clock+dt,i*dt);
        }
        g.render(ride,dt);ride.events.length=0;
        if(lab.shaderError)throw Error(lab.shaderError.slice(0,160));
        i++;
        return last=g.canvas.toDataURL('image/jpeg',.966);
      };
      lab.logReplay=()=>JSON.stringify([ride.s,ride.speed,g.clock,g.cam.position.toArray(),g.cam.quaternion.toArray(),g.ren.getContext().getError()]);
      return g.canvas.width+'x'+g.canvas.height;
    })()`)
    if(status!==width+'x'+height)throw Error('Could not prepare clip. '+status.slice(0,250))
    const begin=JSON.parse(ev('lab.logReplay()'))
    const count=Math.round(fps*clip.seconds)
    console.log(clip.route,'at',clip.s,'m,',count,'frames')
    for(let i=0;i<count;i++){
      let jpeg
      for(let j=0;j<2;j++){
        const data=ev('lab.replay('+i+')'),marker=data.indexOf('data:image/jpeg;base64,')
        if(marker<0){if(j)throw Error('Frame capture interrupted. '+data.slice(0,145));continue}
        jpeg=Buffer.from(data.slice(marker+23),'base64')
        if(jpeg.at(-2)===255&&jpeg.at(-1)===217)break
        if(j)throw Error('Incomplete JPEG')
      }
      if(!output.stdin.write(jpeg))await once(output.stdin,'drain')
      frame++
      if(!(frame%(fps*2)))console.log(frame,'/',(frame/fps).toFixed(1)+'s')
    }
    if(args.audio){
      const data=ev('lab.soundtrack()')
      if(!data.startsWith('audio:'))throw Error('Audio capture failed. '+data.slice(0,140))
      const bytes=Buffer.from(data.slice(6),'base64')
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
  if(!done)output.stdin.destroy()
  try{command('task','done',done?'주행 영상과 시간표를 저장했습니다.':'녹화를 마치지 못해 진단 정보를 남겼습니다.')}catch{}
  try{command('release')}catch{}
}

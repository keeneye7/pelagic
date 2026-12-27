#!/usr/bin/env node
// Offline processing of four CC0, scene-linear sky measurements.
// Keep the upper hemisphere. Horizontal centre faces the brightest point.
// Log encoding preserves highlight detail without loading HDR decoders in game.
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {FloatType} from 'three'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {readFileSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const sources=[
  ['kloofendal_48d_partly_cloudy_puresky','4k','midday',4096],
  ['kloofendal_38d_partly_cloudy_puresky','4k','haze',2048],
  ['evening_road_01_puresky','4k','dusk',4096],
  ['overcast_soil_puresky','2k','overcast',2048]
]
const [, , input, out]=process.argv
const urls=sources.map(([name,res])=>'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/'+res+'/'+name+'_'+res+'.hdr')
if(input==='--urls'){
  console.log(urls.join('\n'));process.exit(0)
}
if(!input||!out)throw Error('Usage: node tools/skylight.mjs HDR_INPUT_FOLDER NEW_OUTPUT_FOLDER')
mkdirSync(out)
for(const [i,[name,res,kind,width]] of sources.entries()){
  const file=urls[i].split('/').at(-1)
  const bytes=readFileSync(resolve(input,file))
  const sha=createHash('sha256').update(bytes).digest('hex')
  const {data,width:w,height:h}=new HDRLoader().setDataType(FloatType).parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
  if(w!==h*2||w!==(res==='4k'?4096:2048))throw Error('Unexpected dimensions')
  let brightest=0,centre=0
  for(let j=0;j<w*h/2;j++){
    const l=.2126*data[4*j]+.7152*data[4*j+1]+.0722*data[4*j+2]
    if(l>brightest){brightest=l;centre=j}
  }
  const azi=centre%w,alt=90.-(Math.floor(centre/w)+.5)*180/h
  const buffer=Buffer.alloc(3*w*h/2)
  for(let y=0;y<h/2;y++)for(let x=0;x<w;x++){
    const p=(x+azi+w/2)%w+y*w, dst=x+w*y
    for(let c=0;c<3;c++){
      const v=data[4*p+c]
      buffer[dst*3+c]=Math.round(255*Math.min(1,Math.log2(1.+32.*v)/9.))
    }
  }
  console.log(file,sha,'sun',alt.toFixed(4))
  execFileSync('ffmpeg',['-v','error','-nostdin','-n','-f','rawvideo','-pixel_format','rgb24',
    '-video_size',w+'x'+h/2,'-i','pipe:0','-vf','scale='+width+':-2:flags=lanczos',
    '-frames:v','1','-pix_fmt','yuvj444p','-q:v','1','-threads','1',resolve(out,'sky-'+kind+'.jpg')],{input:buffer})
}

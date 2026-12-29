// Portable comparison with no CDN, server, telemetry or third-party frames.
import {readFile,readdir,writeFile,mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const src=new URL('../docs/light-lab/',import.meta.url)
const dest=new URL('../../releases/Light-Lab/',src)
await mkdir(dest,{recursive:true})
const read=f=>readFile(new URL(f,src),'utf8')
const frames={}
for(const file of (await readdir(new URL('frames/',src))).sort()){
  if(!/^[\da-z-]+\.webp$/.test(file))throw Error('Unexpected frame name')
  const data=await readFile(new URL('frames/'+file,src))
  frames[file.slice(0,-5)]='data:image/webp;base64,'+data.toString('base64')
}
if(Object.keys(frames).length!==25)throw Error('Missing comparison')
const css=await read('light.css'),js=await read('light.js')
const page=(await read('index.html'))
  .replace('<link rel="stylesheet" href="light.css">',()=>'<style>'+css+'</style>')
  .replace('<script src="light.js"></script>',()=>'<script>window.pelagicFrames='+JSON.stringify(frames)+';\n'+js+'</script>')
if(!page.includes('window.pelagicFrames=')||page.includes('src="light.js"'))throw Error('Lab build failed')
for(const lang of ['en','ko']){
  const file=new URL('Pelagic-Light-Lab.'+lang+'.html',dest)
  await writeFile(file,page.replace('<html lang="en">','<html lang="'+lang+'">'))
  console.log(fileURLToPath(file))
}

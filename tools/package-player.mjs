// Stage a self-contained local player. Ship the verified ws dependency
// with its license. No package manager, checkout, or network at first launch.
import {mkdir,readFile,writeFile,copyFile,cp,chmod} from 'node:fs/promises'
import {atelier} from './atelier.mjs'
import {fileURLToPath} from 'node:url'
import {resolve,join,dirname,posix} from 'node:path'
import {existsSync} from 'node:fs'

const root=fileURLToPath(new URL('../',import.meta.url))
process.chdir(root)
const dir=resolve(process.argv[2]||'releases/Atelier/Pelagic')
const read=path=>readFile(path,'utf8')
const {name,version,license,type,engines,dependencies:{ws}}=JSON.parse(await read('package.json'))
if(JSON.parse(await read('node_modules/ws/package.json')).version!==ws)throw Error('Run npm ci for the pinned ws build.')
await mkdir(dirname(dir),{recursive:true})
await mkdir(dir) // Never overwrite the player's existing directory or recordings.
for(const folder of ['tools','tools/threert','src','docs','threert','node_modules'])await mkdir(join(dir,folder))
for(const item of ['dist','node_modules/ws'])await cp(item,join(dir,item),{recursive:true,filter:p=>!p.endsWith('/.DS_Store')})
const files=['PLAY.md','PLAY.ko.md','LICENSE','Play Pelagic.command','tools/serve.js','tools/rooms.mjs',
  'src/trainer.js','src/ftms.js','src/route.js',...['mjs','html','css','js'].map(ext=>'tools/threert/meter.'+ext),
  'tools/roomHub.mjs','tools/classHub.mjs','tools/coach-list.mjs','src/lesson.js','src/roomWire.js','docs/GROUP-RIDE.md','docs/GROUP-RIDE.ko.md',
  'docs/PACELINE.md','docs/PACELINE.ko.md','docs/paceline-sources.csv','threert/README.md','threert/README.ko.md',
  'docs/ATELIER.md','docs/ATELIER.ko.md','docs/atelier-sources.csv']
for(const file of files)await copyFile(file,join(dir,file))
for(const gallery of ['docs/qa/group','docs/qa/atelier','docs/qa/paceline'])await cp(gallery,join(dir,gallery),{recursive:true,filter:p=>!p.endsWith('/.DS_Store')})
// Keep the playable guides, screenshots and course licences local. Point
// development-only source links to the corresponding public file.
for(const file of files.filter(p=>p.endsWith('.md'))){
  const guide=(await read(file)).replace(/\]\((?!\w+:|\/\/|#)([^)\n#]+)(#[^)\n]*)?\)/g,(link,path,anchor='')=>{
    const from=posix.dirname(file)
    const key=posix.join(from,path)
    if(key.startsWith('../')||posix.isAbsolute(key))throw Error('Invalid guide path '+key)
    if(existsSync(join(dir,key)))return link
    const local=key.replace(/^public\//,'dist/').replace(/^docs\/qa\/riders\//,'dist/rider/')
    if(existsSync(join(dir,local)))return ']('+posix.relative(from,local)+anchor+')'
    if(!existsSync(key))throw Error('Missing guide file '+key)
    return '](https://github.com/keeneye7/pelagic/blob/main/'+key+anchor+')'
  })
  await writeFile(join(dir,file),guide)
}
await atelier(join(dir,'dist'),true)
await chmod(join(dir,'Play Pelagic.command'),0o755)
await writeFile(join(dir,'Ride Tokyo.command'),'#!/bin/sh\nexec "$(dirname "$0")/Play Pelagic.command" --tokyo "$@"\n',{mode:0o755})
await writeFile(join(dir,'Ride Tokyo.cmd'),'@echo off\r\ncall "%~dp0Play Pelagic.cmd" --tokyo %*\r\n')
await writeFile(join(dir,'Open Power Meter.command'),(await read('Play Pelagic.command'))
  .replace('tools/serve.js --play','tools/threert/meter.mjs')
  .replace(' For the standalone edition, open Pelagic.html in Chrome.', ''),{mode:0o755})
await writeFile(join(dir,'Open Atelier.command'),'#!/bin/sh\nexec "$(dirname "$0")/Play Pelagic.command" --atelier "$@"\n',{mode:0o755})
await writeFile(join(dir,'Open Atelier.cmd'),'@echo off\r\ncall "%~dp0Play Pelagic.cmd" --atelier %*\r\n')
await writeFile(join(dir,'Play Pelagic.cmd'),(await read('Play Pelagic.cmd')).replace(/\r?\n/g,'\r\n'))
await writeFile(join(dir,'package.json'),JSON.stringify({name,version,license,type,private:true,engines,
  dependencies:{ws},scripts:{start:'node tools/serve.js',play:'node tools/serve.js --play',atelier:'node tools/serve.js --play --atelier',rooms:'node tools/rooms.mjs','tokyo:play':'node tools/serve.js --play --tokyo','tokyo:meter':'node tools/threert/meter.mjs',instructors:'node tools/coach-list.mjs'}},null,2)+'\n')
console.log('Staged Pelagic '+version+' for local play with optional group rooms.')

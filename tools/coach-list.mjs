// Optional self-hosted directory. Never print access keys to the terminal,
// put them in invitation links, copy them to the player, or overwrite a list.
import {realpathSync,writeFileSync} from 'node:fs'
import {dirname,resolve,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import {instructors,newKey} from './classHub.mjs'

export function createDirectory(file,rows){
  if(!file||!rows.length||rows.length%3)
    throw Error('Usage: node tools/coach-list.mjs /private/list.json "Instructor" "Club" lagoon [more name, club, colour triples]')
  const root=realpathSync(fileURLToPath(new URL('../',import.meta.url)))
  const dest=resolve(file)
  const parent=realpathSync(dirname(dest))
  if(parent===root||parent.startsWith(root+sep))throw Error('Choose a private location outside the game folder')
  const list=[]
  for(let i=0;i<rows.length;i+=3){
    list.push({coach:rows[i],brand:rows[i+1],swatch:rows[i+2],key:newKey()})
  }
  instructors(list)
  writeFileSync(dest,JSON.stringify(list,null,2)+'\n',{flag:'wx',mode:0o600})
  return list.length
}

if(process.argv[1]&&process.argv[1]!=='-'&&realpathSync(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    const n=createDirectory(process.argv[2],process.argv.slice(3))
    console.log('Created '+n+' instructor entries. Share each key privately with its owner.')
  }catch(e){console.error(e.message);process.exitCode=1}
}

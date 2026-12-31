// SPDX-License-Identifier: MIT
// Local post-build step. This never authenticates, changes Git remotes or
// publishes anything. Use after the standard static game build.
import {readdir,readFile,writeFile} from 'node:fs/promises'
import {resolve,relative,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import {zipSync,strToU8} from 'three/addons/libs/fflate.module.js'
import {seongsuBlocks,seongsuTransform} from '../src/korea/places/seongsu-blocks.js'

const origin='https://pelagic-ride.vercel.app'
async function entries(base,dir=base){
  const names=[]
  for(const item of await readdir(dir,{withFileTypes:true})){
    if(item.name.startsWith('.')||item.isSymbolicLink())throw Error('Unexpected site entry '+item.name)
    const child=resolve(dir,item.name)
    if(item.isDirectory())names.push(...await entries(base,child))
    else if(item.isFile())names.push(relative(base,child).split(sep).join('/'))
    else throw Error('Not a static file')
  }
  return names.sort()
}

export async function prepareSite(dir){
  const names=await entries(dir)
  for(const file of names){
    if(!/^(?:assets|art|atlas|bernard|cards|korea|licenses|rider|verbier)\//.test(file)&&
       !/^(?:index\.html|credits\.html|atelier\.(?:js|html)|cover\.jpg|horizon\.jpg|logo\.svg)$/.test(file))
      throw Error('Unexpected root file '+file)
    if(!/\.(?:html|js|css|jpg|png|webp|svg|woff2?|glb|bin|wasm|json|txt)$/.test(file))
      throw Error('Unexpected file type '+file)
  }
  const get=file=>readFile(resolve(dir,file),'utf8')
  const page=await get('index.html')
  if(!page.includes('name="pelagic-host" content="static"')||!page.includes('id="ride"'))
    throw Error('Run build:pages first')
  const db={}
  for(const name of names)if(name.startsWith('korea/db/')){
    const value=await get(name)
    db[name.slice(6)]=strToU8(value)
  }
  const list=JSON.parse(await get('korea/db/index.json'))
  const stages=new Set(list.groups.flatMap(x=>x.stages.map(s=>s.id)))
  if(list.groups.length!==18||stages.size!==87||!db['db/CREDITS.txt'])
    throw Error('Incomplete Korea data')
  for(const id of stages)for(const folder of ['stages','terrain']){
    if(!db[`db/${folder}/${id}.json`])throw Error('Missing '+folder+' for '+id)
  }
  db['seongsu.json']=strToU8(JSON.stringify({
    source:'© OpenStreetMap contributors · https://www.openstreetmap.org/copyright',
    license:'https://opendatacommons.org/licenses/odbl/1-0/',
    frame:'river AEQD to kr-cross-03 [east m, north m, yaw rad]',seongsuTransform,
    fields:['osmWay','eastDm','northDm','baseDm','widthDm','depthDm','heightDm','yawMrad','hasHeight'],
    seongsuBlocks
  }))
  const download='korea/database.zip'
  const credits=await get('credits.html')
  const marker='    <li><b>Seoul · 서울</b>'
  if(!credits.includes(marker))throw Error('Missing map credits')
  await writeFile(resolve(dir,download),zipSync(db,{level:6,mtime:new Date(2026,11,31)}))
  await writeFile(resolve(dir,'credits.html'),credits.replace(marker,`    <li><b>Korea · 대한민국</b>
      <p>© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> · <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL 1.0</a></p>
      <p lang="en">18 simulated cycling courses. Download the route, scenery and water data, including the 344 buildings at Seongsu. Elevation via Mapzen and USGS. Overview by Natural Earth.</p>
      <p lang="ko">18개 가상 코스와 건물, 수계, 성수대교 주변 건물 344동의 가공 자료를 내려받을 수 있습니다. 지형은 Mapzen과 USGS, 전국 윤곽은 Natural Earth에서 제공했습니다.</p>
      <a href="./${download}" download="pelagic-korea-data.zip">Korea · 지도 데이터 ZIP</a>
      <a href="./korea/db/CREDITS.txt">Sources · 출처</a>
      <a href="./korea/models/people/GAIT.txt">CMU · 보행 자료</a>
    </li>
${marker}`))
  await writeFile(resolve(dir,'korea/db/CREDITS.txt'),await get('korea/db/CREDITS.txt')+
    `\nDownload the derived database · 가공 지도 데이터 다운로드\n${origin}/${download}\n`)
  await writeFile(resolve(dir,'index.html'),page
    .replace('https://keeneye7.github.io/paceline/cover.jpg',origin+'/cover.jpg')
    .replace('Pelagic · Paceline and 16 cycling routes','Pelagic · Ride across Korea')
    .replace('Ride in single file under the Sumida cherry blossoms, change the lead or invite a group to a guided ride.',
      'Follow 27 stages from Incheon to Busan, explore Seoul and Jeju, or ride the original Pelagic worlds.'))
  return {files:names.length+1,download,entries:Object.keys(db).length}
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))
  console.log(await prepareSite(resolve('dist')))

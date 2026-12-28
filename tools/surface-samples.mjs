// A stratified set of poses, distinct from the contiguous motion sequences
// in audit-history.mjs. Only numeric features leave our local game tab.
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {run,scene} from './local-lab.mjs'
import {shot} from '../src/takes.js'

const out=process.env.PELAGIC_SAMPLES
if(!out)throw Error('Supply a new directory in PELAGIC_SAMPLES')
const detailViews={
  nyc:[122,415,632,844,1012,1557,2132,2736,2835,3093,3281,3351,3820,4231,4484,4580,4909,5176,5544],
  tokyo:[144,707,1012,1093,1280,1580,1626,1792,1991,2232,2538,2995,3256,3493,3681,3892],
  seoul:[123,648,923,1035,1167,1291,1322,1413,1567,1635,1744,2096,3085,4085,4978,5536,5796,6567,7278,7731,8218],
  zion:[497,1587,1976,2580,3462,4485,5267,7077,8747],
  yosemite:[613,1876,3804,4652,5251,7845,9124,13860,18655],
  bernard:[432,1438,2451,3788,5712,6674],
  winter:[249,1043,3085,5320],
  powder:[568,1437,3285,5787],
  surf:[368,606,821,1026],
  voyage:[783,1398,3776,6710]
}
const rides={
  nyc:[280,1255,1603,2280,2379,2771,3391,3714,4425,4653,5110,5678],
  tokyo:[72,493,778,847,1283,1818,1963,2095,2554,2818,3144,3526,4172],
  seoul:[206,887,977,1119,1380,2086,2796,4044,5212,5711,6934,7844],
  zion:[287,1018,1645,2147,2796,3386,3756,4267,4621,5325,6171,7866,8372,9211],
  yosemite:[924,1349,2333,3614,4548,4994,6110,7725,8580,9605,12326,14099,16578,17441,19390],
  bernard:[195,580,1319,2217,3674,3967,4736,5897,7031,8192,8730,9660,11715,13772],
  winter:[117,903,1331,2348,3494,3934,4854,5414,6321],
  powder:[413,3540,5632,7192,7968,8198,9198],
  voyage:[179,492,1176,1654,3248,3646,4736,6114,7548,9447,10212,17356,23672],
  surf:[247,633,859,985,1132,1294],freeride:[342,1696,2883,4194,5301],snowpark:[1252,3327,4716]
}
mkdirSync(resolve(out))
const frames=[]
try{
  run('task','start','자체 렌더러의 디테일과 4배 픽셀 기준값 표본 수집')
  // Stratify the city and high-resolution pass independently. These 96
  // extra camera positions are training views. Keep the same validation set.
  for(const dense of [false,true]){
    const offset=frames.length
    for(const [route,points] of Object.entries(dense?detailViews:rides)){
      scene(route)
      const state=run('eval',`(async()=>{lab.fixed=true
        window.measure=(await import('/tools/surface-samples.js')).measure
        return 'ready'})()`)
      if(state!=='ready')throw Error(state.slice(0,300))
      for(const [j,s] of points.entries()){
        const i=frames.length-offset,width=(dense?[1920,1536,1152,1728,1024,1600,1360]:[960,1280,1600,720,1120,1920,832])[i%7]
        const clip=shot(route,s,[0,1,1,2,0,1,2][(i+j)%7],1,8+(i*7%14)+(j%5),175,1.114+(i%11)*.721,i%7!==1)
        clip.light=['nyc','seoul','tokyo','zion','yosemite','voyage','surf'].includes(route)?[0,3,1,2,0,0,1][j%7]:0
        const encoded=run('eval',`measure(lab,${JSON.stringify(clip)},${width},${i})`)
        const bytes=Buffer.from(encoded,'base64')
        if(bytes.length<11200||bytes.length%56)throw Error(encoded.slice(0,280))
        const name=(dense?'d-':'')+String(i).padStart(3,'0')+'-'+route+'.bin'
        const row={clip,width,rows:bytes.length/56,holdout:!dense&&j%6===3,name}
        writeFileSync(resolve(out,name),bytes,{flag:'wx'})
        frames.push(row)
        console.log(name,row.rows)
      }
      writeFileSync(resolve(out,'frames.json'),JSON.stringify(frames,null,2)+'\n')
    }
  }
}finally{
  try{run('task','done','프레임별 표본 수집 종료')}finally{run('release')}
}

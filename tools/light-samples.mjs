// Harvest only light features for our own scenes from the development build.
// Set PELAGIC_SAMPLES to an empty folder. See docs/RENDERING.md.
import {run,scene} from './local-lab.mjs'
import {shot} from '../src/takes.js'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
const out=process.env.PELAGIC_SAMPLES
if(!out)throw Error('Set PELAGIC_SAMPLES to a new output directory')
const unseen=process.env.PELAGIC_UNSEEN==='1'
const atlas=process.env.PELAGIC_ATLAS==='1'
const stations=atlas?{
  nyc:[67,1411,2221,3216,3997,4736],seoul:[41,1127,1336,3470,6087,7880],
  tokyo:[107,895,1694,2080,2447,3856],zion:[232,1054,2667,3820,6465,8440],
  yosemite:[1296,2864,5441,9827,14764,18770]
}:unseen?{
  bernard:[1071,3687,8268,11851],winter:[4921,9845],powder:[1015,6677],
  voyage:[79,2922,6083,9144,12398,24500],surf:[926,2640],freeride:[2175],snowpark:[2834]
}:{
  bernard:[265,712,980,2088,3071,3838,4191,5745,6320,7586,7904,8362],
  winter:[110,750,1657,2707,4539,6600,7820],
  powder:[304,2458,6240,7200,7970],
  voyage:[105,474,695,1033,1677,2163,2739,4137,5850,7004,8521,10118,16737,17981,25320],
  surf:[42,478,804,890,1279],
  freeride:[409,939,1242,1542,2116,2953],snowpark:[433,1677,2275,3063]
}
const frames=[]
for(const [route,list] of Object.entries(stations)){
  for(let j=0;j<list.length;j++){
    const i=frames.length
    const clip=shot(route,list[j],[0,1,0,1,2][i%5],1,14+i%8,170,1.1+(i%11)*.7,i%6!==1)
    clip.light=atlas?[0,0,1,3,2,0][j]:route==='voyage'||route==='surf'?[0,1,0,3,2][j%5]:0
    frames.push({clip,holdout:atlas||unseen||j%5===2,width:[1280,960,1600,1280,1920][(i+j)%5]})
  }
}
mkdirSync(resolve(out))
let at
try{
  run('task','start','게임 내부 조명 학습 표본 만들기')
  for(const [i,f] of frames.entries()){
    if(at!==f.clip.route){
      at=f.clip.route
      scene(at)
      const ready=run('eval',`(async()=>{lab.fixed=true
        const m=await import('/tools/light-samples.js');window.getSampler=m.prepare;return 'ready'})()`)
      if(ready!=='ready')throw Error('Sampler '+ready.slice(0,280))
    }
    const script=`getSampler(lab,${f.width})(${JSON.stringify(f.clip)},${i},11520)`
    const encoded=run('eval',script)
    const result=Buffer.from(encoded,'base64')
    if(result.length<2400||result.length%24)throw Error('Bad sample '+encoded.slice(0,120))
    f.rows=result.length/24
    f.name=String(i).padStart(2,'0')+'-'+at+'.bin'
    writeFileSync(resolve(out,f.name),result,{flag:'wx'})
    console.log(f.name,f.rows,f.holdout?'held out':'train')
  }
  writeFileSync(resolve(out,'frames.json'),JSON.stringify(frames,null,2)+'\n')
}finally{
  try{run('task','done','조명 표본 수집을 마쳤습니다.')}finally{run('release')}
}

// Take the selector images from the running renderer. Save to a new
// directory so a live Vite refresh cannot interrupt the following shot.
import {execFileSync} from 'node:child_process'
import {homedir} from 'node:os'
import {resolve} from 'node:path'
import {mkdirSync,existsSync,writeFileSync} from 'node:fs'
import {parseArgs} from 'node:util'

const {values:args}=parseArgs({options:{
  port:{type:'string',default:'5173'},out:{type:'string',default:'recordings/cards'}
}})
const port=Number(args.port),out=resolve(args.out)
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Use a loopback port')
if(existsSync(out))throw Error('Choose a new output folder')
const origin='http://127.0.0.1:'+port
const r=await fetch(origin,{redirect:'error'})
if(!r.ok||!(await r.text()).includes('/src/main.js'))throw Error('Start Pelagic with npm run dev')
const cli=process.env.NABITAB_BIN||resolve(homedir(),'.nabitab','nabitab')
const run=(...args)=>execFileSync(cli,['--space','pelagic-cards-'+process.pid,...args],
  {encoding:'utf8',timeout:30000,maxBuffer:12<<20}).trim()
const card=[
  ['voyage',735,0,2.6,15,true],
  ['coast',1187,1,2.2,16,true],
  ['surf',765,2,10.71,16,false],
  ['sky',17340,0,7,21,true],
  ['trail',26540,0,5.6,17,false],
  ['bernard',541,1,2.7,17,true],
  ['winter',732,1,3,17,true],
  ['freeride',481,0,1.9,17,true],
  ['snowpark',508,0,4,14,true],
  ['powder',7214,1,2.4,18,true],
  ['voyage',151,0,3.27,16,true],
  ['nyc',2354,2,4.6,11,false],
  ['seoul',1361,2,3.0,10,false],
  ['tokyo',2456,0,5.1,9,false],
  ['zion',2602,2,4.7,14,false],
  ['yosemite',4637,2,3.5,13,false]
]

function capture(lab,id,options,large){
  const {g,ride}=lab
  const [mode,s,pov,clock,speed,group]=options
  if(mode!==ride.mode)throw Error('Different scene')
  lab.fixed=true
  g.level=3;g.pov=pov;g.reduced=false;g.clock=clock
  g.cam.aspect=16/9
  g.optics.resize(1920/devicePixelRatio,1080/devicePixelRatio,3)
  g.companion=ride.companion=group
  ride.collect=g.effects.collect=false
  ride.speed=speed;ride.watts=182;ride.crank=1.27;ride.rpm=81
  ride.seek(s)
  g.render(ride,0)
  if(lab.shaderError||g.ren.getContext().getError())throw Error('Preview failed')
  const c=document.createElement('canvas')
  c.width=large?1152:id===10?864:480
  c.height=large?648:id===10?339:270
  const ctx=c.getContext('2d')
  ctx.imageSmoothingEnabled=true
  ctx.imageSmoothingQuality='high'
  const h=g.canvas.width*c.height/c.width
  ctx.drawImage(g.canvas,0,(g.canvas.height-h)*.5,g.canvas.width,h,0,0,c.width,c.height)
  return c.toDataURL('image/webp',large?.948:.883)
}

mkdirSync(out,{recursive:true})
mkdirSync(resolve(out,'full'))
let done=false
try{
  run('task','start','게임 엔진에서 코스 카드 생성')
  for(const [i,options] of card.entries()){
    run('go',origin+'/?route='+options[0]+'&preview='+i)
    run('wait','js=!!window.lab||!!window.pelagicError','--timeout','23000')
    for(const large of [false,true]){
      const data=run('eval','location.origin==='+JSON.stringify(origin)+'&&('+capture+')(window.lab,'+
        i+','+JSON.stringify(options)+','+large+')')
      if(!data.startsWith('data:image/webp;base64,'))throw Error('Preview failed. '+data.slice(0,120))
      writeFileSync(resolve(out,large?'full':'.',i+'.webp'),Buffer.from(data.split(',')[1],'base64'))
    }
    console.log(i,options[0])
  }
  done=true
}finally{
  try{run('task','done',done?'코스 카드 16개를 저장했습니다.':'코스 카드 재검토가 필요합니다.')}catch{}
  try{run('release')}catch{}
}

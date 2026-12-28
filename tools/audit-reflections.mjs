import {scene,run} from './local-lab.mjs'
let passed=false
try{
  run('task','start','물웅덩이 반사 교차점과 광원 누출 검사')
  scene('seoul')
  const rows=JSON.parse(run('eval',`(async()=>{
    lab.fixed=true
    const {testPlane}=await import('/tools/audit-reflections.js')
    return JSON.stringify([704,1280,1920].map(w=>testPlane(lab,w,w*9/16)))
  })()`))
  passed=rows.every(r=>r.expected>10000&&r.reflected/r.expected>.99&&r.open>10000&&!r.leak)
  console.log(JSON.stringify({passed,rows},null,2))
  if(!passed)process.exitCode=1
}finally{
  try{run('task','done',passed?'반사 검사 통과':'반사 누출을 추가 조사합니다.')}finally{run('release')}
}

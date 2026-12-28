import {scene,run} from './local-lab.mjs'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const read=file=>readFileSync(new URL('../'+file,import.meta.url))
const vectors=JSON.parse(read('tests/model-vectors.json'))
let passed=false
try{
  run('task','start','두 모델의 WebGL 실측값과 학습 도구 비교')
  scene('bernard')
  const checks=[]
  for(const [name,v] of Object.entries(vectors)){
    assert.equal(createHash('sha256').update(read('src/'+name+'Weights.js')).digest('hex'),v.hash)
    const result=run('eval',`(async()=>{lab.fixed=true
      const {compare}=await import('/tools/audit-models.js')
      return JSON.stringify(compare(lab,${JSON.stringify(name)},${JSON.stringify(v.cases)}))
    })()`)
    const row=JSON.parse(result)
    console.error(JSON.stringify(row))
    assert.ok(typeof row.maxAbs==='number'&&row.maxAbs<.00002)
    checks.push({...row,sha256:v.hash})
  }
  passed=checks.length===2
  console.log(JSON.stringify({passed,checks},null,2))
}finally{
  try{run('task','done',passed?'두 모델 모두 기준 오차 범위입니다.':'셰이더 계산을 추가 점검합니다.')}finally{run('release')}
}

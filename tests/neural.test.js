import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Matrix4,Vector4} from 'three'

const read=f=>readFileSync(new URL('../'+f,import.meta.url))
const data=JSON.parse(read('tests/model-vectors.json'))

// Reproduce the *GLSL* column convention using Three, independent of the
// NumPy exporter. npm run audit:models runs the actual fragment program.
function layers(code){
  const nets=[]
  let head
  for(const line of code.split('\n')){
    const bias=line.match(/vec4 h(\d)(\d)=vec4\(([^)]+)\)/)
    if(bias){
      head={bias:new Vector4().fromArray(bias[3].split(',').map(Number)),blocks:[]}
      ;(nets[+bias[1]]??=[])[+bias[2]]=head
    }
    const matrix=line.match(/\+mat4\(([^)]+)\)\*/)
    if(matrix){
      const values=matrix[1].split(',').map(Number)
      assert.equal(values.length,16)
      head.blocks.push(new Matrix4().fromArray(values))
    }
  }
  return nets
}
function compute(name,weights,input){
  let batch=Array.from({length:input.length/4},(_,i)=>new Vector4().fromArray(input,i*4))
  for(const [i,layer] of weights.entries()){
    batch=layer.map(({bias,blocks})=>{
      assert.equal(blocks.length,batch.length)
      const y=bias.clone()
      blocks.forEach((m,k)=>y.add(batch[k].clone().applyMatrix4(m)))
      if(i<weights.length-1)y.max(y.clone().multiplyScalar(.12))
      return y
    })
  }
  assert.equal(batch.length,1)
  const y=batch[0].toArray()
  if(name==='relight')return y.map(v=>input[4]+input[8]===0?0:Math.max(0,Math.min(1,v)))
  const k=y.map(v=>Math.exp(Math.max(-14,Math.min(3,v))))
  const sum=k.reduce((a,b)=>a+b,1)
  const coeff=k.map(v=>v/sum)
  assert.ok(coeff.every(v=>v>=0)&&coeff.reduce((a,b)=>a+b)<1)
  return coeff
}

for(const [name,vectors] of Object.entries(data)){
  test(name+' inference agrees with all offline inputs in GLSL column order',()=>{
    const bytes=read('src/'+name+'Weights.js')
    const digest=createHash('sha256').update(bytes).digest('hex')
    assert.equal(digest,vectors.hash)
    const report=JSON.parse(read('docs/'+name+'-validation.json'))
    assert.equal(digest,report.shader_sha256)
    const weights=layers(bytes.toString())
    const count=weights.flat().reduce((t,v)=>t+4+v.blocks.length*16,0)
    assert.equal(report.parameters,count)
    assert.equal(vectors.cases.length,96)
    for(const [x,y] of vectors.cases){
      const value=compute(name,weights,x)
      for(const [j,val] of value.entries())assert.ok(Math.abs(y[j]-val)<.00002)
    }
  })
}
test('Native surface kernel validation includes depth discontinuities',()=>{
  const {validation:v,frames}=JSON.parse(read('docs/surface-validation.json'))
  assert.equal(Object.keys(frames).length,18)
  assert.ok(v.edge_rows>12000&&v.rows>120000)
  assert.ok(v.kernel_rmse<.94*v.raw_rmse)
  assert.ok(v.kernel_edge_rmse<.91*v.raw_edge_rmse)
  assert.ok(v.kernel_mae<v.raw_mae)
})

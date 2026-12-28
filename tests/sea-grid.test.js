import test from 'node:test'
import assert from 'node:assert/strict'
import {swellGrid} from '../src/seaGrid.js'

const cols=196,rows=1024,tail=128
const range=i=>(i<0?i*.68:i<384?i*.17:i<576?65.28+.34*(i-384):130.56+.68*(i-576))-31.96
test('wave levels are watertight, consistently wound, with exact wake and horizon boundaries',()=>{
  for(const tier of [1,2,3]){
    const {indices,forward}=swellGrid(cols,rows,tail,range,tier)
    assert.ok(indices.length<.3*(rows-3)*(cols-1)*6)
    assert.ok(forward>0&&forward%3===0)
    let area=0
    const edges=new Set()
    function edge(a,b){
      const k=a*1e6+b
      if(edges.delete(b*1e6+a))return
      assert.ok(!edges.has(k))
      edges.add(k)
    }
    const onBoard=new Set()
    for(let i=0;i<indices.length;i+=3){
      const a=indices[i],b=indices[i+1],c=indices[i+2]
      for(const v of [a,b,c]){
        assert.ok(v<(rows-2)*cols)
        if(i>=forward)assert.ok(v>=tail*cols)
        else assert.ok(v<(tail+1)*cols)
        if(Math.abs(range(Math.floor(v/cols)+1-tail))<=10)onBoard.add(v)
      }
      const signed=(b%cols-a%cols)*(Math.floor(c/cols)-Math.floor(a/cols))
        -(c%cols-a%cols)*(Math.floor(b/cols)-Math.floor(a/cols))
      assert.ok(signed>0)
      area+=signed
      edge(a,b);edge(b,c);edge(c,a)
    }
    assert.equal(area,2*(cols-1)*(rows-3))
    for(const k of edges){
      const a=Math.floor(k/1e6),b=k%1e6
      assert.ok((a%cols===b%cols&&[0,cols-1].includes(a%cols))
        ||(Math.floor(a/cols)===Math.floor(b/cols)&&[0,rows-3].includes(Math.floor(a/cols))))
    }
    if(tier===1)for(let i=0;i<rows-2;i++)if(Math.abs(range(i+1-tail))<=10){
      for(let j=0;j<cols;j++)assert.ok(onBoard.has(i*cols+j))
    }
  }
})

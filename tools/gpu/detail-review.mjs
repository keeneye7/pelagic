// SPDX-License-Identifier: MIT
// Compare natively rendered and 5:4 images with a separate 2x-per-axis
// reference. No display timings, driver metrics or simulated score.
import {strict as assert} from 'node:assert'
import {writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {parseArgs} from 'node:util'
import {load,mismatches} from './compare.mjs'

const rounded=x=>Number(x.toFixed(6))
const mean=a=>a.reduce((total,x)=>total+x,0)/a.length
export function errors(standard,enhanced,reference,w,h){
  const n=w*h
  assert.equal(standard.length,n*4)
  assert.equal(enhanced.length,n*4)
  assert.equal(reference.length,n*16)
  const all=[0,0],middle=[0,0]
  let m=0
  const input=[standard,enhanced]
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const crop=x>=w*.23&&x<w*.77&&y>=h*.17&&y<h*.97
    if(crop)m++
    for(let ch=0;ch<3;ch++){
      const pos=(2*y*2*w+2*x)*4+ch
      const ref=.25*(reference[pos]+reference[pos+4]+reference[pos+w*8]+reference[pos+w*8+4])
      for(let i=0;i<2;i++){
        const sq=(input[i][(y*w+x)*4+ch]-ref)**2
        all[i]+=sq
        if(crop)middle[i]+=sq
      }
    }
  }
  const row=([a,b],k)=>{
    const native=Math.sqrt(a/(k*3)),high=Math.sqrt(b/(k*3))
    return {native:rounded(native),high:rounded(high),reductionPct:native?rounded(100*(1-high/native)):null}
  }
  return {all:row(all,n),centre:m?row(middle,m):null}
}
export async function detailReport(native,enhanced,reference,only=[]){
  const [a,b,r]=await Promise.all([native,enhanced,reference].map(load))
  const {width:w,height:h}=a.m.settings
  assert.equal(a.m.settings.detail??'native','native')
  assert.equal(b.m.settings.detail,'enhanced')
  assert.equal(r.m.settings.detail,'native')
  const rows=[]
  const ids=only.length?only:a.m.scenes.map(x=>x.id)
  for(const id of ids){
    const [aa,bb,rr]=await Promise.all([a.get(id),b.get(id),r.get(id)])
    const first=aa[0]
    for(const [group,shots,pixels,scale] of [[a,aa,1,1],[b,bb,1,1.25],[r,rr,2,2]]){
      const settings=group.m.settings
      assert.equal(settings.width,w*pixels)
      assert.equal(settings.height,h*pixels)
      assert.deepEqual(group.m.scenes.find(x=>x.id===id),a.m.scenes.find(x=>x.id===id))
      for(const name of ['draws','quality','seed'])assert.equal(settings[name],a.m.settings[name])
      for(const {state,luma} of shots){
        assert.deepEqual(state.buffer,[w*scale,h*scale])
        assert.deepEqual(state.pixels,[w*pixels,h*pixels])
        assert.ok(luma.high-luma.low>=1)
        const keys=mismatches(first.state,state).filter(k=>k!=='pixels'&&k!=='buffer')
        assert.deepEqual(keys,[],'State mismatch '+id+' '+keys.join(','))
      }
    }
    const values=[]
    for(const v of aa)for(const u of bb)for(const d of rr)values.push(errors(v.data,u.data,d.data,w,h))
    const summary=key=>Object.fromEntries(['native','high','reductionPct'].map(k=>
      [k,rounded(mean(values.map(x=>x[key][k])))]))
    rows.push({id,pairs:values.length,all:summary('all'),centre:summary('centre')})
  }
  const digest=key=>({
    wins:rows.filter(x=>x[key].reductionPct>0).length,
    native:rounded(mean(rows.map(x=>x[key].native))),
    high:rounded(mean(rows.map(x=>x[key].high))),
    reductionPct:rounded(mean(rows.map(x=>x[key].reductionPct)))
  })
  return {metric:'RMSE, 8-bit display RGB. Reference = mean of four 2x2 samples. Percentage = mean of scene reductions.',
    crop:'centre: [0.23,0.77) x [0.17,0.97), not a person mask',
    devices:[a,b,r].map(x=>({...x.m.browser,renderer:x.m.renderer})),
    count:rows.length,all:digest('all'),centre:digest('centre'),rows}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const {positionals,values}=parseArgs({allowPositionals:true,options:{out:{type:'string'},only:{type:'string'}}})
  assert.equal(positionals.length,3,'Use NATIVE ENHANCED DOUBLE [--out report.json] [--only id,id]')
  const result=await detailReport(...positionals,values.only?.split(','))
  if(values.out)await writeFile(values.out,JSON.stringify(result,null,2)+'\n')
  console.table(result.rows.map(x=>({id:x.id,...x.all,centre:x.centre.reductionPct})))
  console.log(result.all,result.centre)
}

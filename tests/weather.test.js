import test from 'node:test'
import assert from 'node:assert/strict'
import {seaWeather,updateWeather} from '../src/weather.js'
import {LENGTH} from '../src/route.js'

const rig=()=>({gold:{value:0},marine:{value:0}})
const values=l=>[l.gold.value,l.marine.value]
test('Automatic weather changes smoothly at sea and later visits have a different light',()=>{
  let previous=seaWeather(0)
  const peak=[0,0],different=[0,0]
  for(let s=0;s<=2*LENGTH;s+=5){
    const weights=seaWeather(s)
    assert.ok(weights.every(v=>v>=0&&v<=1)&&weights[0]+weights[1]<=1.0000001)
    const next=seaWeather(s+LENGTH)
    weights.forEach((v,i)=>{
      peak[i]=Math.max(peak[i],v)
      different[i]+=Math.abs(v-next[i])
      assert.ok(Math.abs(v-previous[i])<.032)
    })
    previous=weights
  }
  assert.deepEqual(peak,[1,1])
  assert.ok(different.every(v=>v>300))
})

test('The light transitions at the same rate on a 30 and 120Hz screen',()=>{
  function sample(fps){
    const l=rig()
    updateWeather(l,1,{s:0},0)
    for(let i=0;i<fps;i++)updateWeather(l,2,{s:21*i/fps},1/fps)
    return values(l)
  }
  const [a,b]=sample(30),[c,d]=sample(120)
  assert.ok(a>0&&b<1&&b>.9)
  assert.ok(Math.abs(c-a)+Math.abs(d-b)<1e-10)
})

test('Season controls supersede sea weather on all mountain legs, and camera cuts restore the intended sky',()=>{
  const l=rig()
  updateWeather(l,2,{s:739},0)
  assert.deepEqual(values(l),[0,1])
  for(const kind of ['alpine','extreme']){
    updateWeather(l,2,{[kind]:true,s:741},.02)
    assert.deepEqual(values(l),[0,0])
    updateWeather(l,1,{s:5122},.02)
    assert.deepEqual(values(l),[1,0])
  }
  updateWeather(l,3,{s:5200},.02)
  assert.deepEqual(values(l),[0,0])
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {pairStart,sumidaLight,sumidaShoulder} from '../src/atlas/sumidaRide.js'
import {shippingLane} from '../src/atlas/sumidaTraffic.js'
import {AtlasRoute} from '../src/atlas/route.js'

const data=JSON.parse(readFileSync(new URL('../public/atlas/tokyo.json',import.meta.url)))
const route=new AtlasRoute(data)
test('the camera crosses smoothly above the wheel and spring light carries through a wrap',()=>{
  const start=pairStart('tokyo',0,true)
  assert.equal(route.sample(start).ch,6)
  assert.equal(pairStart('tokyo',0,false),0)
  assert.equal(pairStart('tokyo',0,true,true),0)
  assert.equal(pairStart('winter',0,true),10)
  assert.equal(pairStart('powder',7174,true),7174)
  assert.equal(sumidaShoulder(0),sumidaShoulder(route.length))
  assert.ok(sumidaLight(start,route.length)<.08)
  assert.ok(sumidaLight(start+route.length,route.length)>.88)
  for(let i=1;i<=route.length*2;i++){
    const shoulder=s=>sumidaShoulder(s%route.length)
    assert.ok(Math.abs(shoulder(i)-shoulder(i-1))<.05)
    assert.ok(Math.abs(sumidaLight(i,route.length)-sumidaLight(i-1,route.length))<.002)
  }
})

test('two-way river traffic clears the bank and all ten pairs of bridge piers in the game map',()=>{
  const {position,length}=shippingLane(data)
  const centre=new Vector3(),crossed=new Set()
  function edge(bank,n){
    const i=bank.findIndex(p=>p[1]>=n)
    assert.ok(i>0)
    const [x,y]=bank[i-1],[u,v]=bank[i]
    return x+(u-x)*(n-y)/(v-y)
  }
  for(let s=0;s<length;s+=1.6){
    const yaw=position(s,centre),cs=Math.cos(yaw),sn=Math.sin(yaw)
    for(const section of [-10.5,0,10.5])for(const beam of [-2.3,2.3]){
      const x=centre.x+section*cs-beam*sn,n=-centre.z+section*sn+beam*cs
      assert.ok(x-edge(data.banks.west,n)>25&&edge(data.banks.east,n)-x>25)
      for(const {axis:[a,b],id,width,pierOffsets} of data.bridges){
        const u=b[0]-a[0],v=b[1]-a[1],scale=Math.hypot(u,v)
        const y=(-(x-a[0])*v+(n-a[1])*u)/scale
        if(Math.abs(y)>width*.5+4)continue
        const h=((x-a[0])*u+(n-a[1])*v)/scale
        crossed.add(id+(sn>0?'up':'down'))
        assert.ok(h>pierOffsets[0]+8&&h<pierOffsets[1]-8,id)
      }
    }
  }
  assert.equal(crossed.size,20)
})

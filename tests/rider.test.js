import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {blinkAt,timing,tailMotion} from '../src/portraitMotion.js'
import {Support,pedalTone} from '../src/exertion.js'
import {Vector4} from 'three'
import {profile,styling,hem,defaults,haircut,dimensions,choices,pedal,limitHip,reachBar,readRider,storedRider,saveRider,riderKey} from '../src/fit.js'
import {unpack} from '../src/riderData.js'
const data=name=>{
  const buf=readFileSync(new URL('../public/rider/'+name+'.bin',import.meta.url))
  return unpack(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength))
}

test('a profile is an allowlist, never a source of markup or training settings',()=>{
  assert.deepEqual(profile(null),defaults)
  assert.deepEqual(profile({height:NaN,face:'other',paint:'"><svg>',model:[],build:'race',ftp:200}),defaults)
  assert.equal(profile({height:108}).height,150)
  assert.equal(profile({height:177.7}).height,178)
  assert.equal(profile({height:9000}).height,205)
  assert.equal(haircut(profile({model:'female'})),'tail')
  assert.equal(haircut(profile({model:'male',hair:'braid'})),'braid')
})

test('local storage rejects a malformed profile and degrades gracefully',()=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  const store=new Map([[riderKey,'{broken']])
  try{
    Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
      getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)
    }})
    assert.equal(storedRider(),null)
    assert.deepEqual(readRider(),defaults)
    const p=profile({model:'female',height:168,build:'sprint',outfit:'duo',jersey:'iris',bike:'summit',paint:'pearl'})
    assert.equal(saveRider(p),true)
    assert.deepEqual(readRider(),p)
    assert.deepEqual(storedRider(),p)
    assert.deepEqual([...store.keys()],[riderKey])
    Object.defineProperty(globalThis,'localStorage',{get(){throw Error('Blocked')},configurable:true})
    assert.equal(saveRider(p),false)
    assert.equal(storedRider(),null)
    assert.deepEqual(readRider(),defaults)
  }finally{
    if(old)Object.defineProperty(globalThis,'localStorage',old)
    else delete globalThis.localStorage
  }
})

test('every height and physique preserves distinct shoulder-to-hip proportions',()=>{
  for(let height=150;height<=205;height++)for(const build of choices.build){
    const man=dimensions(profile({model:'male',height,build}))
    const woman=dimensions(profile({model:'female',height,build}))
    assert.ok(man.shoulder>woman.shoulder*1.19)
    assert.ok(man.socket<woman.socket*.93)
    assert.ok(man.armWidth>woman.armWidth*1.15)
    assert.ok(woman.thigh>man.thigh)
  }
})

test('pedal spindles, cleats and leg reach match over a full turn at every height',()=>{
  for(const model of choices.model)for(let height=150;height<=205;height++){
    const fit=dimensions(profile({model,height}))
    for(let k=0;k<144;k++){
      const crank=k*Math.PI/72
      const feet=[-1,1].map(side=>pedal(crank,side,fit.shoe))
      const hip={x:.092*Math.sin(crank),y:1.14+fit.lift,z:.27+fit.setback}
      hip.y=limitHip(hip,feet,fit)
      for(const {x,y,z,pitch,phase} of feet){
        const reach=Math.hypot(x-hip.x-Math.sign(x)*fit.socket,y-hip.y,z-hip.z)
        assert.ok(reach<=(fit.thigh+fit.shin)*.976001)
        assert.ok(reach>Math.abs(fit.thigh-fit.shin))
        const c=Math.cos(pitch),s=Math.sin(pitch)
        assert.ok(Math.abs(y+fit.shoe*(-.075*c+.069*s)-.321-.17*Math.sin(phase))<1e-12)
        assert.ok(Math.abs(z+fit.shoe*(-.075*s-.069*c)-.094-.17*Math.cos(phase))<1e-12)
      }
    }
  }
})

test('GNM topology and all eight independently fitted face presets resolve',()=>{
  const heads=data('heads'),body=data('body'),names=new Set()
  const N=heads['face.mask'].length
  assert.ok(N>12000)
  for(const i of heads['face.index'])assert.ok(i<N)
  for(const model of choices.model){
    for(let face=0;face<4;face++){
      const xyz=heads[model+'.'+face+'.face']
      assert.equal(xyz.length,3*N)
      assert.equal(heads[model+'.'+face+'.ao'].length,N)
      names.add(xyz.join(','))
    }
    const v=body[model+'.chest']
    assert.equal(v.length,32*37)
    assert.ok(v.every(x=>x>0&&x<22000))
  }
  assert.equal(names.size,8)
  assert.notDeepEqual(body['male.chest'],body['female.chest'])
})
test('NeDO cache moves between phases and keeps both hems pinned through the wrap',()=>{
  const clips=data('cloth')
  for(const model of choices.model)for(const kit of ['jersey','shell','crop','tank']){
    const d=clips[model+'.'+kit],stride=32*21
    assert.equal(d.length,stride*32)
    const frames=[]
    for(let f=0;f<32;f++){
      const block=d.subarray(f*stride,(f+1)*stride)
      frames.push(block)
      assert.ok(block.slice(0,32).every(x=>!x))
      assert.ok(block.slice(-32).every(x=>!x))
      if(kit==='crop'){
        assert.ok(block.slice(0,64).every(x=>!x))
        assert.equal(block[19*32+8],0)
      }
      assert.ok(block.every(x=>x>=-1200&&x<=(kit==='jersey'||kit==='tank'?11000:kit==='crop'?5000:19000)))
    }
    const step=frames.map((v,i)=>v.reduce((s,n,j)=>s+Math.abs(n-frames[(i+1)%32][j]),0)/stride)
    assert.ok(Math.min(...step)>10)
    assert.ok(step.at(-1)<2*Math.max(...step.slice(0,-1)))
  }
})

test('all cuts share a single weighted surface and change the hand range on the bike',()=>{
  const d=data('surface')
  const pos=d['female.surface']
  const count=pos.length/3
  const tri=d['kit.tri'],glove=d['ride.count'][0]
  assert.ok(count>18000&&count<65536)
  assert.ok(tri.every(i=>i<count))
  assert.ok(glove<tri.length&&glove>tri.length*.5&&glove%3===0)
  assert.equal(d['kit.zones'].length,count*4)
  for(const id of ['kit.bone','kit.weight'])assert.equal(d[id].length,count*4)
  assert.ok(d['kit.bone'].every(n=>n<15))
  for(let i=0;i<count;i++){
    const a=d['kit.weight'].subarray(i*4,i*4+4)
    assert.equal(a[0]+a[1]+a[2]+a[3],255)
  }
  for(const model of choices.model){
    assert.equal(d[model+'.surface'].length,pos.length)
    assert.equal(d[model+'.shade'].length,count)
    const fields=d[model+'.action']
    assert.equal(fields.length,count*4)
    for(let action=0;action<4;action++){
      let peak=0
      for(let k=action;k<fields.length;k+=4)peak=Math.max(peak,fields[k])
      assert.ok(peak>97)
    }
    assert.equal(d[model+'.sleeve'].length,count)
    assert.equal(d[model+'.bind'].length,36)
    assert.ok(d[model+'.bind'].every(Number.isFinite))
  }
  assert.notDeepEqual(d['female.surface'],d['male.surface'])
  assert.equal(profile({outfit:'duo'}).outfit,'duo')
  assert.equal(profile({outfit:'invalid'}).outfit,'raceKit')
  assert.equal(profile({model:'female'}).outfit,'raceKit')
})

test('the clavicle moves smoothly before the arm reaches full extension',()=>{
  for(const model of choices.model)for(let height=150;height<=205;height++){
    const fit=dimensions(profile({model,height}))
    for(const side of [-1,1]){
      const wrist=Object.freeze({x:side*.265,y:.913,z:-.52})
      const limit=.976*(fit.humerus+fit.radius)
      let last=0
      for(let j=0;j<160;j++){
        const span=limit-.08+.001*j
        const shoulder={x:wrist.x-side*.36*span,y:wrist.y+.48*span,z:wrist.z+.8*span}
        reachBar(shoulder,wrist,fit)
        const distance=Math.hypot(shoulder.x-wrist.x,shoulder.y-wrist.y,shoulder.z-wrist.z)
        assert.ok(distance<=limit+1e-9)
        if(j)assert.ok(distance>=last-1e-9&&distance-last<=.00100001)
        if(span<limit-.024)assert.ok(Math.abs(distance-span)<1e-9)
        last=distance
      }
    }
  }
})

test('curated looks keep the rider, dimensions, bike and independent length control',()=>{
  for(const outfit of choices.outfit)for(const model of choices.model){
    const base=profile({model,height:195,build:'sprint',skin:'honey',bike:'summit',paint:'cobalt'})
    const look=profile({...base,...styling(model,outfit)})
    for(const key of ['model','height','build','skin','bike','paint'])assert.equal(look[key],base[key])
    assert.equal(look.outfit,outfit)
    assert.equal(hem({...look,inseam:'midCut'}),-.249)
    if(outfit==='tank'){
      assert.equal(look.jersey,'mist')
      assert.equal(look.face,'four')
      assert.equal(look.hair,model==='female'?'knot':'crop')
    }
  }
})

test('muscle envelopes alternate at the crank, wrap continuously and release on coasting',()=>{
  const tone=(phase,load=1)=>pedalTone(phase,load,new Vector4())
  const angle=degrees=>Math.PI*(.5+degrees/180)
  const low=tone(angle(42),.2),high=tone(angle(42),1.85)
  assert.ok(high.x>low.x&&high.x>high.y)
  assert.ok(high.x>tone(angle(222),1.85).x*3)
  assert.ok(tone(angle(130)).y>tone(angle(30)).y*2)
  for(let i=0;i<360;i++){
    assert.equal(tone(angle(i),0).length(),0)
    const v=tone(angle(i),11)
    assert.ok(v.toArray().every(n=>n>=0&&n<=1))
    assert.ok(v.sub(tone(angle(i+360),11)).length()<1e-12)
  }
})

test('garment support settles independently of render rate and resets after a time cut',()=>{
  function response(fps){
    const move=new Support(.87)
    for(let i=1;i<=fps;i++)move.step(i/fps,.91,.28,3,.91,.32)
    return move
  }
  const a=response(30),b=response(120)
  for(const k of ['x','y','vx','vy'])assert.ok(Math.abs(a[k]-b[k])<1e-11)
  assert.ok(a.x>0&&a.x<.003&&a.y<0&&a.y>-.007)
  const frozen={...a}
  a.step(1,0,0,0,0,0)
  assert.deepEqual({...a},frozen)
  a.step(.1,0,0,0,0,0)
  assert.equal(Math.abs(a.x)+Math.abs(a.y)+Math.abs(a.vy)+Math.abs(a.vx),0)
})

test('all 121 neckline vertices share the collar position and the top spine frame',()=>{
  const fields=data('surface')
  for(const model of choices.model){
    const seam=fields[model+'.seam'],throat=fields[model+'.throat']
    const upper=new Set(),lower=new Set()
    assert.equal(seam.length,242)
    for(let i=0;i<seam.length;i+=2){
      const a=throat.indexOf(seam[i]),b=seam[i+1]
      upper.add(a);lower.add(b)
      assert.ok(a>=0)
      assert.deepEqual(fields[model+'.collar'].slice(a*3,a*3+3),fields[model+'.surface'].slice(b*3,b*3+3))
      assert.equal(fields['kit.bone'][4*b],4)
      assert.equal(fields['kit.weight'][4*b],255)
    }
    assert.equal(upper.size,121);assert.equal(lower.size,121)
  }
})

test('each face blinks on its own schedule and a scrubbed squat has repeatable hair motion',()=>{
  const phases=[]
  for(const model of choices.model)for(const face of choices.face){
    const key=timing({model,face})
    assert.equal(blinkAt(.36,key),0)
    let first=-1
    for(let i=0;i<860;i++){
      const f=blinkAt(i/60,key)
      assert.ok(f>=0&&f<=1)
      if(f>.65&&first<0)first=i
    }
    assert.ok(first>0)
    phases.push(first)
  }
  assert.equal(new Set(phases).size,choices.model.length*choices.face.length)
  const t=1.26,a=tailMotion(t,.55)
  assert.ok(tailMotion(2.125,1).lift>.1)
  assert.equal(tailMotion(0,0).lift,0)
  assert.deepEqual(tailMotion(t,.55),a)
  assert.ok(a.lift<tailMotion(4.25-t,.55).lift)
})

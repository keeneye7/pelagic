import assert from 'node:assert/strict'
import {Trainer,indoorBike,cyclingPower} from '../src/trainer.js'
import {virtualTrainer} from '../skills/indoor-trainer-game/scripts/virtual-trainer.mjs'
const pair=n=>[n&255,(n>>8)&255]
const count={indoor:0,cps:0,truncated:0,dropped:0,phase:0,release:0}
for(let flags=0;flags<8192;flags++){
  const b=pair(flags)
  if(!(flags&1))b.push(...pair(3120))
  if(flags&2)b.push(...pair(2561))
  if(flags&4)b.push(...pair(167))
  if(flags&8)b.push(...pair(153))
  if(flags&16)b.push(39,42,99)
  if(flags&32)b.push(...pair(-16))
  if(flags&64)b.push(...pair(276))
  if(flags&128)b.push(...pair(871))
  if(flags&256)b.push(1,2,3,4,5)
  if(flags&512)b.push(144)
  if(flags&1024)b.push(14)
  if(flags&2048)b.push(...pair(80))
  if(flags&4096)b.push(...pair(100))
  const raw=Uint8Array.from([41,99,154,...b,5,5,5]).subarray(3,3+b.length)
  assert.deepEqual(indoorBike(raw),{watts:flags&64?276:null,cadence:flags&4?83.5:null})
  count.indoor++
  for(let n=0;n<raw.length;n++){assert.equal(indoorBike(raw.subarray(0,n)),null);count.truncated++}
}
for(let flags=0;flags<4096;flags++){
  const b=[...pair(flags),...pair(277)]
  if(flags&1)b.push(61)
  if(flags&4)b.push(...pair(86))
  if(flags&16)b.push(2,9,103,17,11,7)
  if(flags&32)b.push(...pair(0),...pair(256))
  if(flags&64)b.push(1,2,3,4)
  if(flags&128)b.push(1,2,3,4)
  if(flags&256)b.push(1,2,3)
  if(flags&512)b.push(...pair(18))
  if(flags&1024)b.push(...pair(188))
  if(flags&2048)b.push(...pair(1111))
  const raw=Uint8Array.from([76,34,...b,0,0,1]).subarray(2,2+b.length)
  const v=cyclingPower(raw,{count:65535,stamp:65024,at:0,cadence:81},750)
  assert.equal(v.watts,277);assert.equal(v.cadence,flags&32?80:null)
  count.cps++
  for(let n=0;n<raw.length;n++){assert.equal(cyclingPower(raw.subarray(0,n),null,0),null);count.truncated++}
}
const tick=()=>new Promise(resolve=>setImmediate(resolve))
for(const phase of [0,1,2,3,4,5]){
 for(const op of ['drop',2,3,255]){
  const f=virtualTrainer(),tr=new Trainer(null,f.bluetooth,f.clock)
  await tr.connect();f.power(201)
  const c=tr.control;c.enabled=true;c.deadline=80
  f.responses.push(...Array(phase).fill(1),'late')
  const started=c.start();await tick()
  if(phase>=3){f.advance(1100);c.update({r:{grade:10,air:0,trail:0,surf:0},route:{}});await tick()}
  if(phase>=4){c.stop();await tick()}
  assert.equal(f.log.length,phase+1);assert.equal(f.waiting.length,1)
  const sent=f.log.length
  if(op==='drop'){f.drop();count.dropped++}else {f.frames.status.feed([op]);count.phase++}
  f.reply();await tick()
  await started;await c.work;await c.releasing
  assert.equal(f.log.length,sent,'write after '+op+' in phase '+phase)
  assert.equal(c.enabled,false)
  if(op==='drop'){
    assert.equal(tr.read().valid,false)
    assert.equal(tr.releaseIssue,true)
    await tr.connect(true);assert.equal(tr.control.enabled,false);assert.equal(tr.read().valid,false)
    f.power(0);assert.equal(tr.read().valid,true);assert.equal(tr.read().watts,0)
  }
  await tr.disconnect()
 }
}
for(const option of [{cps:false},{ftms:false},{simulation:false},{}]){
 const f=virtualTrainer(option),tr=new Trainer(null,f.bluetooth,f.clock)
 for(let n=0;n<50;n++){
   assert.equal(await tr.connect(n>0),true)
   assert.equal(tr.read().valid,false)
   f.power(150);f.indoor(200,90)
   assert.equal(tr.read().watts,option.cps===false?200:150)
   assert.equal(tr.received,(option.cps===false||option.ftms===false)?1:2)
   const k=f.log.length
   assert(!await tr.control?.start());assert.equal(f.log.length,k)
   if(tr.control&&n%2===0){
     tr.control.enabled=true;assert.equal(await tr.control.start(),true)
     await tr.control.disable();assert.deepEqual(f.log.slice(k).map(x=>x.bytes[0]),[0,7,17,17,1])
   }
   f.drop();assert.equal(tr.read().valid,false)
   count.release++
 }
 await tr.disconnect()
}
console.log(count)

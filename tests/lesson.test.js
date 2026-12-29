import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,rmSync,statSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {WebSocket} from 'ws'
import {ClassClock,minutes,lessonReadout,validLesson,formatTime} from '../src/lesson.js'
import {RoomClient} from '../src/roomClient.js'
import {hostRooms} from '../tools/rooms.mjs'
import {LiveClass,instructors,newKey,readInstructors} from '../tools/classHub.mjs'
import {createDirectory} from '../tools/coach-list.mjs'
import {Ride} from '../src/ride.js'

const teach={op:'teach',rider:'san',course:'coast',kit:'tide',programme:'spin',access:'',together:false}
const guest=(code,rider='yuna')=>({op:'join',code,rider})
const identity={coach:'River',brand:'Ridge & Sea',swatch:'glacier'}

test('all class clocks progress from a common monotonic tick, preserve residual time and hold independently of the ride',()=>{
  assert.deepEqual(['spin','hills','relay'].map(minutes),[6,12,20])
  assert.equal(formatTime(36111),'0:37')
  for(const id of ['spin','hills','relay']){
    const c=new ClassClock(id)
    assert.equal(c.command('next',10),false)
    c.command('start',3500)
    assert.equal(c.command('resume',3600),false)
    c.command('hold',3700)
    c.advance(1e4)
    assert.equal(c.elapsed,200)
    c.command('resume',1e4)
    c.advance(c.duration+1e4+233)
    assert.equal(c.index,1)
    assert.equal(c.elapsed,433)
    c.command('hold',c.at+100)
    c.command('next',c.at+4000)
    assert.equal(c.index,2);assert.equal(c.state,'held')
    c.command('resume',c.at+1000)
    c.advance(c.at+1240000)
    assert.equal(c.state,'done');assert.equal(c.left,0)
    c.command('reset',3e6)
    assert.equal(c.state,'lobby');assert.equal(c.index,0)
  }
})

test('operator records stay outside the served player and validate labels, swatches and duplicate registrations',t=>{
  const temp=mkdtempSync(join(tmpdir(),'pelagic-operator-'))
  t.after(()=>rmSync(temp,{recursive:true,force:true}))
  const db=join(temp,'operators.json')
  const values=['Brook','클럽 B','iris','해솔','Team 02','sunset']
  assert.equal(createDirectory(db,values),2)
  assert.throws(()=>createDirectory(db,values))
  assert.throws(()=>createDirectory('test-operator.json',values))
  assert.throws(()=>readInstructors(db,temp))
  const all=readInstructors(db)
  if(process.platform!=='win32')assert.equal(statSync(db).mode&0o077,0)
  assert.equal(instructors(all)(all[1].key).coach,'해솔')
  assert.throws(()=>instructors([...all,all[0]]))
  for(const coach of ['','<b>','a\u202eb','x'.repeat(100)]){
    assert.throws(()=>instructors([{...all[0],coach}]))
  }
  assert.throws(()=>instructors([{...all[0],swatch:'red;background:red'}]))
  assert.equal(instructors(all)(newKey()),undefined)
  assert.ok(!instructors(all)('').brand)
})

test('a delayed viewer sees a countdown only, and the remaining group becomes independent after a lost host',()=>{
  const host={rider:'san'},part={rider:'yuna'}
  host.room={members:new Map([['san',host],['yuna',part]])}
  const log=[]
  const lesson=host.room.lesson=new LiveClass(host,identity,'spin',(_ws,msg)=>log.push(msg))
  const signal=(p,value,now)=>lesson.receive(p,{op:'classAction',value},now)
  signal(host,'start',300)
  signal(part,'ready',800)
  signal(host,'smooth',1000)
  const latest=log.at(-1)
  assert.equal(latest.reply,'ready')
  assert.ok(validLesson(latest))
  for(const extra of [{identity:{...identity,brand:'<script>'}},{cue:'hold'},{left:-1},{index:42},
    {ttl:8123},{online:false},{counts:[2,2,2,2]},{reference:160}]){
    assert.ok(!validLesson({...latest,...extra}))
  }
  assert.equal(lessonReadout({...latest,at:1000},1020).title,'smooth')
  assert.equal(lessonReadout({...latest,at:1000},8700).title,'away')
  lesson.tick(60900)
  assert.equal(log.at(-1).index,1)
  assert.equal(log.at(-1).left,59400)
  assert.deepEqual(log.at(-1).counts,[0,0,0,0])
  host.room.members.delete('san')
  lesson.left(host,61500)
  assert.equal(log.at(-1).state,'held')
  assert.equal(log.at(-1).online,false)
  lesson.tick(151501)
  assert.deepEqual(log.at(-1),{op:'dismissed'})
  assert.ok(!host.room.lesson)
})

async function wait(condition,ms=3600){
  const limit=performance.now()+ms
  do{
    if(condition())return
    await new Promise(done=>setTimeout(done,7))
  }while(performance.now()<limit)
  assert.fail('Timed out waiting for '+String(condition))
}
async function game(t){
  const folder=mkdtempSync(join(tmpdir(),'pelagic-class-'))
  writeFileSync(join(folder,'index.html'),'Class test')
  const key=newKey()
  const {url,stop}=await hostRooms(0,{folder,coaches:[{key,...identity}]})
  const clients=[]
  const connect=request=>{
    const client=new RoomClient(url,()=>{},(addr,protocol)=>new WebSocket(addr,protocol,{origin:new URL(url).origin}))
    clients.push(client)
    client.connect(request)
    return client
  }
  t.after(async()=>{
    for(const c of clients)c.end()
    await stop()
    rmSync(folder,{recursive:true,force:true})
  })
  return {connect,key}
}

test('an instructor, a late participant, feedback and a reconnected leader use the actual room server',async t=>{
  const {key,connect}=await game(t)
  const owner=connect({...teach,access:key})
  await wait(()=>owner.directing)
  assert.deepEqual(owner.lesson.identity,identity)
  assert.ok(!owner.link.includes(key))
  const code=owner.data.code
  owner.command('start')
  await wait(()=>owner.lesson?.state==='running')
  const peer=connect(guest(code))
  await wait(()=>peer.lesson?.state==='running')
  assert.deepEqual(peer.lesson.identity,identity)
  assert.equal(peer.directing,false)
  assert.ok(!JSON.stringify(peer.lesson).includes(key))
  const run=new Ride({mode:'coast'})
  run.tick({watts:147,cadence:76},1/120)
  const energy=run.joules
  peer.publish(run,performance.now())
  await wait(()=>owner.samples().length===1)
  peer.command('ease')
  await wait(()=>owner.lesson?.counts[2]===1)
  owner.command('next')
  await wait(()=>peer.lesson?.index===1)
  assert.equal(peer.lesson.reply,'')
  owner.command('together')
  await wait(()=>peer.lesson?.cue==='together')
  owner.socket.terminate()
  await wait(()=>!peer.lesson?.online&&owner.state==='error')
  assert.equal(peer.lesson.state,'held')
  const third=connect(guest(code,'san'))
  await wait(()=>third.lesson)
  assert.notEqual(third.data.rider,'san')
  assert.ok(!third.directing)
  owner.reconnect()
  await wait(()=>owner.directing&&peer.lesson?.online)
  assert.equal(owner.lesson.state,'held')
  owner.command('resume')
  await wait(()=>peer.lesson?.state==='running')
  owner.end()
  await wait(()=>!peer.lesson)
  assert.ok(peer.connected&&third.connected)
  assert.equal(run.joules,energy)
})

test('only the issuing connection can progress a lesson, with no identity on a community class',async t=>{
  const {connect}=await game(t)
  const wrong=connect({...teach,access:newKey()})
  await wait(()=>wrong.error==='instructor')
  const host=connect(teach)
  await wait(()=>host.directing)
  assert.equal(host.lesson.identity.brand,'')
  const student=connect(guest(host.data.code))
  await wait(()=>student.lesson)
  student.command('start')
  assert.equal(student.lesson.state,'lobby')
  student.send({op:'classAction',value:'next'})
  await wait(()=>student.error==='invalid')
  assert.equal(host.lesson.index,0)
  assert.equal(host.lesson.state,'lobby')
})

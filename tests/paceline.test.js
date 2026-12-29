import {test} from 'node:test'
import assert from 'node:assert/strict'
import {WheelLine} from '../src/paceline.js'
import {Formation,plan,readPlan,savePlan} from '../src/formation.js'
import {Ride} from '../src/ride.js'
import {teamSheet} from '../src/groupMenu.js'
import {profile} from '../src/fit.js'
import {exchange,response} from '../src/riderGaze.js'

test('the following wheel keeps the same bend after a long stop and forgets it at a seek',()=>{
  const line=new WheelLine()
  const lane=d=>.86*Math.cos(.536*d)
  for(let i=0;i<=9000;i++)line.observe(i*.014,lane(i*.014))
  for(let i=0;i<40000;i++)line.observe(126,lane(126))
  assert.ok(line.n<=192)
  for(let s=115;s<125;s+=.157)assert.ok(Math.abs(line.at(s)-lane(s))<.0005)
  line.observe(33,.753)
  assert.equal(line.n,1)
  assert.ok(Math.abs(line.at(-3)-.753)<1e-5)
  line.observe(103,-.64)
  assert.equal(line.n,1)
})

test('pair order is explicit in both languages and older saved pairs settle in single file',()=>{
  let json
  const storage={getItem:()=>json,setItem:(key,value)=>{json=value}}
  for(const order of ['follow','lead']){
    const config=plan({kind:'pair',order,pace:'social'})
    assert.ok(savePlan(config,storage))
    assert.equal(readPlan(null,true,storage).order,order)
    for(const ko of [true,false]){
      const html=teamSheet(config,profile(),ko)
      assert.match(html,new RegExp('data-action="team-order-'+order+'" aria-pressed="true"'))
      assert.ok(html.includes(ko?'앞에서 이끌기':'Lead'))
      assert.ok(html.includes(ko?'뒤에서 따라가기':'Follow'))
      assert.doesNotMatch(html,/side by side|나란히/i)
    }
  }
  json=JSON.stringify({kind:'pair',pace:'social'})
  assert.equal(readPlan(null,true,storage).order,'follow')
  assert.equal(plan({order:'overlap'}).order,'follow')
})

for(const order of ['lead','follow'])test('partner stays in file through standing starts, coasting and corners · '+order,()=>{
  const sign=order==='lead'?-1:1
  for(const pace of ['social','rolling','surge']){
    const r=new Ride({mode:'coast',start:70})
    const f=r.formation=new Formation({kind:'pair',pace,order})
    f.reset(r)
    assert.ok((r.guide.s-r.s)*sign>2.8)
    let prev=r.guide.s,expected=0,drafts=0
    for(let i=0;i<120*37;i++){
      const watts=i<360||i>3000?0:i>1900?332:173
      r.tick({watts,cadence:watts?84:0,steer:i>1260&&i<1410?1:i>1500&&i<1700?-1:0},1/120)
      expected+=watts/120
      const ds=(r.guide.s-r.s)*sign
      assert.ok(ds>2.8&&ds<9)
      assert.ok(r.guide.s>=prev-1e-7)
      if(i<360)assert.equal(prev,r.guide.s)
      if(r.draft)drafts++
      prev=r.guide.s
    }
    assert.equal(drafts>0,order==='follow')
    assert.ok(Math.abs(r.joules-expected)<1e-6)
    assert.ok(f.together>18)
    r.seek(22150)
    assert.equal(r.draft,false)
    assert.ok(sign*(r.guide.s-r.s)>2.8)
    assert.equal(f.line.history?.n,order==='lead'?1:undefined)
  }
})

test('the front rider checks a shoulder, the rear nods, a blind bend suppresses both',()=>{
  const r={width:3.9,metric:1,pitch:0,curvature:0}
  for(const dir of [1,-1]){
    const a=response(),b=response()
    const ride={time:4.27,s:50,lane:1.2,r,speed:6,route:{sample:()=>r},
      formation:{line:{visible:true}},guide:{s:50+dir*3.6,lane:1.25}}
    exchange(a,b,ride,true)
    assert.ok(Math.abs((dir>0?b:a).turn)>.33)
    assert.equal((dir>0?a:b).turn,0)
    ride.time=4.61
    exchange(a,b,ride,true)
    assert.ok((dir>0?a:b).nod<-.043)
    exchange(a,b,{...ride,route:{sample:()=>({...r,curvature:.092})}},true)
    assert.equal(a.turn+b.nod+b.turn+a.nod,0)
  }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,Vector3} from 'three'
import {PedalDynamics,holdState} from '../src/pedalDynamics.js'
import {makeKnit} from '../src/knit.js'
import {rideHair} from '../src/groom.js'
import {athlete} from '../src/athlete.js'
import {surfaces,unpack} from '../src/riderData.js'
import {catalog} from '../src/wardrobe.js'
import {bodyForm} from '../src/fit.js'

const {PI,sin,cos,abs,hypot,max}=Math
const yuna=catalog().find(p=>p.name==='Yuna').fit
const finite=v=>assert.ok(v.every(Number.isFinite))
const distance=(a,b)=>Math.max(...a.map((value,i)=>abs(value-b[i])))
const near=(a,b,tolerance)=>assert.ok(abs(a-b)<tolerance,a+' vs '+b)
const windHair=style=>rideHair(new Group(),new Group(),style,0x332222,0xffffff,false,false).strands

// A controlled stroke with symmetric limb kinematics. The WebGL audit
// checks the same channels through the game's actual post-IK samples.
function stroke(d,t,theta,rpm=75,watts=235,speed=13,rise=.42,impact=0){
  const crank=theta+PI/2
  const torso={position:{x:.024*sin(crank),y:1+.01*cos(2*crank),z:.14}}
  const head={position:{x:.031*sin(crank),y:1.42+.012*cos(2*crank),z:-.36}}
  for(const side of [-1,1]){
    const a=theta+(side>0?PI:0),x=.12*side
    const hip={x,y:1,z:.174},knee={x,y:.72+.147*cos(a),z:-.134-.081*sin(a)}
    const foot={x,y:.404+.17*cos(a),z:.128-.17*sin(a)}
    d.joint(side,{x,y:1.29,z:-.16},{x,y:1.11+.021*cos(a),z:-.24},
      {x,y:.91,z:-.55},hip,knee,foot,.12*sin(a))
  }
  const state=Object.freeze({crank,watts,speed}),effort=Object.freeze({rpm,rise})
  d.brace(state,effort,0)
  return d.step(t,state,effort,torso,head,.91,impact,.1*sin(crank))
}

test('opposite muscle peaks, torque dependence and delayed relaxation after a stop',()=>{
  const d=new PedalDynamics(),peak=Array(14).fill(0),phase=[]
  const n=96
  for(let i=0;i<4*n;i++){
    const a=2*PI*i/n
    stroke(d,i/120,a)
    if(i<3*n)continue
    for(let j=0;j<14;j++)if(d.activation[j]>peak[j]){
      peak[j]=d.activation[j];phase[j]=360*(i%n)/n
    }
  }
  for(const i of [0,1,2,3,4,5,6])near(abs(phase[i]-phase[i+7]),180,4)
  assert.ok(phase[0]>20&&phase[0]<75&&phase[3]>phase[0])
  assert.ok(phase[1]>110&&phase[1]<170&&phase[2]>=phase[1])
  assert.ok(phase[4]>220&&phase[4]<310)
  const light=new PedalDynamics(),hard=new PedalDynamics()
  for(let j=0;j<=110;j++){
    stroke(light,j/120,2*PI*j/n,75,45)
    stroke(hard,j/120,2*PI*j/n,75,390)
  }
  assert.ok(hard.torque>7*light.torque&&hard.activation[0]>light.activation[0]*2)
  assert.ok(hard.skin[0]-light.skin[0]>.001)
  const theta=2*PI*110/n,hot=hard.heat
  stroke(hard,111/120,theta,0,0)
  assert.ok(hard.activation[0]>.1&&hard.torque===0)
  for(let i=112;i<=290;i++)stroke(hard,i/120,theta,0,0)
  assert.ok(hard.activation[0]<1e-6&&hard.heat<hot)
  assert.ok(abs(hard.skinV[0])<1e-6&&abs(hard.shear[0])<1e-6)
})

test('fascia glides towards the active belly between fixed tendons and relaxes',()=>{
  const d=new PedalDynamics()
  for(let i=0;i<=110;i++)stroke(d,i/120,2*PI*i/96,75,315)
  for(let k=0;k<14;k++){
    assert.equal(d.travel(k,0),0)
    assert.equal(d.travel(k,1),0)
  }
  assert.ok(d.travel(0,1/3)>.001&&d.travel(0,5/6)<-.0001)
  assert.ok(d.radial[3]>0&&d.radial[1]<0)
  const offset=d.travel(0,1/3)
  for(let i=111;i<351;i++)stroke(d,i/120,2*PI*110/96,0,0,7,0)
  assert.ok(abs(d.travel(0,1/3))<offset*.01)
  assert.ok(d.glideV.every(Number.isFinite))
})

test('fixed-time redraw, time cut, crank wrap and sprint samples have bounded state',()=>{
  const d=new PedalDynamics()
  for(let i=0;i<=600;i++){
    const t=i/90,a=t*PI*6
    stroke(d,t,a%(2*PI),180,1800,35,.96,i%59===0?1.3:0)
    assert.equal(d.reset,!i)
    for(const field of [d.skin,d.shear,d.glide,d.radial,d.glideV,d.fiber,d.activation,d.tension,d.balance])finite(field)
    assert.ok(d.skin.every(v=>v>=-.0029&&v<=.009))
    assert.ok(d.fiber.every(v=>v>=.64&&v<=1.24))
    assert.ok(d.activation.every(v=>v>=0&&v<=1))
  }
  const serial=d.serial,saved=d.skin.slice(),a=(600/90*PI*6)%(2*PI)
  assert.equal(stroke(d,600/90,a,180,1800,35,.96),false)
  assert.equal(d.serial,serial)
  const resume=holdState(d)
  stroke(d,7200,.58)
  assert.ok(d.reset&&d.steps===1&&d.velocity.every(v=>v===0))
  const resting=d.skin.slice()
  stroke(d,7200,3.2)
  stroke(d,7200,.58)
  assert.deepEqual(d.skin,resting)
  resume()
  assert.equal(d.serial,serial);assert.deepEqual(d.skin,saved)
})

test('bank, lean, braking and free flight resolve in bicycle coordinates',()=>{
  const d=new PedalDynamics(),anchor={position:new Vector3(0,1,0)}
  const sample=(time,speed,roll,road,flying=0)=>d.step(time,{crank:1,watts:0,speed,flying},
    {rpm:0,rise:0},anchor,anchor,.8,0,roll,road)
  const bend=.045,bank=-.08
  const lean=-Math.atan(100*bend/9.81)
  sample(1,10,lean-bank,{bank,curvature:bend})
  near(d.frameX,0,1e-8)
  near(d.frameY+9.81,hypot(9.81,4.5),1e-8)
  for(let j=1;j<=60;j++)sample(1+j/60,10-j/30,0,{pitch:0})
  near(d.frameZ,-2,1e-6)
  sample(2.01,8,lean,{curvature:bend},.4)
  near(d.frameX,0,1e-8);near(d.frameY,-9.81,1e-8);near(d.frameZ,0,1e-8)
  sample(10,8,0,{pitch:.13})
  near(d.frameZ,9.81*sin(.13),1e-8)
})

test('a steady stroke converges across 30, 60 and 120 Hz including cloth and hair',()=>{
  function track(fps){
    const d=new PedalDynamics(),top=makeKnit(yuna)[3],hair=windHair('tail')
    const zero=new Vector3(),frames=[]
    for(let i=0;i<=2*fps;i++){
      const t=i/fps
      stroke(d,t,t*PI*2.5)
      top.solve(d,d.reset)
      hair.step(t,.8,d.roll,zero,-1.03,d)
      if(i>=fps&&i%(fps/30)===0)frames.push([d.skin.slice(),top.lift.slice(),hair.q.slice(),d.glide.slice()])
    }
    return frames
  }
  const ref=track(120)
  for(const fps of [30,60]){
    const row=track(fps)
    for(let i=0;i<ref.length;i++){
      assert.ok(distance(ref[i][0],row[i][0])<.00045)
      assert.ok(distance(ref[i][1],row[i][1])<.00025)
      assert.ok(distance(ref[i][2],row[i][2])<.004)
      assert.ok(distance(ref[i][3],row[i][3])<.00045)
    }
  }
})

test('fitted knit has sewn edges, frictional contact, signed strain and no cut impulse',()=>{
  const panels=makeKnit(yuna),d=new PedalDynamics()
  assert.equal(panels.reduce((sum,p)=>sum+p.count,0),344)
  let lift=0,slide=0,stretch=0,compress=0
  for(let tick=0;tick<=95;tick++){
    const t=tick/60
    stroke(d,t,t*PI*3,90,327,24,.7,tick===45?.67:0)
    for(const p of panels){
      p.solve(d,d.reset)
      if(!tick)assert.ok(p.v.every(x=>x===0))
      for(let i=0;i<p.count;i++){
        const j=i*3
        if(!p.movable[i])for(let k=j;k<j+3;k++)near(p.p[k],p.skin[k],2e-8)
        const gap=(p.p[j]-p.skin[j])*p.normal[i*2]+(p.p[j+2]-p.skin[j+2])*p.normal[2*i+1]
        assert.ok(gap>=-1e-7&&gap<.005301)
        lift=max(lift,gap);slide=max(slide,abs(p.slip[i]))
        stretch=max(stretch,p.strain[i]);compress=max(compress,-p.strain[i])
      }
    }
  }
  assert.ok(lift>.0005&&slide>.0001&&stretch>.002&&compress>.002)
})

test('hair conserves guide lengths, responds during freewheel, keeps roots and restores highlights',()=>{
  for(const style of ['wave','cascade','braid','tail','twins','sideTail','long','half']){
    const s=windHair(style),p=new Vector3(.009,.033,.011)
    const d=new PedalDynamics()
    const drive=(t,speed)=>{
      stroke(d,t,.2,0,0,speed,0)
      s.step(t,speed/16,.06,p,-1.034,d)
    }
    drive(0,0)
    const calm=s.q.slice()
    for(let i=1;i<=56;i++)drive(i/60,24)
    const q=s.q.slice(),omega=s.omega.slice(),v=s.v.slice()
    assert.ok(s.maximumError<1e-6)
    assert.ok(distance(q,calm)>.01)
    for(let i=0;i<s.count;i++){
      const [a,b]=s.ranges.subarray(2*i,2*i+2)
      near(q[3*a],s.rest[3*a]+p.x*s.pin[a],1e-7)
      near(q[3*a+1],s.rest[3*a+1]+p.y*s.pin[a],1e-7)
      near(q[3*a+2],s.rest[3*a+2]+p.z*s.pin[a],1e-7)
      for(let j=a+1;j<=b;j++){
        const k=3*j
        near(hypot(q[k]-q[k-3],q[k+1]-q[k-2],q[k+2]-q[k-1]),s.length[j],1.2e-7)
      }
    }
    const attrs=[s.position,s.normal,s.tangent],before=attrs.map(a=>a.array.slice())
    const resume=s.checkpoint()
    for(let j=57;j<=65;j++)drive(j/60,4)
    assert.ok(distance(q,s.q)>.001)
    resume()
    assert.deepEqual(s.q,q);assert.deepEqual(s.omega,omega);assert.deepEqual(s.v,v)
    for(const [i,a] of attrs.entries()){
      finite(a.array);assert.deepEqual(a.array,before[i])
    }
    // Coincident UV vertices must not tear as the cross section turns.
    for(let k=0;k<s.sections.length;k+=2){
      const i=3*s.sections[k],j=i+3*s.sections[k+1]
      for(let c=0;c<3;c++)near(before[0][i+c],before[0][j+c],1e-7)
    }
  }
})

function loadModel(){
  for(const key of ['heads','body','surface','cloth','forms']){
    const b=readFileSync(new URL('../public/rider/'+key+'.bin',import.meta.url))
    Object.assign(surfaces,unpack(Uint8Array.from(b).buffer))
  }
}
const a=new Vector3(),b=new Vector3(),c=new Vector3()
function area(target,p,i,j,k){
  a.fromArray(p,i*3);b.fromArray(p,j*3).sub(a);c.fromArray(p,k*3).sub(a)
  return target.crossVectors(b,c)
}

test('the real Yuna surface keeps contact rings, face orientation and the undeformed fit',()=>{
  loadModel()
  for(const outfit of ['contour','hardtop']){
    const suit=athlete(new Group(),{...yuna,outfit}),g=suit.mesh.geometry
    const {position,cutPoint,living,zones}=g.attributes
    const p=position.array,tri=g.index.array
    const n=new Vector3(),m=new Vector3()
    for(const value of [-100,0,100]){
      suit.reshape({...yuna,outfit,...Object.fromEntries(bodyForm.map(key=>[key,value]))})
      const rest=p.slice(),d=new PedalDynamics()
      let smallest=1,travel=0
      for(let i=0;i<54;i++){
        const t=i/60
        stroke(d,t,t*175*PI/30,175,1900,36,1,i%21===0?1.56:0)
        suit.surface.apply(d)
        if(i%3)continue
        for(let j=0;j<tri.length;j+=3){
          area(n,rest,tri[j],tri[j+1],tri[j+2])
          if(n.lengthSq()<1e-18)continue
          area(m,p,tri[j],tri[j+1],tri[j+2])
          smallest=Math.min(smallest,n.dot(m)/n.lengthSq())
        }
        for(let j=0;j<position.count;j++){
          const k=j*3
          const r=hypot(rest[k]-p[k],rest[k+1]-p[k+1],rest[k+2]-p[k+2])
          if(cutPoint.getY(j)>=.518||zones.getW(j)>.55||cutPoint.getY(j)<-.762)assert.equal(r,0)
          travel=max(travel,r)
        }
      }
      assert.ok(smallest>.15,'local area '+smallest)
      assert.ok(travel>.002&&travel<.012)
      assert.ok(suit.surface.binding.ids.length>10000)
      finite(living.array)
      const moved=p.slice(),fabric=living.array.slice(),panels=suit.surface.panels
      const before=panels.map(k=>k.v.slice())
      const state=holdState(d),resume=suit.surface.checkpoint()
      stroke(d,12,1,0,0,0,0)
      suit.surface.apply(d)
      state();resume();suit.surface.apply(d)
      assert.deepEqual(p,moved)
      assert.deepEqual(living.array,fabric)
      panels.forEach((k,j)=>assert.deepEqual(k.v,before[j]))
      suit.surface.unpose()
      assert.deepEqual(p,rest)
      assert.ok(living.array.every(x=>x===0))
    }
    suit.dispose()
  }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,ShaderLib,Vector3} from 'three'
import {surfaces,unpack} from '../src/riderData.js'
import {athlete} from '../src/athlete.js'
import {gnmFace} from '../src/face.js'
import {studioLook,openRecipe,recipe,starterByName,mergeLook} from '../src/wardrobe.js'
import {readSettings} from '../src/collection.js'
import {profile} from '../src/fit.js'
import {holdState} from '../src/pedalDynamics.js'
import {club,teamFit} from '../src/formation.js'
import {studies,studyFor,isYuna} from '../src/openStudio/look.js'
import {shapeStudio,StudioResponse} from '../src/openStudio/silhouette.js'
import {fitFrontLocks} from '../src/shoulder.js'

const original=starterByName('Yuna').fit
const file=data=>new File([JSON.stringify(data)],'open-studio.json')
for(const asset of ['body','heads','surface','expressions','forms','cloth']){
  const data=readFileSync(new URL('../public/rider/'+asset+'.bin',import.meta.url))
  Object.assign(surfaces,unpack(Uint8Array.from(data).buffer))
}
test('Studio studies keep the selected bicycle and original rider cards unchanged',()=>{
  assert.ok(isYuna(original)&&isYuna(teamFit(original)))
  assert.ok(club().every(m=>!isYuna(m.fit)))
  const before=profile({bike:'arch',mtb:'coil',paint:'pearl',pavement:'mtbPaved'})
  for(const key of ['marl','satin','drape']){
    const p=studioLook(before,key)
    for(const k of ['bike','mtb','paint','pavement'])assert.equal(p[k],before[k])
    for(const k of ['cheeks','jaw','nose','height','iris'])assert.equal(p[k],original[k])
    assert.equal(p.studioFabric,key)
    assert.deepEqual(openRecipe(recipe('Yuna',p,{})).fit,p)
    assert.equal(mergeLook(original,p,'outfit').studioFabric,key)
    assert.equal(mergeLook(p,original,'outfit').studioFabric,undefined)
    assert.equal(profile({...p,model:'male'}).studioFabric,undefined)
    assert.equal(profile({...p,outfit:'raceKit'}).studioFabric,undefined)
  }
  assert.equal(original.studioFabric,undefined)
  assert.throws(()=>studioLook(before,'__proto__'))
})

test('Only the selected Open Studio actor is imported, including safe custom settings',async()=>{
  const actor={id:4,name:'유나',fit:original,shape:{enabled:true,dynamic:false,round:true,fullness:71,support:42},fabric:{mode:'marl'}}
  const scene={selected:1,actors:[{id:1,name:'진',fit:starterByName('Jin').fit},actor],prompt:'unrelated'}
  for(const version of [1,2]){
    const source={format:'open-studio',version,scene}
    const card=await readSettings(file(source))
    assert.equal(card.name,'유나')
    assert.deepEqual(studyFor(card.fit),{...studies.marl,fullness:71,support:42,dynamic:false})
    assert.deepEqual(openRecipe(card),card)
    assert.ok(!JSON.stringify(card).includes('unrelated'))
    assert.equal(studyFor(studioLook(card.fit,'satin')).support,40)
    assert.equal((await readSettings(file({...source,scene:{...scene,selected:0}}))).name,'진')
    await assert.rejects(readSettings(file({...source,scene:{...scene,selected:2}})))
    for(const shape of [{support:-1},{fullness:101},{dynamic:'false'}]){
      const invalid={...actor,shape:{...actor.shape,...shape}}
      await assert.rejects(readSettings(file({...source,scene:{selected:0,actors:[invalid]}})))
    }
  }
})

test('Additional portrait targets preserve the common collar and follow facial effort',()=>{
  const rig=gnmFace(new Group(),original),mesh=rig.face,g=mesh.geometry
  assert.deepEqual(g.morphAttributes.position.slice(3).map(t=>t.name),['browLift','cheekLift','alarBreath'])
  assert.equal(g.morphAttributes.normal.length,6)
  const targets=g.morphAttributes.position.slice(3)
  for(const t of targets){
    assert.ok(t.array.every(Number.isFinite)&&t.array.some(x=>x!==0))
    for(let i=0;i<t.count;i++)if(g.attributes.position.getY(i)<-.116){
      assert.equal(Math.abs(t.getY(i))+Math.abs(t.getX(i))+Math.abs(t.getZ(i)),0)
    }
  }
  rig.express(.15,0,0,false,true)
  const first=mesh.morphTargetInfluences.slice(3)
  rig.express(.95,2,13,false,true)
  assert.notDeepEqual(mesh.morphTargetInfluences.slice(3),first)
  const shader={uniforms:{},vertexShader:ShaderLib.standard.vertexShader,fragmentShader:ShaderLib.standard.fragmentShader}
  mesh.material.onBeforeCompile(shader)
  for(const code of ['float oilMap=','float causticMask=','float specResponse=','float pupil=.457'])assert.ok(shader.fragmentShader.includes(code),code)
  assert.ok(!shader.fragmentShader.includes('hairMargin'))
  assert.equal(gnmFace(new Group(),starterByName('Jin').fit).face.morphTargetInfluences.length,3)
})

test('Study shape leaves all panel coordinates, contact rings and shared data intact',()=>{
  const before=surfaces['female.surface'].slice()
  const still=athlete(new Group(),{...studioLook(original,'marl'),studioFullness:0})
  const first=still.mesh.geometry.attributes
  for(const name of ['marl','satin','drape']){
    const suit=athlete(new Group(),studioLook(original,name))
    const {cutPoint,position,zones}=suit.mesh.geometry.attributes
    assert.deepEqual(cutPoint.array,first.cutPoint.array)
    let count=0
    for(let i=0;i<position.count;i++){
      const k=i*3
      if([0,1,2].every(n=>position.array[k+n]===first.position.array[k+n]))continue
      assert.ok(cutPoint.getY(i)>.27&&cutPoint.getY(i)<.502&&zones.getX(i)<.5)
      count++
    }
    assert.ok(count>100)
    assert.equal(suit.mesh.material.defines.YUNA_STUDIO,1)
    assert.equal(!!suit.mesh.material.defines.YUNA_SCOOP,studies[name].round)
    suit.dispose()
  }
  still.dispose()
  assert.deepEqual(surfaces['female.surface'],before)
})

test('Columns are bounded at 30–120 Hz, pause exactly and reset on a discontinuity',()=>{
  for(const hz of [30,60,120]){
    const response=new StudioResponse(studies.marl)
    const sample=t=>response.step(t,.6,.08,1,.02,.1,{ax:2,ay:3*Math.sin(t*12)})
    for(let i=0;i<=hz;i++)sample(i/hz)
    const atRest=response.nodes.slice(),restore=holdState(response)
    assert.ok(atRest.every(x=>Number.isFinite(x)&&Math.abs(x)<.031))
    assert.notEqual(atRest[1],atRest[4])
    assert.notEqual(atRest[6],(atRest[1]+atRest[4])/2)
    sample(1)
    assert.deepEqual(response.nodes,atRest)
    sample(2)
    assert.ok(response.nodes.every(x=>x===0))
    restore()
    assert.deepEqual(response.nodes,atRest)
    sample(.5)
    assert.ok(response.nodes.every(x=>x===0))
  }
})

test('Fabric follow-through uses the requested time constant, with a stationary option',()=>{
  function follow(study){
    const r=new StudioResponse(study)
    for(let i=0;i<5;i++)r.step(i/120,.5,0,0,.5,0,{ax:0,ay:2})
    return r.nodes
  }
  const a=follow({...studies.marl,lag:studies.satin.lag}),b=follow({...studies.marl,lag:studies.drape.lag})
  assert.deepEqual(a.slice(0,6),b.slice(0,6))
  assert.ok(Math.abs(a[6])>Math.abs(b[6]))
  assert.ok(follow({...studies.marl,dynamic:false}).every(x=>x===0))
})

test('Yuna keeps a shallow supported profile above the fitted band in every kit',()=>{
  for(const p of [original,teamFit(original),{...original,outfit:'hardtop'},
    ...['marl','satin','drape'].map(k=>studioLook(original,k))]){
    const suit=athlete(new Group(),p)
    const {position:rest}=suit.frontPanel
    const {cutPoint,position}=suit.mesh.geometry.attributes
    assert.notEqual(rest,position.array)
    let upper=0,lower=0,base=0,peak=0
    for(let j=0;j<rest.length;j+=3){
      const a=Math.abs(cutPoint.array[j]),y=cutPoint.array[j+1],z=cutPoint.array[j+2]
      if(y<=.27||y>=.502||a>=.186||z>=-.032||surfaces['kit.zones'][4*j/3]>=128){
        for(let k=j;k<j+3;k++)assert.equal(rest[k],cutPoint.array[k])
        continue
      }
      base=Math.max(base,-z)
      peak=Math.max(peak,-rest[j+2])
      if(a<.043||a>.090)continue
      if(y>.395&&y<.44){
        assert.ok(rest[j+2]>=z,'upper panel bulge')
        upper++
      }
      if(y>.335&&y<.36){
        assert.ok(z-rest[j+2]>.003&&z-rest[j+2]<.012)
        lower++
      }
    }
    assert.ok(upper>5&&lower>5)
    assert.ok(peak>base+.003&&peak<base+.011)
    suit.dispose()
  }
  const other=athlete(new Group(),starterByName('Jin').fit)
  assert.equal(other.frontPanel,null)
  other.dispose()
})

test('Zero reverts to the cut. Sliders keep the surface oriented without folding',()=>{
  const suit=athlete(new Group(),original),g=suit.mesh.geometry
  const base=g.attributes.cutPoint.array,tri=g.index.array
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),before=new Vector3(),after=new Vector3()
  const normal=(buf,i,out)=>{
    a.fromArray(buf,tri[i]*3);b.fromArray(buf,tri[i+1]*3);c.fromArray(buf,tri[i+2]*3)
    return out.crossVectors(b.sub(a),c.sub(a))
  }
  for(const support of [0,44,100]){
    let peak=0
    for(const fullness of [0,25,76,100]){
      const p=base.slice()
      const pattern=shapeStudio(p,surfaces['kit.zones'],{fullness,support})
      assert.deepEqual(pattern,base)
      if(!fullness)assert.deepEqual(p,base)
      let current=0
      for(let i=0;i<tri.length;i+=3){
        const j=3*tri[i],k=3*tri[i+1],l=3*tri[i+2]
        if(base[j+2]===p[j+2]&&base[k+2]===p[k+2]&&base[l+2]===p[l+2])continue
        current=Math.max(current,-p[j+2],-p[k+2],-p[l+2])
        normal(base,i,before);normal(p,i,after)
        assert.ok(before.dot(after)>.60*before.lengthSq(),'inverted or collapsed panel')
      }
      if(fullness)assert.ok(current>peak)
      peak=current
    }
  }
  suit.dispose()
})

test('Only front guides near a fitted panel are seated. Preserve roots, ends and the mesh',()=>{
  const model=athlete(new Group(),original)
  const panel=model.frontPanel,rest=panel.position.slice()
  const guide=[[.08,-.071,-.07],[.077,-.291,-.109],[.07,-.345,-.200],[.084,-.459,-.171]]
  const points=guide.map(p=>p.slice())
  fitFrontLocks([{points}],panel)
  assert.deepEqual(points[0],guide[0])
  assert.deepEqual(points[3],guide[3])
  // A guide inside the panel moves outward and a floating guide settles.
  assert.ok(points[1][2]<guide[1][2])
  assert.ok(points[2][2]>guide[2][2])
  points.forEach(([x,y,z],i)=>{
    assert.equal(x,guide[i][0]);assert.equal(y,guide[i][1])
    assert.ok(Math.abs(z-guide[i][2])<=.041)
  })
  assert.deepEqual(panel.position,rest)
  const missing=guide.map(p=>p.slice())
  fitFrontLocks([{points:missing}],{position:rest,index:[]})
  assert.deepEqual(missing,guide)
  model.dispose()
})

test('Extra support damps the upper panel without locking out the lower band',()=>{
  function amplitudes(support){
    const r=new StudioResponse({...studies.drape,support})
    let upper=0,lower=0
    for(let j=0;j<240;j++){
      const t=j/60
      r.step(t,.74,.04,1,0,.1,{ax:0,ay:2*Math.sin(t*2*Math.PI*84/60)})
      if(j>=120){upper+=r.nodes[0]**2;lower+=r.nodes[2]**2}
    }
    return [upper,lower]
  }
  const loose=amplitudes(0),standard=amplitudes(44),tight=amplitudes(100)
  for(const i of [0,1])assert.ok(loose[i]>standard[i]&&standard[i]>tight[i]&&tight[i]>0)
  assert.ok(standard[0]<standard[1])
})

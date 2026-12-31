// SPDX-License-Identifier: MIT
import {test} from 'node:test'
import {strict as a} from 'node:assert'
import {Group,Matrix4,Vector3} from 'three'
import {mapped} from '../tools/korea/places/check-sightlines.mjs'
import {District} from '../src/korea/places/index.js'
import {seongsuStation,seongsuOffset,seongsuWeight,southSun,pavementWeight} from '../src/korea/places/seongsu.js'
import {solarShade,southBlockers} from '../src/korea/places/seongsu-light.js'
import {treeClearance} from '../src/korea/places/seongsu-green.js'
import {eyeLight} from '../src/korea/daylight.js'
import {Actor} from '../src/korea/people/actor.js'
import {rig} from '../src/korea/people/motion.js'
import {getApproach} from '../src/korea/approach.js'

const modes=['kr-river-01','kr-cross-03']
const close=(x,y,t=1e-6)=>a.ok(Math.abs(x-y)<=t,[x,y,t].join(' '))
function atCrossing(visit){
  return modes.map(id=>{
    const {route,doc,data,seoul,pack}=mapped(id)
    const root=new Group(),district=new District(root,route,doc,data,seoul,pack)
    const station=seongsuStation(route)
    const {ctx}=district
    const sun=ctx.finishes.uniforms.krSun.value.set(southSun.x,.84-.73*.079+.15,southSun.z).normalize()
    try{return visit({route,ctx,district,station,sun})}
    finally{district.dispose();a.equal(root.children.length,0)}
  })
}
test('The two Seongsu approaches share a metre-based envelope, with no match in other districts',()=>{
  for(const id of modes){
    const s=seongsuStation(id)
    a.equal(s,getApproach(id,'seongsu').station)
    for(const x of [-203,-202,372,373])a.equal(seongsuWeight({mode:id},s+x),0)
    for(const x of [-152,-73,0,51,172,325])a.equal(seongsuWeight(id,s+x),1)
    for(const x of [-182,350])a.ok(seongsuWeight(id,s+x)>0&&seongsuWeight(id,s+x)<1)
    close(seongsuOffset(id,s+101.771),101.771)
  }
  for(const id of ['kr-city-01','kr-cross-02','tokyo','surf',null]){
    a.equal(seongsuWeight(id,7614.6),0)
    a.equal(seongsuWeight(id,13501.68),0)
  }
})
test('Projected sun and the open sky follow separate deck edges on the two Han routes',()=>{
  const masks=atCrossing(({ctx,district,station:s,sun,route})=>{
    const blockers=southBlockers(ctx)
    const dark=(u,x=.647)=>district.shadeAtStation(s+u,x)
    a.ok(dark(-54)<.01&&dark(0)>.99&&dark(25)<.01)
    a.ok(district.shade(s+54.25)<.01&&dark(54.25)>.97&&dark(54.25,-4.25)<.04)
    a.ok(dark(44)<.01&&dark(60)>.93)
    a.equal(pavementWeight(route,s-180),1)
    a.ok(pavementWeight(route,s-181)<1&&pavementWeight(route,s-181)>.99)
    a.equal(pavementWeight(route,s+361),1)
    a.equal(pavementWeight(route,s+434),0)
    a.ok(district.shade(s+67)>.9&&dark(67)<.1)
    a.equal(district.shadeAtStation(s-321),district.shade(s-321))
    const r=route.sample(s+54.25,true)
    close(solarShade(blockers,r,.647,sun),dark(54.25))
    close(solarShade(blockers,r,.647,sun,50),0)
    const light=eyeLight(new Vector3(),0,0,0,dark(54.25))
    const roof=eyeLight(new Vector3(),1,0,0,0)
    a.ok(light.x<roof.x&&light.y>roof.y)
    const mask=[]
    for(let i=-45*8;i<=91*8;i++){
      const y=dark(i/8)
      a.ok(y>=0&&y<=1)
      if(mask.length)a.ok(Math.abs(y-mask.at(-1))<.161)
      mask.push(y)
    }
    return mask
  })
  // Both routes retain their separately conditioned grades. Test the actual
  // four deck boundaries in metres, allowing a partial shadow width (.875 m).
  const edges=masks.map(mask=>mask.flatMap((y,i)=>i&&(y>.5)!==(mask[i-1]>.5)?[i/8-45]:[]))
  for(const list of edges)a.equal(list.length,4)
  for(const [i,boundary] of edges[0].entries())close(edges[1][i],boundary,.875)
})
test('Only the local stand acquires willow, hedge and embankment instances and returns their buffers',()=>{
  const checks=atCrossing(({district,station:s,sun,route,ctx})=>{
    const group=district.trees
    group.update(s-930,true,null)
    a.equal(group.garden,undefined)
    // The right bank has to shade the approach on both tracks. Check
    // the footprint with the preset sun instead of counting draw calls.
    group.update(s-182,true,null)
    const row=ctx.penumbra.trees.filter(t=>t.s>=s-184&&t.s<s-143&&t.lane>4&&t.lane<7&&t.radius>3.3)
    a.ok(row.length>=4)
    for(const t of row){
      const r=route.sample(t.s,true)
      const x=t.lane-(sun.x*r.dn+sun.z*r.dx)*t.height/sun.y
      a.ok(Math.abs(x)<t.radius)
    }
    group.update(s-60,true,null)
    const {crown,hanging,hedge,shell,wood,slopes,access,cut}=group.garden
    a.ok(crown.mesh.count>=4&&hanging.mesh.count>=3&&hedge.mesh.count+shell.mesh.count>=70)
    let disposed=0
    const extra=[crown,hanging,hedge,shell,wood,access,cut,...slopes.map(x=>x.group)]
    a.ok(cut.mesh.count>0&&cut.mesh.count<cut.limit)
    for(const {mesh} of extra){
      a.ok(mesh.geometry.attributes.position.count>0)
      a.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
      mesh.addEventListener('dispose',()=>disposed++)
    }
    const snapshot=crown.mesh.instanceMatrix.array.slice(0,16*crown.mesh.count)
    group.update(s-60,false,null)
    a.ok(hanging.mesh.count<crown.mesh.count)
    a.equal(cut.mesh.count,0)
    for(let d=-225;d<=424;d+=11){
      group.update(s+d,true,null)
      const {trunk,crown,leaves}=group.templates[0]
      for(const item of [hedge,shell,cut,trunk,crown,leaves])a.ok(item.mesh.count<item.limit,item.mesh.name)
    }
    group.update(s+978,true,null)
    for(const {mesh} of extra)a.ok(!mesh.visible&&!mesh.count)
    group.update(s-60,true,null)
    a.deepEqual(crown.mesh.instanceMatrix.array.slice(0,16*crown.mesh.count),snapshot)
    // The enclosing District owns removal of the entire population.
    a.equal(disposed,0)
    return ()=>a.equal(disposed,extra.length)
  })
  for(const check of checks)check()
})
test('A tree behind a local ramp clears the underside even half way between abutments',()=>{
  const decks=[{row:{width:7},spans:[{start:{point:[0,10],base:8},end:{point:[80,-10],base:14}}]}]
  close(treeClearance(decks,40,0,1,12),(11-1-1.87)*.741)
  close(treeClearance(decks,40,30,1,12),12)
  close(treeClearance(decks,40,0,12,7),0)
})
test('Dancing moves the frame without rotating a contact off the bank, and a small front tyre has a shorter patch',()=>{
  const actor=new Actor(new Group())
  const matrix=new Matrix4(),q=new Matrix4(),normal=new Vector3()
  try{
    for(const role of ['low','road','city']){
      actor.set(role,3,{posture:'dance',compact:true})
      const g=rig(actor.person)
      for(const roll of [-.192,.0,.165]){
        actor.root.rotation.set(0,0,roll+.035,'YXZ')
        actor.update({crank:1.09,watts:371,rpm:86,roll})
        actor.root.updateMatrixWorld(true)
        const m=actor.batch.draw.get('shadow')
        a.equal(m.count,3)
        const length=[]
        for(const [i,axle] of [g.front,g.rear].entries()){
          m.getMatrixAt(i+1,matrix)
          q.multiplyMatrices(m.matrixWorld,matrix)
          normal.setFromMatrixColumn(q,1).normalize()
          close(normal.x,-Math.sin(.035));close(normal.y,Math.cos(.035))
          close(q.elements[14],axle.z)
          length.push(normal.setFromMatrixColumn(q,2).length())
        }
        close(length[0]/length[1],Math.sqrt(g.front.y/g.rear.y))
        if(role==='low')a.ok(length[0]<length[1])
        a.deepEqual(actor.batch.anchor.elements,new Matrix4().elements)
      }
    }
  }finally{actor.dispose()}
})

test('Seongsu trees stay clear of the support wall, the service cabin and the access steps on both routes',()=>{
  atCrossing(({route,district,station:s})=>{
    const group=district.trees,point=new Vector3(),matrix=new Matrix4()
    const p=route.sample(s,true)
    for(const high of [false,true]){
      for(const d of [-89,-22,-16,0,26,47,97]){
        group.update(s+d,high,null)
        const garden=group.garden
        // Regression site of an isolated trunk inside the 26.55 m bearing.
        a.ok(garden.touchesStone(p.x+26.55*p.dn+2*p.dx,p.z+26.55*p.dx-2*p.dn,0))
        a.equal(garden.touchesStone(p.x,p.z,10),false)
        for(const stand of [group.templates[0].trunk,group.templates[0].crown,...group.groves]){
          const mesh=stand.mesh
          for(let i=0;i<mesh.count;i++){
            mesh.getMatrixAt(i,matrix);point.setFromMatrixPosition(matrix)
            a.ok(!garden.touchesStone(point.x,point.z,.2),mesh.name+' at '+point.toArray())
          }
        }
      }
    }
  })
})

test('The two privet draws keep every bed, its shade and local outline on both Han rides',()=>{
  atCrossing(({district,station:s,ctx})=>{
    const group=district.trees
    group.update(s-60,true,null)
    const garden=group.garden
    const {hedge,shell}=garden
    const [near,far]=[hedge.mesh,shell.mesh]
    a.equal(near.material,far.material)
    a.equal(near.geometry.index.count/3,234)
    a.equal(far.geometry.index.count/3,36)
    for(const k of ['position','normal','color','uv']){
      a.equal(near.geometry.attributes[k],far.geometry.attributes[k])
    }
    for(const i of far.geometry.index.array)a.ok(i<92)
    const transforms=m=>Array.from({length:m.count},(_,i)=>[
      ...m.instanceMatrix.array.subarray(i*16,i*16+16),
      ...m.instanceColor.array.subarray(i*3,i*3+3)].join('|'))
    const snapshot=()=>[...transforms(near),...transforms(far)].sort()
    const shade=()=>ctx.penumbra.trees.map(p=>[p.s,p.lane,p.height,p.radius])
    for(const d of [-181,-139,-72,-47,0,37,74]){
      const pos=s+d
      group.key=null
      group.update(pos,true,null)
      const rows=snapshot(),shadows=shade()
      a.ok(near.count&&far.count)
      a.equal(new Set(rows).size,rows.length)
      a.ok(near.count*234+far.count*36<.55*rows.length*234)
      const detail=transforms(near)
      group.key=null
      group.update(Math.floor(pos/13)*13+12.999,true,null)
      a.deepEqual(transforms(near),detail)
      group.key=null
      try{
        garden.shell=hedge
        group.update(pos,true,null)
        a.equal(far.count,0)
        a.deepEqual(snapshot(),rows)
        a.deepEqual(shade(),shadows)
      }finally{garden.shell=shell}
    }
  })
})

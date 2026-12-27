import test from 'node:test'
import assert from 'node:assert/strict'
import {Route,clamp} from '../src/route.js'
import {V} from '../src/models.js'
import {Works,finish} from '../src/coastV1Kit.js'
import {spanDesign,landmark,pier} from '../src/coastV1Bridge.js'
import {villa,bellTower,threshold,houseCount} from '../src/coastV1Houses.js'
import {access,connectDoor,reserveSteps,steps} from '../src/coastV1Street.js'

function assemble(route,centre,origin){
  const plan={centre,half:108,tower:36,narrow:false,suspension:true}
  const design=spanDesign(plan,route)
  const mesh=new Works()
  const point=(r,x,h)=>V(r.x+x,r.y+h+clamp(x,-r.width,r.width)*r.bank,origin-r.s)
  for(let s=centre-107;s<=centre+107;s++){
    const r=route.sample(s)
    r.span=plan
    r.softness=0
    r.bridge=1
    landmark(mesh,r,origin)
    pier(mesh,r,origin-s,false,point)
  }
  return {design,mesh}
}

test('The suspension cables are straight in plan and sag above the banked deck',()=>{
  const route=new Route()
  const {design:{kind,arc,at,l,r,wing}}=assemble(route,845,792)
  assert.equal(kind,'suspension')
  for(let i=l;i<=r;i++){
    const t=(i-l)/(r-l)
    const x=at(l).x*(1-t)+at(r).x*t
    assert.ok(wing>=Math.abs(x-at(i).x)+at(i).width+.99)
    assert.ok(arc(i)-at(i).y>=2.4)
  }
  assert.ok(arc((l+r)/2)<(arc(l)+arc(r))/2-4)
})

test('Pylons, braces, hangers, shoes and portals remain outside the cycling envelope after recentering',()=>{
  const route=new Route()
  for(const [centre,kind] of [[845,'suspension'],[5601,'stays'],[8105,'bow'],[34725,'truss']]){
    const origin=Math.floor(centre/72)*72
    const {design,mesh}=assemble(route,centre,origin)
    const shifted=assemble(route,centre,origin+72).mesh
    assert.equal(design.kind,kind)
    assert.equal(mesh.pos.length,shifted.pos.length)
    assert.ok(mesh.pos.length>120)
    const cache=new Map()
    function sample(s){
      if(!cache.has(s))cache.set(s,route.sample(s))
      return cache.get(s)
    }
    for(let i=0;i<mesh.pos.length;i+=3){
      const x=mesh.pos[i],y=mesh.pos[i+1],z=mesh.pos[i+2]
      if(Math.hypot(x-shifted.pos[i],y-shifted.pos[i+1],z+72-shifted.pos[i+2])>1e-8)
        assert.fail('Unstable '+kind+' at '+i)
      const s=origin-z,r=sample(Math.floor(s)),q=sample(Math.floor(s)+1)
      const u=s-r.s,offset=x-r.x-u*(q.x-r.x)
      const h=y-r.y-u*(q.y-r.y)-offset*(r.bank+u*(q.bank-r.bank))
      if(!Number.isFinite(h)||h>.28&&h<4.1&&Math.abs(offset)<r.width+u*(q.width-r.width))
        assert.fail('Intrusion in '+kind+' at '+s)
    }
  }
})

test('Street steps connect the threshold to a kerb opening and reserve that patch for foot traffic',()=>{
  const path=Array.from({length:73},(_,j)=>({s:1250+j,town:1,width:3,x:0,y:0,bank:0}))
  const surface={},m=new Works()
  connectDoor(path,threshold(0),-10.76,1.1,33,1,1,Math.PI/2,-1)
  reserveSteps(path,surface)
  assert.ok(access(path,1283,-1))
  assert.ok(!access(path,1283,1))
  assert.equal(surface.onSteps(-4.75,-33,.19),true)
  assert.equal(surface.onSteps(-4.75,-38,.19),false)
  steps(m,path)
  assert.ok(m.pos.length>100)
  for(let k=0;k<m.pos.length;k+=3)if(m.pos[k]>-3)assert.fail('Stairs in lane')
})

test('Village prototypes have complete surface channels, finite normals and recessed glazing',()=>{
  const buildings=Array.from({length:houseCount},(_,i)=>villa(i))
  buildings.push(bellTower())
  for(const [i,g] of buildings.entries()){
    const {position,part,normal,uv,color}=g.attributes
    for(const stream of [part,normal,uv,color]){
      assert.equal(stream.count,position.count)
      assert.ok(stream.array.every(Number.isFinite))
    }
    if(i<houseCount)assert.ok(part.array.includes(finish.glass))
    assert.ok(g.index.array.every(idx=>idx<position.count))
  }
})

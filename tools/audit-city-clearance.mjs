#!/usr/bin/env node
// City-only line and camera clearances, separate from audit-geography.mjs.
// node tools/audit-city-clearance.mjs [--stress] [nyc|seoul|tokyo ...]
// Standard output is JSON. Coordinates in "at" are east, north, height in
// metres. Stations use the player's route coordinate, "lead" the guide's.
// The default pass samples 225 W assisted riding and both sustained steering
// extremes. --stress uses 420 W and adds alternating full steering every 1.57 s.
// Scope is limited to the tested inputs. It covers static triangles,
// solid tree trunks and branches, pedestrian corridors, and camera sightlines.
// Excludes passing trains, boats, terrain, foliage cards and animated petals.
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Kit} from '../src/atlas/kit.js'
import {AtlasRoute} from '../src/atlas/route.js'
import {readBanks,district} from '../src/atlas/city.js'
import {roadway} from '../src/atlas/road.js'
import {woods} from '../src/atlas/trees.js'
import {sakura} from '../src/atlas/sakura.js'
import {paths} from '../src/atlas/footways.js'
import {director} from '../src/atlas/camera.js'
import {point} from '../src/descent.js'
import {ChestCamera} from '../src/roadPose.js'
import {Ride} from '../src/ride.js'
import {locationTitle} from '../src/atlas/titles.js'
const sources={nyc:'brooklyn',seoul:'hangang',tokyo:'asakusa'}
const read=name=>readFileSync(new URL('../public/atlas/'+name,import.meta.url))
const V=(...a)=>new T.Vector3(...a)
const pt=(r,o=0,h=0)=>V().fromArray(point(r,o,h))
const xyz=p=>[p.x,-p.z,p.y].map(round)
const round=n=>Math.round(n*1000)/1000
const q4=n=>Math.floor(n/4)
const hash=(a,b)=>a*65536+b
// Stub only the 2D paint calls. Use the real road stencil dimensions,
// sign transforms and all vertex buffers, without a browser or GPU.
const canvas=new Proxy({},{get:()=>()=>canvas})
globalThis.document={createElement:()=>({getContext:()=>canvas})}

class Corridor{
  constructor(route){
    this.grid=new Map()
    this.totals={}
    for(let s=-12;s<=route.length;s++){
      const p=route.sample(s,true,true)
      if(s<0){p.x+=s*p.dx;p.z-=s*p.dn}
      for(let i=q4(p.x-4);i<=q4(p.x+4);i++)for(let j=q4(p.z-4);j<=q4(p.z+4);j++){
        const k=hash(i,j)
        if(!this.grid.has(k))this.grid.set(k,{lo:Infinity,hi:-Infinity,rows:[]})
        this.mark(k,p.y)
      }
    }
  }
  mark(k,y){
    const b=this.grid.get(k)
    b.lo=Math.min(b.lo,y-.5);b.hi=Math.max(b.hi,y+5.5)
  }
  mesh(g,m,kind){
    const v=g.attributes.position,idx=g.index?.array,a=V(),b=V(),c=V()
    const put=(p,i)=>p.fromBufferAttribute(v,idx?idx[i]:i).applyMatrix4(m)
    this.totals[kind]??=0
    for(let t=0;t<(idx?.length??v.count);t+=3){
      put(a,t);put(b,t+1);put(c,t+2)
      const lo=Math.min(a.y,b.y,c.y),hi=Math.max(a.y,b.y,c.y)
      const x0=Math.min(a.x,b.x,c.x),x1=Math.max(a.x,b.x,c.x)
      const z0=Math.min(a.z,b.z,c.z),z1=Math.max(a.z,b.z,c.z)
      let row
      for(let x=q4(x0);x<=q4(x1);x++)for(let z=q4(z0);z<=q4(z1);z++){
        const cell=this.grid.get(hash(x,z))
        if(!cell||cell.hi<lo||cell.lo>hi)continue
        if(!row){
          row={tri:new T.Triangle(a.clone(),b.clone(),c.clone()),kind,x0,x1,z0,z1,lo,hi}
          this.totals[kind]++
        }
        cell.rows.push(row)
      }
    }
  }
  ball(p,r,callback){
    const left=p.x-r,right=p.x+r,near=p.z-r,far=p.z+r,low=p.y-r,high=p.y+r
    for(let x=q4(left);x<=q4(right);x++)for(let z=q4(near);z<=q4(far);z++){
      const block=this.grid.get(hash(x,z))
      if(!block)continue
      for(const row of block.rows){
        if(row.lo>high||row.hi<low||row.x0>right||row.x1<left||row.z0>far||row.z1<near)continue
        row.tri.closestPointToPoint(p,closest)
        const d=p.distanceToSquared(closest)
        if(d<=r*r)callback(row,Math.sqrt(d),closest)
      }
    }
  }
}
const closest=V()

async function assemble(id){
  const d=JSON.parse(read(id+'.json')),r=new AtlasRoute(d),root=new T.Group()
  const grid=new Corridor(r),U={now:{value:0},dusk:{value:0},sun:{value:V(1,1,0)}}
  const k=new Kit(root,d,r,U)
  const tex=new T.Texture(),art=new Proxy({},{get:()=>tex})
  const labels=[]
  const label=k.label.bind(k)
  k.label=(...a)=>{const m=label(...a);m.name='sign:'+a[0];labels.push(m);return m}
  // Split Kit batches by authoring stage to identify the source of a hit.
  let previous=0
  function retain(kind){
    k.flush()
    for(const m of root.children.slice(previous)){
      if(!m.isMesh||m.isInstancedMesh||m.geometry.attributes.verge)continue
      m.updateMatrix()
      grid.mesh(m.geometry,m.matrix,m.name||(m.geometry.attributes.pavingAxis?'deck':kind))
    }
    previous=root.children.length
  }
  const city=await import('../src/atlas/'+id+'.js')
  const front=await import('../src/atlas/'+sources[id]+'.js')
  city.buildCity(k)
  retain('bridge')
  let trees=readBanks(k,art,Uint8Array.from(gunzipSync(read(id+'-bank.bin'))).buffer)
  if(city.eastRiver)trees=city.eastRiver(k,trees)
  retain('quay')
  district(k)
  retain('buildings')
  const cherry=id==='tokyo'?sakura(root,r,d,art,U):null
  const wood=woods(k,art,trees)
  roadway(k,art,o=>o)
  retain('roadProps')
  const occupied=front.riverside(k)
  retain('streets')
  const walkers=paths(k,occupied)
  // Collect each solid trunk or branch once at close range. Exclude transparent
  // leaves, flower cards and dynamic petals, which are not solid obstacles.
  const seen=new Set(),m=new T.Matrix4(),cam=new T.PerspectiveCamera(60,1,.085,12000)
  const solids=root.children.filter(o=>o.isInstancedMesh&&
    ((!o.material.map&&o.material.isMeshStandardMaterial)||o.geometry.type==='CylinderGeometry'))
  for(let s=0;s<r.length+32;s+=32){
    cam.position.copy(pt(r.sample(s,true,true)))
    wood(cam,3);cherry?.(s/10,3,s,cam)
    for(const obj of solids)for(let j=0;j<obj.count;j++){
      obj.getMatrixAt(j,m)
      const e=m.elements
      if(Math.hypot(cam.position.x-e[12],cam.position.z-e[14])>24)continue
      const key=obj.id+':'+e[12]+':'+e[13]+':'+e[14]+':'+e[5]
      if(!seen.has(key)){
        seen.add(key)
        grid.mesh(obj.geometry,m,obj.geometry.type==='CylinderGeometry'?'sakura':'tree')
      }
    }
  }
  return {grid,r,d,labels,walkers}
}

function landmarks({r,d,labels}){
  const row=Array.from({length:r.length+1},(_,s)=>r.sample(s,true,true))
  const project=(x,z)=>{
    let best=Infinity,hit
    for(const p of row){
      const dx=x-p.x,dz=z-p.z,h=dx*dx+dz*dz
      if(h<best){best=h;hit={s:p.p,lateral:round(dx*p.dn+dz*p.dx),distance:round(Math.sqrt(best))}}
    }
    return hit
  }
  // Finite plan-view bands only. Approach captions can precede the crossing.
  const bridges=d.bridges.map(b=>{
    const spans=b.axis.slice(1).map(([u,v],i)=>{
      const [x,y]=b.axis[i],n=Math.hypot(u-x,v-y)
      return p=>{
        const a=((p.x-x)*(u-x)-(p.z+y)*(v-y))/n
        const side=Math.abs(((p.x-x)*(v-y)+(p.z+y)*(u-x))/n)
        return side<=b.width*.5&&a>=0&&a<=n
      }
    })
    const runs=[]
    for(const p of row){
      if(!spans.some(test=>test(p)))continue
      if(runs.at(-1)?.[1]!==p.p-1)runs.push([p.p,p.p])
      else runs.at(-1)[1]=p.p
    }
    return {id:b.id,station:b.station??b.crossesAt,runs}
  })
  const signs=labels.map(m=>({text:m.name.slice(5),...project(m.position.x,m.position.z)}))
  const captions=r.starts.map((s,i)=>[s,locationTitle(d.id,i,false),...xyz(pt(row[s]))])
  return {bridges,signs,captions}
}

function pedestrians({r,walkers}){
  // Check every point available to the promenade animation, even on strips
  // too short for the optional walkers. Reserve .85 m from either road edge
  // for the gait and a further .25 m for discrete sampling of both paths.
  const bins=new Map()
  for(let s=0;s<=r.length;s+=.25){
    const point=r.sample(s,true,true),key=hash(q4(point.x),q4(point.z))
    if(!bins.has(key))bins.set(key,[])
    bins.get(key).push(point)
  }
  const result={spans:walkers.length,edgeGap:Infinity,samples:0}
  for(const {points} of walkers){
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],n=Math.ceil((b.s-a.s)/.2)
      for(let u=0;u<=n;u++){
        const t=u/n,x=a.x+t*(b.x-a.x),y=a.y+t*(b.y-a.y),z=a.z+t*(b.z-a.z)
        result.samples++
        for(let l=q4(x-7);l<=q4(x+7);l++)for(let m=q4(z-7);m<=q4(z+7);m++){
          const bucket=bins.get(hash(l,m))
          if(!bucket)continue
          for(const p of bucket){
            if(Math.abs(y-p.y)>3)continue
            const dx=x-p.x,dz=z-p.z,d2=dx*dx+dz*dz
            if(d2>=(result.edgeGap+p.width)**2)continue
            result.edgeGap=Math.sqrt(d2)-p.width
            result.s=p.p;result.at=xyz({x,y,z})
          }
        }
      }
    }
  }
  result.edgeGap=round(result.edgeGap)
  return result
}

function probe({grid,r:route},axis,watts){
  const ride=new Ride({route,mode:route.mode}),chest=new ChestCamera()
  const input={watts,cadence:86,steer:axis}
  const cam=new T.PerspectiveCamera(58,16/9,.085,16500)
  const hero=new T.Object3D(),proxy=V(),sight=V(),ray=new T.Ray()
  let station,frames=0,previous=-1,maxStep=0,guideStation
  // Negative gaps mean the surface entered a conservative body or lens
  // sphere. Also test the actual ray from each external camera to the torso.
  const groups={},near={}
  const record=(tag,row,d,closest,radius)=>{
    const key=tag+'-'+row.kind
    const gap=d-radius
    if(!near[key]||near[key].gap>gap)near[key]={gap,s:station,at:xyz(closest)}
    if(gap>0)return
    const list=groups[key]??=[]
    let item=list.at(-1)
    if(!item||station-item.end>1.3)list.push(item={start:station,end:station,gap:Infinity})
    item.end=station
    if(gap<item.gap)Object.assign(item,{gap,s:station,at:xyz(closest),lead:tag==='guide'?round(guideStation):undefined})
  }
  function check(tag,centre,radius){
    grid.ball(centre,radius+.26,(row,d,p)=>record(tag,row,d,p,radius))
  }
  function line(tag,eye,end){
    const lo=Math.min(end.y,eye.y),hi=Math.max(end.y,eye.y)
    const xmin=Math.min(eye.x,end.x),xmax=Math.max(eye.x,end.x)
    const zmin=Math.min(eye.z,end.z),zmax=Math.max(eye.z,end.z)
    ray.origin.copy(eye)
    ray.direction.subVectors(end,eye).normalize()
    for(let x=q4(xmin);x<=q4(xmax);x++)for(let z=q4(zmin);z<=q4(zmax);z++){
      const cell=grid.grid.get(hash(x,z))
      if(!cell)continue
      for(const row of cell.rows){
        if(row.lo>hi||row.hi<lo||row.x0>xmax||row.x1<xmin||row.z0>zmax||row.z1<zmin)continue
        const {a,b,c}=row.tri
        if(ray.intersectTriangle(a,b,c,false,sight)&&eye.distanceToSquared(sight)<eye.distanceToSquared(end)){
          record(tag+'Blocked',row,0,sight,0)
        }
      }
    }
  }
  // Match the alpine transform in Cyclist.pose(). Use enclosing probes for
  // the knees, trunk, helmet and both hands without constructing full rigs.
  function rider(p,state,tag){
    const {lane,speed,lean,steer}=state
    hero.position.copy(pt(p,lane))
    hero.rotation.set(p.pitch,p.yaw-Math.max(-.155,Math.min(.155,Math.atan2(steer||0,Math.max(3,speed)))),p.bank+lean,'YXZ')
    const test=(x,y,z,r)=>check(tag,proxy.set(x,y,z).applyQuaternion(hero.quaternion).add(hero.position),r)
    test(0,.38,0,.25)
    test(0,.68,-.09,.29)
    test(0,1.02,-.05,.26)
    test(0,1.23,-.28,.277)
    test(0,1.426,-.43,.165)
    test(.26,.94,-.511,.077)
    test(-.26,.94,-.511,.077)
  }
  for(let tick=0;ride.s<route.length&&tick<360000;tick++){
    const {s,r,guide,lane,time}=ride
    if(s-previous>=.11){
      if(frames)maxStep=Math.max(maxStep,s-previous)
      frames++;station=s;previous=s;guideStation=guide.s
      if(!axis&&guide.s<route.length)rider(route.sample(guide.s,true,true),guide,'guide')
      rider(r,ride,'rider')
      chest.position(cam,hero,ride,time,false)
      check('bars',cam.position,.175)
      const back=route.sample(s-4.2,true,true)
      const chase=pt(back,lane,2.07)
      if(s<4.2)chase.addScaledVector(V(back.dx,back.dy,-back.dn),s-4.2)
      const centre=proxy.set(0,1.043,-.167).applyQuaternion(hero.quaternion).add(hero.position)
      check('chase',chase,.15)
      line('chase',chase,centre)
      // Include both extremes of the director's clock-driven sway.
      for(const clock of [time,Math.PI*.5/.429,Math.PI*1.5/.429]){
        director(cam,ride,clock,false,false)
        check('director',cam.position,.14)
        line('director',cam.position,centre)
      }
    }
    if(axis==='alternate')input.steer=Math.sign(Math.sin(ride.time*2))
    ride.step(1/120,input)
  }
  for(const q of Object.values(groups).flat())for(const k of ['start','end','gap','s'])q[k]=round(q[k])
  for(const q of Object.values(near))for(const k of ['gap','s'])q[k]=round(q[k])
  return {axis,frames,maxStep:round(maxStep),finish:ride.s>=route.length,groups,near}
}

const stress=process.argv.includes('--stress')
const ids=process.argv.slice(2).filter(arg=>arg!=='--stress')
const watts=stress?420:225
const commands=stress?[0,-1,1,'alternate']:[0,-1,1]
const reports=[]
for(const id of ids.length?ids:Object.keys(sources)){
  if(!Object.hasOwn(sources,id))throw Error('Choose nyc, seoul or tokyo')
  const city=await assemble(id)
  const sightlines=landmarks(city)
  const walkers=pedestrians(city)
  const passes=commands.map(axis=>probe(city,axis,watts))
  const counts=city.grid.totals
  const coverage=['bridge','tree','roadProps','deck','streets'].every(k=>counts[k]>0)&&
    (id!=='tokyo'||counts.sakura>0)&&sightlines.signs.length>0&&
    sightlines.bridges.every(b=>b.station==null||b.station<0||b.station>city.r.length||
      b.runs.some(([a,z])=>a-2<=b.station&&b.station<=z+2))
  const ok=coverage&&passes.every(p=>p.finish&&p.frames>0&&!Object.keys(p.groups).length)&&
    walkers.samples>0&&Number.isFinite(walkers.edgeGap)&&walkers.edgeGap>1.1
  reports.push({id,watts,ok,coverage,...sightlines,walkers,passes})
  console.error(id,ok?'PASS':'FAIL',walkers.edgeGap,'m to pedestrian path',passes.map(p=>[p.axis,p.frames,Object.keys(p.groups)]))
  if(!ok)process.exitCode=1
}
console.log(JSON.stringify(reports,null,2))

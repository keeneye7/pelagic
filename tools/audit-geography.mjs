#!/usr/bin/env node
// Reconstruct the actual triangulated surface below the bicycle deck.
// Run from a clean checkout. No browser, network or radio is used.
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {Ride} from '../src/ride.js'
import {AtlasRoute,atlasNames} from '../src/atlas/route.js'
import {readBanks} from '../src/atlas/city.js'
import {sampleBanks} from '../src/atlas/banksSample.js'
import {streams} from '../src/atlas/cascade.js'
import {Heights} from '../src/atlas/relief.js'
import {director} from '../src/atlas/camera.js'
import {point} from '../src/descent.js'
import {racingLine} from '../src/pacing.js'

function source(name){return readFileSync(new URL('../public/atlas/'+name,import.meta.url))}
function binary(name){return Uint8Array.from(gunzipSync(source(name))).buffer}
// Rebuild every river triangle and query its highest possible crest at
// wheel level, including the full +/- 37 mm animated displacement.
function wetGrid(d,r,heights){
  const root=new T.Group(),grid=new Map()
  streams({route:r,root,data:d,U:{now:{value:0},sun:{value:new T.Vector3()}}},{},heights)
  const cell=x=>Math.floor(x/9)
  for(const m of root.children){
    const g=m.geometry
    if(!g.attributes.current)continue
    const v=g.attributes.position.array,ids=g.index.array
    for(let t=0;t<ids.length;t+=3){
      const a=ids[t]*3,b=ids[t+1]*3,c=ids[t+2]*3
      const x=v[a],z=v[a+2],ux=v[b]-x,uz=v[b+2]-z,vx=v[c]-x,vz=v[c+2]-z
      const det=ux*vz-uz*vx
      if(Math.abs(det)<1.e-9)continue
      const tri=[x,z,ux,uz,vx,vz,1/det,v[a+1],v[b+1]-v[a+1],v[c+1]-v[a+1]]
      const xr=cell(x+Math.max(0,ux,vx)),zr=cell(z+Math.max(0,uz,vz))
      for(let i=cell(x+Math.min(0,ux,vx));i<=xr;i++)for(let j=cell(z+Math.min(0,uz,vz));j<=zr;j++){
        const key=i*65536+j
        if(!grid.has(key))grid.set(key,[])
        grid.get(key).push(tri)
      }
    }
  }
  return (x,z)=>{
    const list=grid.get(65536*cell(x)+cell(z))
    if(!list)return -Infinity
    let y=-Infinity
    for(const [a,b,ux,uz,vx,vz,det,h,dh,dv] of list){
      const u=((x-a)*vz-(z-b)*vx)*det
      if(u<0||u>1)continue
      const v=((z-b)*ux-(x-a)*uz)*det
      if(v>=0&&u+v<=1)y=Math.max(y,h+dh*u+dv*v+.037)
    }
    return y
  }
}
function ground(d,r){
  if(d.park){
    const heights=new Heights(d,r,binary(d.id+'-height.bin'))
    const {width:w,height:h,dx,z}=heights
    const terrain=(x,n)=>{
      const u=x/dx+w/2,v=-n/dx+h/2,i=Math.floor(u),j=Math.floor(v),k=j*w+i
      const a=u-i,b=v-j
      return .1*(a+b<1?(1-a-b)*z[k]+a*z[k+1]+b*z[k+w]:
        (a+b-1)*z[k+w+1]+(1-b)*z[k+1]+(1-a)*z[k+w])
    }
    return {terrain,water:wetGrid(d,r,heights)}
  }
  const kit={root:new T.Group(),data:d,route:r,face(){},beam(){}}
  const trees=readBanks(kit,{grass:null},binary(d.id+'-bank.bin'))
  return {terrain:sampleBanks(kit,trees).ground,water:()=>0}
}
function gapTest(d,r){
  const {terrain:get,water}=ground(d,r)
  let high=-Infinity,flood=0,waterAt=null,wet=0
  let count=0,max=-Infinity,pair=null,over=0,air=0
  for(let i=0;i<=r.length*4;i++){
    const p=r.sample(i/4,true,true)
    for(let j=-10;j<=10;j++){
      const offset=p.width*j/10
      const [x,y,z]=point(p,offset)
      const wave=water(x,z)-y+.012*Math.abs(j/10)
      if(wave>-Infinity)wet++
      if(wave>high){high=wave;waterAt=[p.p,offset]}
      if(wave>=-.01)flood++
      const below=get(x,-z)
      if(below==null){air++;continue}
      const diff=below-y+.012*Math.abs(j/10)
      if(!Number.isFinite(diff))throw Error('Invalid surface at '+d.id+' '+p.p)
      if(diff>max){max=diff;pair=[p.p,offset]}
      if(diff>-.008)over++
      count++
    }
  }
  return {count,air,wet,flood,waterAt,waterClearanceM:-high,worstStation:pair,minClearanceM:-max,over}
}
function camera(r){
  let min=Infinity,fallen=0,closest=0,maxTurn=0,turnStation=0
  const cam=new T.PerspectiveCamera(55,16/9,.085,16500)
  const v=new T.Vector3(),prev=new T.Quaternion()
  for(let s=0;s<=r.length;s++){
    const a=r.sample(s,true,true)
    const lane=racingLine(r,s,11)
    director(cam,{r:a,route:r,lane,lean:0},s/11,false,false)
    cam.updateProjectionMatrix();cam.updateMatrixWorld()
    if(s){
      const turn=cam.quaternion.angleTo(prev)*180/Math.PI
      if(turn>maxTurn){maxTurn=turn;turnStation=s}
    }
    prev.copy(cam.quaternion)
    for(const wheel of [-.563,.563]){
      v.fromArray(point(a,lane)).addScaledVector(new T.Vector3(a.dx,a.dy,-a.dn),wheel).project(cam)
      const pad=1-Math.max(Math.abs(v.x),Math.abs(v.y))
      if(pad<min){min=pad;closest=s}
      if(pad<0||!Number.isFinite(pad))fallen++
    }
  }
  return {minProjectedWheelMargin:min,station:closest,maxTurnDegreesPerM:maxTurn,turnStation,outside:fallen}
}
function physics(r){
  const ride=new Ride({route:r,mode:r.mode}),v=new T.Vector3(),last=new T.Vector3()
  const input={watts:190,cadence:81}
  let fastest=0,worst=0,grade=0,gradeAt=0,lateral=0,lastS=0,maxJump=0,previous=0
  const count=new Set()
  const a=new T.Vector3().fromArray(point(ride.r,ride.lane)),b=new T.Vector3()
  let travelled=0,shown=0,error=0,maxStep=0,stepAt=0,samples=0,finish=0,maxHalfArc=0
  for(let i=0;i<12000&&ride.s<r.length+8;i++){
    last.fromArray(point(ride.r,ride.lane));const before=ride.distance
    let arc=0
    for(let sub=0;sub<60;sub++){
      const s=ride.s,base=ride.distance
      ride.step(1/120,input)
      count.add(ride.r.ch)
      b.fromArray(point(ride.r,ride.lane))
      if(s<r.length&&ride.s>=r.length){
        finish=base+(ride.distance-base)*(r.length-s)/(ride.s-s)
      }
      const distance=ride.distance-base
      if(s<r.length&&(ride.s<r.length||r.loop)&&distance>.000001){
        const path=b.distanceTo(a)
        const delta=Math.abs(path-distance)
        if(delta>maxStep){maxStep=delta;stepAt=ride.r.p}
        arc+=path;travelled+=path;shown+=distance;error+=delta;samples++
      }
      a.copy(b)
    }
    const dist=ride.distance-before
    const delta=v.fromArray(point(ride.r,ride.lane)).distanceTo(last)
    if(ride.r.p>lastS||r.loop){
      if(dist>2.5){
        worst=Math.max(worst,Math.abs(delta/dist-1))
        if(ride.s<r.length)maxHalfArc=Math.max(maxHalfArc,Math.abs(arc/dist-1))
      }
      if(i>1)maxJump=Math.max(maxJump,Math.abs((ride.guide.s-ride.s)-previous))
    }
    lastS=ride.r.p;previous=ride.guide.s-ride.s
    fastest=Math.max(fastest,ride.speed*3.6)
    lateral=Math.max(lateral,Math.abs(ride.lane)/ride.r.width)
    if(Math.abs(ride.r.grade)>grade){grade=Math.abs(ride.r.grade);gradeAt=ride.r.p}
  }
  return {watts:input.watts,seconds:ride.time,metres:ride.distance,complete:ride.s>r.length,finishMetres:finish,
    odometry:{samples,hz:120,displayMetres:shown,wheelMetres:travelled,absoluteDeltaM:error,
      weightedAbsError:error/shown,maxStepErrorM:maxStep,stepAt,maxHalfSecondArcError:maxHalfArc},
    checkedSections:count.size,peakSpeedKmh:fastest,maxGradePct:grade,gradeAt,
    maxOffsetFraction:lateral,maxGuideGapDeltaM:maxJump,maxHalfSecondChordError:worst}
}
const result=[]
for(const id of atlasNames){
  const d=JSON.parse(source(id+'.json')),r=new AtlasRoute(d)
  const surface=gapTest(d,r),lens=camera(r),pedals=physics(r)
  const passed=!surface.flood&&!surface.over&&!lens.outside&&pedals.complete&&pedals.checkedSections===r.starts.length&&
    pedals.odometry.weightedAbsError<.0001&&pedals.odometry.maxStepErrorM<.001&&pedals.maxOffsetFraction<.83&&
    lens.maxTurnDegreesPerM<8&&lens.minProjectedWheelMargin>.10
  result.push({id,stationLength:r.length,passed,surface,lens,pedals})
  if(!passed)process.exitCode=1
  console.error(id,passed,surface.flood,surface.waterClearanceM.toFixed(3),surface.waterAt,surface.over,surface.minClearanceM.toFixed(4),surface.worstStation,lens.outside,
    lens.minProjectedWheelMargin.toFixed(4),lens.station,lens.maxTurnDegreesPerM.toFixed(3),lens.turnStation,pedals.complete,pedals.maxHalfSecondChordError.toFixed(4))
}
console.log(JSON.stringify(result,null,2))

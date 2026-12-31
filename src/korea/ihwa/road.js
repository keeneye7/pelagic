// SPDX-License-Identifier: MIT
import * as T from 'three'
import {MeshData,point,tint,tube,random,V,TAU,instances} from './geometry.js'
import {coat,makeRoad,makeWall,makeFence,withFenceUV} from './materials.js'

// Roughly 80 m of run-in and >120 m of run-out. All construction stations
// are shared by both banks to avoid T junctions across changes in camber.
export const roadStart=1292,roadEnd=1622,bay=2.75
const segments=Math.round((roadEnd-roadStart)/.5)

function buildDeck(root,route,tex,art){
  const deck=new MeshData(),wall=new MeshData(),net=new MeshData()
  const rows=Array.from({length:segments+1},(_,i)=>route.sample(roadStart+i*.5))
  deck.strip(segments,6,i=>{
    for(const d of [-3.36,-2.96,0,2.85,3.42,3.75]){
      deck.add(point(rows[i],d,d<-3.24?-.036:d>3.56?-.018:0),d,i*.5)
    }
  })
  deck.mesh(root,makeRoad(tex,art),'Bitumen, binder and faded centre line',false)
  // The near face, bevel and cap are independently shaded. A wet dark foot
  // and the return behind it keep the top slab readable in shade.
  for(const [a,b] of [
    [[3.59,-.19,.115],[3.607,.07,.72]],
    [[3.607,.07,.78],[3.66,.619,1.]],
    [[3.66,.619,1.09],[3.679,.64,1.16]],
    [[3.679,.64,.96],[3.996,.64,.65]],
    [[3.996,.64,.64],[4.02,-.21,.26]]
  ])wall.strip(segments,2,i=>{
    for(const [d,h,c] of [a,b])wall.add(point(rows[i],d,h),i*.5,h+(d>3.679?d-3.679:0),tint(0xffffff,c))
  })
  wall.mesh(root,makeWall(tex),'Stained concrete toe and bevel',true)
  net.strip(segments,2,i=>{
    for(const h of [.72,2.69])net.add(point(rows[i],3.77,h),i*.5,h)
  })
  net.mesh(root,withFenceUV(makeFence()),'Diamond rockfall net',false)
}

function fittings(root,route,tex){
  const rand=random(1477),timber=new MeshData(),posts=new MeshData(),cables=new MeshData()
  const rings=new MeshData(),bolts=[],feet=[]
  const along=(s,d,h)=>point(route.sample(s),d,h)
  const bays=Math.round((roadEnd-roadStart)/bay)
  const rails=[.396,.823]
  const galvanised=new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.26})
  galvanised.map=tex.stone
  coat(galvanised,'i-galvanised',{slip:{value:tex.gravel}},'uniform sampler2D slip;',`
    vec2 uv=vMapUv;
    vec3 fleck=texture2D(slip,uv*vec2(1.03,2.9)).rgb;
    vec3 streak=texture2D(map,uv*vec2(.63,.49)).rgb;
    float zinc=.507+fleck.g*1.94+.45*streak.g;
    diffuseColor.rgb*=zinc*mix(vec3(1.01,1.02,1.05),vec3(1.26,.81,.61),
      (1.-smoothstep(.036,.086,streak.g))*(1.-smoothstep(.08,.32,uv.y)));
  `)
  const steel=new T.MeshStandardMaterial({roughness:.45,metalness:.38})
  for(let i=0;i<=bays;i++){
    const s=roadStart+bay*i,r=route.sample(s)
    const at=(d,h)=>point(r,d,h)
    const grey=tint(0xb2b5b6,.8+rand()*.43)
    tube(posts,[at(3.84,.65),at(3.84,2.65),at(3.824,2.722),at(3.532,3.02)],
      [.062,.057,.056,.051],12,grey,{caps:true})
    const heading=-Math.atan2(r.dx,r.dn)
    feet.push([at(3.841,.663),V(.24,.042,.236),0,heading,r.bank,tint(0x60615c)])
    for(const z of [-.081,.081]){
      bolts.push([along(s+z,3.75,.694),V(.02,.015,.02),0,heading,0,tint(0x8c877a)])
    }
    for(const y of [.735,1.31,1.958,2.69]){
      tube(rings,[at(3.84,y-.013),at(3.84,y+.016)],.063,8,tint(0x7e8180),{caps:true})
    }
    // Posts face away from the carriageway, with a lighter sawn cap.
    const tilt=(rand()-.5)*.06
    const wood=tint(0xf0e3cb,.57+rand()*.41)
    tube(timber,[at(-3.204,-.395),at(-3.204,.071),at(-3.204+tilt,.933),at(-3.204+tilt,.952)],
      [.118,.114,.103,.097],9,k=>k===0?tint(0x59473c):k===3?tint(0xfff5dd):wood,
      {around:.62,rough:.057,repeat:1.74,offset:rand(),caps:true})
    for(const h of rails){
      bolts.push([at(-3.002,h),V(.022,.022,.027),0,heading+Math.PI/2,0,tint(0x8e7d68)])
    }
    if(i===bays)break
    for(const h of rails){
      const path=Array.from({length:7},(_,j)=>along(s+bay*j/6,-3.085,h))
      tube(timber,path,.07,9,tint(0xffe3b2,.86+rand()*.49),
        {around:.45,repeat:2.58,rough:.051,offset:rand(),caps:true})
    }
  }
  for(const y of [.735,1.31,1.958,2.69]){
    const path=Array.from({length:segments+1},(_,i)=>along(roadStart+i*.5,3.766,y))
    tube(cables,path,y>2.5?.012:.008,5,tint(0xa0a5a3))
  }
  posts.mesh(root,galvanised,'Galvanised bent pickets')
  rings.mesh(root,galvanised,'Tension collars',false)
  cables.mesh(root,galvanised,'Braided wires',false)
  const log=makeTimber(tex)
  timber.mesh(root,log,'Valley guard, twin logs and mortises')
  instances(root,new T.BoxGeometry(),steel,'Galvanised footplates',feet)
  instances(root,new T.IcosahedronGeometry(1,0),steel,'Anchor bolts',bolts,false)
}

function detritus(root,route){
  const rng=random(481763),leaves=new MeshData(),stones=[]
  const tones=[0xdcb376,0x906036,0xa78559,0x764b29,0x8f803b,0xab784c]
  // Clusters break into single curled leaves, reaching farther across the
  // wheel path downstream of individual trees. Flat contact wedges below.
  for(let i=0;i<590;i++){
    const centre=1343+rng()*207,right=rng()>.48,reach=.1+.55*rng()**3
    const n=4+Math.floor(42*rng()**1.7)
    for(let j=0;j<n;j++){
      const s=centre+(rng()-.5)*3.8
      const r=route.sample(s)
      const off=.024+rng()**3*reach+(rng()<.055?rng()*1.72:0)
      const d=right?3.567-off:-3.172+off
      const p=point(r,d,.015)
      const a=rng()*TAU,len=.016+rng()*.044
      if(j===2){
        stones.push([p,V(.035,.017,.021).multiplyScalar(.85+rng()),0,a,.42,tint(0x908376,.64+rng()*.8)])
        continue
      }
      const u=V(Math.cos(a)*len,0,Math.sin(a)*len),v=V(-u.z*.48,0,u.x*.48)
      const c=tint(tones[Math.trunc(rng()*tones.length)],.41+rng()*.69)
      const tip=(x,z,y,k)=>leaves.add(p.clone().addScaledVector(u,x).addScaledVector(v,z)
        .add(V(0,y*len,0)),x,z,c.clone().multiplyScalar(k))
      const k=tip(-1,0,.11,.48)
      tip(-.21,-1,.37,1.04);tip(1,0,.07,1);tip(-.08,1,.52,.65);tip(0,0,-.04,.65)
      leaves.idx.push(k,k+4,k+1,k+1,k+4,k+2,k+2,k+4,k+3,k+3,k+4,k)
    }
  }
  leaves.mesh(root,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),'Curled oak leaves in the gutter',false)
  instances(root,new T.DodecahedronGeometry(),new T.MeshLambertMaterial(),'Fallen gravel',stones,false)
}

export function road(root,route,tex,art){
  buildDeck(root,route,tex,art)
  fittings(root,route,tex)
  detritus(root,route)
}

export function makeTimber(tex){
  const log=new T.MeshStandardMaterial({map:tex.bark,vertexColors:true,roughness:.921})
  coat(log,'i-timber',{weather:{value:tex.lichen}},'uniform sampler2D weather;',`
    vec3 bark=texture2D(map,vMapUv).rgb;
    vec3 moss=texture2D(weather,vMapUv*vec2(1.4,3.78)).rgb;
    vec3 grain=texture2D(map,vMapUv*vec2(2.61,.65)).rgb;
    diffuseColor.rgb=1.14*mix(bark*.86+grain*.53,moss*.87,smoothstep(.082,.193,moss.g));
  `)
  return log
}

// SPDX-License-Identifier: MIT
// Lower East Side, east/north/up in metres. Street geometry simplified from
// NYC Office of Technology & Innovation, Citywide Street Centerline (CSCL)
// https://data.cityofnewyork.us/d/inkn-q76z . Cross sections, heights, planting,
// traffic and the pier treatment are scenery, not a current street survey.
import * as T from 'three'
import {Kit} from './kit.js'

const sides=[-1,1],mix=(a,b,t)=>a+(b-a)*t
const frac=t=>t-Math.floor(t)
const hash=t=>frac(Math.sin(t*173.21+7.56)*47318.672)
const road=0x4d5154,kerb=0xaba597,paint=0xe3dcc8,steel=0x596665,shadow=0x272f31
const leaf=0x698249,brass=0xd8ab56,wall=0xbfb8a5

// Midpoint between the real north- and southbound FDR carriageways.
// The elevated deck descends east of Montgomery. Z is art directed.
const express=[
  [135,987,10.6],[424,1040,10.6],[581,1069.5,10.6],[709,1094,10.6],
  [780,1106.5,10.6],[939,1133,10.6],[1051,1151,10.6],[1210,1174,10.6],
  [1283,1180,9.9],[1380,1190,7.1],[1465,1199,4.4],[1558,1206,3.8],
  [1600,1214,3.8],[1657,1235,4.14],[1730,1274,4.54]
]
// Name, scenic width and simplified centreline. Pike has a planted mall.
const streets=[
  ['Pike W',9.2,[[590,1087],[581,1176],[575,1210],[567,1227],[555,1282],[546,1384],[539,1463],[530,1538],[522,1596]]],
  ['Pike E',9.2,[[610,1092],[598,1178],[593,1213],[590,1234],[578,1295],[569,1385],[558,1466],[552,1540],[544,1599]]],
  ['South',15.2,[[248,1023],[421,1054],[573,1083],[610,1092],[778,1122],[917,1144],[1050,1164],[1208,1189]]],
  ['Cherry',9.25,[[575,1210],[593,1213],[766,1246],[803,1252],[1036,1282],[1195,1300]]],
  ['Madison',10.7,[[484,1378],[546,1384],[569,1385],[763,1405],[1020,1434]]],
  ['Henry',8.6,[[455,1455],[539,1463],[558,1466],[750,1487]]],
  ['Broadway',14,[[427,1527],[512,1537],[552,1540],[744,1562]]],
  ['Rutgers',7.2,[[778,1122],[766,1246]]],
  ['Rutgers St',10,[[783,1249],[763,1405]]],
  ['Clinton',9,[[1050,1164],[1036,1282],[1020,1434],[1009,1515]]],
  ['Montgomery',11,[[1208,1189],[1195,1300],[1178,1453]]]
]

function path(stops){
  let length=0
  const arcs=[]
  for(let i=1;i<stops.length;i++){
    const [x,n,z=0]=stops[i-1],[u,v,h=0]=stops[i]
    const len=Math.hypot(u-x,v-n),c=(u-x)/len,s=(v-n)/len
    arcs.push({x,n,c,s,z,h,len,start:length,angle:Math.atan2(s,c)})
    length+=len
  }
  function frame(t){
    const a=arcs.find(q=>q.start+q.len>=t)||arcs.at(-1)
    const d=t-a.start
    const x=a.x+d*a.c,n=a.n+d*a.s,z=mix(a.z,a.h,d/a.len)
    return {x,n,z,c:a.c,s:a.s,angle:a.angle,
      at:(side=0,h=0,u=0)=>[x-a.s*side+a.c*u,n+a.c*side+a.s*u,z+h]}
  }
  function contains(x,n,r){
    return arcs.some(a=>{
      const dx=x-a.x,dy=n-a.n
      const u=dx*a.c+dy*a.s
      return u>=-r&&u<=a.len+r&&Math.abs(dy*a.c-dx*a.s)<=r
    })
  }
  return {length,frame,contains}
}

// The general bank sampler only includes the cycling corridor. Use the
// actual terrain triangles here, out to the far side of the waterfront.
function terrain(kit){
  const mesh=kit.root.children.find(m=>m.geometry?.attributes?.verge)
  const p=mesh.geometry.attributes.position.array,idx=mesh.geometry.index.array
  const cells=new Map(),cell=x=>Math.floor(x/32)
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3
    const x=p[a],y=-p[a+2],u=p[b],w=-p[b+2],v=p[c],d=-p[c+2]
    if(Math.max(y,w,d)<945||Math.min(y,w,d)>1700||Math.max(x,u,v)<100||Math.min(x,u,v)>1800)continue
    const maxX=cell(Math.max(x,u,v)),maxY=cell(Math.max(y,w,d))
    for(let l=cell(Math.min(x,u,v));l<=maxX;l++)for(let j=cell(Math.min(y,w,d));j<=maxY;j++){
      const k=l*128+j
      if(!cells.has(k))cells.set(k,[])
      cells.get(k).push(i)
    }
  }
  return (x,y)=>{
    for(const i of cells.get(cell(x)*128+cell(y))||[]){
      const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3
      const u=p[b]-p[a],v=p[a+2]-p[b+2],r=p[c]-p[a],s=p[a+2]-p[c+2]
      const det=u*s-r*v,dx=x-p[a],dy=y+p[a+2]
      if(Math.abs(det)<1e-8)continue
      const f=(dx*s-dy*r)/det,g=(dy*u-dx*v)/det
      if(f>=-1e-5&&g>=-1e-5&&f+g<=1.00001)return p[a+1]+f*(p[b+1]-p[a+1])+g*(p[c+1]-p[a+1])
    }
    return null
  }
}

function streetGrid(k){
  const z=terrain(k),fdr=path(express)
  const grid=streets.map(([name,width,nodes])=>({name,width,...path(nodes)}))
  const onRoad=(x,y,r=0)=>grid.some(a=>a.contains(x,y,r+a.width/2))
  function surface([x,n],h=0){
    const height=z(x,n)
    return height==null?null:[x,n,height+h]
  }
  function ribbon(a,b,l,r,height,color){
    const corners=[a.at(l),b.at(l),b.at(r),a.at(r)].map(p=>surface(p,height))
    if(corners.every(Boolean))k.face(...corners,color)
  }
  function strip(axis,start,end,l,r,h,color,step=7){
    const m=Math.ceil((end-start)/step)
    let prev=axis.frame(start)
    for(let i=1;i<=m;i++){
      const next=axis.frame(mix(start,end,i/m))
      ribbon(prev,next,l,r,h,color)
      prev=next
    }
  }
  return {k,z,fdr,grid,onRoad,surface,ribbon,strip}
}


// A continuous steel viaduct, cast concrete parapets, paired lamps and two
// overhead guide signs. Each span shares one transverse section at the joins.
function viaduct({k,z,fdr}){
  const edge=10.95
  let a=fdr.frame(0)
  for(let t=18;t<fdr.length+18;t+=18){
    const b=fdr.frame(Math.min(t,fdr.length))
    const band=(u,h,v,d,col,mat)=>k.face(a.at(u,h),b.at(u,h),b.at(v,d),a.at(v,d),col,mat)
    band(-edge,0,edge,0,0x575c5e,'dark')
    band(-edge,-1.41,edge,-1.41,shadow,'dark')
    for(const e of sides){
      band(e*edge,-1.45,e*edge,-.36,steel,'metal')
      band(e*edge,-.36,e*edge,.84,0xb4ae9f)
      band(e*edge,.84,e*(edge-.42),.84,wall)
      band(e*(edge-.42),.84,e*(edge-.42),0,0x898a7d)
      band(e*.2,0,e*.2,.74,0x9d9789)
      band(e*.59,.032,e*.78,.032,brass)
      band(e*10.05,.032,e*10.24,.032,paint)
      for(const lane of [3.89,7.06]){
        const offset=e*lane
        k.face(a.at(offset,.035),a.at(offset,.035,4.6),a.at(offset+.19,.035,4.6),a.at(offset+.19,.035),paint)
      }
    }
    a=b
  }
  for(let t=8;t<fdr.length;t+=28){
    const a=fdr.frame(t)
    if(a.x>1400)break
    k.box(a.at(0,-1.86),[1.18,21.7,.98],steel,a.angle,'metal')
    for(const e of sides){
      const [x,n,h]=a.at(e*8.08,-1.91),base=(z(x,n)??0)-.41
      if(h<=base)continue
      k.box([x,n,(base+h)/2],[1.32,1.48,h-base],0x8d9082,a.angle)
      if(h-base>2.6)k.box(a.at(e*8.08,-2.52),[1.64,2.88,1.16],0x717870,a.angle)
    }
  }
  for(let t=28;t<fdr.length;t+=54){
    const a=fdr.frame(t)
    if(a.x>538&&a.x<634)continue
    k.beam(a.at(0,.42),a.at(0,8.76),.146,.146,steel)
    k.beam(a.at(-3.8,8.76),a.at(3.8,8.76),.154,.132,steel)
    for(const e of sides)k.box(a.at(3.61*e,8.72),[.54,1.34,.17],0xffca82,a.angle,'light')
  }
  for(const t of [309,671,997]){
    const a=fdr.frame(t)
    for(const e of sides)k.beam(a.at(10.68*e),a.at(10.68*e,8),.24,.24,steel)
    for(const h of [6.14,7.65])k.beam(a.at(-10.7,h),a.at(10.7,h),.29,.21,steel)
    for(const e of sides){
      k.box(a.at(e*5.45,6.99),[.26,8.26,2.5],0xd6d9c7,a.angle)
      k.box(a.at(e*5.45,6.99),[.32,8.02,2.28],0x206550,a.angle)
      for(const h of [6.91,7.46])k.box(a.at(e*5.45,h),[.34,h>7?5.5:3.62,.175],paint,a.angle)
    }
  }
}

// One low-poly cut of a sedan. The small silhouettes are generally several
// hundred metres away. Paint, glazing and lights share the city material.
function car(draw,length,width,height,body){
  const u=length*.5,v=width*.5,h=height,moving=body===0xffffff
  const foot=[[-u,-v,.16],[u,-v,.16],[u,v,.16],[-u,v,.16]]
  const top=foot.map(([x,y])=>[x*.982,y*.947,h*.577])
  const window=top.map(([x,y])=>[x*(x>0?.56:.86),y,h*.58])
  const cap=window.map(([x,y])=>[x*(x>0?.57:h>1.7?.91:.68),y*.82,h])
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    draw(foot[i],foot[j],top[j],top[i],body)
    draw(window[i],window[j],cap[j],cap[i],0x324251,'glass')
  }
  draw(...cap,body)
  draw(...top,body)
  draw(...foot.map(([x,y])=>[x*1.07,y*1.12,.043]),0x232931,'dark')
  const lit=moving?'light':'stone'
  for(const e of sides){
    draw([-u,v*e*.9,.49],[-u,v*e*.51,.49],[-u,v*e*.51,.73],[-u,v*e*.9,.73],0xb53126,lit)
    draw([u,v*e*.91,.45],[u,v*e*.42,.45],[u,v*e*.42,.67],[u,v*e*.91,.67],moving?0xffe6b8:0xcac6b8,lit)
    if(moving)continue
    const y=v*e
    for(const x of [-u*.639,u*.63]){
      draw([x-.33,y,.08],[x+.33,y,.08],[x+.33,y,.51],[x-.33,y,.51],0x181b1c,'dark')
      draw([x-.166,y*1.03,.138],[x+.166,y*1.03,.138],[x+.166,y*1.03,.448],[x-.166,y*1.03,.448],0x938e81,'metal')
    }
    draw([-.49,y*.95,h*.577],[-.356,y*.95,h*.577],[-.356,y*.78,h],[-.49,y*.78,h],body)
  }
}
const colors=[0xc6cdc9,0x343d44,0xf3d080,0xaf4837,0x59646b,0xede5d0,0x2e4053,0x848b8d,0x798497,0x443c38]

function traffic({k,fdr,grid,z}){
  // One instanced draw, no rail actors and no independent clock. The
  // instance positions follow the game time during pauses, cuts and export.
  const pos=[],panel=[],rgb=[],ix=[]
  car((a,b,c,d,col,kind)=>{
    const j=pos.length/3
    for(const [x,n,h] of [a,b,c,d]){
      pos.push(x,h,-n)
      panel.push(0,0,kind==='light'?3:kind==='glass'?2:1,-.41)
      rgb.push(col>>16,col>>8&255,col&255)
    }
    ix.push(j,j+1,j+2,j,j+2,j+3)
  },4.68,1.87,1.52,0xffffff)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('panel',new T.Float32BufferAttribute(panel,4))
  geo.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
  geo.setIndex(ix);geo.computeVertexNormals()
  const cars=[],hue=new T.Color(),mx=new T.Matrix4(),scale=new T.Vector3()
  for(const e of sides)for(let l=0;l<3;l++){
    const count=[11,14,12][l]+(e>0?1:0)
    for(let i=0;i<count;i++){
      const r=hash(31.34*e+7.7*l+i)
      cars.push({axis:fdr,phase:(i+r*.8)/count,offset:-e*(2.29+3.16*l),
        speed:e*(18-2.6*l),scale:.904+.18*hash(i+e*5.74),index:Math.floor(r*colors.length)})
    }
  }
  // A few through cars in the two inner lanes of Pike Street. Leave the
  // first block under the FDR free of traffic near the foot of the bridge.
  for(const e of sides)for(let i=0;i<6;i++){
    const axis=grid[e<0?0:1],r=hash(31.74*i+e)
    cars.push({axis,phase:(i+r*.66)/6,offset:e*.7,speed:e*8.7,
      scale:.942+.102*hash(i+e*.502),index:Math.floor(r*colors.length)})
  }
  class Flow extends T.InstancedMesh{
    updateMatrixWorld(force){
      super.updateMatrixWorld(force)
      const time=k.U.now?.value??0
      if(this.atTime===time)return
      this.atTime=time
      for(let i=0;i<cars.length;i++){
        const car=cars[i],{axis,offset}=car
        const start=axis===fdr?0:23,len=axis.length-start
        const station=frac(car.phase+time*car.speed/len)*len
        const a=axis.frame(start+station),x=a.x-a.s*offset,n=a.n+a.c*offset
        const h=axis===fdr?a.z:(z(x,n)??0)+.177
        const e=car.speed>0?1:-1,s=car.scale
        mx.makeRotationY(a.angle).scale(scale.set(s*e,s,s*e))
        mx.setPosition(x,h,-n)
        this.setMatrixAt(i,mx)
      }
      this.instanceMatrix.needsUpdate=true
    }
  }
  const mesh=new Flow(geo,k.material,cars.length)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  for(let i=0;i<cars.length;i++){
    const c=colors[cars[i].index]
    mesh.setColorAt(i,hue.setRGB((c>>16)/255,(c>>8&255)/255,(c&255)/255))
  }
  mesh.boundingSphere=new T.Sphere(new T.Vector3(930,9,-1160),865)
  // Stay out of the static architecture depth and solar shadow caches.
  k.root.add(new T.Group().add(mesh))
}


// Intersect the actual road axes once. Leave space for crossings, stop
// lines and the ends of the central planted malls in the correct blocks.
function junctions(axis,others){
  const cuts=[]
  for(const street of others){
    if(street===axis)continue
    const a=axis.frame(0),b=axis.frame(axis.length)
    const c=street.frame(0),d=street.frame(street.length)
    const dx=b.x-a.x,dn=b.n-a.n,ux=d.x-c.x,un=d.n-c.n
    const den=dx*un-dn*ux
    if(Math.abs(den)<axis.length*street.length*.5)continue
    // Refine twice so that the dog-leg near Cherry St stays aligned.
    let t=((c.x-a.x)*un-(c.n-a.n)*ux)/den*axis.length
    let u=((c.x-a.x)*dn-(c.n-a.n)*dx)/den*street.length
    for(let i=0;i<2;i++){
      const p=axis.frame(t),q=street.frame(u),m=(p.c*q.s-p.s*q.c)
      t+=((q.x-p.x)*q.s-(q.n-p.n)*q.c)/m
      u+=((q.x-p.x)*p.s-(q.n-p.n)*p.c)/m
    }
    if(t>=-10&&t<=axis.length+10&&u>=-10&&u<=street.length+10)
      cuts.push({t,w:street.width/2})
  }
  return cuts
}

function parked({k,surface},a,i){
  const p=surface(a.at(0),.177)
  if(!p)return
  const c=a.c,s=a.s
  const at=([x,y,h])=>surface([p[0]+x*c-y*s,p[1]+x*s+y*c],.172+h)
  const draw=(a,b,c,d,col,kind)=>k.face(at(a),at(b),at(c),at(d),col,kind)
  const hatch=hash(i*374.8)>.72
  car(draw,hatch?4.93:4.42,1.91,hatch?1.87:1.48,colors[Math.floor(hash(i*23.17)*colors.length)])
}

function lamps(k,p,angle,reach=1.9,height=7.94){
  const [x,y,z]=p,dx=reach*Math.cos(angle),dy=reach*Math.sin(angle)
  const top=z+height
  // Crossed strips are enough at this distance from the bridge.
  for(const [a,b] of [[.088,0],[0,.088]])
    k.face([x-a,y-b,z-.12],[x+a,y+b,z-.12],[x+a,y+b,top],[x-a,y-b,top],steel)
  k.face([x,y,top],[x+dx,y+dy,top+.41],[x+dx,y+dy,top+.27],[x,y,top-.14],steel)
  const at=(u,v,h)=>[x+dx*(1+u)-dy*v,y+dy*(1+u)+dx*v,top+h]
  k.face(at(-.22,-.116,.4),at(.22,-.116,.4),at(.22,.116,.4),at(-.22,.116,.4),0xffb76a,'light')
}

function avenues(ctx){
  const {k,surface,strip,grid,ribbon,onRoad,fdr}=ctx
  for(const axis of grid){
    const w=axis.width/2,along=axis.frame(0).c>.5
    const pike=axis.name.startsWith('Pike'),h=along?.168:.115
    const cuts=junctions(axis,grid),L=axis.length
    const near=(t,d)=>cuts.some(c=>Math.abs(c.t-t)<d+c.w)
    const main=axis.name==='Madison'||axis.name==='Broadway'||axis.name==='Cherry'
    const street=axis.name==='South'
    const focus=pike||main||axis.name==='Henry'
    for(const e of sides){
      const margin=street?1.06:axis.name==='Cherry'?1.07:axis.name==='Madison'?1.88:3.16
      strip(axis,0,L,e*w,e*(w+margin),.064,kerb,10)
    }
    strip(axis,0,L,-w,w,h,road,6)
    if(street)continue
    for(let i=0;i<L-3.1;i+=9.29){
      if(near(i+1.5,7))continue
      const p=axis.frame(i+1.5)
      if(!focus&&p.x>920)continue
      for(const e of sides){
        const y=main?e*.18:e*(w-2.08)
        ribbon(axis.frame(i),axis.frame(i+3.04),y-.102,y+.102,h+.068,main?brass:paint)
      }
    }
    if(!focus)continue
    for(const {t,w:gap} of cuts)for(const e of sides){
      const a=t+e*(gap+1.28),b=t+e*(gap+4.45)
      if(a<0||a>L||b<0||b>L||axis.frame(a).x>820)continue
      const left=axis.frame(a),right=axis.frame(b)
      for(let r=-w+.32;r+.48<w;r+=1.24)ribbon(left,right,r,r+.54,.258,paint)
      const stop=b+e*.97
      ribbon(axis.frame(stop),axis.frame(stop+e*.39),e>0?-w:0,e>0?0:w,.251,paint)
    }
    for(const e of sides){
      const outside=!pike||e===(axis.name==='Pike W'?1:-1)
      if(!outside)continue
      for(let t=7;t<L-4;t+=7.64){
        const p=axis.frame(t)
        if(p.x>705||hash(t+e*7)>.46||near(t,10))continue
        const [x,n]=p.at(e*(w-1.26))
        if(fdr.contains(x,n,12)||Math.abs(x+(n-1671)*.425-340)<24)continue
        parked(ctx,{at:()=>[x,n],c:-e*p.c,s:-e*p.s},x+n)
      }
      for(let t=e<0?8:19;t<L-6;t+=32){
        const a=axis.frame(t),p=surface(a.at(e*(w+1.68)))
        if(!p||p[0]>767||Math.abs(p[0]+(p[1]-1671)*.425-340)<26||near(t,.66)||onRoad(...p.slice(0,2),.45)||fdr.contains(...p.slice(0,2),14))continue
        lamps(k,p,a.angle-e*Math.PI/2)
      }
    }
  }
}

const mall=path([[600,1090],[590,1177],[584,1211],[578,1233],[566,1287],
  [557.5,1384.5],[548.5,1464.5],[541,1539],[533,1598]])

function greenway(ctx,plant){
  const {k,grid,surface,strip}=ctx
  const cuts=junctions(mall,grid)
  let start=14
  for(const {t,w} of cuts.sort((a,b)=>a.t-b.t).concat({t:mall.length,w:0})){
    const end=t-w-5.5
    if(end-start>11){
      const half=mall.frame(end).n<1214?3.34:4.28
      // Share the cross-section vertices so the lawn and paving cannot
      // pierce each other at a change in grade in the underlying bank.
      strip(mall,start,end,-1.42,1.42,.23,0xa7a799)
      for(const e of sides){
        strip(mall,start,end,e*1.42,e*half,.23,leaf)
        strip(mall,start,end,e*half,e*(half+.45),.23,0xc7bea9)
        for(let d=start+3+(e+1)*2.81;d<end-3;d+=12.65){
          const a=mall.frame(d)
          plant(...a.at(e*(half-.88)).slice(0,2))
        }
        for(let d=start+12;d<end-4;d+=26.1){
          const a=mall.frame(d),p=surface(a.at(e*1.88))
          if(p)k.box([p[0],p[1],p[2]+.66],[3.7,.68,.87],0x596e41,a.angle)
        }
      }
    }
    start=Math.max(start,t+w+5.5)
  }
}


// The large pier shed is present in the building data, as a generic box.
// Set the cladding just outside that envelope and vents on the measured roof.
// Keep the district footprint and its deterministic material stream intact.
function terminal({k}){
  const i=k.data.buildings.findIndex(([h,r])=>r.length===6&&Math.abs(r[0][0]-914.4)<1&&Math.abs(r[0][1]-1026.9)<1)
  if(i<0)return
  const [height,ring]=k.data.buildings[i],base=k.ground(i),roof=base+height
  const front=path([ring[0],ring[1]])
  const at=(u,v,z)=>front.frame(u).at(v,z)
  const yaw=front.frame(0).angle
  function sheet(axis,x,y,a,b,depth,c,kind){
    const l=axis.frame(x),r=axis.frame(y)
    k.face(l.at(-depth,a),r.at(-depth,a),r.at(-depth,b),l.at(-depth,b),c,kind)
  }
  for(const side of [front,path([ring[5],ring[0]]),path([ring[1],ring[2]])]){
    const l=side.length,m=Math.round(l/12.2)
    const panel=(...p)=>sheet(side,...p)
    panel(-.3,l+.3,1.6,roof+.5,.34,0x929797)
    panel(-.44,l+.44,roof-3,roof-.9,.44,0x536975,'metal')
    panel(-.51,l+.51,roof-.92,roof+.55,.52,0xd1cfc3)
    panel(-.45,l+.45,1.6,base+1.48,.46,0x5e6464)
    for(let j=0;j<m;j++){
      const x=j*l/m,y=(j+1)*l/m
      panel(x,y,base+1.45,roof-3,.45,j%6<2?0xa5a497:0xaaa99f)
      panel(x,x+.61,base,roof-.76,.61,0x696e6c,'metal')
      panel(x+1.3,y-.64,roof-2.73,roof-1.22,.64,0x334357,'glass')
      if(j%4===1||j%7===5){
        panel(x+3,y-2.35,base+.18,base+6.45,.59,0x464e50)
        panel(x+3.45,y-2.8,base+.33,base+5.8,.65,0x686e72,'metal')
        panel(x+2.66,y-2.1,base+6.27,base+6.89,.69,0xd6be83)
      }
      if(j%3===1)k.box(side.frame(x+1.5).at(-.88,base+6),[.95,.54,.35],0xffc77e,side.frame(0).angle,'light')
    }
  }
  for(let j=0;j<11;j++){
    const u=j*28.96+18.2
    k.box(at(u,9,roof+.57),[15.5,3.5,1.09],0x858b8a,yaw,'metal')
    k.box(at(u,9,roof+1.22),[16.18,4.1,.31],0xc7c5bc,yaw)
    if(j%3)k.box(at(u+6,26,roof+1.24),[4.91,7.5,2.43],0xadafa9,yaw)
    k.box(at(u,31,roof+.31),[4.92,23,.62],0x5d727b,yaw,'metal')
  }
  for(const start of [26,203]){
    sheet(front,start,start+14,base+.6,roof-.62,.83,0x2b4655)
    const line=(x,y,w,h)=>sheet(front,start+x,start+x+w,base+y,base+y+h,.94,0xebe5d3)
    for(const x of [1.8,7.59]){
      for(const y of [2.05,5.16,8.27])line(x,y,4.43,.8)
      line(x+3.62,2.05,.81,3.42)
    }
    line(5.42,5.32,.81,3.52);line(7.59,2.05,.81,6.71)
  }
  // Fenders and coping on the quay, aligned to the water polygon.
  const quay=path([[895.9,1014.2],[1500.8,1091.2]])
  const a=quay.frame(0),b=quay.frame(quay.length)
  k.beam(a.at(.22,2.23),b.at(.22,2.23),.76,.45,kerb,'stone')
  for(let u=4;u<quay.length;u+=9.37){
    const f=quay.frame(u)
    k.box(f.at(-.36,1.04),[1.65,1.04,3.28],0x413e39,f.angle)
    if(u<366&&u%28<9.38)lamps(k,f.at(4.38,2.44),yaw+Math.PI/2,1.44,7.13)
  }
}

function esplanade(ctx,plant){
  const {k,surface,strip}=ctx
  // Usable wharf between the old shed and the outer shoreline.
  const spine=path([[896.3,1021],[884.8,1093.5]])
  strip(spine,0,spine.length,-5.96,5.12,.24,0xb19771)
  for(let i=0;i<=11;i++){
    const a=spine.frame(i*6.5),h=6.9+6.1*Math.sin(i*.193)
    const left=a.at(-7.62,2.19),right=a.at(-6.09,h)
    k.beam(left,right,.36,.36,steel)
    if(i){
      const b=spine.frame((i-1)*6.5),bh=6.9+6.1*Math.sin((i-1)*.193)
      const p=b.at(-7.62,2.19),q=b.at(-6.09,bh)
      k.face(p,left,right,q,i%3===2?0x556a49:0x657549)
      k.beam(p,right,.203,.21,0xbab599)
      k.beam(q,left,.203,.21,0xbab599)
      k.beam(q,right,.41,.34,0x868477)
    }
    if(i<4){
      k.box(a.at(.64,7.65+i*.13),[5.28,8.62,.34],0xc79b64,a.angle)
      for(const e of sides)k.box(a.at(.64+e*3.61,5.16),[.23,.23,5.86],0xb0ad9e,a.angle)
    }else plant(...a.at(2.85).slice(0,2))
  }
  const walk=path([[251,997],[399,1027],[474,1035],[575,1057],[625,1067],[782,1096],[893,1117],[1006,1135],[1205,1162]])
  strip(walk,0,walk.length,-2.1,2.1,.18,wall)
  for(let t=7;t<walk.length-6;t+=14.74){
    const f=walk.frame(t),a=surface(f.at(-1.74))
    if(a&&t%44.21<14.77&&Math.abs(a[0]-585)>39)lamps(k,a,f.angle+Math.PI/2,.97,4.18)
    const p=surface(f.at(-2.23),1.34),q=surface(walk.frame(t+14.74).at(-2.23),1.34)
    if(p&&q){
      k.beam(p,q,.13,.12,steel)
      k.beam(p,[p[0],p[1],p[2]-1.24],.112,.112,steel)
      if(t>380&&t<612&&t%44>24)
        k.box(f.at(3.8,p[2]-.18),[6.34,1.5,1.04],0x5a6347,f.angle)
    }
  }
  const park=path([[1238,1125],[1310,1130],[1407,1151],[1488,1158]])
  strip(park,5,park.length,-14,13,.14,0x728453,12)
  strip(park,5,park.length,-3.12,3.12,.27,kerb)
  for(let i=0;i<63;i++){
    const t=(i+.5)*park.length/63
    plant(...park.frame(t).at((i%2?-1:1)*(6+9*hash(i))).slice(0,2))
  }
  for(let t=18;t<park.length;t+=32){
    const f=park.frame(t),p=surface(f.at(-3.62))
    if(p)lamps(k,p,f.angle+Math.PI/2)
  }
}


// Small landscaped footway between the bridge and the low roof south of
// Henry Street. A parapet, service screens and seams give the roof scale.
function gardencourt({k,surface},area){
  for(const e of sides){
    for(let t=0;t<area.length-1;t+=8){
      const a=area.frame(t),b=area.frame(Math.min(area.length,t+8))
      const line=(v,h,w,d,col)=>k.beam(surface(a.at(v),h),surface(b.at(v),h),w,d,col,'stone')
      line(7.88*e,.36,.34,.44,0x8a8575)
      line(1.81*e,.28,.19,.23,0xc3bda8)
      if(e<0)line(-7.88,1.22,.102,.12,shadow)
      for(const v of [4,7.8])if(e<0){
        const p=surface(a.at(-7.88,0,v))
        k.box([p[0],p[1],p[2]+.82],[.118,.118,.9],shadow,a.angle)
      }
    }
  }
  for(let t=6;t<area.length;t+=13.29){
    const a=area.frame(t),p=surface(a.at(2.71))
    lamps(k,p,a.angle-Math.PI/2,1.43,4.62)
    const q=surface(a.at(-2.32))
    k.box([q[0],q[1],q[2]+.43],[2.44,.73,.63],0x625447,a.angle)
    k.box([q[0],q[1],q[2]+.79],[2.51,.83,.094],0xaf8056,a.angle)
    k.box(surface(a.at(-2.63),.97),[2.51,.18,.49],0x886341,a.angle)
    k.box(surface(a.at(-2.52,0,4.03),.51),[3.74,1.32,.87],0x455537,a.angle)
  }
  const i=k.data.buildings.findIndex(([h,r])=>r.length===4&&Math.abs(r[0][0]-500.1)<.5&&Math.abs(r[0][1]-1389)<.5)
  if(i<0)return
  const [height,r]=k.data.buildings[i],roof=k.ground(i)+height
  const edge=path([r[0],r[3]]),angle=edge.frame(0).angle
  const box=(s,t,h,w,d,b,c)=>k.box(edge.frame(s).at(-t,roof+h),[w,d,b],c,angle)
  for(const v of [.36,32.88])box(30.22,v,.28,60.1,.42,.57,0x827e73)
  for(const u of [.32,60.02])box(u,16.65,.28,.41,33.1,.57,0x827e73)
  for(let u=5;u<60;u+=4.73)box(u,16.67,.023,.107,32.5,.035,0x5d5e5f)
  for(const u of [8,14,39,45]){
    box(u,5.93,.13,4.64,4.12,.24,0x515254)
    box(u,5.93,.77,3.57,3.16,1.16,0x92928b)
    box(u,5.93,1.38,3.75,3.32,.17,0xb9b8af)
    for(const s of [-.83,.83])k.tube(edge.frame(u+s).at(-5.93,roof+1.45),edge.frame(u+s).at(-5.93,roof+1.6),.67,0x383f42,7)
  }
  box(27.51,10.86,.4,43.29,.92,.8,0x9f9d93)
  box(28.62,15.97,1.32,8.38,6.54,2.68,0x756f64)
  box(28.62,15.97,2.78,8.63,6.91,.28,0x9a968c)
}

function gardens(ctx,trees){
  const {k,z,fdr,grid,onRoad,strip}=ctx
  // Keep tree centres clear of real footprints and the bridge structure.
  const lots=[]
  for(const [,r] of k.data.buildings){
    const [x,n]=r[0]
    if(x<120||x>1770||n<820||n>1850)continue
    const east=r.map(q=>q[0]),north=r.map(q=>q[1])
    lots.push([Math.min(...east)-5,Math.min(...north)-5,Math.max(...east)+5,Math.max(...north)+5,r])
  }
  function blocked(x,n){
    for(const [l,b,r,t,p] of lots){
      if(x<l||x>r||n<b||n>t)continue
      let inside=false
      for(let i=0,j=p.length-1;i<p.length;j=i++){
        const [a,h]=p[i],[c,v]=p[j],dx=c-a,dn=v-h
        if((h>n)!==(v>n)&&x<dx*(n-h)/dn+a)inside=!inside
        const f=Math.max(0,Math.min(1,((x-a)*dx+(n-h)*dn)/(dx*dx+dn*dn||1)))
        if((x-a-f*dx)**2+(n-h-f*dn)**2<22)return true
      }
      if(inside)return true
    }
    return false
  }
  const spare=[],planted=[]
  const conflicts=(x,n)=>onRoad(x,n,1.45)||fdr.contains(x,n,14)
  for(let i=0;i<trees.length;i+=3){
    const x=trees[i],n=trees[i+1]
    if(x<190||x>1700||n<965||n>1630)continue
    if(conflicts(x,n))spare.push(i)
    else planted.push([x,n])
  }
  const settled=Array.from(trees)
  function plant(x,n){
    const inset=Math.abs(x+(n-1671)*.425-340)
    if(inset<28||(inset<82&&hash(x+n)>.33)||(x>880&&hash(n)>.57)||conflicts(x,n)||blocked(x,n))return
    const base=z(x,n)
    if(base===null||planted.some(([u,v])=>(x-u)**2+(n-v)**2<30))return
    planted.push([x,n])
    // Relocate the synthetic street trees under the new asphalt first.
    // Their positions in the instance stream remain stable in other boroughs.
    if(spare.length){
      const j=spare.pop()
      settled[j]=x;settled[j+1]=n;settled[j+2]=base
    }else settled.push(x,n,base)
  }
  greenway(ctx,plant)
  esplanade(ctx,plant)
  for(const a of grid){
    if(a.name.startsWith('Pike')||a.name==='Montgomery')continue
    for(const e of sides){
      for(let t=10.1;t<a.length-6;t+=17.95){
        const f=a.frame(t+hash(t+e)*6)
        plant(...f.at(e*(a.width*.5+3.5+hash(t)*2.8)).slice(0,2))
      }
    }
  }
  for(const [x,n,u,v,w] of [
    [625,1257,628,1343,6],[642,1309,708,1317,18],[623,1431,677,1437,7],
    [809,1139,910,1158,8],[830,1348,946,1360,6],[1096,1307,1148,1314,4],
    [1118,1196,1176,1203,5],[431,1197,456,1271,7],[490,1389,483,1448,8]
  ]){
    const area=path([[x,n],[u,v]])
    strip(area,0,area.length,-w,w,.121,x===490?0x53623c:leaf)
    strip(area,0,area.length,-1.72,1.72,.204,x===490?0x928b7d:wall)
    if(x===490)gardencourt(ctx,area)
    for(let t=3;t<area.length;t+=6.8){
      const f=area.frame(t)
      plant(...f.at((hash(t+x)>.52?1:-1)*(3+(w-3)*hash(t+n))).slice(0,2))
    }
  }
  return new Float32Array(settled)
}

// Keep the distant decorations from expanding the city blocks' culling
// volumes. These small parts share a single static draw and the district's
// shadow field. They do not need the rider's close-range shadow pass.
class Waterfront extends Kit{
  chunk(){return super.chunk([0,0])}
}
export function eastRiver(kit,trees){
  const batch=new Waterfront(kit.root,kit.data,kit.route,kit.U,kit.material)
  const ctx=streetGrid(batch)
  viaduct(ctx)
  avenues(ctx)
  terminal(ctx)
  const positions=gardens(ctx,trees)
  const first=kit.root.children.length
  batch.flush()
  for(let i=first;i<kit.root.children.length;i++)kit.root.children[i].castShadow=false
  traffic(ctx)
  return positions
}

// SPDX-License-Identifier: MIT
import {clamp,hash,TAU} from '../../route.js'
import {at} from './station.js'
import {roadLevel} from './corridor.js'

const silver=0x9aa8b1,stone=0xb1ab9d,steel=0x586a70,wood=0xa66a4a,green=0x3a6b5e
const chalk=0xf5eee0,sky=0x709bab,paint=0xaf4d38
const sides=[-1,1]
const radii={peak:1.2,stop:3.51,guidepost:.41,viewpoint:3.14,tree:1.4,water:.55,
  bench:1.25,table:2.18,lighthouse:4.41,lamp:.29,elevator:2.3,restroom:3.81,
  rental:2.9,bicycle_parking:2.51,shelter:3.51}
const nouns={lighthouse:'등대',peak:'산길',viewpoint:'전망대',weir:'보',stop:'쉼터',guidepost:'이정표'}

// A restrained number of roadside direction signs. Distant peaks get a
// sightline and a distance, not a false claim that the road summits them.
export function trailNotices(ctx,markers){
  const selected=[]
  const list=[...(ctx.pack?.sights??[]),...ctx.corridor.signs.filter(o=>o.kind==='guidepost')]
  const weight={lighthouse:0,viewpoint:1,weir:2,stop:3,guidepost:4,peak:5}
  list.sort((a,b)=>weight[a.kind]-weight[b.kind]||a.distance-b.distance)
  for(const site of list){
    const {s,kind}=site
    if(!site.name||!(kind in nouns)||s<126||s>ctx.route.length-95)continue
    const label=site.name.replace(/\s*\(.*?\)\s*/gu,'').split(' / ')[0].trim().slice(0,17)
    if(!label||selected.includes(label)||label.length>12||!/^[가-힣0-9 .·]+$/u.test(label))continue
    if(['아리수','정자','주택','화장실','음수대','쉼터','출입문'].includes(label))continue
    if(markers.some(p=>Math.abs(p.s-s)<190))continue
    if(ctx.index.on('tunnel',s,75)||ctx.index.on('bridge',s,14))continue
    const r=ctx.route.sample(s,true)
    const x=site.xy[0]-r.x,z=-site.xy[1]-r.z
    const d=Math.hypot(x,z)
    const side=x*r.dn+z*r.dx
    const range=d<1000?Math.round(d)+' m':(d*.001).toFixed(1)+' km'
    const text=(side<0?'↖ ':'↗ ')+range
    markers.push({s:s-29,name:label,distance:text,accent:kind==='peak'?'#ffd492':'#a5e3cc',kind})
    selected.push(label)
    if(selected.length===10)break
  }
}

function lighthouse(b,seed,detail){
  const red=hash(seed+137)<.34
  const body=red?paint:chalk,handrail=red?chalk:paint
  const h=9+hash(seed+13)*8.6
  b.shape('rod',0,-2.39,0,6.33,5.13,6.33,stone)
  b.shape('rod',0,.53,0,5.14,.81,5.14,body)
  b.shape('taper',0,.44+h*.5,0,4.47,h,4.47,body)
  b.shape('rod',0,h+.46,0,4.49,.54,4.49,handrail)
  b.shape('rod',0,h+1.61,0,2.58,1.89,2.58,0xffecb6)
  b.shape('dome',0,h+2.52,0,3.13,2.11,3.13,handrail)
  b.shape('pole',0,h+3.96,0,.119,1.67,.119,steel)
  if(!detail)return
  b.box(0,1.69,2.17,1.19,2.34,.204,green)
  for(let i=0;i<10;i++){
    const a=TAU*i/10
    b.shape('pole',2.03*Math.cos(a),h+1.16,2.03*Math.sin(a),.062,1.08,.062,steel)
    b.shape('pole',1.29*Math.cos(a),h+1.59,1.29*Math.sin(a),.081,1.87,.081,steel)
  }
  b.shape('hoop',0,h+1.59,0,2.026,.671,2.026,steel)
  for(let i=0;i<4;i++)b.box(0,3.79+h*i*.162,1.996,.41,.64,.312,sky)
}
export function overlook(b){
  b.box(0,-1.43,0,4.51,2.88,3.77,stone)
  for(let j=0;j<10;j++)b.box(0,.159,(j-4.5)*.387,4.99,.267,.364,wood)
  for(const side of sides){
    for(let j=0;j<=3;j++)b.box(side*2.34,.793,1.78-j*1.19,.111,1.162,.127,steel)
    b.box(side*2.34,1.361,0,.173,.106,3.85,wood)
  }
  b.box(0,1.359,1.773,4.97,.101,.139,wood)
  b.shape('pole',.61,.936,.77,.124,1.341,.124,steel)
  b.shape('rod',.61,1.567,.81,.217,.489,.217,green,0,Math.PI*.5)
}
function weir(b,site,ctx){
  if(!site.axis)return
  b.root(0,0,0)
  for(let i=1;i<site.axis.length;i++){
    const [x,n]=site.axis[i-1],[u,m]=site.axis[i]
    const dx=u-x,dz=n-m,d=Math.hypot(dx,dz)
    const e=(x+u)*.5,z=-(n+m)*.5
    if(d<.15||ctx.index.nearest(e,z,9.4+d*.5))continue
    const y=ctx.terrain.raw(e,z)
    b.root(e,y,z,Math.atan2(-dx,-dz))
    b.box(0,-1.67,0,5.31,4.42,d+.319,stone)
    b.box(0,.719,0,4.83,.523,d+.323,0x869598)
    b.box(0,1.283,d*.5,5.91,2.19,2.74,steel)
    for(const s of sides)b.box(s*2.36,1.719,0,.117,.128,d+.31,chalk)
  }
}
function lift(b){
  b.box(0,4.41,0,2.79,10.77,2.75,sky)
  for(const s of sides)for(const q of sides)b.box(1.41*s,4.41,1.39*q,.11,10.81,.11,steel)
  for(let k=0;k<6;k++)b.box(0,1.85*k,0,2.89,.097,2.87,steel)
  b.box(0,9.94,0,3.22,.671,3.24,chalk)
  b.box(0,1.21,-1.471,1.69,2.53,.221,steel)
}
function convenience(b,kind,side){
  if(kind==='table'){
    b.box(0,.729,0,1.27,.112,2.18,wood)
    for(const s of sides){
      b.box(.78*s,.422,0,.313,.098,2.13,wood)
      b.box(.542*s,.326,0,.132,.661,1.52,steel)
    }
  }else if(kind==='water'){
    b.shape('rod',0,.483,0,.491,.973,.491,silver)
    b.shape('taper',0,.937,0,.614,.183,.614,sky)
    b.shape('pole',0,1.052,.18,.046,.237,.046,steel)
  }else if(kind==='bicycle_parking'||kind==='rental'){
    for(let i=-2;i<=2;i++){
      for(const s of sides)b.shape('pole',.413*s,.374,.713*i,.064,.751,.064,steel)
      b.line([-.413,.75,.713*i],[.413,.75,.713*i],.064,green,'pole')
    }
    if(kind==='rental')b.box(side*.73,.728,1.97,.941,1.493,.342,green)
  }else if(kind==='restroom'){
    b.box(0,1.367,0,4.35,3.071,4.05,stone)
    b.box(0,3.027,0,4.79,.274,4.47,green)
    b.box(0,1.243,2.037,1.08,2.541,.091,steel)
    for(const s of sides)b.box(1.46*s,2.39,2.06,.747,.421,.093,sky)
  }else if(kind==='guidepost'){
    b.shape('pole',0,1.56,0,.094,3.176,.094,steel)
    b.box(.27,2.808,0,1.07,.279,.058,green)
    b.box(-.21,2.458,0,.93,.281,.052,0x395a83)
  }
}

export function fixtures(b,ctx,center,high,helpers){
  const mid=ctx.route.sample(center,true)
  const records=[...(ctx.pack.sights??[]),...ctx.corridor.signs]
  for(const site of records){
    const {kind,s}=site
    if(kind==='elevator'&&site.id==='n8450140835'&&ctx.primary.some(c=>c.item.name==='성수대교'))continue
    if(kind==='crossing'||kind==='tree'||ctx.street.replaced.has(site))continue
    let [x,n]=site.xy,z=-n
    const d=Math.hypot(mid.x-x,mid.z-z)
    const limit=kind==='lighthouse'?1260:kind==='weir'?1140:high?331:191
    if(d>limit)continue
    if(kind==='weir'){weir(b,site,ctx);continue}
    const radius=radii[kind]
    if(!radius)continue
    const r=ctx.route.sample(s,true)
    const side=(x-r.x)*r.dn+(z-r.z)*r.dx<0?-1:1
    if(ctx.index.nearest(x,z,7.1+radius)){
      const p=at(r,side*(7.64+radius))
      x=p[0];z=p[2]
      if(ctx.index.nearest(x,z,7.1+radius))continue
    }
    const water=ctx.terrain.shore.kind(x,z)
    if(water&&kind!=='lighthouse')continue
    const seed=Math.abs(Math.floor(x*25+n*46))
    const y=water?.211:roadLevel(ctx,x,z)
    b.root(x,y,z,r.yaw)
    if(kind==='lighthouse')lighthouse(b,seed,d<(high?361:138))
    else if(kind==='viewpoint')overlook(b)
    else if(kind==='peak')b.shape('pebble',0,.64,0,1.34,2.11,1.05,stone,.523)
    else if(kind==='elevator')lift(b)
    else if(kind==='lamp')helpers.lamp(b,side)
    else if(kind==='bench')helpers.bench(b,side)
    else if(kind==='shelter'||kind==='stop')helpers.shelter(b)
    else convenience(b,kind,side)
  }
}

// SPDX-License-Identifier: MIT
import {clamp,hash,TAU} from '../../route.js'
import {at,extend} from './station.js'
import {roadLevel} from './corridor.js'
import {useBasalt} from './understory.js'
import {waterSide} from './roadside.js'

// Four path-specific paint controls: edge pigment, centre stripe,
// wet speckling and a binder tint. No commercial signs or photos.
const profiles={
  bugak:[0,0,.18,0],namsan:[2,0,.04,0],
  bukhan:[0,2,0,.611],geum:[1,1,.07,.586],
  yeongsan:[0,1,.84,.026],seomjin:[1,2,.12,.628],
  ocheon:[1,1,.08,.076],jeju:[1,0,.127,.011],
  gangwon:[1,1,.128,.241],gyeongbuk:[1,0,.147,.022],
  daegwal:[0,0,.204,.046],misi:[1,0,.769,0],
  hangye:[0,0,.046,.04],jungmi:[0,0,.125,.127],
  ara:[0,2,.087,.312],nakdong:[0,0,.044,.09]
}
export function routeLook(ctx){
  const {region,doc}=ctx
  if(region==='cross'){
    const n=doc.info.n
    if(n===1)return profiles.ara
    if(n===27)return profiles.nakdong
    if(n===5||n===6)return [1,2,.052,.033]
    if(n>6&&n<=11)return [0,2,.025,.19]
    if(n>=15&&n<=20)return [0,2,.015,.068]
    if(n>=21&&n<=26)return [0,2,.048,.027]
  }
  return profiles[region]??[0,0,0,0]
}
export function finishColour(ctx,r){
  const {region,doc,route}=ctx
  if(region==='jungmi'&&Math.abs(r.curvature)>.013)return 1
  if(region==='gangwon'&&doc.info.n===2&&r.s>route.length-497)return 1
  return 0
}

const white=0xf0eddf,charcoal=0x293937,ochre=0xeab431,ash=0xb9b6ab
const rail=0x748384,whiteSteel=0xdce0de,blue=0x378fba,wood=0x955f42
const emerald=0x317473,steelBlue=0x5279a3
const signs=[-1,1]

// The departure portal is a segmented silver arc on two navy bases.
// Use the same instanced metal as the adjacent handrail at mobile quality.
function westLock(b){
  const navy=0x23405a,silver=0xd3d4c9
  const arc=(i,z)=>[3.455*Math.sin(i),.84+3.59*Math.cos(i),z]
  for(const side of signs){
    b.box(side*3.455,.447,0,.47,.91,1.26,navy)
    b.box(side*3.455,.227,.64,.278,.058,.024,white)
  }
  for(let i=0;i<17;i++){
    const a=Math.PI*(i/17-.5),q=a+Math.PI/17
    const colour=i<2||i>14?navy:i===2||i===14?steelBlue:silver
    // Adjacent rectangular chords need half a miter's overlap along the
    // outer rim. Otherwise sky shows through at speed under the arch.
    b.line(arc(a-.0076,0),arc(q+.0076,0),.48,colour,'cube',.474)
    if(i>1&&i<15)b.line(arc(a-.0076,.25),arc(q+.0076,.25),.042,colour,'cube',.465)
  }
  // Small hand-drawn sign, following the curve of the left haunch.
  const letters=[
    [[1,1],[0,1],[0,.5],[1,.5],[1,0],[0,0]],
    [[0,1],[1,1],[.5,1],[.5,0]],
    [[0,0],[.5,1],[1,0],[.77,.39],[.23,.39]],
    [[0,0],[0,1],[.86,1],[1,.79],[.86,.55],[0,.55],[.43,.55],[1,0]],
    [[0,1],[1,1],[.5,1],[.5,0]]
  ]
  letters.forEach((glyph,i)=>{
    const a=-.914+i*.125
    b.push(...arc(a,.289),0,0,-a)
    const vertex=([x,y])=>[(x-.5)*.223,(y-.5)*.322,0]
    for(let j=1;j<glyph.length;j++)b.line(vertex(glyph[j-1]),vertex(glyph[j]),.027,navy,'cube')
    b.pop()
  })
  for(const d of [-1,1]){
    b.box(d*.63,4.68,.04,.152,.22,.21,navy)
    b.box(d*.63,4.727,.161,.139,.074,.04,white)
  }
}

function arch(b){
  const arc=t=>[4.11*Math.cos(t),3.13+3.34*Math.sin(t)]
  for(let i=0;i<21;i++){
    const p=arc(i*Math.PI/21),q=arc((i+1)*Math.PI/21)
    for(const z of signs)b.line([...p,.47*z],[...q,.47*z],.261,i%5===0?0x80cee1:blue,'pole')
    b.line([...p,-.47],[...q,.47],.061,white,'pole')
  }
  for(const side of signs){
    b.box(side*4.11,1.58,0,.38,3.16,1.156,blue)
    for(let i=0;i<3;i++)b.box(side*4.11,.416+i*.214,0,.391,.126,1.181,white)
  }
}

function ara(b,r,ctx){
  // Stand the start arch on the existing portal feet. It deliberately
  // clears the two 4.25 m walking corridors on both sides.
  b.root(r.x,r.y,r.z,r.yaw,r.pitch,r.bank)
  if(ctx.doc.info.n===1)return westLock(b)
  b.push(0,0,0)
  b.T.scale({x:.841,y:1,z:1})
  arch(b)
  b.pop()
  for(const side of signs){
    b.box(side*3.455,3.714,0,.377,3.02,.52,blue)
    b.box(side*3.455,.76,0,.421,1.57,.591,whiteSteel)
  }
}

function portal(b,r){
  const slab=t=>[7.625*Math.cos(t),2.56+5.049*Math.sin(t)]
  b.root(r.x,r.y,r.z,r.yaw,r.pitch,r.bank)
  for(let i=0;i<28;i++){
    const p=slab(i*Math.PI/28),q=slab((i+1)*Math.PI/28)
    b.line([...p,0],[...q,0],.889,i%4===0?ash:whiteSteel,'cube')
    b.line([...p,.469],[...q,.469],.082,emerald,'pole')
  }
  for(const t of signs){
    b.box(t*7.634,.393,0,.97,4.69,.968,ash)
    for(let j=0;j<6;j++)b.box(t*7.627,.451+j*.274,.532,.778,.253,.131,j%2?ochre:charcoal)
  }
  b.box(0,7.497,.592,2.611,.721,.161,emerald)
  for(let j=-1;j<=1;j++)b.box(j*.48,7.497,.72,.279,.356,.137,white)
}

function reach(ctx,r,side,offset,width){
  const [x,,z]=at(r,offset*side)
  if(ctx.index.nearest(x,z,7.41+width)||ctx.terrain.shore.kind(x,z))return null
  return [x,roadLevel(ctx,x,z),z]
}

function greenhouse(b){
  const v=a=>[3.58*Math.cos(a),.423+3.279*Math.sin(a)]
  for(let i=0;i<10;i++){
    const t=(i+.5)*Math.PI/10
    const [x,y]=v(t)
    b.box(x,y,0,1.134,.127,18.53,0xd6dace,0,0,t+Math.PI*.5)
    for(let k=-2;k<=2;k++)b.box(x*1.026,y*1.026,k*4.51,1.152,.058,.084,0x95a199,0,0,t+Math.PI*.5)
  }
  b.box(0,.741,0,6.89,1.667,18.39,0xa9b3a9)
  for(const side of signs)b.box(0,1.638,side*9.14,4.27,2.829,.162,whiteSteel)
}

function mirror(b,side){
  b.shape('pole',0,1.603,0,.091,3.386,.091,0xcc5735)
  b.push(-.186*side,3.274,0,-side*.361)
  b.shape('rod',0,0,0,1.031,.119,1.031,0xe07e3c,0,Math.PI*.5)
  b.oval(0,0,.067,.92,.92,.132,0xb6d3d6)
  b.box(0,.522,.101,.659,.091,.369,0xc15536)
  b.pop()
}

function chevron(b,side){
  b.shape('pole',0,1.308,0,.081,2.61,.081,rail)
  b.box(0,2.164,0,1.122,1.147,.096,charcoal)
  b.box(0,2.164,.051,1.067,1.092,.033,ochre)
  for(const t of signs)
    b.line([.253*side,2.164+.497*t,.079],[-.254*side,2.164,.079],.229,charcoal,'cube',.089)
}

function fence(b,r,q,side,green){
  const span=h=>b.line(at(r,side*6.93,h),at(q,side*6.93,h),.041,green,'cube')
  b.root(0,0,0)
  for(const y of [.31,.93,1.56,2.19])span(y)
  for(let j=0;j<=4;j++){
    const t=j/4
    const a=at(r,6.93*side),z=at(q,6.93*side)
    const x=a[0]+(z[0]-a[0])*t,y=a[1]+(z[1]-a[1])*t,u=a[2]+(z[2]-a[2])*t
    b.box(x,y+1.094,u,j?.026:.071,2.171,.053,green)
  }
}

function car(b,tone){
  const glass=0x3c505c
  b.box(0,.616,0,1.811,.643,4.36,tone)
  b.box(0,.923,.169,1.767,.334,2.781,glass)
  b.box(0,1.216,.144,1.579,.53,2.376,glass)
  b.box(0,1.495,.144,1.583,.112,2.372,tone)
  for(const s of signs){
    b.box(0,1.163,s*1.281+.144,1.599,.624,.177,glass,0,s*-.371)
    b.box(s*.797,1.238,.172,.085,.551,.132,tone)
    for(const j of signs){
      b.box(s*.577,.781,j*2.167,.463,.159,.067,j>0?0xbc3c32:white)
      b.shape('rod',s*.836,.341,j*1.426,.596,.206,.596,charcoal,0,0,Math.PI*.5)
      b.shape('rod',s*.942,.341,j*1.426,.377,.04,.377,rail,0,0,Math.PI*.5)
    }
  }
}

function estuary(b){
  b.box(0,-.66,0,11.17,1.42,17.11,0xaf5747)
  b.shape('taper',0,3.944,0,1.789,8.11,1.793,white,0,-.12)
  b.shape('taper',-.412,4.306,-1.74,1.052,8.713,1.789,whiteSteel,0,.194)
  b.shape('hoop',0,7.896,-.38,1.23,1.21,1.23,blue,0,Math.PI*.5)
  for(let j=0;j<6;j++){
    for(const t of signs)b.shape('pole',.52*t,.52,3.67+j*.862,.083,.941,.083,rail)
    b.box(0,.97,3.67+j*.862,1.111,.081,.073,rail)
  }
}

function waterfront(b,ctx,r,side,shade){
  const q=extend(ctx.route,r.s+4)
  b.root(0,0,0)
  const d=6.921*side
  for(const h of [.468,.82,1.216])b.line(at(r,d,h),at(q,d,h),.106,shade,'cube')
  b.root(...at(r,d),r.yaw)
  b.box(0,.649,0,.142,1.327,.137,shade)
  b.box(0,1.366,0,.168,.119,.169,whiteSteel)
}

export function localCharacter(b,ctx,from,to,s,high){
  const {route,index,roadside,region,doc}=ctx
  const araReach=region==='cross'&&doc.info.n===1
  const pass=region==='cross'&&(doc.info.n===13||doc.info.n===14)
  const finish=region==='cross'&&doc.info.n===27
  if(araReach&&from<ctx.timing[0]&&to>ctx.timing[0])ara(b,route.sample(ctx.timing[0],true),ctx)
  if(finish&&from<=ctx.timing[1]&&to>ctx.timing[1])ara(b,route.sample(ctx.timing[1],true),ctx)
  if(finish&&from<route.length-33&&to>route.length-33){
    const r=route.sample(route.length-33,true)
    for(const side of signs){
      const place=reach(ctx,r,side,17.24,8.29)
      if(!place)continue
      b.root(...place,r.yaw)
      estuary(b)
      break
    }
  }
  if(pass||region==='cross'&&(doc.info.n===5||doc.info.n===6))for(const [kind,a,z] of ctx.spans){
    if(kind!=='tunnel')continue
    if(a>=from&&a<to)portal(b,route.sample(a,true))
    if(z>=from&&z<to)portal(b,route.sample(z,true))
  }
  for(let m=Math.ceil(from/4)*4;m<to;m+=4){
    if(index.on('tunnel',m,3)||index.on('bridge',m,3))continue
    const r=route.sample(m,true)
    const detail=high&&Math.abs(m-s)<93
    const outside=r.curvature>0?-1:1
    const tight=Math.abs(r.curvature)>.014
    for(const side of signs){
      const land=roadside.cover(m,side)
      const [x,y,z]=at(r,side*6.851,.022)
      if(index.nearOther(x,z,m,6.424))continue
      if(region==='city'&&m>1912&&m<2104&&side<0){
        b.root(x,y,z,r.yaw)
        b.shape('pole',0,.529,0,.192,.884,.192,0x555855)
        b.shape('pole',0,.831,0,.202,.101,.202,whiteSteel)
      }
      if(region==='namsan'&&side<0){
        b.root(...at(r,-3.613,.032),r.yaw)
        b.shape('pole',0,.306,0,.072,.61,.072,0xdf8042)
        b.shape('pole',0,.526,0,.079,.093,.079,white)
      }
      if((region==='jungmi'||region==='misi'||region==='bugak')&&tight&&outside===side&&m%12===0){
        const marker=reach(ctx,r,side,8.512,.942)
        if(marker){
          b.root(...marker,r.yaw)
          chevron(b,side)
        }
      }
      if(((region==='daegwal'||region==='jungmi')&&land==='forest'&&side!==outside&&m%276<116)||
         (pass&&m<161&&side<0)){
        if(!ctx.cuts?.kind(m,side))fence(b,r,extend(route,m+4),side,emerald)
      }
      if(pass&&doc.info.n===13&&m>route.length-1771&&side>0&&!ctx.cuts?.kind(m,side)){
        b.root(x,y,z,r.yaw,r.pitch)
        b.box(0,.47,0,.274,.961,4.16,ash)
        b.box(0,.958,0,.326,.094,4.17,0xd9d5c6)
      }
      if(region==='misi'&&outside===side&&tight){
        b.root(x,y,z,r.yaw,r.pitch)
        b.box(0,.432,0,.287,.794,4.2,charcoal)
        for(let i=0;i<4;i++)b.box(-side*.156,.44,i-1.5,.042,.826,.512,ochre,0,-side*.33)
      }
      if((region==='geum'||region==='seomjin')&&Math.abs(r.curvature)>.012&&side===outside&&m%44===0){
        const post=reach(ctx,r,side,8.464,.861)
        if(post){
          b.root(...post,r.yaw)
          mirror(b,side)
        }
      }
      if(region==='ocheon'&&land==='farm'&&m%107===0){
        const p=reach(ctx,r,side,26.51,10.71)
        if(p){b.root(...p,r.yaw+.34);greenhouse(b)}
      }
      if((araReach||region==='bukhan'||region==='gyeongbuk')&&waterSide(land))
        waterfront(b,ctx,r,side,region==='bukhan'&&m%624<331?0x799eaf:wood)
      if(region==='gyeongbuk'&&land==='homes'&&m%29===0){
        const p=reach(ctx,r,side,10.719,2.515)
        if(p){b.root(...p,r.yaw);car(b,hash(m)>.57?whiteSteel:steelBlue)}
      }
      if(region==='jeju'&&(land==='sea'||land==='rock'||land==='sand')&&m%8===0&&(!useBasalt(ctx)||Math.abs(m-s)>69)){
        const p=reach(ctx,r,side,10.73,2.244)
        if(p){
          b.root(...p,r.yaw)
          for(let i=0;i<(detail?11:4);i++){
            const seed=hash(m*31+i)
            b.shape('pebble',side*seed*2.629,-.11,hash(m*111+i)*7.68-3.84,
              1.139+seed*2.46,.78+hash(m+15*i)*1.161,1.48+seed*1.2,
              [0x4e4a45,0x514f4c,0x383b3c,0x6b6760][i%4],TAU*seed)
          }
        }
      }
      if(region==='daegwal'&&detail){
        b.root(x,y,z,r.yaw,r.pitch)
        for(let j=0;j<9;j++){
          const a=hash(m*197+j)
          b.shape('leaf',side*(.22+a*.58),.053,j*.48-1.91,.09+a*.18,.081+a*.155,.211,
            j%3===0?ash:0x8c8c84,a*TAU)
        }
      }
    }
  }
}

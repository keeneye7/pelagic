// SPDX-License-Identifier: MIT
import {southDetails} from './seongsu-path.js'
import {seongsuOffset} from './seongsu.js'
import {useBasalt} from './understory.js'
import {avenue} from './borders.js'
import {hash,TAU} from '../../route.js'
import {at} from './station.js'
import {Batch} from './batch.js'
import {Signs} from './signs.js'
import {facilities} from './infrastructure.js'
import {underBridge} from './crossings.js'
import {riverBarrier} from './river.js'
import {fixtures,overlook} from './wayside.js'
import {paintedBank} from './river-furniture.js'
import {alongTraverse,booths} from './traverse.js'
import {localCharacter} from './provinces.js'
import {footLevel,waterSide,built} from './roadside.js'

const graphite=0x263945, coral=0xef7751, jade=0x26776b, pale=0xf9ebd5
const steel=0x75858a,mint=0x7ca89c, stone=0xb5b2a6, timber=0x915c3f
const sides=[-1,1]

function gantry(b,pillars){
  for(const s of pillars){
    b.box(s*3.46,2.67,0,.234,5.34,.357,graphite)
    b.box(s*3.46,.68,0,.34,1.36,.49,jade)
    for(let j=0;j<4;j++)b.box(s*3.46,j*.31+.28,0,.35,.109,.51,j%2?coral:pale)
    b.line([3.46*s,4.36,0],[2.47*s,5.16,0],.086,steel)
  }
  b.box(0,5.35,0,7.34,1.04,.42,graphite)
  if(pillars.length===1){
    const side=pillars[0]
    b.box(side*3.46,6.378,0,.21,2.177,.232,graphite)
    b.line([3.46*side,7.41,0],[-2.84*side,5.862,0],.073,steel,'pole')
    b.line([3.46*side,6.79,0],[.174*side,5.862,0],.056,steel,'pole')
  }
  for(const s of sides)for(let j=0;j<6;j++)for(let k=0;k<3;k++){
    if((j+k)%2)b.box(s*(1.69+j*.334),5.35+.327*(k-1),0,.334,.326,.439,pale)
  }
  for(let i=0;i<3;i++)b.box((i-1)*.396,5.35,0,.232,.634,.451,i===1?coral:mint,0,0,-.41)
}
function lamp(b,side,flag){
  b.line([0,0,0],[0,6.42,0],.126,graphite,'taper')
  b.shape('taper',0,.372,0,.22,.76,.22,graphite)
  b.line([0,6.26,0],[-side*1.15,6.85,0],.092,graphite,'pole')
  b.box(-side*1.39,6.83,0,.82,.123,.263,graphite)
  b.box(-side*1.39,6.755,0,.751,.057,.217,0xffe6a6)
  if(flag){
    b.box(0,5.73,0,1.28,.067,.049,graphite)
    b.box(.37*side,5.04,0,.51,1.35,.035,flag)
    b.box(.37*side,4.7,0,.53,.086,.047,pale)
    b.box(.37*side,4.49,0,.53,.044,.047,pale)
  }
}
function bench(b,side){
  for(const z of [-.784,.784]){
    b.box(0,.215,z,.097,.43,.078,graphite)
    b.box(0,.412,z,.54,.069,.086,graphite)
    b.line([.21*side,.38,z],[.29*side,.904,z],.059,graphite,'pole')
  }
  for(let i=-2;i<=2;i++)b.box(i*.097,.476,0,.079,.073,2.12,timber)
  for(let i=0;i<3;i++)b.box((.24+i*.014)*side,.637+i*.105,0,.076,.088,2.12,timber)
}
function stoneWall(b,side,seed){
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    const u=seed+i*19+j
    const w=.5+hash(u)*.31,h=.27+hash(u+45)*.22
    b.shape((i+j)%3?'leaf':'pebble',side*(.071*hash(u+46)-i*.013),i*.27+.149,j*.53-.84,w,h,.813,
      [0x514e4a,0x57544d,0x63605a,0x575b54][Math.floor(hash(u+4)*4)],hash(u)*TAU)
  }
}
function garden(b){
  b.box(0,.138,0,1.652,.423,4.624,0xc9bda9)
  b.box(0,.351,0,1.721,.108,4.71,0xe4dccb)
  b.box(0,.418,0,1.486,.092,4.476,0x625b48)
}
function shelter(b){
  b.box(0,.134,0,4.14,.328,4.72,stone)
  for(const x of sides)for(const z of sides)b.box(x*1.72,1.62,z*2.08,.167,3.03,.167,timber)
  for(let i=-5;i<=5;i++)b.box(0,3.13,.42*i,4.26,.15,.256,timber)
  b.box(0,3.28,0,4.34,.113,4.74,mint)
  b.box(0,.46,0,.87,.57,3.1,timber)
}
export function clearView(ctx,r,side,focus){
  const sites=ctx.special?.landmarks
  if(!sites)return false
  if(side<0&&ctx.river?.lip(r.s))return true
  if(ctx.urban&&r.s>1910&&r.s<2280&&side<0)return true
  for(const l of sites){
    const along=Math.abs(l.s-r.s)
    if(along>(l.distance>500?230:focus?.name===l.name?320:104))continue
    const x=l.xy[0]-r.x,z=-l.xy[1]-r.z
    const a=x*r.dn+z*r.dx
    const ahead=x*r.dx-z*r.dn
    if(Math.sign(a)===side&&Math.abs(ahead)<Math.max(64,Math.min(286,l.width*.55)))return true
  }
  return false
}
function median(b,ctx,r,side,bridge,tunnel,bank){
  const {route}=ctx
  const s=r.s
  const g=route.sample(Math.min(s+4,route.length),true,true)
  const dodong=tunnel&&ctx.region==='cross'&&ctx.doc.info.n===22
  // The right side of Dodong has a continuous painted guide. The fence
  // to the left of the cycleway is separated from the red pavement.
  if(dodong&&side===1)return
  const d=dodong?-3.608:6.88*side
  for(const q of [r,g]){
    const [x,,z]=at(q,d)
    if(ctx.index.nearOther(x,z,q.s,9.58))return
  }
  const span=(height,tone,width)=>{
    const a=at(r,d,height),z=at(g,d,height)
    b.line(a,z,width,tone,'cube',width*.723)
  }
  b.root(0,0,0)
  const finish=ctx.region==='namsan'?0x242b2a:ctx.region==='jungmi'?0x3a7372:ctx.climb?0x929b9e:steel
  span(1.118,bridge?steel:bank?finish:stone,.127)
  span(.665,bridge?steel:bank?finish:stone,.105)
  if(ctx.climb&&!tunnel)span(.819,finish,.172)
  b.root(...at(r,d,footLevel(r,d)-.003),r.yaw)
  b.box(0,.48,0,.124,.96,.119,steel)
  if(s%12===0)b.box(-side*.073,.937,0,.041,.11,.118,0xf5ca6d)
  if(tunnel){
    b.root(r.x,r.y,r.z,r.yaw,r.pitch,r.bank)
    if(s%12===0){
      for(const sign of dodong?sides:[side]){
        b.box(sign*4.08,6.17,0,.412,.132,2.79,0x5c646c)
        b.box(sign*4.08,6.075,0,.374,.088,2.56,0xffe7ad)
      }
    }
    if(dodong)return
    for(let i=0;i<2;i++)b.box(7.111*side,1.19+i*.21,0,.124,.161,4.086,i?0xf2d288:0x895b48)
  }
}
function blocked(list,r,lane,radius,dy=footLevel(r,lane)){
  const [x,y,z]=at(r,lane,dy)
  list.push({x,y,z,radius,s:r.s,lane})
}

export class Furniture{
  constructor(root,ctx){
    this.ctx=ctx
    ctx.booths=booths(ctx)
    this.signs=new Signs(root,ctx)
    this.batch=new Batch(root,true,ctx.finishes,'street')
    this.all=[]
    this.obstacles=[]
  }
  update(s,high,focus){
    const key=Math.floor(s/36)+'|'+high+'|'+(focus?.name??'')
    if(key!==this.key){
      this.key=key
      this.populate(s,high,focus)
    }
    const sector=Math.floor(s/8)
    if(sector!==this.sector){
      this.sector=sector
      this.obstacles=this.all.filter(p=>p.s>=s-49&&p.s<=s+139)
    }
  }
  populate(s,high,focus){
    this.sector=null
    const b=this.batch
    b.reset()
    this.all.length=0
    this.ctx.penumbra.piers.length=0
    const ctx=this.ctx,{route,urban,climb,coast,han,index}=ctx
    const from=Math.max(0,Math.floor(s-(high?190:127)))
    const to=Math.min(route.length,Math.ceil(s+(high?367:266)))
    for(const p of ctx.timing)if(p>=from&&p<to){
      const r=route.sample(p,true,true)
      b.root(r.x,r.y,r.z,r.yaw,r.pitch,r.bank)
      const pillars=sides.filter(d=>{
        const [x,,z]=at(r,3.46*d)
        return !index.nearOther(x,z,p,7.21)
      })
      if(!pillars.length)continue
      if(ctx.region==='cross'){
        // Only the two terminal arches have uprights. Intermediate split
        // times are marked by a booth off the wheel strip.
        const n=ctx.doc.info.n
        if(!(n===1&&p===ctx.timing[0]||n===27&&p===ctx.timing[1]))continue
      }else gantry(b,pillars)
      for(const d of pillars)blocked(this.all,r,3.46*d,.23,0)
    }
    for(let m=from;m<to;m++){
      const r=route.sample(m,true,true)
      const tunnel=index.on('tunnel',m),bridge=index.on('bridge',m)
      if(bridge||tunnel){
        if(m%4!==0)continue
        if(tunnel)for(const side of sides)median(b,ctx,r,side,bridge,tunnel,false)
        if(bridge&&!tunnel&&!index.nearOther(r.x,r.z,m,14.12)){
          b.root(r.x,r.y,r.z,r.yaw,r.pitch,r.bank)
          b.box(0,-.921,0,14.06,.811,4.18,0x8f9796)
          if(m%28===0&&!ctx.index.nearOther(r.x,r.z,m,11.7))b.box(0,-11.41,0,7.79,21.44,3.05,stone)
        }
        continue
      }
      const atBridge=seongsuOffset(route,m)
      if(atBridge>=-201&&atBridge<383)continue
      const passage=underBridge(ctx.crossings,m,8)
      if(urban&&avenue(m)){
        b.root(...at(r,-8.48,-.057),r.yaw)
        garden(b)
      }
      for(const side of sides){
        const seed=m*19+side*7
        const land=ctx.roadside.cover(m,side)
        const road=ctx.roadside.read(m)
        const settled=built(land)||land==='park'
        const lampAt=!passage&&(urban||han?m%28===0:settled&&m%34===0||road.type==='highway'&&side>0&&m%61===0)
        if(!lampAt&&m%4&&m%2&&m%43&&m%149&&m%11)continue
        const space=clearView(ctx,r,side,focus)||ctx.street.occupied(m,side)||
          ctx.booths.some(p=>p.side===side&&Math.abs(p.s-m)<2.67)
        const [x,y,z]=at(r,side*6.747,footLevel(r,side))
        if(index.nearOther(x,z,m,9.56))continue
        if(lampAt&&!space){
          b.root(x,y,z,r.yaw)
          lamp(b,side,urban?(m%56?coral:jade):0)
          blocked(this.all,r,side*6.747,.159)
        }
        if(!lampAt&&m%43===0&&!space&&(urban||han)){
          b.root(x,y,z,r.yaw)
          bench(b,side)
          for(let offset=-1;offset<=1;offset++)blocked(this.all,
            route.sample(m+offset*.79,true,true),side*6.747,.315)
        }
        if(m%4===0){
          const hazard=waterSide(land)||land==='rock'||land==='sand'||Math.abs(r.curvature)>.025
          const hill=climb&&(ctx.region==='namsan'?side>0:land!=='forest'||Math.abs(r.curvature)<.013||side*r.curvature<0)
          const sea=coast&&hazard&&ctx.region!=='gyeongbuk'&&ctx.region!=='jeju'
          if((hill||sea||road.type==='highway'&&!settled)&&!ctx.cuts?.kind(m,side))median(b,ctx,r,side,false,false,true)
          else if(land==='farm'&&m%24===0){
            b.root(...at(r,side*6.917,0),r.yaw)
            b.box(0,.397,0,.084,.894,.118,0xe4e1cf)
            b.box(0,.731,0,.091,.127,.125,0xc59953)
          }
        }
        if(ctx.region==='jeju'&&!waterSide(land)&&side<0&&(high||Math.abs(m-s)<98)&&Math.abs(r.curvature)<.045&&m%2===0){
          if(!useBasalt(ctx)){
            b.root(...at(r,side*7.72,0),r.yaw,r.pitch)
            stoneWall(b,side,seed)
          }
        }
        if(!passage&&(han||land==='park')&&m%149===0&&!space&&side===1&&Math.abs(r.curvature)<.038){
          const [u,v,w]=at(r,11.62,-.134)
          if(!index.nearest(u,w,9.86)&&!ctx.terrain.shore.kind(u,w)){
            b.root(u,v,w,r.yaw)
            shelter(b)
          }
        }
        if(climb&&side>0&&m%11===0&&!ctx.street.occupied(m,side)&&Math.abs(r.curvature)<.053&&(!useBasalt(ctx)||Math.abs(m-s)>69)){
          const [rx,ry,rz]=at(r,10.63*side,-.94)
          if(index.nearest(rx,rz,9.461))continue
          b.root(rx,ry,rz,r.yaw)
          b.shape('pebble',1,.54,0,4.43,2.78+hash(seed)*3,5.33,0x8c8979,hash(seed)*TAU)
        }
      }
    }
    ctx.street.draw(b,ctx,from,to,s,high,focus,{lamp,overlook,clearView})
    facilities(b,ctx,from,to,s,high,this.all)
    riverBarrier(b,ctx,from,to,s,high)
    ctx.corridor.draw(b,s,high)
    fixtures(b,ctx,s,high,{lamp,bench,shelter})
    paintedBank(b,ctx,from,to,high)
    southDetails(b,ctx,from,to,s,high)
    localCharacter(b,ctx,from,to,s,high)
    if(ctx.region==='cross')alongTraverse(b,ctx,from,to,s,high,this.all)
    this.signs.draw(from,to,focus,b,this.all,high)
    b.finish()
  }
  dispose(){this.signs.dispose();this.batch.dispose()}
}

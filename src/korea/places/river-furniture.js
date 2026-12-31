// SPDX-License-Identifier: MIT
import {at} from './station.js'
import {roadLevel} from './corridor.js'

const charcoal=0x354345,steel=0x7f8d93,concrete=0xaaa99e
const white=0xf3f0de,amber=0xf1b339,coral=0xec773c,wood=0x985937
const sides=[-1,1]

function table(b){
  for(let i=-2;i<=2;i++)b.box(.205*i,.832,0,.19,.088,2.216,wood)
  for(const side of sides){
    for(let i=0;i<2;i++)b.box(side*(.723+.188*i),.452,0,.177,.091,2.236,wood)
    for(const end of sides)b.line([side*.588,0,.759*end],[side*.342,.794,.759*end],.106,charcoal,'cube')
    b.box(0,.367,side*.757,1.923,.086,.083,charcoal)
  }
}
function posts(b,ctx,a,end,side,colour){
  const {route,index}=ctx
  for(let u=a;u<end;u+=4.7){
    const r=route.sample(u,true)
    const [x,y,z]=at(r,3.615*side,.149)
    if(index.nearOther(x,z,u,6.4))continue
    b.root(x,y,z,r.yaw)
    b.shape('pole',0,.331,0,.086,.692,.086,colour)
    b.shape('taper',0,.073,0,.216,.141,.216,charcoal)
    for(let j=0;j<2;j++)b.shape('pole',0,.469+j*.123,0,.093,.071,.093,white)
    b.shape('dome',0,.679,0,.091,.097,.091,colour)
  }
}

function landing(b,c,ctx){
  const {route,index}=ctx
  const r=route.sample(c.s-5,true)
  const [x,,z]=at(r,11.642)
  if(index.nearest(x,z,10.4))return
  b.root(x,roadLevel(ctx,x,z),z,r.yaw)
  b.box(0,-.402,0,5.82,.924,14.83,concrete)
  for(const end of sides){
    b.push(0,.091,4.23*end)
    table(b)
    b.pop()
  }
  if(c.item.name!=='잠실대교')return
  for(let j=-2;j<=2;j++){
    const at=j*.972
    b.line([at,0,-.529],[at,.654,-.529],.086,steel,'pole')
    b.line([at,.654,-.529],[at,.654,.498],.086,steel,'pole')
    b.line([at,.654,.498],[at,0,.498],.086,steel,'pole')
  }
  for(let j=0;j<3;j++){
    const k=j-1
    b.push(k*.926,.073,.14,-.084)
    for(const t of sides){
      b.shape('rim',0,.337,t*.521,.331,.331,.331,charcoal)
      b.shape('rim',0,.337,t*.521,.293,.293,.293,steel)
    }
    const tone=[0xa74638,0x317971,0x43527e][j]
    b.line([0,.331,.521],[0,.25,-.087],.051,tone,'pole')
    b.line([0,.331,.521],[0,.916,.201],.034,tone,'pole')
    b.line([0,.941,.229],[0,.25,-.087],.059,tone,'pole')
    b.line([0,.811,.151],[0,.881,-.399],.052,tone,'pole')
    b.line([0,.881,-.399],[0,.331,-.521],.049,tone,'pole')
    b.box(0,.924,.226,.134,.072,.275,charcoal)
    b.box(0,.907,-.389,.461,.031,.043,charcoal)
    b.pop()
  }
}

function junction(b,ctx,c){
  const {route,index}=ctx
  const r=route.sample(c.start-15,true)
  const [x,y,z]=at(r,6.72,.146)
  if(index.nearOther(x,z,r.s))return
  b.root(x,y,z,r.yaw)
  b.shape('pole',0,1.746,0,.116,3.57,.116,steel)
  for(const side of sides){
    b.line([.671*side,3.789,0],[0,2.594,0],.114,coral,'cube')
    b.line([.562*side,3.713,.011],[0,2.721,.011],.063,white,'cube')
  }
  b.box(0,3.801,0,1.44,.127,.105,coral)
  b.box(0,3.708,0,1.154,.057,.122,white)
}

export function paintedBank(b,ctx,from,to,high){
  const {route,index}=ctx
  for(const c of ctx.primary){
    const name=c.item.name
    if(c.finish+141<from||c.start-1211>to)continue
    if(name==='반포대교'&&c.start<to+71&&c.finish>from-25){
      posts(b,ctx,c.start-54,c.finish+12,1,coral)
      posts(b,ctx,c.start-15,c.finish+19,-1,coral)
    }
    if(name==='한남대교')posts(b,ctx,Math.max(c.start-295,from),Math.min(to,c.start-8),-1,amber)
    if((name==='잠실대교'||name==='한남대교')&&c.s>from-18&&c.s<to+18)landing(b,c,ctx)
    if(name==='잠실대교'){
      for(let j=1;j<=13;j++){
        const s=c.s-126-j*76
        if(s<from||s>to)continue
        const r=route.sample(s,true)
        const [x,,z]=at(r,10.94)
        if(index.nearest(x,z,9.41)||ctx.terrain.shore.kind(x,z))continue
        b.root(x,roadLevel(ctx,x,z),z,r.yaw-.11)
        table(b)
      }
    }
    if(name==='천호대교'&&c.start-15>=from&&c.start-15<to)junction(b,ctx,c)
    if(name==='영동대교'){
      const a=c.start-144
      for(let i=0;i<31;i++){
        const s=a+i*4
        if(s<from||s>=to)continue
        const r=route.sample(s,true)
        const [x,y,z]=at(r,10.072,-.19)
        if(index.nearest(x,z,8.81))continue
        const w=1.341+Math.sin(i*.227)*.416
        b.root(x,y,z,r.yaw,r.pitch)
        b.box(0,w*.38,0,.694,w*1.21,4.088,concrete)
        b.box(0,w,0,.761,.132,4.101,0xc6c0b4)
        if(high)for(let j=0;j<3;j++)b.box(-.359,.221+j*.372,0,.041,.021,4.087,steel)
      }
    }
  }
}

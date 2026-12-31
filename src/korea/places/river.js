// SPDX-License-Identifier: MIT
import * as T from 'three'
import {seongsuOffset} from './seongsu.js'
import {hash} from '../../route.js'
import {at} from './station.js'

// These details are indexed by the local crossing stations, not by metres
// from the start of one particular itinerary. River and cross-country
// stages use different origins, travel lengths and projection centres.
export class RiverEdge{
  constructor(ctx){
    const crossing=name=>ctx.primary.find(p=>p.item.name===name)
    const banpo=crossing('반포대교')
    const red=crossing('성수대교')
    const orange=crossing('동호대교')
    const north=crossing('한남대교')
    const jam=crossing('잠실대교')
    const rail=crossing('잠실철교')
    const olympic=crossing('올림픽대교')
    const last=crossing('천호대교')
    const blue=crossing('영동대교')
    const double=crossing('청담대교')
    this.zebra=banpo?banpo.start-7.21:-10000
    this.jam=jam
    this.north=north
    this.rail=rail
    this.blue=blue
    this.double=double
    this.olympic=olympic
    this.last=last
    this.tread=[orange?.start-4,jam?.start-6.8,last?.finish+6,...ctx.corridor.signs.filter(o=>o.kind==='crossing').map(o=>o.s)].filter(Number.isFinite)
    this.humps=[orange?.start-13.3,jam?.start-15.6,jam?.finish+8.1,last?.start-23.4].filter(Number.isFinite)
    this.turns=[jam?.start-22.1,double?.start-29.3,last?.start-11.5].filter(Number.isFinite)
    this.slow=red?red.start-18.24:-10000
    this.caution=red?red.finish+22.21:-10000
    this.start=red||blue?Math.max(0,Math.round((red?.finish??blue.s-1970)+175)):Infinity
    this.end=Math.min(ctx.route.length,double?.finish??(blue?.s??-2000)+802)
    this.wood=new Map()
    if(this.start>=this.end)return
    for(let s=Math.floor(this.start/8)*8;s<=this.end;s+=8){
      const q=ctx.route.sample(s,true)
      // Preserve the walking bank only where the water is physically near
      // the mapped south-bank route. Do not continue it onto an island.
      for(let d=6;d<=34;d+=2){
        const [x,,z]=at(q,-d)
        if(ctx.terrain.shore.kind(x,z)!=='river')continue
        this.wood.set(s,Math.max(8.21,d-1.33))
        break
      }
    }
  }
  lip(s){return this.wood.get(Math.floor(s/8)*8)??0}
  guard(s){
    return !!this.lip(s)||(s>this.north?.start-224&&s<this.north?.finish+91)||
      (s>this.jam?.s-1319&&s<this.jam?.s-106)||(s>this.olympic?.s-413&&s<this.olympic?.s+25)
  }
  paint(s){
    if(!this.tread.length&&!this.humps.length)return normalPaint
    const zebra=this.tread.some(t=>Math.abs(t-s)<1.75)?1:0
    const hump=this.humps.some(t=>Math.abs(t-s)<1.41)?1:0
    const curve=this.turns.find(t=>Math.abs(t-s)<5.5)
    const mark=curve==null?9:s-curve
    let kind=0
    if(s>this.north?.start-227&&s<this.north?.finish+37)kind=1
    if(s>this.blue?.start-288&&s<this.blue?.finish+125)kind=2
    if(s>this.double?.start-145&&s<this.double?.finish+151)kind=3
    if(s>this.last?.start-55&&s<this.last?.finish+25)kind=4
    return [zebra,hump,mark,kind]
  }
  slowMap(){
    if(this.slow<0||typeof document==='undefined')return null
    const tile=document.createElement('canvas')
    tile.width=512;tile.height=384
    const c=tile.getContext('2d')
    c.fillStyle='#000'
    c.fillRect(0,0,512,384)
    c.textAlign='center'
    c.textBaseline='middle'
    // Three independent coverage masks in a single mipmapped atlas.
    c.globalCompositeOperation='lighter'
    c.fillStyle='#f00'
    c.font='900 155px "Apple SD Gothic Neo","Noto Sans CJK KR","Malgun Gothic",sans-serif'
    c.save()
    c.scale(1,2.27)
    c.fillText('천천히',256,90,470)
    c.fillStyle='#0f0'
    c.fillText('20',256,90,341)
    c.fillStyle='#00f'
    c.fillText('서행',256,90,389)
    c.restore()
    const tex=new T.CanvasTexture(tile)
    tex.anisotropy=5
    return tex
  }
}

const normalPaint=[0,0,9,0]
const rail=0x838e89,collar=0xaeb5af
export function riverBarrier(b,ctx,from,to,s,high){
  const {river,route,index}=ctx
  if(!ctx.primary.length)return
  const start=Math.ceil(from/3)*3
  for(let j=start;j<to;j+=3){
    if(!river.guard(j)||index.on('bridge',j)||seongsuOffset(route,j)<385&&seongsuOffset(route,j)>-203)continue
    const near=Math.abs(j-s)<(high?119:66)
    const r=route.sample(j,true),q=route.sample(j+3,true)
    const lane=-6.896
    const [x,y,z]=at(r,lane,.148)
    if(index.nearOther(x,z,j,6.45))continue
    b.root(x,y,z,r.yaw)
    b.shape('pole',0,.603,0,.091,1.206,.091,rail)
    b.box(0,.021,0,.177,.054,.194,collar)
    if(near){
      b.shape('pole',0,1.182,0,.132,.071,.132,collar)
      if(j%9===0)b.box(.052,1.014,0,.013,.091,.076,0xe1b353)
    }
    b.root(0,0,0)
    b.line(at(r,lane,1.345),at(q,lane,1.345),.067,collar,near?'pole':'cube')
    const rows=near?5:3
    for(let i=0;i<rows;i++){
      const height=.365+i*.792/(rows-1)
      const sag=.018+hash(j+i)*.017
      const half=at(route.sample(j+1.5,true),lane,height-sag)
      if(near){
        b.line(at(r,lane,height),half,.015,rail,'cube')
        b.line(half,at(q,lane,height),.015,rail,'cube')
      }else b.line(at(r,lane,height),at(q,lane,height),.023,rail,'cube')
    }
  }
}

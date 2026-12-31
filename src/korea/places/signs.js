// SPDX-License-Identifier: MIT
import * as T from 'three'
import {at} from './station.js'
import {bridgeBoards} from './crossings.js'
import {trailNotices} from './wayside.js'
import {portalHeight} from './palace.js'
import {seongsuStation,seongsuWeight} from './seongsu.js'

const labels={
  gwang:['門化光',5.98],sung:['숭례문',3.05],heung:['흥례문',2.75],
  bell:['보신각',2.4],palace:['근정전',3.78],daehan:['대한문',2.3],
  east:['흥인지문',3.25],changu:['창의문',1.45]
}
const family='"Apple SD Gothic Neo","Noto Sans CJK KR","Malgun Gothic",sans-serif'
function paint(w,h,draw){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  const ctx=c.getContext('2d')
  draw(ctx,w,h)
  const tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=4
  return new T.MeshBasicMaterial({map:tex,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-1})
}
const pad=n=>String(n).padStart(2,'0')
function notice(top,label,km,tint){
  return paint(720,300,(c,w,h)=>{
    c.fillStyle='#113642';c.fillRect(0,0,w,h)
    c.strokeStyle='#f6f4e8';c.lineWidth=5;c.strokeRect(11,11,w-22,h-22)
    c.fillStyle=tint;c.fillRect(30,28,73,50)
    c.fillStyle='#10323b';c.font='bold 39px Arial';c.textAlign='center';c.fillText(top,66,67)
    c.fillStyle='#c6e7de';c.textAlign='left';c.font='700 31px '+family;c.fillText('PELAGIC    /    KOREA',124,66)
    c.font='bold 86px '+family;c.fillStyle='#fffae8';c.fillText(label,30,190,644)
    c.fillStyle=tint;c.font='bold 39px Arial';c.fillText(km,31,258,494)
    for(let j=0;j<3;j++){
      c.beginPath();const x=556+j*41
      c.moveTo(x,257);c.lineTo(x+14,219);c.lineTo(x+32,219);c.lineTo(x+19,257);c.fill()
    }
  })
}
function boothPanel(label){
  return paint(384,92,c=>{
    c.fillStyle='#791f1a';c.fillRect(0,0,384,92)
    c.fillStyle='#fff5d8';c.fillRect(5,5,374,82)
    c.fillStyle='#802d23';c.textAlign='center';c.font='800 53px '+family
    c.fillText(label,192,65,351)
  })
}
function stopName(name){
  return paint(512,140,c=>{
    c.fillStyle='#193f54';c.fillRect(0,0,512,140)
    c.fillStyle='#f1efe4';c.fillRect(7,7,498,126)
    c.fillStyle='#2b5d8c';c.fillRect(9,103,494,24)
    c.textAlign='center';c.font='800 66px '+family
    c.fillStyle='#233643';c.fillText(name,256,80,455)
  })
}
function forkSign(ramp){
  const material=paint(320,620,g=>{
    const red='#9d3626',off='#e2dfcd',ink='#252932'
    g.lineJoin='round';g.lineCap='round'
    function triangle(y,direction,fill){
      g.fillStyle=fill
      g.strokeStyle=red;g.lineWidth=24
      g.beginPath();g.moveTo(160,y-direction*144)
      g.lineTo(300,y+direction*109);g.lineTo(20,y+direction*109)
      g.closePath();g.fill();g.stroke()
    }
    function circle(x,y,r,fill,color,width){
      g.beginPath();g.arc(x,y,r,0,Math.PI*2)
      g.fillStyle=fill;g.fill()
      g.strokeStyle=color;g.lineWidth=width;g.stroke()
    }
    g.textAlign='center';g.textBaseline='middle'
    if(ramp){
      triangle(167,1,'#d99e3a');triangle(440,-1,off)
      g.fillStyle=ink
      g.font='900 44px '+family;g.fillText('천천히',160,393)
      g.font='800 34px Arial';g.fillText('SLOW',160,441)
      circle(165,127,13,ink,ink,1)
      g.lineWidth=16;g.beginPath()
      g.moveTo(158,147);g.lineTo(141,195);g.lineTo(180,224)
      g.moveTo(141,195);g.lineTo(112,221);g.moveTo(154,157);g.lineTo(122,170)
      g.moveTo(154,157);g.lineTo(179,185);g.stroke()
      for(let j=0;j<7;j++)g.fillRect(75+j*25,231,16,9)
    }else{
      const blue='#284774'
      circle(160,146,133,blue,off,8)
      for(const x of [93,224])circle(x,164,39,blue,off,9)
      g.beginPath()
      g.moveTo(93,164);g.lineTo(149,164);g.lineTo(198,110);g.lineTo(118,110)
      g.lineTo(93,164);g.moveTo(149,164);g.lineTo(117,92);g.lineTo(101,92)
      g.moveTo(224,164);g.lineTo(190,88);g.lineTo(218,84);g.stroke()
      circle(160,460,133,off,red,30)
      g.font='900 154px Arial';g.fillStyle=ink;g.fillText('20',160,468)
    }
  })
  material.alphaTest=.4
  return material
}
function bridgePlate(row){
  if(row.kind==='pier')return paint(640,390,(c,w,h)=>{
    // Typeset the four lines on the upstream face. Paint rather than an
    // image of the sign keeps writing crisp on the near pass.
    const blue=c.createLinearGradient(0,0,w,h)
    blue.addColorStop(0,'#174481');blue.addColorStop(1,'#092e64')
    c.fillStyle=blue;c.fillRect(0,0,w,h)
    c.strokeStyle='#8eacba';c.lineWidth=5;c.strokeRect(9,9,w-18,h-18)
    c.textAlign='center';c.fillStyle='#b0c5d3'
    c.font='700 79px '+family;c.fillText('성 수 대 교',320,118,547)
    c.font='600 49px Arial, sans-serif';c.fillText('Seongsudaegyo(Bridge)',320,189,582)
    c.font='600 54px '+family;c.fillText('聖　水　大　橋',320,261,521)
    c.font='500 52px '+family;c.fillText('ソンス (聖水) 大橋',320,336,540)
  })
  if(row.kind==='limit')return paint(512,376,(c,w,h)=>{
    c.fillStyle='#d4d0c4';c.fillRect(0,0,w,h)
    c.fillStyle='#dcae59';c.fillRect(9,10,226,h-20)
    c.fillStyle='#1c2227';c.fillRect(244,86,256,187)
    c.textAlign='center';c.fillStyle='#313c44';c.font='700 34px '+family
    c.fillText('제한속도',122,60,200);c.fillText('안전운행',372,62,217)
    c.fillText('km/h',122,342);c.fillText('서행하세요',372,337,221)
    c.fillStyle='#e4e2d7';c.strokeStyle='#a33632';c.lineWidth=18
    c.beginPath();c.arc(122,189,95,0,Math.PI*2);c.fill();c.stroke()
    c.fillStyle='#141d21';c.font='bold 111px Arial, sans-serif';c.fillText('20',122,229)
    // A fixed pictogram, not a second speedometer with a simulated readout.
    c.lineWidth=12;c.strokeStyle='#e76843'
    for(const x of [322,419]){
      c.beginPath();c.moveTo(x-31,203);c.lineTo(x,160);c.lineTo(x+31,203);c.stroke()
    }
  })
  return paint(760,154,(c,w,h)=>{
    c.fillStyle=row.name==='반포대교'?'#105344':'#14405a'
    c.fillRect(0,0,w,h)
    c.strokeStyle='#e8f2ee';c.lineWidth=4;c.strokeRect(8,8,w-16,h-16)
    c.fillStyle='#'+row.tint.toString(16).padStart(6,'0')
    c.fillRect(26,25,106,104)
    c.strokeStyle='#f2f6e9';c.lineWidth=6;c.lineCap='round'
    c.beginPath();c.moveTo(39,67);c.lineTo(119,67)
    c.moveTo(58,71);c.lineTo(58,89);c.moveTo(99,71);c.lineTo(99,89)
    c.moveTo(40,99);c.quadraticCurveTo(58,87,79,99);c.quadraticCurveTo(98,110,118,99);c.stroke()
    c.fillStyle='#f8ffef';c.font='700 89px '+family;c.textAlign='center';c.fillText(row.name,432,107,498)
    c.beginPath();c.moveTo(697,53);c.lineTo(711,76);c.lineTo(683,76);c.fill()
    c.fillRect(694,67,6,33)
  })
}
function marker(doc,route,sites){
  const markers=[]
  const points=[]
  for(const item of sites||[]){
    if(item.s<93||['heung','palace','pavilion'].includes(item.type))continue
    if(points.some(s=>Math.abs(s-item.s)<132))continue
    markers.push({s:item.s-41,name:item.name,distance:(item.s/1000).toFixed(1)+' KM',accent:'#ffd386'})
    points.push(item.s)
  }
  const parts=doc.info.title.split(' → ')
  const label=parts.at(-1)
  const km=(route.length/1000).toFixed(1)+' KM'
  if(!points.some(s=>s<180))markers.push({s:32,name:label,distance:km})
  for(let s=1000;s<route.length-100;s+=1000)if(!points.some(p=>Math.abs(s-p)<128)){
    markers.push({s,name:label,distance:String(s/1000)+' / '+km})
  }
  return markers
}

// Only visible boards own canvas textures. Re-using nearby materials avoids
// uploading the same Korean title when a road block streams across a boundary.
export class Signs{
  constructor(root,ctx){
    this.root=root
    this.ctx=ctx
    this.entries=new Map()
    this.markers=marker(ctx.doc,ctx.route,ctx.special?.landmarks)
    trailNotices(ctx,this.markers)
    this.plane=new T.PlaneGeometry()
  }
  draw(from,to,focus,b,obstacles,high){
    const {doc,route,special}=this.ctx
    const used=new Set()
    const board=(key,make,w,h,x,y,z,angle)=>{
      if(typeof document==='undefined')return
      used.add(key)
      let obj=this.entries.get(key)
      if(!obj){
        obj=new T.Mesh(this.plane,make())
        obj.name='Korea • '+key
        this.entries.set(key,obj)
        this.root.add(obj)
      }
      obj.scale.set(w,h,1)
      obj.position.set(x,y,z)
      obj.rotation.y=angle
    }
    for(const p of this.ctx.booths??[]){
      if(p.s<from||p.s>=to)continue
      const x=p.x+.651*Math.sin(p.yaw),z=p.z+.651*Math.cos(p.yaw)
      board('stamp '+p.n,()=>boothPanel('국토종주'),1.11,.261,x,p.y+1.957,z,p.yaw)
      const r=route.sample(p.s+4,true,true)
      const [u,v,w]=at(r,p.lane)
      const angle=r.yaw-p.side*.37
      b.root(u,v,w,angle)
      b.box(0,2.318,0,2.281,.683,.11,0x384f5a)
      for(const d of [-.84,.84])b.box(d,1.086,0,.068,2.096,.062,0x566468)
      board('stamp name '+p.n,()=>stopName(p.name),2.264,.641,
        u+.064*Math.sin(angle),v+2.318,w+.064*Math.cos(angle),angle)
      obstacles.push({s:p.s+4,x:u,y:v,z:w,lane:p.lane,radius:1.111})
    }
    const live=[]
    bridgeBoards(b,this.ctx,from,to,high,live,obstacles)
    for(const p of live)board(p.name,()=>bridgePlate(p),p.w,p.h,p.x,p.y,p.z,p.yaw)
    const crossing=seongsuStation(route)
    if(Number.isFinite(crossing)){
      for(const [d,x,h,ramp] of [[77.961,3.503,3.57,true],[102.116,3.467,3.857,false]]){
        if(crossing+d<from||crossing+d>=to)continue
        const r=route.sample(crossing+d,true,true)
        const [a,y,bz]=at(r,x,h)
        board('south '+d,()=>forkSign(ramp),.717,1.389,a-r.dx*.115,y,bz+r.dn*.115,r.yaw)
      }
    }
    for(const marker of this.markers){
      const {s,name,distance,accent}=marker
      if(s<from||s>=to||seongsuWeight(route,s)===1)continue
      const r=route.sample(s,true,true)
      const lane=3.46,[x,y,z]=at(r,lane)
      b.root(x,y,z,r.yaw)
      b.line([0,0,0],[0,3.39,0],.091,0x384a50)
      b.box(.24,3.212,0,2.67,1.133,.107,0x314756)
      board('route '+s,()=>notice(pad(doc.info.n),name,distance,accent??'#bcf8d0'),
        2.63,1.096,x+.24*r.dn-.061*r.dx,y+3.212,z+.24*r.dx+.061*r.dn,r.yaw)
      obstacles.push({x,y,z,radius:.095,s,lane})
    }
    // The names are independently typeset, with no sign photographs or
    // historic inscriptions bundled in the game.
    for(const l of special?.landmarks??[]){
      const k=l.type
      if(!labels[k]||Math.abs(l.s-(from+to)*.5)>900&&focus?.name!==l.name)continue
      const [word,w]=labels[k],single=k==='changu'||k==='daehan'
      const h=({gwang:portalHeight,palace:5.52,changu:2.94})[k]||4.06
      const base=({gwang:9.02,sung:8.22,east:8.22,changu:6.12,palace:2.21})[k]||1.08
      const height=base+h*(single?.75:1+.357+.78*(k==='gwang'?.69:.75))
      const depth=(({gwang:12,palace:20,changu:6})[k]||10)*(single?.415:.325)+(k==='gwang'?.98:.596)
      for(const side of [1,-1]){
        const ang=l.angle+(side<0?Math.PI:0)
        const title=()=>paint(382,122,(c,width,h)=>{
          c.fillStyle=k==='gwang'?'#14110c':'#172624';c.fillRect(0,0,width,h)
          c.strokeStyle='#ba9451';c.lineWidth=4;c.strokeRect(6,6,width-12,h-12)
          c.fillStyle='#ffdc85';c.textAlign='center'
          c.font='bold '+(k==='gwang'?98:87)+'px "Noto Serif CJK KR","AppleMyungjo",serif'
          c.fillText(word,191,92,359)
        })
        board(word+side,title,w,w*.31,
          l.xy[0]+Math.sin(ang)*depth,l.base+height,-l.xy[1]+Math.cos(ang)*depth,ang)
      }
    }
    for(const [key,obj] of this.entries)if(!used.has(key))this.drop(key,obj)
  }
  drop(key,obj){
    obj.removeFromParent();obj.material.map.dispose();obj.material.dispose()
    this.entries.delete(key)
  }
  dispose(){
    for(const [key,obj] of this.entries)this.drop(key,obj)
    this.plane.dispose()
  }
}

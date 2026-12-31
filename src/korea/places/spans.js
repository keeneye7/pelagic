// SPDX-License-Identifier: MIT
// Span length and bearing come from map axes, while girder spacing, colour
// and freeboard below the deck are artistic choices in this indoor ride.
import {clamp, mix, mod} from '../../route.js'
import {seongsuDeck} from './seongsu-structure.js'

const stone=0xb7b2a5, ivory=0xe0ded0, tar=0x50585f, steel=0x525f66
export const profiles={
  반포대교:{paint:0x7a92a1, width:25, drop:8.3, pitch:37},
  한남대교:{paint:0x598572, width:49, twin:true, pitch:47},
  동호대교:{paint:0xc78f59, width:37, rail:true, pitch:53},
  성수대교:{paint:0xb64a3d, width:33, truss:true, pitch:60},
  영동대교:{paint:0x5380aa, width:27, pitch:42},
  청담대교:{paint:0x589385, width:28, drop:8.1, rail:true, pitch:49},
  잠실대교:{paint:0x648e9e, width:35, pitch:43, weir:true},
  잠실철교:{paint:0x659580, width:18, pitch:48, rail:true},
  올림픽대교:{paint:0x9ca1a3, width:30, pitch:49, olympic:true},
  천호대교:{paint:0xa4a28e, width:24, pitch:44}
}
const standard={paint:0x7c8d8f,width:23,pitch:48}
export function centreline(item){
  const {angle,xy:[x,n]}=item
  const len=Math.max(1,item.width)
  const stations=item.axis?.length>1?item.axis:
    [-.5,.5].map(t=>[x+Math.cos(angle)*len*t,n+Math.sin(angle)*len*t])
  const ends=[0]
  for(let i=1;i<stations.length;i++){
    const [a,b]=stations[i-1],[u,v]=stations[i]
    ends.push(ends[i-1]+Math.hypot(u-a,v-b))
  }
  const length=ends.at(-1)
  function at(p){
    const s=clamp(p,0,length)
    let l=0,h=ends.length-1
    while(l+1<h){
      const i=(l+h)>>1
      if(ends[i]<s)l=i
      else h=i
    }
    const w=(s-ends[l])/(ends[h]-ends[l]||1),a=stations[l],b=stations[h]
    return [mix(a[0],b[0],w),mix(a[1],b[1],w)]
  }
  function frame(p,ds=2){
    const [x1,n1]=at(p-ds),[x2,n2]=at(p+ds)
    const a=Math.atan2(n2-n1,x2-x1)
    return {x:(x1+x2)*.5,z:-(n1+n2)*.5,a,d:Math.hypot(x2-x1,n2-n1)}
  }
  return {length,frame,at}
}

function lamps(b,lateral,y,side){
  const base=lateral*side,end=(lateral-2.45)*side
  b.line([0,y,base],[0,y+5.27,base],.15,steel,'pole')
  b.line([0,y+5.25,base],[0,y+6,end],.13,steel,'pole')
  b.box(0,y+6,end,.38,.23,1.25,ivory)
}
function mast(b,y){
  // Four inclined legs, two fans of twelve stays and an open flame crown.
  const top=y+88
  for(const x of [-1,1])for(const z of [-1,1]){
    b.line([x*12,y-6,z*8],[x*2.24,top-3,z*2.24],4.51,ivory,'cube')
    b.line([x*13.7,y-6,z*9.68],[x*3.87,top-3,z*3.88],.26,0x78878c,'pole')
  }
  for(const s of [-1,1])for(let i=0;i<12;i++){
    b.line([s*2.74,top-5-1.61*i,0],[s*(183-i*12.36),y,0],.39,ivory,'pole')
  }
  b.shape('rod',0,top-3,0,10.2,7,10.2,stone)
  b.shape('taper',0,top+1,0,12.25,2.22,12.25,0xa97d4f)
  for(let i=0;i<9;i++){
    const a=i*Math.PI*2/9
    b.shape('spire',3.5*Math.cos(a),top+6.48,3.5*Math.sin(a),2.71,11+i%3,2.71,0xe8a243,-a,0,-.18)
  }
}
function railDeck(b,w,y,d,low){
  b.box(0,y-.24,0,d,.48,w,0x415657)
  for(const s of [-1,1]){
    const z=s*w*.246
    for(const k of [-.79,.79])b.box(0,y+.09,z+k,d,.21,.19,0x99a4a8)
    b.box(0,y+.31,w*.493*s,d,.64,.28,low?steel:ivory)
    b.line([0,y,w*.42*s],[0,y+5.6,w*.42*s],.16,steel,'pole')
  }
  b.box(0,y+5.5,0,.18,.21,w,steel)
  for(const s of [-1,1])b.box(0,y+5.41,w*.246*s,d,.073,.075,0x3e525b)
}
function pier(b,w,h,paint,drop,thin){
  const cap=h-.93
  const bottom=-12
  for(const side of [-1,1]){
    const z=w*(thin?.25:.28)*side
    b.shape('taper',0,(bottom+cap)*.5,z,3.25,cap-bottom,4.22,stone)
    b.box(0,bottom+5,z,4.37,10,5.1,0x908f87)
    b.line([0,cap-(drop||5)-.4,z],[0,cap,z*1.42],1.62,stone,'cube',2.91)
    b.box(0,cap+.84,z,2.46,.49,2.12,paint)
  }
  b.box(0,cap,0,4.1,1.62,w*.91,stone)
}

export function bridge(b,item,index=null){
  const p=profiles[item.name]||standard,{width,paint,drop=0}=p
  const line=centreline(item),length=line.length
  const n=Math.max(2,Math.round(length/p.pitch)),step=length/n
  const y=p.rail&&drop?20:16
  const split=p.twin||p.rail&&!drop
  const corridor=split?(p.rail?9.5:1.64):0
  const widthPer=split?(width-corridor)*.5:width
  for(let i=0;i<n;i++){
    const u=step*(i+.5),{x,z,a,d}=line.frame(u,step*.5)
    b.root(x,item.base,z,a)
    const l=d+.58
    // The runtime passage carries the axis station. Standalone exported
    // GLBs retain the full-river profile and have no nearby road furniture.
    if(index&&item.southBank!=null&&Math.abs(u-item.southBank)<step){
      seongsuDeck(b,l,width,y)
      continue
    }
    for(const side of split?[-1,1]:[0]){
      const z=side*(width-widthPer)*.5
      b.box(0,y-.46,z,l,1.35,widthPer,stone)
      b.box(0,y-1.86,z,l,1.62,widthPer-1.92,paint)
      b.box(0,y+.26,z,l,.12,widthPer-.58,tar)
      for(const dir of [-1,1]){
        const edge=z+dir*(widthPer*.5-.33)
        b.box(0,y+.74,edge,l,1,.52,ivory)
        b.box(0,y+1.38,edge,l,.14,.19,steel)
        b.box(0,y-.63,edge,l,.52,.66,paint)
        if(!side||dir===side)lamps(b,width*.5-.5,y+1,dir)
      }
      if(widthPer>8)b.box(0,y+.351,z,l,.04,.13,ivory)
    }
    if(drop)b.box(0,y-drop-.71,0,l,1.16,15.64,p.rail?paint:stone)
    if(p.rail)railDeck(b,9.35,y-drop+.3,l,!!drop)
    if(p.truss||p.rail&&drop){
      const low=p.truss?y-7.4:y-drop
      for(const s of [-1,1]){
        const z=s*(width*.5-1.32)
        b.box(0,low,z,l,.67,.68,paint)
        for(let j=0;j<5;j++){
          const u=d*(j/5-.5),v=d/5
          b.line([u,low,z],[u+.5*v,y-1.14,z],.62,paint,'cube')
          b.line([u+.5*v,y-1.14,z],[u+v,low,z],.62,paint,'cube')
        }
      }
    }
    if(p.weir)b.box(0,-4.96,width*.5+4.85,d+.54,.79,9.1,0xa69c85)
  }
  for(let i=0;i<=n;i++){
    const {x,z,a}=line.frame(i*step)
    if(index&&item.southBank!=null&&Math.abs(i*step-item.southBank)<33)continue
    if(p.olympic&&Math.abs(i*step-length*.5)<step*2.6)continue
    b.root(x,item.base,z,a)
    for(const s of p.twin?[-1,1]:[0]){
      const lateral=s*width*.26
      const w=p.twin?widthPer:width
      if(index?.nearest(x+lateral*Math.sin(a),z+lateral*Math.cos(a),w*.5+8.4))continue
      b.push(0,0,lateral)
      pier(b,w,y-2.67,paint,drop,width<22)
      b.pop()
    }
  }
  if(p.olympic){
    const {x,z,a}=line.frame(length*.5,81)
    b.root(x,item.base,z,a)
    mast(b,y)
  }
}

// Rolling stock uses the same metric centreline as each deck. Leave each end
// empty for part of the cycle so no carriage teleports across the bridge.
export function train(b,item,line,time){
  const profile=profiles[item.name]
  if(!profile?.rail)return
  const speed=14.8,carriages=6,spacing=18.8
  const y=item.base+(profile.drop?20-profile.drop:16)+2.26
  const paint=profile.drop?0x768243:item.name==='잠실철교'?0x43966c:0xe18b47
  const u=mod(time*speed+item.s*.72,line.length+carriages*spacing+180)
  for(let j=0;j<carriages;j++){
    const s=u-j*spacing
    if(s<spacing*.5||s>line.length-spacing*.5)continue
    const {x,z,a}=line.frame(s,spacing*.5)
    b.root(x,y,z,a)
    b.push(0,0,2.31)
    b.box(0,0,0,18.5,3.21,3.02,ivory)
    b.box(0,.05,0,18.54,1.08,3.05,0x334755)
    b.box(0,-.8,0,18.56,.54,3.07,paint)
    b.box(0,1.78,0,7,.47,2.08,0x96a5aa)
    for(let i=-2;i<=2;i++)b.box(i*3.42,0,0,.55,2.85,3.09,0xc3c5bd)
    b.pop()
  }
}

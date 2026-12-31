// SPDX-License-Identifier: MIT
// Original procedural models recovered from the Pelagic Korea study.
// Local landmarks face +Z, placed in metres on the map's east / north axis.
import {blend} from '../paint.js'
import {TAU,hash} from '../../route.js'
import {bridgeType} from './guide.js'
import {bridge} from './spans.js'
import {ashlar,doors,battlements,litGallery,crown,woldae,portalHeight} from './palace.js'
import {plazaRoof,oldStation,towerDetails,goldDetails,summitGlass,assemblyDetails,towerStadium,cityFacade} from './profiles.js'
const pine=0x396e69,red=0xb04536,jade=0x509585,coral=0xe55c3d,blue=0x303d56,slate=0x253548,cream=0xf6e6c6,gold=0xdda446,stone=0xd7c7b0,limestone=0xe4ddca,glass=0x789cae,dark=0x41485c,brass=0xdcab62
function foundation(b,w,d,c=stone,y=0){
 b.box(0,y-6.1,0,w,12.2,d,c)
 b.box(0,y,0,w+.2,.18,d+.2,limestone)
}
function roof(b,w,d,y,h){
 b.box(0,y-.28,0,w*.86,.41,d*.85,pine)
 b.box(0,y-.092,0,w*.95,.21,d*.91,cream)
 b.shape('roof',0,y,0,w,h,d,slate)
 b.line([-w*.263,y+h,0],[w*.263,y+h,0],.32,blue)
 for(const s of [-1,1]){
  b.line([s*w*.257,y+h,0],[s*w*.277,y+h+.38,0],.33,slate)
  for(const t of [-1,1]){
   let prev=[s*w*.256,y+h+.08,0]
   for(let k=1;k<=5;k++){
    const u=k/5
    const q=[s*w*(.256+.249*u),y+h*(Math.pow(1-u,1.49)+.116*Math.pow(.5+.5*u,4)*u)+.11,t*d*.507*u]
    b.line(prev,q,.235,0x536075);prev=q
   }
   if(!b.coarse)for(let i=0;i<4;i++)b.shape('pebble',s*(.48-.022*i)*w,y+.65+.12*i,t*d*(.462-.037*i),.24,.39,.25,blue)
  }
  const steps=b.coarse?0:Math.ceil(w*2.41)
  for(let i=0;i<steps;i++){
   const x=(i+.5)/steps-.5,yy=y+h*(.105*(2*x)**4+.025)
   b.line([w*x,yy,tile(s,d,.504)],[w*x*.916,yy+h*.11,tile(s,d,.41)],.105,0x5a6673)
   b.shape('pole',w*x,yy-.015,tile(s,d,.505),.16,.13,.16,0x90958b,0,Math.PI/2)
   b.box(x*w*.905,yy-.18,tile(s,d,.455),.119,.124,.67,0x386764,0,s*-.051)
   if(i%3===0)b.box(x*w*.83,yy-.28,tile(s,d,.433),.18,.23,.32,0xcc5746)
  }
 }
}
const tile=(s,d,n)=>s*d*n
function hall(b,w,d,y,h,n,closed=false,top=false){
 const col=Math.max(.28,Math.min(.65,h*.12))
 for(const side of [-1,1]){
  for(let i=0;i<=n;i++){
   const x=w*(i/n-.5),z=d*side*.5
   b.shape('taper',x,y+h*.45,z,col,h*.91,col,red)
   b.box(x,y+.17,z,col*1.47,.34,col*1.47,stone)
   for(let j=0;j<3;j++){
    b.box(x,y+h*(.73+.075*j),z,col*(1.61+j*.77),h*.075,col*(1.68+j*.46),[coral,pine,jade][j])
    b.box(x,y+h*(.73+.075*j),z+.01,col*.53,h*.082,col*3.19,[pine,gold,red][j])
   }
   if(i<n&&closed){
    const k=x+w/(2*n)
    b.box(k,y+h*.48,z-side*.17,w/n,h*.88,.25,pine)
    for(let j=0;j<8;j++)b.box(k+(j/7-.5)*w/n*.82,y+h*.45,z+.036*side,.06,h*.71,.057,jade)
    b.box(k,y+h*.25,z+side*.05,w/n,.082,.076,jade)
    b.box(k,y+h*.67,z+side*.05,w/n,.067,.086,jade)
   }
  }
  for(let j=0;j<3;j++)b.box(0,y+h*(.87+.066*j),side*d*.5,w+.98,.218,.62,[jade,coral,pine][j])
  b.box(side*w/2,y+h*.89,0,.64,.55,d+.48,pine)
  if(top){
   b.box(0,y+h*.75,side*(d*.5+.41),w*.222,h*.354,.183,blackwood)
   for(let i=-1;i<=1;i++)b.box(i*w*.053,y+h*.75,side*(d*.5+.525),.22,h*.17,.065,gold)
  }
 }
}
const blackwood=0x28282e
function rampart(b,x,y,z,w,angle=0){
 b.push(x,y,z,angle)
 const fall=w>33?11:8
 b.box(0,-fall*.5,0,w,fall,1.38,0xb6afa3)
 b.box(0,.48,0,w,.98,1.42,limestone)
 b.box(0,1.043,0,w,.2,1.64,slate)
 if(w>33){
  for(let i=0;i<8;i++){
   const y=-.52-i*.978
   b.box(0,y,0,w,.907,1.493,[0xd8cfc1,0xd1cabd,0xd9d3c6,0xc6bfb0][i%4])
  }
  b.box(0,-6.973,0,w,.39,1.991,stone)
  b.box(0,-.057,0,w,.241,1.813,stone)
  for(let i=0;i<10;i++){
   const x=w*((i+.5)/10-.5)
   b.box(x,-4.13,0,.774,8.219,1.924,0xcbc2b0)
   b.box(x,.316,0,.861,.901,1.774,limestone)
  }
 }
 for(let k=0;k<w/1.92;k++)b.box(-w*.49+k*1.92,.52,0,.43,.29,1.465,dark)
 b.pop()
}
function traditional(b,t){
 const main=t==='gwang',east=t==='east',small=t==='changu',palace=t==='palace'
 const count=main?3:1
 const arch=['sung','east','gwang','changu'].includes(t)
 const w=({gwang:38,sung:24,east:22,changu:11,heung:20,palace:34,daehan:16,bell:17})[t],d=main?12:palace?20:small?6:10
 const deck=main?8.6:small?5.7:7.8
 if(arch){
  const ww=main?54:small?16:37,r=small?1.62:main?2.74:2.61
  foundation(b,ww+4,d+5)
  let left=-ww*.5
  for(let i=0;i<count;i++){
   const x=main?(i-1)*11:0,L=x-r-left
   if(main)ashlar(b,left,x-r,deck,d+2,i*31)
   else b.box(left+L/2,deck/2,0,L,deck,d+2,stone)
   b.shape('arch',x,deck-r*1.22,0,r,r,d+2,stone)
   doors(b,x,r,deck-r*1.22,main&&i===1)
   for(const sign of [-1,1]){
    for(let j=0;j<=14;j++){
     const angle=j*Math.PI/14
     b.box(x+(r+.317)*Math.cos(angle),deck-r*1.22+(r+.317)*Math.sin(angle),sign*(d*.5+1.04),.56,.74,.155,limestone,0,0,angle)
    }
    b.box(x+sign*(r+.335),(deck-r*1.22)*.5,0,.61,deck-r*1.22,d+2.19,limestone)
    if(!b.coarse)for(let j=0;j<8;j++){
      const rise=(deck-r*1.22)/8
      b.box(x+sign*(r+.328),(j+.5)*rise,0,.649,rise-.021,d+2.39,j%2?0xccbeaa:0xe4d9c4)
    }
   }
   left=x+r
  }
  if(main)ashlar(b,left,ww*.5,deck,d+2,98)
  else b.box((left+ww/2)/2,deck*.5,0,ww*.5-left,deck,d+2,stone)
  b.box(0,deck,0,ww+.39,.34,d+2.6,limestone)
  for(const s of [-1,1]){
   if(!main)for(let i=0;i<ww/1.53-1;i++)b.box(-ww*.5+1.35+i*1.53,deck+.55,s*(d*.5+.87),1.27,.82,.51,limestone)
   if(!east)rampart(b,s*(ww*.5+(main?35:6)),deck-.38,0,main?70:12)
  }
  if(main){
   battlements(b,ww,d,deck)
   woldae(b)
   for(const u of [-1,1]){
    if(u>0)for(let i=0;i<7;i++)b.box(0,.09*i,u*(d*.49+7-i*.43),41,.11,7.1-i*.5,limestone)
    for(const side of [-1,1]){
     const x=side*23.64,z=u*10.34
     b.box(x,.75,z,2.55,1.51,2.81,stone)
     b.oval(x,2.01,z,1.83,1.51,2.12,limestone)
     b.oval(x,2.65,z+u*.62,1.49,1.35,1.44,limestone)
     b.oval(x,2.37,z+u*1.14,1.11,.66,.89,stone)
     for(const v of [-1,1])b.oval(x+.54*v,3.16,z+u*.32,.38,.5,.47,stone)
    }
   }
  }
  if(east)for(let j=0;j<15;j++){
   const t=(j+1)*Math.PI/16
   rampart(b,Math.cos(t)*18,4.3,Math.sin(t)*15,3.82,t-Math.PI/2)
  }
 }else{
  foundation(b,w+7,d+6)
  for(let i=0;i<(palace?4:2);i++)b.box(0,.27+.54*i,0,w+6-i,d*.046,d+5-i,limestone)
 }
 if(palace){
  for(const side of [-1,1]){
   for(let i=0;i<10;i++)b.box(0,.095+i*.21,side*(16.32-i*.47),12,.23,.73,limestone)
   for(const dir of [-1,1]){
    b.box(dir*11.43,2.23,side*11.9,10.36,.22,.18,stone)
    for(let i=0;i<9;i++){
     const x=dir*(6.44+i*1.26)
     b.shape('rod',x,1.67,side*11.9,.25,1.23,.25,stone)
     b.oval(x,2.42,side*11.9,.32,.41,.32,limestone)
    }
   }
  }
 }
 let level=arch?deck+.42:palace?2.21:1.08
 const double=!small&&t!=='daehan'
 const h=main?portalHeight:palace?5.52:small?2.94:4.06
 hall(b,w*.82,d*.83,level,h,main||palace?5:3,palace,!double)
 if(t==='bell'){
  const y=level+.6
  b.shape('taper',0,y+1.34,0,2.46,2.79,2.46,0x75755b)
  b.shape('rod',0,y+.16,0,2.72,.34,2.72,brass)
  b.oval(0,y+2.7,0,1.85,1.02,1.85,0x6e7757)
  b.line([0,y+2.85,0],[0,y+3.56,0],.19,brass)
 }
 roof(b,w+2,d+2.13,level+h,double?h*.68:h*.89)
 if(main){
  litGallery(b,level,h,d*.83,w*.82,false)
  crown(b,w+2,d+2.13,level+h,h*.68,false)
 }
 if(double){
  const l2=level+h+h*.357
  hall(b,w*.69,d*.65,l2,h*.78,main||palace?5:3,true,true)
  roof(b,w*.91,d+.5,l2+h*.78,h*.89)
  if(main){
   litGallery(b,l2,h*.78,d*.65,w*.69,true)
   crown(b,w*.91,d+.5,l2+h*.78,h*.89,true)
  }
 }
}
function pavilion(b,small){
 const r=small?3.55:7.63
 foundation(b,r*2.2,r*2.2)
 for(let j=0;j<(small?1:2);j++){
  const h=small?3.15:4.2,y=j*(h+1.24)
  for(let k=0;k<8;k++){
   const a=k/8*TAU
   b.push(0,y,0,a)
   b.line([0,0,r*.72],[0,h,r*.72],r*.058,red)
   b.box(0,.91,.71*r,.61*r,.17,.184,red,Math.PI/8)
   b.box(0,h,.71*r,.69*r,.51,.69,pine,Math.PI/8)
   b.line([0,h+.51,r],[0,h+.36,.64*r],.19,blue)
   b.line([0,h+.36,.64*r],[0,h+2.86,0],.19,blue)
   for(const t of [-1,1]){
    b.line([0,h+.51,r],[t*.354*r,h+.141,.855*r],.21,slate)
    b.line([0,.91,r*.72],[t*.254*r,.91,r*.614],.14,red)
   }
   for(let j=-2;j<=2;j++)b.box(j*.068*r,.516,r*.714,.081,.65,.078,pine)
   b.box(0,h*.83,.72*r,.37*r,.26,.32,red)
   b.box(0,h*.91,.72*r,.42*r,.16,.42,jade)
   b.pop()
  }
  if(b.patch){
   b.patch('Octagonal tiled roof',48,7,(u,v)=>{
    const a=TAU*u
    const q=(u*8)%1
    const radius=r*(1-.981*v)*(.922+.078*Math.cos((q-.5)*Math.PI)**2)
    const rise=.14+.35*(2*q-1)**4
    return [radius*Math.sin(a),y+h+(1-v)*rise+2.79*v**1.7,radius*Math.cos(a)]
   },slate,[60,8])
  }else b.shape('spire',0,y+h+1.43,0,r*2,2.87,r*2,slate)
  b.shape('spire',0,y+h+3.24,0,.52,1.03,.52,slate)
  b.shape('rod',0,y+.09,0,r*1.62,.34,r*1.62,stone)
 }
}
function tower(b,t){
 if(t==='tower'){
  foundation(b,41,36)
  b.box(0,7,0,39,14,29,cream)
  b.shape('taper',0,53,0,11,106,11,limestone)
  for(let i=0;i<4;i++){
   b.shape('taper',0,95+i*6,0,30-1.27*i,6,30-1.27*i,i%2?cream:glass)
   b.shape('rod',0,92+i*6,0,31-i,1.2,31-i,dark)
  }
  b.shape('rod',0,122,0,10,21,10,stone)
  for(let i=0;i<7;i++)b.shape('taper',0,134+i*15,0,5.3-i*.56,15.1,5.3-i*.56,i%2===0?red:cream)
  for(const j of [79,83,86,130,148,156,166])b.shape('rod',0,j,0,13,1,13,cream)
  b.oval(0,235,0,2.9,3,2.9,coral)
  towerDetails(b)
 }else if(t==='gold'){
  foundation(b,72,52)
  const radius=y=>27-5*(1-(1-y/253)**3)+7*Math.exp(-y*.042)-3*Math.pow(y/253,5)
  for(let i=0;i<49;i++){
   const y=i*5.065,w=radius(y)
   b.box(0,y+2.54,0,2*w,5.11,37,i%3===2?0xc28f56:0xd19d61)
   b.box(0,y,0,2*w+.25,.44,37.3,0x865b38)
  }
  for(let j=-4;j<=4;j++)for(const s of [-1,1])b.box(j*4.5,124,18.6*s,.315,248,.21,0xffdb85)
  b.box(0,247,0,36,6,34,0xa17647)
  if(b.patch)goldDetails(b)
 }else{
  foundation(b,108,105)
  if(b.patch)summitGlass(b)
  const r=y=>37-5*y/555-22*(y/555)**2.32
  for(let i=0;i<57;i++){
   const y=i*9,w=r(y)
   b.shape('taper2',0,y+4.5,0,w*2,9.2,w*2,i%5===0?0xa8c0c7:0x95b7c4)
   b.shape('rod',0,y,0,2*w+.32,.56,2*w+.32,0x5d778b)
  }
  for(let i=0;i<20;i++){
   const a=i*TAU/20
   b.push(0,0,0,a)
   for(let j=0;j<8;j++){
    const y=j*64
    b.line([r(y),y,0],[r(y+64),y+64,0],i%5===0?1.33:.59,i%5===0?limestone:0xb3c9d4)
   }
   b.pop()
  }
  for(const s of [-1,1]){
   b.box(9*s,531,0,9,41,15,0xb4c5d1,0,0,s*.047)
   b.box(8*s,545,0,7,20,11,0xd4dee1,0,0,s*.053)
  }
 }
}
function civic(b,t){
 if(t==='plaza'){
  b.shape('taper2',0,-1.27,0,85,2.6,62,0x78a65d)
  for(let k=0;k<56;k++){
   const a=k*TAU/56
   b.box(43.2*Math.cos(a),-.63,31.5*Math.sin(a),3.22,1.33,5.62,0xcdc6b0,-a)
   if(k%3===0)b.box(43.43*Math.cos(a),.32,31.74*Math.sin(a),.48,.66,1.16,0x776b60,-a)
  }
  b.shape('hoop',0,.07,0,38,.9,27,0xadc77d)
 }else if(t==='king'){
  foundation(b,9,8)
  b.box(0,1.75,0,5.8,3.45,5,0xc89260)
  b.box(0,3.51,0,6.7,.28,5.6,brass)
  b.box(0,5.17,-.62,4.67,3.4,2.95,gold)
  b.oval(0,6.91,.1,3.52,4.21,2.94,brass)
  b.oval(0,9,.2,1.34,1.58,1.31,gold)
  b.box(0,9.76,.16,1.43,.6,1.41,brass)
  b.shape('taper',0,8.56,.72,.76,1.06,.61,0xa77536)
  b.oval(0,9.06,.837,.197,.349,.369,gold)
  for(const side of [-1,1]){
   b.oval(.637*side,9.033,.277,.221,.402,.24,gold)
   b.oval(.221*side,9.173,.799,.26,.083,.081,0x985d2d)
   b.box(.86*side,9.71,.13,.861,.13,.54,brass,0,0,side*.27)
   b.oval(1.19*side,6.73,1.89,.73,.34,.48,0xf2c66e)
   for(let i=0;i<5;i++)b.line([side*(.18+i*.31),5.91,2.38],[side*(.22+i*.32),3.89,2.34],.116,brass)
  }
  for(const s of [-1,1]){
   b.line([s*.8,7.65,0],[s*1.69,6.39,1.29],1.1,brass)
   b.line([s*1.69,6.39,1.29],[s*1.19,6.78,1.88],.67,gold)
   b.box(s*.84,4.95,1.54,1.25,2.95,1.69,brass)
   b.box(s*.54,6.61,1.95,1.14,.22,1.06,0xffd78b,0,.22,s*.19)
  }
 }else if(t==='ddp'){
  if(b.patch)plazaRoof(b)
  else b.oval(0,10,0,154,22,82,0xb0c2cd)
 }else if(t==='station'){
  foundation(b,136,32)
  oldStation(b)
  b.box(0,8.5,0,133,17,24,0xb46a51)
  for(const s of [-1,1]){
   for(let i=-14;i<=14;i++){b.box(i*4.29,8.5,12.1*s,1.94,10,.21,glass);b.box(i*4.29,9.45,12.21*s,2.32,.54,.33,cream)}
   for(const h of [2.55,15.45,17])b.box(0,h,0,134,.65,24.9,cream)
   b.box(53*s,9,0,17,18.1,29,0x9d5a4a)
   b.shape('dome',53*s,18.16,0,17,14,24,blue)
  }
  b.box(0,10,0,32,20,27,cream)
  b.box(0,8,0,19,14,28,glass)
  for(const x of [-9,-3,3,9])b.box(x,8,0,.9,16,29,stone)
  b.shape('dome',0,20,0,26,21,25,0x53817d)
  b.shape('rod',0,31,0,5,4,5,pine);b.shape('spire',0,34,0,5,5,5,slate)
 }else if(t==='cityhall'){
  foundation(b,102,51)
  if(b.patch)cityFacade(b)
  for(let i=-12;i<=12;i++){
   const x=i*4,h=51+12*Math.cos(i*.27)
   b.shape('block',x,h*.5,0,4.14,h,36,0x99bac4)
   for(const s of [-1,1]){
    b.line([x,7,s*18],[x,h-11,s*19],.33,limestone)
    b.line([x,h-11,s*19],[x,h,s*(27-4*Math.sin(i*.24))],.62,cream)
    b.box(x,h-3.7,s*(20.4-2*Math.sin(i*.24)),4.3,12,9,glass,0,s*.72)
   }
   b.box(x,h,0,4.1,2.27,52-8*Math.sin(i*.24),cream)
  }
 }else if(t==='assembly'||t==='theatre'){
  const w=t==='assembly'?134:79,h=t==='assembly'?31:19,d=t==='assembly'?114:52
  foundation(b,w+14,d+14)
  b.shape('block',0,h*.5,0,w,h,d,limestone)
  for(let s of [-1,1]){
   for(let j=0;j<16;j++)b.box((j/15-.5)*w*.99,h*.5,s*(d*.5+2),w*.027,h,5.3,stone)
   for(let j=0;j<12;j++)b.box(s*(w*.5+2),h*.5,(j/11-.5)*d,5.3,h,3,stone)
  }
  b.box(0,h,0,w+10,4,d+10,limestone)
  for(let j=0;j<5;j++)b.box(0,j*.87,0,w+17-j*2,1,d+17-j*2,limestone)
  if(t==='assembly'){
   b.shape('rod',0,h+5,0,67,6,67,glass)
   b.shape('dome',0,h+7,0,70,49,70,0x67ac93)
   b.shape('rod',0,h+32,0,7,1.73,7,pine)
   assemblyDetails(b)
  }
 }else if(t==='mall'){
  foundation(b,168,85);b.shape('block',0,24,0,157,48,86,0xf3ebe0)
  for(let s of [-1,1]){
   for(let i=-1;i<=1;i++){
    let x=i*49
    b.box(x,36,46*s,6,72,5,coral)
    for(let j=0;j<6;j++)b.line([x,68-j*2,46*s],[x-25,46,46*s-j*9],.5,red)
   }
  }
 }else if(t==='stadium'){
  foundation(b,271,212,stone,-1)
  if(b.patch)towerStadium(b)
  b.shape('rod',0,1,0,232,2,174,0x5f9765)
  for(let j=0;j<5;j++)b.shape('hoop',0,1.94+j*7.7,0,92+j*8,43,73+j*7,j===4?limestone:glass)
  b.shape('hoop',0,2.34,0,79,3,54,red)
  b.box(0,2.05,0,106,.09,68,0x8abb6b)
  for(let j=0;j<52;j++){
   let a=TAU*j/52
   b.line([119*Math.cos(a),0,98*Math.sin(a)],[130*Math.cos(a),34,103*Math.sin(a)],3,cream)
  }
 }
}
export function landmark(b,item,index=null){
 const {type:t,xy:[x,n],angle:a,base:y}=item
 b.root(x,y,-n,a)
 if(['sung','east','gwang','heung','changu','palace','bell','daehan'].includes(t))traditional(b,t)
 else if(['oct','pavilion'].includes(t))pavilion(b,t==='pavilion')
 else if(['tower','gold','lotte'].includes(t))tower(b,t)
 else if(bridgeType(t))bridge(b,item,index)
 else civic(b,t)
 if(b.stack.length)throw Error('local frame '+t)
}
export function cityBlocks(b,data,centre,limit,select){
 const colors=[0xb1bbc1,0xcfc8b9,0xe2dcd0,0xc6cfd2,0xcebcaf,0x98b5bf,0xe3dad1,0xafb8c5]
 const {x,z}=centre
 // Supplied skyline rows are real distant footprints. Giving them a
 // separate envelope keeps the opposite riverbank continuous while
 // retaining the much shorter detail radius on the side being ridden.
 for(const [east,north,base,w,d,h,angle,id] of data.skyline??[]){
  const distance=Math.hypot(east-x,-north-z)
  if(distance>(limit>=610?2530:2110))continue
  b.root(east,base,-north,angle)
  b.shape('block',0,h*.5-5,0,w,h+10,d,colors[id%colors.length])
  if(distance<1480&&h>61){
   b.box(-w*.143,h+1.151,-d*.11,w*.51,2.32,d*.461,0x91a6b1)
   b.box(0,h-.82,0,w+.39,1.879,d+.379,0xc0c7c3)
  }
 }
 for(const [east,north,base,w,d,h,angle,id] of data.buildings??[]){
  const dist=Math.hypot(east-x,-north-z)
  if(dist>limit&&h<50||dist>limit*1.75)continue
  if(select&&select.distance>150&&dist<select.distance+20){
   const dx=select.xy[0]-x,dz=-select.xy[1]-z
   if(Math.abs(dx*(-north-z)-dz*(east-x))<(.5*Math.hypot(w,d)+30)*Math.hypot(dx,dz))continue
  }
  const shade=colors[Math.floor(hash(id+143)*colors.length)]
  const style=Math.floor(hash(id+47)*5)
  b.root(east,base,-north,angle)
  b.shape('block',0,h/2-2,0,w,h+4,d,shade)
  if(dist<508&&h>16){
   // Keep the surveyed silhouette. Break up long slab façades with
   // recessed stair cores, louvres and rooftop equipment, not extra towers.
   const axis=w>d?w:d
   const depth=w>d?d:w
   const fins=Math.min(6,Math.floor(axis/14.691))
   b.push(0,0,0,w>d?0:Math.PI*.5)
   const edge=blend(shade,style%2?0x384f61:0xe4dfd2,.371)
   for(const side of [-1,1]){
    const k=depth*.5*side
    if(style<=2&&fins>=1){
     for(let j=0;j<fins;j++){
      const t=axis*((j+.5)/fins-.5)
      const bottom=style===0?3.783:.019
      b.box(t,(h+bottom)*.5,k,Math.min(1.982,axis*.114),h-bottom,.883,edge)
      if(dist<241)b.box(t-.391,h*.477,k+side*.478,.274,h*.853,.126,0x567287)
     }
    }
    if(style>=3){
     b.box(0,h*.268,k,axis+.166,2.111,.563,edge)
     b.box(0,h*.879,k,axis+.198,1.134,.489,edge)
    }
   }
   b.pop()
  }
  if(dist<318){
   b.box(0,h+.21,0,w+.3,.45,d+.3,blend(shade,0xf5efde,.33))
   if(w>7&&d>7){
    const ox=(hash(id+743)-.5)*w*.467
    const size=Math.min(5.637,h*(.047+.09*hash(id+71)))
    b.box(ox,h+size*.5,-.11*d,.34*w,size,.39*d,dark)
    b.box(ox,h+size+.121,-.11*d,.34*w+.493,.276,.39*d+.493,0xacb5b5)
    if(style%2===1&&dist<235)b.box(-ox,h+.769,d*.276,.44*w,1.29,.16*d,0x80949a)
   }
   if(dist<158&&h>10)b.box(0,3.27,0,w+.77,.53,d+.81,[0xb25a49,pine,0x456d92][id%5%3])
  }
 }
}

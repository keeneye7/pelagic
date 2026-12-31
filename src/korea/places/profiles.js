// SPDX-License-Identifier: MIT
import {TAU} from '../../route.js'
import {blend} from '../paint.js'

const steel=0xa8bac5, bone=0xe5ddc6, stone=0xc7bba5, grey=0x62696b

// Loft the silver envelope around a bent spine. Rippling panel courses
// follow that spine rather than a planar texture projection.
export function plazaRoof(b){
  b.box(0,-4.45,0,149,8.34,76,stone)
  b.box(0,3.8,0,129,8.15,63,0x486273)
  const arc=(u,v)=>{
    const a=TAU*u,t=2*v-1
    const x=84*Math.cos(a),z=40*Math.sin(a)
    const twist=.39*Math.sin(2*a-1.1)
    const radius=1-.17*t*t+.035*Math.cos(3.1*t+4*a)
    return [radius*x+5*Math.sin(3*a+.3),10.4+10.8*t+5.61*Math.sin(2*a+.6)+twist*6.5*t,
      z*radius-13*Math.cos(a*.0+2*a)+4*t]
  }
  const cap=(u,v)=>{
    const [x,y,z]=arc(u,1),r=1-v*.95
    return [x*r,22+(y-22)*r+4.4*Math.sin(v*Math.PI),z*r]
  }
  b.patch('Silver envelope',72,13,arc,(u,v)=>blend(0x758ca0,0xdbe4e8,v),[175,14])
  b.patch('Cloud roof',72,14,cap,0xc7d7de,[175,34])
  for(let i=0;i<72;i++){
    const u=i/72,v=(i+1)/72
    b.line(arc(u,.03),arc(v,.03),.46,grey,'pole')
  }
  for(const s of [-1,1]){
    b.box(s*31,1.07,34,29,2.7,11,0x95a6b1)
    for(let j=0;j<10;j++)b.box(s*31,.112+j*.228,42-j*.72,30,.23,.87,stone)
  }
}
export function oldStation(b){
  // Radial copper ribs, catwalk and lantern around the main dome.
  const point=(a,t)=>[13.21*Math.cos(a)*Math.cos(t),20.1+10.67*Math.sin(t),12.77*Math.sin(a)*Math.cos(t)]
  for(let k=0;k<16;k++)for(let j=0;j<5;j++){
    b.line(point(k*TAU/16,j*.279),point(k*TAU/16,(j+1)*.279),.27,0x355957,'pole')
  }
  b.shape('rod',0,19.77,0,29.35,.93,27.09,bone)
  for(const s of [-1,1]){
    for(const x of [-15,-10,10,15]){
      b.line([x,1.28,13.72*s],[x,19.23,13.72*s],.94,stone)
      b.box(x,17.91,13.76*s,1.47,.83,1.63,bone)
    }
    b.box(0,18.66,13.35*s,33.3,.71,1.59,bone)
    b.box(0,19.54,13.35*s,34.7,.31,1.99,stone)
    for(let j=-3;j<=3;j++)b.box(j*2.79,15.89,13.54*s,1.73,2.15,.2,0x4b6575)
    for(let l=0;l<6;l++)b.box(0,l*.17,14.51*s,32-l,.174,4.16-l*.39,stone)
    for(const near of [-1,1]){
      const x=53*near
      for(let j=-1;j<=1;j++){
        b.box(x+j*4.2,10.11,14.56*s,2.31,9.81,.22,0x566971)
        b.box(x+j*4.2,11.17,14.74*s,3.04,.57,.46,bone)
      }
      b.box(x,16.53,14.51*s,17.53,.68,.59,bone)
    }
  }
}
export function towerDetails(b){
  // Wrap both faces of the observation gallery in vertical mullions.
  for(let k=0;k<36;k++){
    const a=k*TAU/36
    b.line([15*Math.cos(a),91.6,15*Math.sin(a)],[12.8*Math.cos(a),116.36,12.8*Math.sin(a)],.294,steel,'pole')
  }
  for(const y of [90.6,117.05]){
    b.shape('taper2',0,y,0,y>100?28:32,1.33,y>100?28:32,bone)
  }
  b.shape('taper2',0,84.63,0,15.66,.89,15.66,0x364657)
  for(const s of [-1,1])for(let i=0;i<8;i++){
    b.box((i-3.5)*4.3,7.81,14.64*s,3.9,7.4,.44,0x3c586b)
  }
  b.box(0,14,0,41,.89,32,steel)
  for(let j=0;j<9;j++)b.box(0,j*.179,15.5+j*.39,20,.22,.51,stone)
}
export function goldDetails(b){
  // Round the corners of the two convex reflecting façades.
  for(const s of [-1,1]){
    b.patch('Amber curtain '+s,16,42,(u,v)=>{
      const y=v*249,x=2*u-1
      const r=27-5*(1-(1-y/253)**3)+7*Math.exp(-y*.042)-3*Math.pow(y/253,5)
      return [r*x,y,s*(18.68+2.17*(1-x**4))]
    },(u,v)=>blend(0x815431,0xffc363,.45+.51*v),[24,63])
    for(let i=0;i<15;i++){
      const d=(i/14-.5)*32
      b.line([d,1,s*19.53],[d,246,s*19.53],.41,0x916838,'cube')
    }
    b.box(0,250,s*15.12,37,2.26,.39,0xb88154)
  }
  for(const y of [7,13,19])b.box(-2,y,0,69,5.7,44,y===13?0x4f6b76:0xb48a59)
}
export function summitGlass(b){
  const r=t=>37.43-5*t-22*t**2.32
  b.patch('Spire skin',48,42,(u,v)=>{
    const a=u*TAU,k=r(v*513/555)*Math.pow(Math.abs(Math.cos(a))**3+Math.abs(Math.sin(a))**3,-1/3)
    return [Math.cos(a)*k,v*513,Math.sin(a)*k]
  },(u,v)=>blend(0x73909d,0xcbdce0,v),[72,118])
  for(const s of [-1,1]){
    b.line([s*14.17,513,0],[s*9.61,553,0],1.16,bone)
    b.line([s*.93,513,0],[s*4.27,553,0],1,0x7c93a0)
    for(let j=0;j<7;j++)b.box(8*s,517+j*5.15,0,11-j*.53,.29,15-j*.26,0x89a1ac)
  }
}
export function assemblyDetails(b){
  for(let j=0;j<44;j++){
    const a=j*TAU/44
    const point=t=>[35.25*Math.cos(a)*Math.cos(t),38.1+24.66*Math.sin(t),35.25*Math.sin(a)*Math.cos(t)]
    for(let i=0;i<6;i++)b.line(point(i*.241),point((i+1)*.241),.49,0x59a190,'pole')
  }
}
export function towerStadium(b){
  b.patch('Olympic rim',80,7,(u,v)=>{
    const a=u*TAU
    return [(136-22*v)*Math.sin(a),34-4*Math.cos(2*a)+3*Math.sin(Math.PI*v), (108-15*v)*Math.cos(a)]
  },0xe0dfd3,[105,10])
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const x=77*s,z=80*t
      b.line([x,19,z],[x*1.23,51,z*1.17],1.37,steel)
      b.box(x*1.23,51,z*1.17,16,6,1.2,bone,t*s*.48)
    }
    b.box(52*s,2.16,0,.27,.05,68,bone)
    b.box(0,2.16,34*s,104,.05,.27,bone)
  }
  b.box(0,2.16,0,.29,.05,68,bone)
  b.shape('hoop',0,2.18,0,9,.77,9,bone)
}
export function cityFacade(b){
  for(const s of [-1,1]){
    const shell=(u,v)=>{
      const x=u*2-1,k=51+12*Math.cos(x*3.24),d=9.38-3.9*Math.sin(x*2.88)
      return [50*x,k*v,s*(19.4+d*v**4)]
    }
    b.patch('Civic eaves '+s,46,17,shell,(u,v)=>blend(0x517281,0xa9c7d1,v),[40,18])
    for(let i=0;i<=24;i++){
      for(let j=0;j<4;j++)b.line(shell(i/24,j/4),shell(i/24,(j+1)/4),.28,steel,'cube')
    }
  }
}

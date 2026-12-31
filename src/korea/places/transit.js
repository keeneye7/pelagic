// SPDX-License-Identifier: MIT
// Dimensions are authored in metres. The long axis follows the kerb.
// These are original, unbranded props, not a second traffic simulation.
const sides=[-1,1],ink=0x1f3038,iron=0x3a464e,frost=0xbcc6c4,steel=0x88999d
const granite=0x9a9993,porcelain=0xf4f0e5,ash=0xbd8557,glass=0x658b95
const sky=0x3267a3,pine=0x178575,honey=0xf8b937,mint=0x52c69a
const segments=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgecd','abc','abcdefg','abcdfg']
function number(b,value,z){
  const chars=String(value)
  for(let i=0;i<chars.length;i++){
    const x=(i-(chars.length-1)*.5)*.168
    for(const k of segments[chars[i]]){
      const across='adg'.includes(k)
      const row=k==='a'?1:k==='d'?-1:k==='g'?0:'bf'.includes(k)?.5:-.5
      const dx=across?0:'bc'.includes(k)?.061:-.061
      b.box(x+dx,2.79+row*.121,z,across?.125:.027,across?.027:.121,.013,ink)
    }
  }
}
function platform(b,width,depth){
  b.box(0,-.319,0,width,.736,depth,granite)
  b.box(0,.047,0,width+.058,.094,depth+.063,0xc3bdb1)
}
function subway(b,exit,detail){
  platform(b,3.23,6.3)
  b.box(0,.097,-.17,2.724,.029,5.823,ink)
  for(const side of sides){
    b.box(side*1.44,.458,.05,.295,.774,6.053,granite)
    b.box(side*1.44,.863,.05,.372,.061,6.13,frost)
    b.box(side*1.44,1.304,.05,.071,.057,5.985,steel)
    for(const f of sides)b.box(side*1.44,1.714,f*2.802,.115,3.217,.131,iron)
    if(detail){
      for(let i=-2;i<=2;i++)b.box(side*1.44,1.093,i*1.029,.055,.456,.05,steel)
      b.line([side*1.113,.424,.52],[side*1.113,1.052,2.847],.048,frost,'pole')
      b.box(side*1.113,.671,2.82,.052,.767,.052,steel)
    }
  }
  b.box(0,.82,-2.891,2.854,1.492,.212,granite)
  b.box(0,3.284,0,3.45,.171,6.394,iron)
  for(const side of sides)b.box(side*.922,3.383,0,1.44,.061,6.211,glass)
  b.box(0,2.843,2.836,3.233,.677,.153,ink)
  b.box(0,3.157,2.923,3.16,.068,.033,pine)
  b.box(0,2.83,-2.829,3.183,.632,.141,ink)
  if(exit){
    b.shape('rod',0,2.79,2.928,.478,.032,.478,honey,0,Math.PI/2)
    number(b,exit,2.952)
  }
  for(let j=0;j<6;j++){
    b.box(0,.146-j*.005,2.598-.321*j,2.174,.03,.197,j===0?honey:0x6a7573)
    b.box(0,3.418,2.92-j*1.167,3.319,.074,.117,steel)
  }
  if(!detail)return
  // Twin rails and a front elevation under a train pictogram.
  for(const side of sides){
    const x=side*1.091
    b.box(x,2.834,2.937,.283,.281,.037,porcelain)
    b.box(x,2.856,2.966,.214,.113,.028,ink)
    for(const u of sides)b.box(x+u*.086,2.655,2.93,.039,.126,.028,porcelain,0,0,u*.482)
  }
  for(const sign of sides)b.box(1.55*sign,3.113,-.131,.069,.06,5.851,0xfff2b1)
}
function bus(b,side,shelter,detail,node){
  const colour=node%3===0?pine:sky
  const z=shelter?2.203:0
  b.shape('pole',0,1.367,z,.107,3.034,.107,steel)
  b.shape('pole',0,.327,z,.238,.831,.238,iron)
  b.box(0,2.401,z,.678,.944,.125,colour)
  b.box(0,1.369,z,.453,.82,.124,iron)
  b.box(0,1.351,z,.385,.691,.14,porcelain)
  if(detail){
    b.box(0,2.438,z,.396,.441,.154,porcelain)
    b.box(0,2.522,z,.318,.14,.167,ink)
    for(const s of sides){
      b.box(s*.137,2.178,z,.077,.108,.142,ink)
      b.box(s*.137,2.293,z,.05,.06,.161,sky)
    }
    for(let j=0;j<5;j++)b.box(-.019,1.578-j*.107,z,.283,.036,.146,j?steel:colour)
  }
  if(!shelter)return
  platform(b,2.12,4.96)
  for(const sign of sides){
    b.box(.841*side,1.442,sign*1.99,.118,2.893,.122,iron)
    b.box(0,2.791,sign*1.969,2.28,.128,.135,iron)
    b.box(.381*side,.297,sign*.913,.493,.52,.13,iron)
  }
  b.box(0,2.912,-.173,2.412,.158,4.757,steel)
  b.box(-1.211*side,2.817,-.175,.083,.237,4.761,colour)
  b.box(.862*side,1.496,-1.315,.137,2.317,1.23,glass)
  b.box(.398*side,.58,0,.535,.111,2.373,ash)
  b.box(.729*side,1.33,.838,.097,.129,2.186,honey)
  if(detail){
    for(let k=-2;k<=2;k++)b.box(.38*side,.651,k*.441,.526,.033,.041,ink)
    b.box(.774*side,1.637,-1.316,.061,1.802,1.056,porcelain)
    for(let i=-3;i<=3;i++)b.box(.737*side,1.637+.203*i,-1.316,.017,.041,.819,i%2?colour:granite)
    b.box(-.679*side,2.791,.091,.127,.077,3.946,porcelain)
  }
}
function armature(b,side,detail){
  // An unlit municipal mast on a closed game course. No stop/go state is
  // transmitted to a trainer and no flashing signal is drawn.
  b.shape('taper',0,2.834,0,.283,6.113,.283,iron)
  b.shape('taper',0,.481,0,.398,1.362,.398,iron)
  b.box(0,1.523,0,.327,.374,.329,honey)
  b.box(-side*.418,2.942,0,.53,.886,.308,ink)
  b.line([0,5.341,0],[-side*6.907,5.341,0],.136,iron,'pole')
  b.line([0,5.877,0],[-side*4.51,5.4,0],.057,steel,'pole')
  b.box(-side*5.991,5.083,0,1.521,.501,.336,ink)
  if(!detail)return
  for(let i=-1;i<=1;i++){
    const x=-side*5.991+i*.44
    b.shape('pole',x,5.082,side*.187,.308,.063,.308,0x192229,0,Math.PI/2)
    b.box(x,5.252,.271*side,.381,.043,.38,iron)
  }
  b.box(-side*.418,3.417,0,.603,.077,.436,iron)
  for(const i of sides)b.shape('pole',-side*.418,2.945+i*.202,.163,.317,.111,.317,iron,0,Math.PI/2)
}
function shareBike(b,side,detail,node){
  platform(b,2.552,3.984)
  b.box(0,1.164,1.741,.624,2.159,.274,pine)
  b.box(0,1.651,1.741,.433,.558,.313,porcelain)
  b.box(0,.215,0,.652,.19,3.233,steel)
  for(let i=0;i<4;i++){
    b.push(0,.092,-1.421+i*.819,side*Math.PI*.5)
    b.box(0,.321,-.318,.186,.633,.25,iron)
    b.box(0,.661,-.318,.196,.061,.264,mint)
    if(i!==node%4){
      const rear=[0,.337,.57],front=[0,.337,-.51],seat=[0,.829,.29],crank=[0,.289,.139],head=[0,.811,-.422]
      for(const p of [rear,front]){
        b.shape('wheel',...p,.324,.32,.32,ink)
        if(detail)b.shape('rim',...p,.358,.272,.272,porcelain)
      }
      b.line(seat,rear,.033,porcelain,'pole')
      b.line(crank,rear,.048,mint,'pole')
      b.line(crank,seat,.056,porcelain,'pole')
      b.line(crank,head,.085,mint,'pole')
      b.line(front,[0,1.017,-.373],.049,porcelain,'pole')
      b.box(0,.874,.289,.189,.08,.247,ink)
      b.box(0,1.017,-.373,.584,.049,.053,iron)
      if(detail){
        b.box(0,.786,-.613,.367,.215,.228,iron)
        b.box(0,.806,-.613,.38,.041,.24,mint)
        b.box(0,.72,.61,.184,.042,.424,pine)
      }
    }
    b.pop()
  }
}
export function streetObject(b,item,detail,helpers){
  const {kind,side,node}=item
  switch(kind){
    case 'subway_entrance':subway(b,item.detail,detail);break
    case 'bus_stop':bus(b,side,item.detail,detail,node);break
    case 'traffic_signals':armature(b,side,detail);break
    case 'bicycle_rental':shareBike(b,side,detail,node);break
    case 'street_lamp':helpers.lamp(b,side,0);break
    case 'viewpoint':helpers.overlook(b);break
    case 'drinking_water':
      platform(b,1.034,1.164)
      b.shape('taper',0,.559,0,.41,.947,.41,steel)
      b.box(0,.841,0,.731,.313,.564,frost)
      b.oval(0,1.007,0,.48,.023,.427,ink)
      b.line([0,.971,.23],[0,1.189,.23],.054,steel,'pole')
      b.line([0,1.189,.23],[0,1.144,.039],.057,steel,'pole')
      b.box(side*.239,.612,0,.126,.241,.274,sky)
      break
    case 'bicycle_repair_station':
      platform(b,1.139,1.043)
      b.box(0,.863,0,.237,1.613,.25,pine)
      b.box(0,1.664,0,.859,.117,.264,iron)
      for(const q of sides)b.box(.347*q,1.727,0,.098,.231,.241,honey)
      b.shape('pole',-.38*side,.438,0,.093,.728,.093,steel)
      b.box(-.38*side,.873,0,.067,.091,.371,ink)
      if(detail)for(let i=-1;i<=1;i++){
        b.line([i*.201,1.61,.16],[i*.202,.791,.29],.018,ink,'pole')
        b.box(i*.201,.712,.29,.044,.178,.064,iron)
      }
      break
  }
}

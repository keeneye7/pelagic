// SPDX-License-Identifier: MIT
// Local street furniture, built from the ordinary instanced stock. Station
// offsets are relative to the road crossing. The details are observations
// and artistic estimates, not OSM point claims or navigation instructions.
import {at} from './station.js'
import {seongsuStation} from './seongsu.js'
const tin=0x858f91,iron=0x393e41,cap=0xc1c1bb,aluminium=0xb0b2ab
const basalt=0x605d54,coal=0x25282a,post=0xdf5429,ivory=0xe1ddd0
const slate=0x413e3d,blue=0x38628c,steel=0x5e7074
const sides=[-1,1]

function sunPanel(b,detail){
  b.shape('taper',0,3.385,0,.119,6.84,.119,tin)
  b.shape('rod',0,.158,0,.165,.316,.165,aluminium)
  b.box(0,.031,0,.228,.061,.244,steel)
  b.box(.065,.84,0,.012,.279,.068,cap)
  b.push(0,6.703,0,-.46,-.583,.015)
  b.box(0,.0,0,1.47,.907,.057,aluminium)
  b.box(0,0,-.031,1.399,.844,.021,0x36404d)
  b.box(0,0,.026,1.38,.825,.019,0x89949a)
  if(detail)for(const side of sides){
    b.box(.352*side,.0,.067,.046,.798,.069,cap)
    b.line([0,-.23,.182],[.34*side,-.11,.095],.035,tin,'cube')
  }
  b.pop()
  b.line([0,5.63,0],[-1.293,5.876,0],.059,tin,'pole')
  b.oval(-1.371,5.839,0,.61,.13,.289,steel)
  b.oval(-1.409,5.786,0,.479,.074,.226,0xdddfcf)
  if(detail){
    b.box(0,4.846,0,.195,.349,.188,iron)
    for(let i=0;i<2;i++)b.shape('rod',0,4.751+i*.19,0,.221,.026,.211,cap)
  }
}

function marker(b){
  b.shape('rod',0,.031,0,.252,.062,.252,0x9f371f)
  b.shape('taper',0,.092,0,.154,.129,.154,post)
  b.shape('rod',0,.483,0,.103,.817,.103,post)
  for(let j=0;j<3;j++)b.shape('rod',0,.524+.124*j,0,.108,.064,.108,ivory)
  b.shape('dome',0,.889,0,.104,.064,.104,post)
}

function signpost(b){
  b.shape('taper',0,3.861,0,.121,7.77,.121,tin)
  for(const s of sides){
    b.line([0,7.17,0],[s*1.23,7.34,0],.044,steel,'pole')
    b.oval(1.32*s,7.327,0,.53,.13,.251,steel)
    b.oval(1.32*s,7.277,0,.42,.063,.203,ivory)
  }
  // Direction, cycle symbol and pedestrian triangle.
  b.box(0,4.397,.044,.941,1.16,.063,aluminium)
  b.box(0,4.397,.086,.91,1.115,.024,0x1e5899)
  b.box(0,4.374,.111,.071,.57,.016,ivory)
  for(const side of sides){
    b.line([0,4.661,.111],[side*.148,4.485,.111],.021,ivory,'cube',.081)
    b.box(.244*side,4.82,.104,.324,.037,.012,ivory)
  }
  for(const [y,r,c] of [[3.133,.43,0x235890],[3.119,.343,0xe4e1d7]]){
    for(let i=0;i<12;i++){
      const w=r*(1-i/12)
      b.box(0,y+(i-6)*r*.139,c===0x235890?.09:.124,2*w,r*.147,.032,c)
    }
  }
  b.shape('rod',0,3.226,.152,.094,.043,.094,iron,0,1.571)
  const joint=[-.027,3.044,.158]
  b.line([.017,3.162,.158],joint,.067,iron,'cube')
  b.line(joint,[.102,2.927,.158],.043,iron,'cube')
  b.line(joint,[-.145,2.96,.158],.043,iron,'cube')
  b.shape('taper',.017,.428,.18,.419,.826,.395,0x228fd0)
  b.shape('rod',.017,.055,.18,.468,.149,.439,0x354863)
  b.shape('rod',.017,.91,.18,.373,.071,.371,0x1f2937)
  for(const x of [-.167,.201])b.box(x,.813,.271,.058,.113,.164,0x295885)
  b.shape('rod',.017,.854,.18,.416,.058,.406,0x34616d)
}

function machine(b,n,detail){
  const finish=n%2?0x254556:0x32414c
  b.box(0,.056,0,.524,.112,.478,slate)
  b.box(0,1.03,0,.258,1.934,.271,finish)
  b.box(0,1.99,0,.345,.131,.366,coal)
  b.box(-.138,1.534,0,.036,.593,.221,aluminium)
  if(detail){
    b.box(-.162,1.749,0,.018,.073,.181,blue)
    for(let i=0;i<4;i++)b.box(-.162,1.631-i*.086,0,.016,.023,i===3?.105:.149,slate)
  }
  const type=n%3
  for(const k of sides){
    const z=k*.681
    if(!type){
      // Outdoor elliptical.
      b.line([0,.104,0],[-.75,.104,0],.093,iron)
      b.line([-.63,.095,0],[-.63,.104,z],.068,coal)
      b.line([-.695,.094,z],[-.495,1.199,z],.078,tin)
      b.line([-.116,1.201,0],[-.507,1.21,z],.073,finish)
      b.line([-.502,1.21,z],[-.977,1.284,z],.047,iron)
      b.line([-.622,.98,z],[-.779,.295,z-.23*k],.057,tin)
      b.box(-.828,.285,z-.23*k,.454,.071,.243,0x3f6274)
      b.shape('rod',-.488,1.208,z,.142,.092,.142,cap,0,1.571)
    }else if(type===1){
      // Shoulder wheel.
      b.line([0,1.312,0],[0,1.337,z],.102,slate)
      b.line([0,1.327,z],[-.338,1.327,z],.119,tin)
      b.shape('rim',-.366,1.327,z,.472,.472,.472,finish)
      for(let i=0;i<3;i++){
        const a=i*2.094+k*.478
        b.line([-.369,1.327,z],[-.366,1.327+Math.sin(a)*.458,z+.458*Math.cos(a)],.042,steel)
      }
      b.line([-.371,1.026,z+.357],[-.514,1.026,z+.357],.063,coal)
    }else{
      // Paired press.
      b.line([0,.311,0],[-.356,.467,z],.102,tin)
      b.box(-.358,.492,z,.41,.081,.438,coal,0,.087)
      b.box(-.105,.751,z,.116,.464,.354,coal,0,0,-.186)
      b.line([0,1.841,0],[-.311,1.89,z],.079,tin)
      for(const side of sides){
        const q=z+side*.331
        b.line([-.311,1.89,z],[-.35,1.801,q],.065,finish)
        b.line([-.35,1.801,q],[-.63,1.032,q],.059,finish)
        b.line([-.63,1.032,q],[-.425,.971,q],.046,coal)
      }
    }
  }
}
function bench(b){
  for(let j=0;j<4;j++)b.box((j-1.5)*.13,.481,0,.12,.059,1.821,0x694a3c)
  for(const q of sides){
    b.box(0,.438,q*.714,.441,.056,.094,0x34383c)
    b.box(0,.205,q*.714,.125,.424,.121,steel)
    b.box(0,.032,q*.714,.457,.063,.194,iron)
  }
}
function ringStand(b){
  for(const z of [-.9,-.45,.0,.45,.9]){
    b.line([-.361,.016,z],[-.322,.791,z],.049,tin,'pole')
    b.line([-.322,.791,z],[.299,.791,z],.048,tin,'pole')
    b.line([.299,.79,z],[.296,.014,z],.049,tin,'pole')
  }
}
function commuter(b,frame=0x8a7774){
  const tyre=0x292a26
  for(const j of sides){
    const z=j*.536
    b.shape('rim',0,.343,z,.339,.339,.339,tyre)
    b.shape('rim',0,.343,z,.317,.317,.317,tin)
    for(let i=0;i<5;i++){
      const t=.6283*i,a=Math.cos(t)*.31,d=Math.sin(t)*.31
      b.line([0,.343-a,z-d],[0,.343+a,z+d],.006,tin,'cube')
    }
    b.line([j*.06,.346,.536],[0,.847,.12],.023,frame)
    b.line([j*.06,.346,.536],[0,.305,-.041],.026,frame)
    b.line([j*.029,.346,-.536],[.0,.779,-.397],.021,frame)
  }
  b.line([0,.305,-.041],[0,.776,-.397],.045,frame)
  b.line([0,.305,-.041],[0,.925,.155],.032,frame)
  b.line([0,.55,.035],[0,.801,-.397],.029,frame)
  b.oval(0,.93,.16,.149,.071,.262,coal)
  b.line([0,.776,-.397],[0,1.002,-.382],.028,coal)
  b.line([-.241,1.016,-.382],[.241,1.016,-.382],.049,coal)
  b.line([0,.313,-.019],[-.166,.022,.068],.015,coal)
}

function kickboard(b){
  const tyre=0x26282a,orange=0xe2a144
  for(const z of [-.384,.375]){
    b.shape('rim',0,.089,z,.082,.082,.082,tyre)
    b.line([-.041,.089,z],[.041,.089,z],.089,steel,'pole')
  }
  b.box(0,.133,.012,.148,.04,.76,tyre)
  b.box(0,.095,.012,.139,.042,.731,orange)
  b.line([0,.082,-.38],[0,.292,-.324],.057,iron,'pole')
  b.line([0,.291,-.326],[0,1.122,-.208],.052,tyre,'pole')
  b.line([0,.325,-.321],[0,.847,-.244],.055,orange,'pole')
  b.line([-.222,1.117,-.209],[.222,1.117,-.209],.033,tyre,'pole')
  b.line([0,.106,.086],[.144,.017,.131],.015,iron,'pole')
}

function rail(b,route,station,end,d,detail){
  // Recess the rail through the two openings used for parking. Both
  // endpoints use the same function so consecutive panels still meet.
  const edge=t=>-6.432-.514*Math.max(0,Math.min(1,(t+8.8)/2.4,(12.2-t)/2.4))
  const lane=edge(d),next=edge(end)
  const a=route.sample(station+d,true),z=route.sample(station+end,true)
  const h=Math.max(.0,a.walkHeight?.left??0),k=Math.max(.0,z.walkHeight?.left??0)
  const paint=d<0?0x565652:0x666963
  b.root(...at(a,lane,h),a.yaw)
  b.shape('pole',0,.562,0,.096,1.124,.096,paint)
  b.shape('rod',0,1.106,0,.109,.079,.109,aluminium)
  if(detail){
    b.box(0,.029,0,.169,.054,.171,steel)
    b.shape('rod',0,.087,0,.126,.089,.125,tin)
  }
  b.root(0,0,0)
  for(let i=0;i<4;i++){
    const y=.255+.284*i
    b.line(at(a,lane,y+h),at(z,next,y+k),i===3?.059:.032,i===3?aluminium:tin,detail?'pole':'cube')
  }
}

function channel(b,detailed){
  // Welded S-shaped uprights, flared lower ends. One panel is 2.18 m long.
  for(const y of [.094,.522,1.072])b.line([0,y,-1.104],[0,y,1.104],
    y>1?.061:.037,y>1?cap:steel,detailed?'pole':'cube')
  b.line([0,0,1.09],[0,1.101,1.09],.069,tin,'pole')
  for(let j=0;j<7;j++){
    const z=-1.09+.3114*(j+.5)
    if(!detailed){
      b.box(0,.564,z,.026,.953,.033,steel)
      continue
    }
    let prev=[0,.102,z]
    for(let i=1;i<=8;i++){
      const t=i/8
      const next=[0,.102+t*.981,z+.087*Math.sin(Math.PI*4*t)]
      b.line(prev,next,.027,tin,'cube')
      prev=next
    }
  }
}
function lifebelt(b){
  b.shape('pole',.0,.619,0,.103,1.246,.123,blue)
  b.box(.028,.603,.053,.411,1.11,.066,0x305978)
  b.box(.035,.93,.185,.399,.08,.268,steel)
  for(let i=0;i<24;i++){
    const t=i*Math.PI/12
    const corner=a=>[.319*Math.cos(a),.655+.319*Math.sin(a),.276]
    b.line(corner(t),corner(t+.287),.127,i%6<2?ivory:post,'pole')
  }
  b.box(0,1.174,.097,.402,.249,.041,blue)
  for(let j=0;j<3;j++)b.box(.0,1.09+j*.061,.129,.219+(j===2?.101:.0),.024,.023,ivory)
}

function rampDetails(b,station,route,active,near,set,high){
  const amber=0xc39551
  // The station offsets follow the order of the POV rather than the
  // current construction works on the opposite side of the Han.
  for(let i=0;i<8;i++){
    const d=62.71+i*2.18
    if(!active(d,2))continue
    set(d,3.472)
    channel(b,high&&Math.abs(d-near)<56)
  }
  if(active(78,4)){
    set(77.961,3.503)
    b.shape('taper',0,2.143,0,.112,4.297,.112,steel)
    b.shape('rod',0,.189,0,.163,.392,.163,tin)
    b.box(0,.718,0,.119,.763,.124,coal)
    b.box(.002,1.78,.061,.347,.144,.068,blue)
    b.box(.002,1.78,.102,.266,.033,.018,ivory)
  }
  // An exposed pressure line turns down at the end of the clipped
  // hedge. A narrow concrete wall keeps the ramp clear of the verge.
  if(active(79,7)){
    set(77.67,6.881,0,.854)
    b.box(0,-.446,0,.352,2.599,6.41,0x8b8a81)
    b.line([-.218,1.25,2.17],[-.218,1.25,-2.481],.226,tin,'pole')
    b.line([-.218,1.25,-2.481],[-.218,1.072,-2.73],.226,tin,'pole')
    b.line([-.218,1.072,-2.73],[-.218,-.123,-2.73],.226,tin,'pole')
    for(let j=0;j<4;j++)b.line([-.219,1.251,1.93-1.37*j],[-.219,1.251,1.822-1.37*j],.283,iron,'pole')
  }
  if(active(81,2)){
    set(80.922,-6.931,.92)
    lifebelt(b)
    set(82.767,-6.71)
    b.box(0,.41,0,.466,.773,1.141,amber)
    b.box(0,.088,0,.562,.193,1.337,amber)
    for(const side of sides){
      b.box(.241,.475,.251*side,.024,.621,.196,coal,0,side*.019+.42)
    }
  }
  for(let i=0;i<6;i++){
    const u=84.673+1.798*i
    if(!active(u))continue
    set(u,-6.656)
    b.shape('rod',0,.068,0,.507,.136,.511,amber)
    b.shape('taper',0,.243,0,.418,.389,.418,amber)
    b.shape('rod',0,.272,0,.416,.106,.416,iron)
    b.shape('rod',0,.418,0,.377,.058,.377,iron)
  }
  if(active(102,3)){
    set(102.116,3.467)
    b.shape('taper',0,3.938,0,.123,7.933,.123,tin)
    b.line([0,7.811,0],[-1.02,7.877,0],.038,iron,'pole')
    b.oval(-1.111,7.878,0,.426,.099,.189,steel)
    b.shape('pole',0,.689,0,.172,1.39,.172,basalt)
    b.box(.351,3.486,0,.698,.051,.082,tin)
    for(const side of sides){
      b.oval(side*.16+.211,5.688,.033,.334,.134,.151,aluminium)
      b.oval(side*.16+.211,5.689,.095,.261,.092,.091,iron)
    }
    b.box(.11,1.183,.024,.192,.783,.121,amber)
  }
  // Short outer rail beside the uphill service access. All supports stay
  // outside the cycle lane and walkway clearance prisms.
  const sample=(i,h)=>{
    const r=route.sample(station+104.117+i*.91,true)
    const delta=i*1.15
    return at(r,6.78+delta,.462+delta*.169+h)
  }
  for(let i=0;i<10;i++){
    if(!active(100.41+i*1.41,2))continue
    b.root(0,0,0)
    b.line(sample(i,-.12),sample(i,1.064),.096,steel,'pole')
    b.line(sample(i,.242),sample(i+1,.242),.086,amber,'cube')
    b.line(sample(i,.97),sample(i+1,.97),.157,i%2===0?iron:amber,'cube')
  }
}

export function southDetails(b,ctx,from,to,here,high){
  const {route}=ctx
  const station=seongsuStation(route)
  if(!Number.isFinite(station)||to<=station-206||from>=station+391)return
  const active=(d,margin=0)=>d+station>=from-margin&&d+station<to+margin
  const set=(d,lane,angle=0,height=0)=>{
    const r=route.sample(station+d,true)
    b.root(...at(r,lane,height),r.yaw+angle,r.pitch,r.bank)
  }
  const near=d=>Math.abs(here-station-d)<(high?102:46)
  rampDetails(b,station,route,active,here-station,set,high)
  for(const [a,end] of [[-204,-31.36],[-24.68,-13.51],[-8.8,86.03],[88.57,383.8]]){
    const count=Math.ceil((end-a)/2.514)
    for(let i=0;i<count;i++){
      const d=a+(end-a)*i/count
      if(active(d,3))rail(b,route,station,a+(end-a)*(i+1)/count,d,near(d))
    }
  }
  for(const u of [-184,-154,-128,-102,-66.4,-43.8,-18.2,42.8,86.66,117,151,182.5,220,255,291,366]){
    if(!active(u))continue
    set(u,3.625)
    sunPanel(b,near(u))
  }
  // The inspection access lies beyond the bend. Keep a free pedestrian
  // strip behind the S-bars and cut the slope at the line of the wall.
  for(let i=0;i<8;i++){
    const d=335.19+2.18*i
    if(!active(d,2))continue
    set(d,3.468)
    channel(b,high&&near(d))
  }
  for(let i=0;i<15;i++){
    const d=338.51+i*2.57
    if(!active(d,3))continue
    set(d,7.11)
    b.box(0,.669,0,.389,2.261,2.59,0x888479)
    b.box(0,1.836,0,.471,.149,2.61,cap)
    b.box(-.204,1.417,1.254,.038,.782,.066,0x676863)
  }
  if(active(346.09)){
    set(346.09,6.771,-.361,1.617)
    lifebelt(b)
  }
  if(active(341.13)){
    set(341.13,6.706,.037)
    b.shape('pole',0,3.652,0,.139,7.343,.139,tin)
    b.box(1.235,6.02,0,2.714,1.038,.085,0x7b8586)
    for(const x of [.05,.634,1.508,2.482])b.box(x,6.023,.062,.079,1.04,.092,steel)
    for(const y of [5.722,6.353])b.box(1.246,y,.101,2.676,.072,.071,tin)
  }
  if(active(19.78)){
    set(19.78,3.47,.036)
    signpost(b)
  }
  for(let i=0;i<12;i++){
    const t=23.34+i*2.77
    if(!active(t))continue
    set(t,3.37+(i%3)*.012)
    marker(b)
  }
  if(active(10,26)){
    for(let i=0;i<5;i++){
      const d=2.53+i*3.168
      set(d,7.523,.117*Math.sin(i*11.641))
      machine(b,i,near(d))
    }
    for(const d of [1.48,8.47,15.62]){
      set(d,5.019,.011)
      bench(b)
    }
    set(17.997,7.277,.018)
    ringStand(b)
    if(high&&near(10)){
      set(3.926,5.072,.024)
      commuter(b,0x887a44)
      set(5.167,5.037,-.0068)
      commuter(b,0x374456)
    }
  }
  if(high&&near(0)&&active(0,17)){
    // Parked against the waterside rail, leaving more than a metre
    // between the walking centre line and the nearer handlebar.
    set(-2.59,-6.586,-.044)
    commuter(b,0x385767)
    set(6.47,-6.586,.049)
    kickboard(b)
  }
  if(active(32,15)){
    set(32,11.19,-.221,2.82)
    b.box(0,1.821,0,6.171,3.917,6.133,0xaaa697)
    b.box(0,3.775,0,6.357,.21,6.342,basalt)
    // Run the plinth through the embankment. The roof overhang may
    // project, the corners of the concrete room must meet the ground.
    b.box(0,-1.932,0,6.103,3.865,6.094,0x766f5e)
    b.box(0,-.035,.889,6.223,.178,4.495,0x857e6a)
    b.box(1.002,2.37,3.077,3.18,.886,.042,0x45535b)
    b.box(-1.423,1.365,3.083,1.245,2.264,.043,iron)
    b.box(-1.423,1.355,3.114,1.08,2.174,.036,0x48636b)
    b.box(-1.423,1.952,3.143,.849,.656,.034,0x323f46)
    b.box(-1.423,2.732,3.278,1.966,.157,.577,tin)
    const detail=high&&near(32)
    if(detail){
      for(let i=0;i<8;i++)b.box(1.002+(i-3.5)*.435,2.363,3.144,.033,.913,.069,aluminium)
      for(let i=0;i<3;i++)b.box(1.002,2.094+i*.289,3.119,3.17,.024,.061,steel)
      b.box(-.998,1.161,3.157,.058,.253,.069,aluminium)
      b.box(-.566,1.464,3.123,.497,.259,.042,blue)
      for(const side of sides){
        b.box(3.096*side,2.57,-.128,.035,.542,4.859,slate)
        for(let i=0;i<7;i++)b.box(3.122*side,2.356+i*.072,-.128,.099,.023,4.881,tin)
      }
    }
    const down=i=>.269-(i+1)*.169
    const run=i=>3.19+i*.302
    for(let i=0;i<18;i++){
      b.box(-1.423,down(i),run(i),1.5,.255,.329,0x8e8778)
      if(detail)b.box(-1.423,down(i)+.124,run(i)+.132,1.515,.017,.052,i%8===0?0xd1aa63:tin)
    }
    for(const x of [-2.159,-.688]){
      b.line([x,1.17,3.144],[x,-1.91,8.66],.052,tin,'pole')
      if(detail)b.line([x,.659,3.144],[x,-2.421,8.66],.032,steel,'pole')
      for(const i of [0,5,11,17])b.box(x,down(i)+.57,run(i),.051,.954,.051,steel)
    }
  }
  // Low masonry toe at the grass bank beside the red ramp.
  for(let d=25;d<65;d+=2)if(active(d,3)){
    const r=route.sample(station+d,true),n=route.sample(station+d+2,true)
    b.root(0,0,0)
    b.line(at(r,3.526,.123),at(n,3.526,.123),.246,basalt,'cube',.224)
  }
}

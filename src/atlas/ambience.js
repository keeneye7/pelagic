// SPDX-License-Identifier: MIT
// World time follows the actors. Audio time can instead be scheduled ahead
// by the offline renderer. Every layer shares the ride's final mute gate.
import {abs,clamp,cos,floor,max,min,noise,sin,smooth} from '../route.js'

const band=(s,a,b,reach)=>smooth(a-reach,a,s)*(1-smooth(b,b+reach,s))
function nearby(s,stations,reach){
  let d=Infinity
  for(const p of stations)d=min(d,abs(s-p))
  return 1-smooth(reach*.23,reach,d)
}
const bridges={
  tokyo:[187,778,1194,1677,1929,2219,2539,3006,4194],
  nyc:[2702,3172],
  seoul:[2872,4992,5512,6412,7636]
}
const sumida=[76,2324,3822],brooklyn=[1101,1294,1464,1730,2078,2404]

// A rail actor can represent one, two or six cars. Its longitudinal axis
// is east through north, including on the curve into Asakusa station.
const cars={
  tokyo:{count:1,pitch:19.26,truck:6.38},
  nyc:{count:2,pitch:18.04,truck:5.48},
  seoul:{count:6,pitch:18,truck:5.4}
}
function railway(f,t,clock,route,r,x,n,y){
  if(!route.railMotion?.length)return
  const {count,pitch,truck}=cars[route.mode],half=count*pitch*.5
  let level=0,weight=0,pan=0,velocity=0,impact=0
  for(const move of route.railMotion){
    const [east,north,h,angle]=move(clock)
    if(h<0)continue // The hidden gallery reset on the Manhattan Bridge.
    const dx=east-x,dn=north-n
    if(abs(dx)>half+110||abs(dn)>half+110)continue
    const a=cos(angle),b=sin(angle),along=dx*a+dn*b
    const station=clamp(along,-half,half)
    const distance=Math.hypot(dx-station*a,dn-station*b,h-y)
    if(distance>108)continue
    const power=(1-smooth(39,108,distance))/Math.hypot(1,distance/18)
    const e=dx-.83*station*a,u=dn-.83*station*b
    const w=power*power/Math.hypot(e,u,h-y,3)
    pan+=w*(e*r.dn-u*r.dx)
    velocity+=w*(e*a+u*b)
    weight+=power*power
    level=max(level,power)
    // Two axles per bogie sweep past the nearest point on the rail.
    for(let i=0;i<count;i++){
      const car=along+(i-(count-1)*.5)*pitch
      const toTruck=abs(abs(car)-truck)
      const axle=abs(toTruck-1.12)
      impact=max(impact,power*(1-smooth(.16,1.04,axle)))
    }
  }
  if(!weight)return
  const direction=.81*pan/weight
  const rate=1+(route.mode==='nyc'?.052:-.052)*velocity/weight
  f.field('span',t,'white',.126*level,(126+63*level)*rate,direction*.68,rate,.072,1.08)
  f.field('axles',t,'white',.023*level+.137*impact,651*rate,direction,rate,.017,1.55)
  f.field('steel',t,'grains',.067*level+.072*impact,1773*rate,direction,.81*rate,.033,.96)
}

// Match the two valve banks in fountain.js. The sheet reaches the river
// about two seconds after launch. Adjacent jets overlap across the lane.
function discharge(i,side,clock){
  const bank=floor(i/10),j=2*i+(side+1)*.5
  const jitter=((j*137+i*7919+j*j*13)%2309)/2309
  const a=sin(.653*clock-.1261*i-.169*side+.043*jitter)
  const b=sin(.891*clock+.315*i+.55*side+1.33*sin(.64*bank))
  const c=sin(1.074*clock-.694*bank-.047*(i%10)+.41*side+.132*jitter)
  return smooth(-.981,-.424,c+.17*a+.144*b)
}
function banpo(f,t,clock,s){
  const reach=band(s,1050.806,1617.806,83)
  if(!reach)return
  const centre=clamp((s-1050.806)/3,0,189)
  let splash=0
  for(let side=-1;side<=1;side+=2){
    let jet=0,water=0,weight=0
    for(let i=max(0,floor(centre)-8);i<=min(189,centre+8);i++){
      const w=1-smooth(0,8,abs(centre-i))
      jet+=discharge(i,side,clock)*w
      water+=discharge(i,side,clock-2.04)*w
      weight+=w
    }
    jet/=weight;splash+=.5*water/weight
    f.field(side<0?'jetL':'jetR',t,'spray',reach*(.019+.072*jet),
      1520+664*jet,side*.74,1+side*.114,.097)
  }
  f.field('basin',t,'white',reach*(.016+.036*splash),410+166*splash,.04,.94,.185)
}

function waterfront(f,t,clock,s,id){
  const nyc=id==='nyc',tokyo=id==='tokyo'
  const deck=id==='seoul'?band(s,808,1711,46):0
  const cover=max(deck,nearby(s,bridges[id],nyc?47:29))
  const city=.68+.32*noise(clock*.301+s*.0056,372)
  const side=tokyo?1:-1
  f.field('city',t,'white',(.023+.039*cover)*city,147+52*city,-.31*side,.83,.19,1.03)

  const water=nyc?band(s,1040,3180,204):1-.88*deck
  const pier=tokyo?nearby(s,sumida,64):nyc?nearby(s,brooklyn,88):0
  const wash=noise(clock*.82+s*.035,223)
  const pulse=wash*wash
  f.field('tide',t,'white',water*(.011+(.018+.023*pier)*pulse),333+245*wash,side*.51,.98,.162)
  f.field('piles',t,'spray',pier*(.014+.089*pulse),783+720*wash,side*.81,.84+.19*wash,.075)
  if(tokyo){
    const tree=band(s,2045,3266,218),gust=noise(clock*.49+s*.027,247)
    f.field('blossom',t,'grains',tree*(.016+.019*gust),2240+460*gust,-.6,.81,.19)
  }else if(deck)banpo(f,t,clock,s)
  return .282*cover
}

// Cache only the plunge pools derived by the same slope test as cascade.js.
// The entry disappears with the underlying geographic data.
const plumes=new WeakMap()
function falls(points){
  if(plumes.has(points))return plumes.get(points)
  const pools=[]
  let start=null
  for(let i=0;i<points.length;i++){
    const [x,n,h]=points[i],a=points[max(0,i-1)],b=points[min(i+1,points.length-1)]
    const drop=max(0,a[2]-b[2])/(Math.hypot(b[0]-a[0],b[1]-a[1])||1)
    if(drop>1.16&&start===null)start=h
    else if(drop<.32&&start!==null){
      if(start-h>26)pools.push([x,n,h,start-h])
      start=null
    }
  }
  plumes.set(points,pools)
  return pools
}
function valley(f,t,clock,route,r,x,n,y){
  const canyon=route.mode==='zion'
  const canopy=noise(x*.0041+n*.0068,357)
  const gust=noise(clock*.32+x*.012-n*.007,339)
  const draft=noise(clock*.17+n*.004,842)-.5
  const pine=(.46+.54*canopy)*(.27+.73*gust)
  f.field('needles',t,'grains',pine*(canyon?.038:.056),1670+881*gust,draft*1.51,.84+.13*gust,.246)
  f.field('grove',t,'white',.016+.021*pine,237+189*canopy,-draft,.77,.314,.92)
  let near=0,pan=0,weight=0,plunge=0,aim=0
  for(const stream of route.riverMotion||[]){
    if(stream.falls){
      for(const [px,pn,h,drop] of falls(stream.points)){
        const d=Math.hypot(px-x,pn-n,h-y,14)
        const strength=(1-smooth(305,1510,d))*smooth(20,165,drop)
        if(strength>plunge){
          aim=((px-x)*r.dn-(pn-n)*r.dx)/d
          plunge=strength
        }
      }
      continue
    }
    // Mix the visible reach instead of jumping from bank to bank at bends.
    for(const point of stream.points){
      const dx=point[0]-x,dn=point[1]-n
      if(abs(dx)>224||abs(dn)>224)continue
      const radius=Math.hypot(dx,dn)
      const dist=Math.hypot(max(0,radius-point[3]),point[2]-y)
      const flow=(1-smooth(28,188,dist))/(1+.015*dist)
      const w=flow*flow
      pan+=w*(dx*r.dn-dn*r.dx)/max(11,radius)
      weight+=w
      near=max(near,flow)
    }
  }
  const side=weight?.88*pan/weight:0
  f.field('rapids',t,'white',near*(canyon?.057:.046),386+194*near,side*.76,.91,.167)
  f.field('current',t,'spray',near*(.047+.042*gust),1124+663*near,side,1.08,.152)
  f.field('plunge',t,'white',.071*plunge,196+113*plunge,aim*.54,.89,.307,.91)
  return (canyon?.112:.057)+.054*(1-canopy)
}

export function ambience(f,t,clock,route,r,lane){
  const x=r.x+r.dn*lane,n=-r.z-r.dx*lane,y=r.y+1.57
  if(!Number.isFinite(x+n+y+r.p))return 0
  if(route.mode==='yosemite'||route.mode==='zion')return valley(f,t,clock,route,r,x,n,y)
  if(!Object.hasOwn(bridges,route.mode))return 0
  railway(f,t,clock,route,r,x,n,y)
  return waterfront(f,t,clock,r.p,route.mode)
}

import {clamp,cos,min,max,mix,mod,sin,smooth} from '../route.js'

// Course coordinates in the data are east, north (and sometimes altitude).
// The camera and road meshes use east, up, -north. Stations measure the
// source polyline in metres so a bridge and a route book share one datum.
export const places={
  nyc:{entry:2354,stops:[0,1125,2310,2982,3810,4570,5240],credit:'NYC Open Data'},
  seoul:{entry:1370,stops:[0,781,1053,1805,2670,4660,5320,5695,6170,7390],credit:'© OpenStreetMap contributors · Overture Maps · ODbL'},
  tokyo:{entry:2456,stops:[0,526,980,1467,1801,2107,2395,2879,3285,3980],credit:'MLIT · Project PLATEAU'},
  zion:{entry:2602,stops:[0,1620,2900,4960,6750,8310],credit:'USGS · USDA · UGRC'},
  yosemite:{entry:4637,stops:[0,1240,3060,5540,7350,9410,11390,14910],credit:'USGS · USDA · NPS'}
}
export const atlasNames=Object.keys(places)
export const isAtlas=id=>Object.hasOwn(places,id)
export function cityHeight(id,s){
  if(id==='tokyo')return 1.95+.092*sin(.019*s)+.044*sin(.051*s)
  if(id==='seoul'){
    const approach=smooth(671,779,s)*(1.-smooth(1717,1822,s))
    const bridge=smooth(1190,1380,s)*(1-smooth(1450,1630,s))
    return mix(3.48+.39*sin(.0048*s)+.167*sin(.0156*s),3.36+4.36*bridge,approach)
  }
  return 0
}

function axisData(data){
  const xy=data.extension?data.path.concat(data.extension.slice(1)):data.path
  const elev=data.extensionElevation?data.pathElevation.concat(data.extensionElevation.slice(1)):data.pathElevation
  let length=0
  const path=xy.map(([x,y,z],i)=>{
    if(i)length+=Math.hypot(x-xy[i-1][0],y-xy[i-1][1])
    return {x,y,z:elev?.[i]??z??cityHeight(data.id,length),s:length}
  })
  if(!(length>3700&&length<36000))throw Error('Course length outside atlas range')
  const count=Math.round(length),samples=new Float64Array((count+1)*3)
  let j=0
  for(let i=0;i<=count;i++){
    const s=length*i/count
    while(j+2<path.length&&path[j+1].s<s)j++
    const a=path[j],b=path[j+1],t=clamp((s-a.s)/max(.0001,b.s-a.s))
    samples[3*i]=mix(a.x,b.x,t);samples[3*i+1]=mix(a.y,b.y,t)
    samples[3*i+2]=mix(a.z,b.z,t)
  }
  // Fit out the corners at GIS joins. Extrapolate at an open end rather
  // than flattening its first and last grade. A loop is periodic in xyz.
  const result=new Float64Array(samples.length)
  const loop=data.loop===true
  const sigma=data.park?3.3:data.id==='nyc'?6.08:data.id==='seoul'?5.53:3.89
  for(let k=0;k<3;k++){
    const blur=k===2&&data.park?5.4:sigma
    const support=Math.round(3*blur)
    const weights=Array.from({length:2*support+1},(_,i)=>Math.exp(-.5*((i-support)/blur)**2))
    const sum=weights.reduce((s,v)=>s+v,0)
    for(let i=0;i<=count;i++){
      let val=0
      for(let p=-support;p<=support;p++){
        let q=i+p
        if(loop)q=mod(q,count)
        const v=q<0?2*samples[k]-samples[-3*q+k]:
          q>count?2*samples[count*3+k]-samples[(2*count-q)*3+k]:samples[q*3+k]
        val+=v*weights[p+support]
      }
      result[i*3+k]=val/sum
    }
  }
  return result
}
export class AtlasRoute{
  constructor(data,stops=isAtlas(data.id)?places[data.id].stops:null){
    // A validated, streamed route can supply its own stops. Keep the online
    // roster and the original five atlas keys immutable across visits.
    if(!Array.isArray(stops))throw Error('Unknown atlas course')
    this.mode=data.id;this.atlas=true;this.park=!!data.park;this.loop=!!data.loop
    this.alpine=true;this.snow=false;this.seed=0
    this.data=axisData(data)
    const n=this.length=this.data.length/3-1
    this.starts=stops.filter(v=>v<n-50)
    this.bends=new Float32Array(n+1)
    this.rates=new Float32Array(n+1)
    this.limits=new Float32Array(n+1)
    for(let i=0;i<=n;i++){
      const a=this.bearing(i-2.2),b=this.bearing(i+2.2)
      const span=this.loop?3:Math.min(n,i+1.5)-Math.max(0,i-1.5)
      const rate=this.rates[i]=Math.max(.26,Math.hypot(this.axis(i+1.5,0)-this.axis(i-1.5,0),
        this.axis(i+1.5,1)-this.axis(i-1.5,1))/span)
      const bend=this.bends[i]=Math.atan2(sin(b-a),cos(b-a))/(4.4*rate)
      const k=this.park?6.34:4.45
      this.limits[i]=clamp(Math.sqrt(k/max(.0001,Math.abs(bend))),3.75,this.park?25.3:17.88)
    }
    for(let i=n-1;i>=0;i--)this.limits[i]=min(this.limits[i],Math.sqrt(this.limits[i+1]**2+5.1))
  }
  axis(s,k){
    const p=this.loop?mod(s,this.length):clamp(s,0,this.length)
    const i=min(Math.floor(p),this.length-1)
    return mix(this.data[i*3+k],this.data[(i+1)*3+k],p-i)
  }
  bearing(s){
    if(!this.loop)s=clamp(s,0,this.length)
    return Math.atan2(this.axis(s+1.5,0)-this.axis(s-1.5,0),this.axis(s+1.5,1)-this.axis(s-1.5,1))
  }
  station(s){return mod(s,this.length)}
  x(s){return this.axis(s,0)}
  y(s){return this.axis(s,2)}
  widthAt(p){
    if(this.park)return this.mode==='zion'?3.43:3.69
    if(this.mode==='nyc')return mix(2.14,1.57,smooth(3790,3960,p))
    if(this.mode==='seoul')return 2.32
    return 2.06
  }
  sample(s,full=true,lock=false){
    const n=this.length
    const p=lock&&!this.loop?clamp(s,0,n):mod(s,n)
    const i=min(Math.floor(p),n-1),t=p-i,bearing=this.bearing(p)
    const dx=sin(bearing),dn=cos(bearing)
    const span=this.loop?6:min(p+3,n)-max(0,p-3)
    const rate=mix(this.rates[i],this.rates[i+1],t)
    const dy=(this.axis(p+3,2)-this.axis(p-3,2))/(span*rate)
    const curvature=mix(this.bends[i],this.bends[i+1],t)
    const width=this.widthAt(p)
    const bank=clamp(-curvature*(this.park?1.12:.57),-.043,.043)
    const altitude=this.y(p)
    const pitch=Math.atan(dy)
    let ch=0
    while(ch+1<this.starts.length&&p>=this.starts[ch+1])ch++
    return {atlas:true,alpine:true,paved:true,snow:0,s,p,x:this.x(p),z:-this.axis(p,1),y:altitude,altitude,
      dx,dn,dy,yaw:-bearing,pitch,curvature,bank,metric:rate*Math.hypot(1,dy),
      grade:clamp(100*dy,-13,13),width,cover:0,bore:0,opening:0,gallery:0,
      spacing:clamp(3.+Math.abs(curvature)*15,3.,5.81),
      limit:mix(this.limits[i],this.limits[i+1],t),ch,
      surf:0,air:0,water:0,trail:0,seaReach:0}
  }
  at(s,lateral=0,up=0){
    const r=this.sample(s,true,true)
    return [r.x+lateral*r.dn,-r.z-lateral*r.dx,r.y+up+r.bank*lateral]
  }
  gate(i){
    const s=i*66+52
    return {...this.sample(s),lane:.67,i}
  }
}

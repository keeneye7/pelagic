import {clamp,abs,cos,sin,min,max,floor,smooth,mix,damp,mod} from './route.js'

// Three consecutive descents on one continuous relief. Track coordinates
// are arc-length sampled in metres, in a north/up/east frame at Verbier.
function descent(xyz,start,height){
  const size=xyz.length/3-1
  const read=(s,k)=>xyz[3*clamp(s,0,size)+k]
  const raw=(i,a,k)=>read(i+a,k)-read(i-a,k)
  const yaw=new Float32Array(size+1),pitch=yaw.slice(),turn=yaw.slice(),limit=yaw.slice(),bank=yaw.slice()
  for(let i=0;i<=size;i++){
    const slope=raw(i,3,1)/(min(size,i+3)-max(0,i-3))
    pitch[i]=Math.asin(clamp(slope,-.868,.27))
    yaw[i]=Math.atan2(-raw(i,2,0),-raw(i,2,2))
    const dx=-sin(yaw[i]),dn=cos(yaw[i])
    const x=read(i,0),z=read(i,2)
    if(height){
      bank[i]=clamp((height(x+dn*1.67,z+dx*1.67)-height(x-dn*1.67,z-dx*1.67))/3.34,-.67,.67)
    }
  }
  for(let i=size;i>=0;i--){
    const a=max(i-3,0), b=min(i+3,size)
    turn[i]=(yaw[a]-yaw[b])/(b-a)
    const bend=Math.sqrt(8.1/max(.00008,abs(turn[i])))
    limit[i]=clamp(min(bend,i<size?Math.sqrt(limit[i+1]**2+8.6):15),9.8,26.15)
  }
  return {start,size,xyz,yaw,pitch,turn,limit,bank}
}

export class Powder {
  constructor(buffer,height=null){
    this.extreme=true;this.powder=true;this.snow=true;this.mode='powder'
    this.storm=true;this.seed=511;this.starts=[];this.arcs=[]
    const header=new DataView(buffer)
    if(header.getUint32(0,true)!==3)throw Error('Invalid powder data')
    let k=4,total=0
    for(let i=0;i<3;i++){
      const n=header.getUint32(k,true)
      k+=4
      if(n<3000||n>4000)throw Error('Invalid fall line')
      const arc=descent(new Float32Array(buffer,k,n*3),total,height)
      this.starts.push(total,total+Math.round(arc.size*.271),total+Math.round(arc.size*.488),total+Math.round(arc.size*.749))
      this.arcs.push(arc)
      total+=arc.size;k+=n*12
    }
    this.length=total
  }
  section(p){
    let ch=0
    while(ch<11&&p>=this.starts[ch+1])ch++
    return ch
  }
  axis(s,k){
    const r=this.sample(clamp(s,0,this.length-.001))
    return k===2?r.altitude:k===0?r.x:-r.z
  }
  sample(s){
    const p=mod(s,this.length),ch=this.section(p),line=floor(ch/4)
    const a=this.arcs[line]
    const q=p-a.start,i=min(a.size-1,floor(q)),f=q-i,j=i*3
    const read=t=>mix(t[i],t[i+1],f)
    const xyz=k=>mix(a.xyz[j+k],a.xyz[j+3+k],f)
    const x=xyz(0),y=xyz(1),z=xyz(2)
    const pitch=read(a.pitch),yaw=read(a.yaw),dx=-sin(yaw),dn=cos(yaw)
    return {s,p,ch,x,y,z,yaw,pitch,dx,dn,dy:sin(pitch),bank:read(a.bank),curvature:read(a.turn),
      metric:1,width:4.1,grade:100*Math.tan(pitch),altitude:y+2000,limit:read(a.limit),line,
      progress:q,remaining:a.size-q,powder:true,extreme:true,snow:1,trail:1,
      surf:0,air:0,water:0,seaReach:0,gallery:0}
  }
  gate(i){return {s:i*66+52,lane:0,i}}
}

export function glide(ride,w,input){
  const {speed:v,r}=ride
  if(!ride.launched)return 0
  // Snow compaction and edge scrub absorb energy even in the fall line.
  // Output is coupled to speed through the rear drive and a lower tuck.
  const gravity=-9.80665*sin(r.pitch)
  const drag=(.00312-.00063*smooth(70,270,w))*(ride.draft?.84:1)*v*v
  const plough=.32*cos(r.pitch)+.018*v+.116*abs(r.curvature)*v*v
  const drive=.95*w/(83*max(3.4,v))
  const top=r.limit*mix(.96,1.048,smooth(30,370,w))
  ride.braking=!!input.brake||v>top+.25
  if(input.brake)return -6.8
  return clamp(min(drive+gravity-drag-plough,(top-v)*2.4),-5.55,5.5)
}

export function carve(ride,dt){
  const {guide:g,s,speed,route}=ride
  // Preserve a staggered diagonal view of the companion's wake. During
  // the wide parts of a turn the two paths separate, then cross again.
  const target=7.1+1.5*sin(.014*s)+.81*sin(.051*s)
  const gap=g.s-s
  g.s=s+clamp(damp(gap,target,.92,dt),4.4,11)
  const r=route.sample(g.s)
  g.lean=damp(g.lean,clamp(-r.curvature*speed*speed*.056,-.613,.613),6.2,dt)
  g.speed=speed
  g.lane=damp(g.lane,1.25*sin(.082*g.s+.71*sin(.019*g.s))+.76*cos(.031*g.s),2.83,dt)
}

export const {sin,cos,PI,abs,min,max,sqrt,exp,floor,pow}=Math
export const TAU=PI*2, mix=(a,b,t)=>a+(b-a)*t, clamp=(v,a=0,b=1)=>max(a,min(b,v))
export const smooth=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k)}
export const mod=(x,n)=>x-n*floor(x/n)
export const damp=(a,b,rate,dt)=>mix(a,b,1-exp(-dt*rate))
export function hash(v){
  v=Math.imul(v^(v>>>16),0x45d9f3b)
  v=Math.imul(v^(v>>>16),0x45d9f3b)
  return ((v^(v>>>16))>>>0)/4294967296
}
export const rng=(seed)=>()=>hash(++seed)
export function noise(x,seed=22){
  const i=floor(x)
  return mix(hash(i+seed),hash(i+1+seed),smooth(0,1,x-i))
}
export const LENGTH=2160
export const chapters=[
  {index:0, start:0, view:0, ko:'햇살 해안', en:'Sunlit coast', kind:'ROAD'},
  {index:1, start:552, view:710, ko:'청록빛 파도', en:'Glass breaker', kind:'SURF'},
  {index:2, start:1020, view:1290, ko:'구름 항로', en:'Sea of clouds', kind:'FLIGHT'},
  {index:3, start:1570, view:1690, ko:'하늘 정원', en:'Hanging gardens', kind:'TRAIL'}
]
// Longitudinal station in metres. Smooth noise warps each new passage while
// preserving chapter boundaries. The fixed routes share the same physics.
export class Route {
  constructor(mode='voyage',seed=0){this.mode=mode;this.seed=seed;this.offset=seed*2417.37}
  phase(s){
    const a=mod(s,LENGTH)
    return this.mode==='voyage'?a:({coast:0,surf:715,sky:1270,trail:1670})[this.mode]
  }
  x(s) {
    const u=s+this.offset
    return 36*sin(u*.0058-.92)+15*sin(u*.0148+1.22)+4.3*sin(u*.034-.78)+1.3*sin(u*.054+2.42)
      +23*(noise(u*.0043)-.5)
  }
  y(s){
    const u=s+this.offset, p=this.phase(s)
    const waves=.12*sin(.093*u)+.12*sin(.216*u+2.0)
    const hump=sin(u*.019)*3.5+sin(u*.042)*.69+sin(u*.0081)*4.5
    const peaks=186+17*sin(u*.014)+6*sin(u*.025+1)+1.9*sin(u*.061)+12*noise(u*.004)
    if(this.mode==='coast')return 49+hump+26*cos(u*.0097+1)+13*sin(u*.0044)
    if(this.mode==='trail')return peaks
    if(this.mode==='sky')return peaks+24*sin(u*.011)
    if(p<555 || p>1840) {
      const a=p>1840?p-LENGTH:p
      const hills=1-smooth(242,542,a)
      const h=2.3+60*(1-smooth(-194,536,a))+hump*hills+4*cos(.034*u)*(1-smooth(0,210,a))
      return mix(mix(peaks,h,smooth(-320,-20,a)),.21+waves,smooth(480,555,a))
    }
    const lift=smooth(966,1238,p)
    return mix(.21+waves,peaks,lift)+2.8*sin(PI*lift)
  }
  sample(s,full=true){
    const p=this.phase(s)
    const surf=smooth(515,568,p)*(1-smooth(967,1078,p))
    const air=smooth(978,1090,p)*(1-smooth(1534,1592,p))
    const trail=smooth(1500,1590,p)*(1-smooth(1850,1995,p))
    const seaReach=smooth(389,577,p)*(1-smooth(1810,2120,p))
    const width=mix(3.64,1.44,trail)
    const ch=+(p>=552) + +(p>=1020) + +(p>=1570)
    const x=this.x(s), y=this.y(s)
    const result={s,p,x,y,ch,surf,air,trail,seaReach,width,water:clamp(surf+air)}
    if(full) {
      const dx=(this.x(s+1)-this.x(s-1))*.5, dy=(this.y(s+1)-this.y(s-1))*.5
      const curvature=(this.x(s-3)+this.x(s+3)-2*x)/9
      Object.assign(result,{dx,dy,curvature,yaw:-Math.atan(dx),pitch:Math.atan(dy/Math.hypot(dx,1)),
        bank:clamp(-curvature*6,-.102,.102), metric:Math.hypot(dx,dy,1)})
    }
    return result
  }
  // Ground is continuous at the road shoulder. Separate tidal shelf slopes
  // leave an open channel under the foil and a wide gap under the glider.
  ground(r,off){
    const d=abs(off), side=off<0?-1:1
    const h=max(d-r.width,0), s=r.s+this.offset
    const slope=mix(off<0?.57:-.71,-.78,r.trail)
    const b=sin(s*.092+off*.23)+sin(s*.217-off*.75)*.32+cos(s*.318+off*1.54)*.19
    const k=smooth(0,6,h)
    const rise=slope*h*(.76+.32*sin(.031*s+.06*d)+.12*b)+.39*b
    const ocean=smooth(0,1,r.water)
    const shore=mix(-1.6+sin(s*.1)*.24,4.6,smooth(40,8,h))
    const hill=mix(r.y-.19+rise*k+min(1,h)*.06*b+r.bank*clamp(off,-r.width,r.width),
      shore-6, ocean)
    const shoreCut=side>0?mix(1,0,smooth(27,166,h)) : 1
    return mix(-4,hill,shoreCut)
  }
  // Gate positions never depend on frame time or on a chunk's lifetime.
  gate(i) {
    const s=i*66+52
    const r=this.sample(s)
    const lane=(hash(i+14+this.seed*107)*2-1)*mix(1.8,.78,r.trail)
    return {...r,lane,i}
  }
}
export const chapterAt=(s)=>chapters.findLast(c=>mod(s,LENGTH)>=c.start)


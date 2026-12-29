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
// A journey covers 42 km northing per passage (more along the actual road).
// Each landscape has its own continuous curvature and rolling elevation.
// The coordinates keep evolving after a passage instead of replaying a lap.
export const LENGTH=42000
export const chapters=[
  {index:0,start:0,view:0,ko:'햇살 해안',en:'Sunlit coast',kind:'ROAD'},
  {index:1,start:10800,view:10980,ko:'청록빛 파도',en:'Glass breaker',kind:'SURF'},
  {index:2,start:16800,view:17340,ko:'구름 항로',en:'Sea of clouds',kind:'FLIGHT'},
  {index:3,start:24600,view:24715,ko:'하늘 정원',en:'Hanging gardens',kind:'TRAIL'},
  {index:4,start:32300,view:32388,ko:'화산섬 능선',en:'Volcanic ridge',kind:'ROAD'}
]
const island=[
  [-320,400],[-36,382],[295,259],[820,128],[1390,54],[1980,116],[2710,25],[3420,79],[4100,39],
  [5180,202],[5630,177],[6110,242],[6860,87],[7300,52],[7810,139],[9050,24],
  [9430,42],[10070,26],[10480,8],[10746,1.27],[10840,.182],
  [31810,305],[32310,324],[33090,154],[33760,67],[34680,183],[35140,83],[35600,62],
  [36570,293],[37380,98],[38210,148],[39300,250],[39840,146],[40550,309],[41130,238],[41680,400],[41964,382],[42295,259]
]
function heightAt(p){
  let l=0,h=island.length-1
  while(h-l>1){
    const mid=(h+l)>>1
    if(island[mid][0]>p)h=mid
    else l=mid
  }
  return mix(island[l][1],island[h][1],smooth(island[l][0],island[h][0],p))
}
export class Route {
  constructor(mode='voyage',seed=0){this.mode=mode;this.seed=seed;this.offset=seed*2417.37;this.length=LENGTH}
  phase(s){
    return this.mode==='voyage'?mod(s,LENGTH):({coast:0,surf:11800,sky:18000,trail:26600})[this.mode]
  }
  x(s){
    const p=this.phase(s),u=s+this.offset
    const coast=54*sin(u*.0078-1)+22.5*sin(.0198*u+1.71)+9.57*sin(.043*u-.19)+3.9*sin(.069*u+1.01)
      +31*(noise(.0061*u)-.5)+13*(noise(.013*u+9)-.5)
    if(p<10015||p>25450)return coast
    // A long sweep along the reef leaves room for a breaking curl to pass.
    const sea=17*sin(u*.0047)+5.7*sin(u*.0121-1.08)+2.5*sin(.026*u)
    const sky=34*sin(u*.0094+.4)+12*sin(u*.0173)+8*sin(.022*u+2.32)
    const ocean=mix(sea,sky,smooth(16400,17570,p))
    return mix(coast,ocean,smooth(10015,10790,p)*(1-smooth(24170,25450,p)))
  }
  y(s){
    const u=s+this.offset,p=this.phase(s)
    const air=310+59*sin(u*.00715)+28*sin(u*.01188)+11*cos(u*.0275)+27*(noise(u*.0038)-.5)
    const ridge=263+56*sin(.0063*u)+37*sin(u*.0121+.42)+16*cos(u*.028)+3.4*sin(.061*u)
      +1.28*sin(.126*u)+5.3*(noise(u*.028)-.5)
    if(this.mode==='sky')return air
    if(this.mode==='trail')return ridge
    if(this.mode==='surf')return .18
    if(this.mode==='coast'||p<10840||p>=31700){
      let at=p
      if(this.mode==='coast'){
        at=mod(s,LENGTH)
        if(at>10600&&at<32300){
          const inland=133+62*sin(.0024*u-.4)+39*sin(u*.0043)+11*cos(.012*u)
          const band=smooth(10600,11400,at)*(1-smooth(31300,32300,at))
          if(band===1)return inland
          const detour=heightAt(at)
          const bumps=(4.4*sin(u*.0215+.52)+1.32*cos(.049*u)+.37*sin(.081*u)+10.8*sin(u*.0088)+38*(noise(u*.0027)-.5))
            *smooth(2.5,64,detour)
          return mix(max(2.18,detour+bumps),inland,band)
        }
      }
      const h=heightAt(at)
      const roll=(4.4*sin(u*.0215+.52)+1.32*cos(.049*u)+.37*sin(.081*u)+10.8*sin(u*.0088)+38*(noise(u*.0027)-.5))
        *smooth(2.5,64,h)
      const islandY=max(.18,h+roll)
      return p>=31700&&this.mode==='voyage'?mix(ridge,islandY,smooth(31700,32300,p)):islandY
    }
    if(p<16734)return .18
    const rise=smooth(16734,17257,p)
    return mix(mix(.18,air,rise),ridge,smooth(24300,24600,p))
  }
  sample(s,full=true){
    const p=this.phase(s)
    const surf=smooth(10755,10827,p)*(1-smooth(16737,16837,p))
    const air=smooth(16729,16830,p)*(1-smooth(24529,24615,p))
    const trail=smooth(24470,24590,p)*(1-smooth(32100,32388,p))
    const seaReach=smooth(10350,10840,p)*(1-smooth(31700,32400,p))
    const width=mix(3.07+.186*sin(s*.0065),1.606+.23*sin(s*.014),trail)
    const ch=p>=32300?4:+(p>=10800)+ +(p>=16800)+ +(p>=24600)
    const x=this.x(s),y=this.y(s)
    const result={s,p,x,y,ch,surf,air,trail,seaReach,width,paved:this.mode==='coast',fastCoast:ch===0||ch===4,water:clamp(surf+air)}
    if(full){
      const dx=(this.x(s+1)-this.x(s-1))*.5,dy=(this.y(s+1)-this.y(s-1))*.5
      const curvature=(this.x(s-3)+this.x(s+3)-2*x)/(9*(1+dx*dx)**1.5)
      Object.assign(result,{dx,dy,curvature,yaw:-Math.atan(dx),pitch:Math.atan(dy/Math.hypot(dx,1)),
        bank:clamp(-curvature*4.9,-.159,.159),metric:Math.hypot(dx,dy,1)})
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

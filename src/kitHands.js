import {Kit,fingerFinish,glovePanels,SOFT,MESH,HIDE,HOOD,METAL,SEAM,PRINT} from './barKit.js'
import {V} from './models.js'
import {PI,sin,cos,smooth,abs,mix} from './route.js'

// The origin is on the grip axis. Right-hand millimetre coordinates are
// mirrored as a complete assembly, including the lever's moving pivot.
export const pivot=[-101,-7,-42]
export const cuff=[11,26,69]
const leather=0x23272a,ink=0x11161b,dorsal=0x323e48,shell=0x30363d
const joint=0x1d252b,edge=0x525961,thread=0x849093,light=0xe1ece8,signal=0xe1532c

// A curved blade sits inboard of the first knuckle. Its travel plane tilts
// toward the fork. The finger is posed against this curve, not a fixed grip.
function blade(d,pressure){
  const a=.297*pressure
  const bow=-14.8*sin(Math.min(1,d/85)*PI)+6.1*smooth(64,77,d)
  const inward=d*sin(a)+bow*cos(a)
  return [pivot[0]+d*cos(a)-bow*sin(a),
    pivot[1]+.378*inward-3.2*smooth(0,42,d),pivot[2]+.926*inward]
}

function hem(kit,at,v,r=.64,col=ink,kind=HIDE,n=12){
  const points=Array.from({length:n+1},(_,i)=>at(i/n,v).toArray())
  kit.tube(points,r,col,kind,n,5)
}

function palm(kit){
  // Heel of the hand, metacarpal arch and the smaller, receding ulnar
  // knuckles. Width and thickness vary independently along the web.
  const back=kit.loft([
    [106,25,23,28,29],[103,24,24,39,37,-.023],[99,23,24,41,38,-.037],
    [94,21,24,41,37,-.056],[86,18,25,40,36,-.064],[79,15,25,39,34,-.073],
    [71,12,26,37,32,-.082],[67,11,26,36,31,-.107],[62,10,26,36,30,-.114],
    [55,8,25,38,28,-.118],[47,6,25,40,27,-.12,2],[38,4,24,42,27,-.121,3],
    [29,3,24,44,26,-.129,5],[21,2,25,45,25,-.142,6],[13,1,27,45,23,-.147,7],
    [6,0,29,44,21,-.162,8],[-1,-1,31,43,18,-.164,9],
    [-8,-2,31,42,15.5,-.165,10],[-13,-3,30,40,13,-.158,10],
    [-17,-5,29,35,9,-.141,9],[-19,-6,28,24,5,-.13,6],[-21,-7,27,.5,.5]
  ],leather,HIDE,40,{tone:(i,v)=>.46+.54*smooth(.074,.441,.5-abs(v-.5))})
  if(kit.low)return glovePanels(kit,back)
  const insert=kit.panel(back,7.26,16.1,u=>.331-.021*sin(u*PI),
    u=>.692+.023*sin(u*PI)-.017*u,1.1,dorsal,MESH,22,19)
  const base=kit.panel(back,8.4,16.76,t=>.213+.016*t,t=>.317-.017*sin(PI*t),.99,shell,HIDE,15,8)
  hem(kit,base,1,.834,ink)
  for(const s of [0,1]){
    hem(kit,insert,s,.966,ink)
    hem(kit,insert,s?.976:.024,.457,thread,SEAM)
  }
  // Raised, jointed rubber bumpers with recessed gaps over each knuckle.
  for(let i=0;i<4;i++){
    const center=[.372,.465,.543,.638][i],width=[.051,.036,.034,.047][i]
    const from=12.38+.54*abs(i-1.44),end=17.46-i*.271
    const left=t=>center-width*(.67+.31*sin(PI*t))-.013*t
    const right=t=>center+width*(.67+.31*sin(PI*t))-.012*t
    const pad=kit.panel(back,from,end,left,right,2.6,joint,HOOD,13,8)
    hem(kit,pad,0,.76,ink);hem(kit,pad,1,.76,ink)
    for(let j=0;j<3;j++){
      const start=from+.55+.87*j
      const x=center-.003*j
      kit.panel(back,start,start+.294,x-.69*width,x+.55*width,3.23,j===1?0x3e464e:shell,SOFT,2,4)
    }
  }
  // A curved reflective welt separates the protector from the textile.
  const welt=Array.from({length:19},(_,i)=>{
    const t=i/18
    return back(11.97+.76*cos(PI*t),.35+.302*t).add(V(0,1.27,0)).toArray()
  })
  kit.tube(welt,.864,ink,SOFT,18,6)
  kit.tube(welt.map(([x,y,z])=>[x,y+.56,z+1.7]),.517,edge,SEAM,18,5)
  for(let i=0;i<3;i++){
    const x=.459+.031*i
    kit.panel(back,8.43,11.22,t=>x+.029*t,t=>x+.017+.029*t,1.76,i===2?signal:light,PRINT,7,4)
  }
  const cuffBand=kit.panel(back,2.22,6.63,.113,.829,1.4,ink,HOOD,12,22)
  for(const s of [0,1])hem(kit,cuffBand,s,.865,ink)
  // A stitched fastening tab, tucked under the waterproof jacket cuff.
  const patch=kit.panel(back,3.14,6.42,t=>.299+.018*t,t=>.651-.015*t,2.72,shell,HIDE,8,20)
  for(const s of [0,1])hem(kit,patch,s,.947,ink)
  // A reflective edge on the tab remains readable from either side.
  kit.panel(back,5.41,5.89,.336,.619,3.11,thread,SEAM,2,12)
  kit.panel(back,3.77,5.92,.666,.689,2.48,signal,PRINT,6,4)
  for(let i=0;i<4;i++){
    const x=.24+i*.015
    kit.panel(back,3.62,5.46,x,x+.006,1.842,edge,HIDE,4,2)
  }
}

function fingers(kit,p,release){
  // Anchor each initial tangent so the transported rings keep their phase
  // between the resting and fully flexed meshes.
  const [ix,iy,iz]=blade(59,p)
  const fingers=[
    [[-11,22,52],[-22,18,44],[-32,10,33],[-39,.8,22],[-43,-12,13],
      [-44,-21,4],[-42,-25,-6],[-39,-23,-15],[-36,-19,-22]],
    [[-23,31,9],[-29,34.3,-4],[-34,31+5.3*p,-19+4*p],
      [-39,25+7.4*p,-36+6*p],[-41,15+8.7*p,-51+9*p],[ix+1,iy+18,iz-9],
      [ix,iy+4,iz-14],[ix,iy-6,iz-13],[ix-1,iy-13,iz-7],[ix-1,iy-14,iz+1]],
    [[-9,29,8],[-10,32,-7],[-11,26,-19],[-11,16,-26],
      [-11,2,-29],[-11,-11,-26],[-11,-20,-18],[-12,-26,-8],[-12,-26,5]],
    [[11,27,10],[11,30,-3],[11,25,-16],[11,16,-24],[11,3,-28],
      [10,-11,-26],[10,-21,-18],[10,-26,-7],[10,-25,4]],
    [[30,23,15],[31,26,2],[32,24,-10],[32,17,-21],[31,6,-26],
      [30,-6,-26],[29,-18,-19],[29,-23,-11],[29,-25,-3]]
  ]
  for(let i=0;i<5;i++){
    const path=fingers[i],r=[15.02,11.83,11.63,10.69,9.81][i]
    const size=t=>{
      const fold=1.+.063*sin(6*PI*t+.43)-.031*cos(11*PI*t+.12)
      const taper=1.+.167*(1.-smooth(.14,.48,t))-.129*t
      return r*fold*taper*Math.sqrt(1.-smooth(.877,1.001,t)**2)
    }
    if(release)for(let j=0;j<path.length;j++){
      const t=j/(path.length-1),pose=smooth(.09,.69,t)
      const [x,y,z]=path[j]
      const target=i===0?[-26-54*t,14-14*t,47-78*t]:
        [(i-2.4)*(21+12*t),26+8*sin(PI*t)-14*t,7-([0,88,104,97,84][i])*t]
      path[j]=[mix(x,target[0],pose),mix(y,target[1],pose),mix(z,target[2],pose)]
    }
    const at=kit.tube(path,size,i===1?shell:joint,HIDE,32,14,.949,fingerFinish)
    if(kit.low)continue
    const inner=V(-.701,.86,-.79)
    const top=V(.49,.94,-.93)
    const edge=Array.from({length:20},(_,j)=>at(j+4,inner))
    kit.tube(edge,.824,ink,SOFT,20,6)
    if(i<3){
      kit.tube(Array.from({length:17},(_,j)=>at(j+6,top)),.56,thread,SEAM,17,5)
    }
    // The index is left free of a rigid knuckle cap so it can sweep
    // through the full stroke. Flexible ribs protect the top of the hinge.
    if(i===1)for(const j of [8,10,12,17,19]){
      const row=Array.from({length:10},(_,k)=>at(j,V(k*.29-1.26,1,-.94)))
      kit.tube(row,j<15?.927:.707,j===8?thread:ink,SOFT,9,5)
    }
  }
}

function glove(low,p=0,release=false){
  const kit=new Kit(low)
  palm(kit)
  if(p){
    for(let i=0;i<kit.finish.length;i++){
      const j=i*3
      const s=(1-smooth(-.033,.011,kit.p[j]))*(1-smooth(-.007,.042,kit.p[j+2]))*smooth(.017,.041,kit.p[j+1])
      kit.p[j+1]+=.00321*s;kit.p[j+2]+=.00131*s
    }
  }
  fingers(kit,p,release)
  const shadow=[[-43,-14,12,13],[-32,3,21,16],[-21,25,22,21],
    [-42,15,-55,11],[-34,33,-18,12],[-11,11,-26,11],[10,19,-22,11],[32,11,-23,10],
    [-8,28,3,15],[13,28,4,15],[33,24,4,12],[11,24,71,32]]
  for(let x=-54;x<=54;x+=16)shadow.push([x,0,0,16])
  return kit.geometry(shadow)
}
function lever(low,p){
  const kit=new Kit(low)
  const chain=(distances,offset=0)=>distances.map(d=>{
    const a=blade(d,p);a[1]+=offset;return a
  })
  kit.tube(chain([-3,0,8,21,35,51,64,69,73,76,78]),
    t=>(5.97+4.96*(1.-smooth(.063,.317,t))+.8*sin(PI*t)+1.94*smooth(.83,.956,t))*
    (1.-smooth(.967,1.001,t)),shell,METAL,31,14,.818)
  if(!low){
    kit.tube(chain([8,22,39,55,69,75],5.76),1.297,0xa6b0b6,METAL,21,7)
    kit.tube(chain([9,17,25],7.4),1.528,signal,PRINT,9,6)
    kit.tube(chain([43,63,69,74],4.39),1.174,ink,HOOD,9,6)
  }
  return kit.geometry([pivot.concat(11),blade(59,p).concat(12)])
}

function flex(geo,...poses){
  for(const key of ['position','normal'])geo.morphAttributes[key]=poses.map(item=>item.getAttribute(key))
  return geo
}
const library=[]
export function handSet(low){
  return library[+low]??={
    glove:low?flex(glove(true),glove(true,1),glove(true,0,true)):flex(glove(false),glove(false,1)),
    blade:flex(lever(low,0),lever(low,1))
  }
}

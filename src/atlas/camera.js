import {Vector3} from 'three'
import {sin,cos,smooth,mix,clamp} from '../route.js'
import {point} from '../descent.js'

// Sightlines are station based. Stop pedalling and the tracking camera
// settles at that spot. The bar and chase cameras do not use these rails.
// [centre, half-span, yaw in degrees, range, lens height, vertical FOV, look height]
export const views={
  nyc:[
    [462,292,-19,5.36,1.76,46,1.24],
    [800,109,-27,4.21,1.51,48,1.26],
    [1150,126,-47,3.51,1.43,51,1.277],
    [1418,140,-44,3.47,1.31,51,1.37],
    [1775,193,-33,4.21,1.64,47,1.45],
    [2056,114,-58,3.14,1.342,55,1.312],
    [2225,131,-34,4.12,1.06,48,1.362],
    [2355,91,-25,4.81,1.124,48,1.461],
    [2741,186,12,6.4,2.16,43,1.1],
    [2982,81,-29,4.68,1.19,49,1.51],
    [3478,178,23,5.47,1.62,43,1.06],
    [3994,156,-13,5.8,1.21,41,1.279],
    [4538,219,14,6.21,1.267,52,1.624],
    [4855,152,26,3.72,1.26,47,1.18],
    [5156,181,18,5.19,1.61,46,1.26],
    [5540,181,0,10.4,3.61,37,1.47],
    [5848,123,-12,6.73,1.36,42,1.31]
  ],
  seoul:[
    [257,205,-34,4.19,1.35,46,1.323],
    [692,146,4,9.65,3.253,41,1.73],
    [912,147,29,4.256,1.39,51,1.192],
    [1163,156,-51,3.11,1.09,56,1.214],
    [1398,116,32,4.04,1.21,51,1.29],
    [1642,129,-27,5.06,1.22,48,1.25],
    [2140,276,-23,5.596,1.478,44,1.5],
    [2580,205,-12,10.21,3.89,39,1.672],
    [3098,174,-16,8.13,3.27,39,1.664],
    [3490,221,-29,4.538,1.241,46,1.262],
    [3903,203,12,8.,4.46,39,1.46],
    [4347,291,-26,4.77,1.551,44,1.33],
    [4807,173,-16,7.32,2.75,36,1.649],
    [5351,221,-21,6.18,1.26,44,1.56],
    [5814,241,-47,3.45,1.44,52,1.278],
    [6219,182,-55,3.29,1.248,53,1.196],
    [6721,244,-46,3.45,1.273,48,1.304],
    [7113,165,-22,6.42,1.783,44,1.336],
    [7355,124,-57,3.11,1.22,56,1.198],
    [7775,137,-43,3.647,1.29,52,1.318],
    [8126,179,-43,3.451,1.33,52,1.284],
    [8445,151,-28,5.49,2.307,46,1.74]
  ],
  tokyo:[
    [62,85,32,4.1,1.214,47,1.449],
    [369,167,16,5.81,1.35,45,1.65],
    [688,113,32,4.6,1.34,46,1.32],
    [973,151,36,4.224,1.343,43,1.423],
    [1358,123,44,3.657,1.134,54,1.426],
    [1542,90,34,4.27,1.14,46,1.452],
    [1839,137,47,3.35,1.158,52,1.488],
    [2110,161,39,4.006,1.197,53,1.56],
    [2410,104,12,5.431,1.293,47,1.64],
    [2667,165,4,7.94,1.428,38,1.56],
    [2891,107,28,4.59,1.45,48,1.27],
    [3252,137,-18,5.961,1.239,43,1.407],
    [3530,149,14,7.51,3.241,33,1.319],
    [3890,234,34,4.49,1.47,46,1.193]
  ],
  zion:[
    [381,292,15,9.191,2.91,47,2.13],
    [814,247,3,15.57,6.58,49,4.826],
    [1248,208,-34,5.23,1.081,51,1.591],
    [2110,393,3,12.82,4.22,49,3.83],
    [2612,219,0,8.31,1.67,49,2.151],
    [3302,357,-10,11.7,3.751,44,2.381],
    [4322,496,4,14.22,7.26,42,4.462],
    [5098,300,19,6.61,1.091,44,1.961],
    [5942,385,9,11.21,4.618,53,4.34],
    [6750,439,15,6.714,1.283,42,1.63],
    [7330,257,0,13.802,5.15,44,3.163],
    [8030,375,20,6.81,1.327,41,1.843],
    [9170,506,6,12.292,3.78,44,3.416]
  ],
  yosemite:[
    [684,316,5,10.64,2.461,41,1.83],
    [1760,336,-21,6.265,1.486,46,1.74],
    [2728,401,17,6.713,1.168,48,1.782],
    [3430,358,4,11.957,3.53,42,2.834],
    [4638,480,-17,6.43,1.286,53,2.259],
    [5416,352,-4,17.04,6.373,45,5.411],
    [6828,495,22,6.233,1.304,48,1.631],
    [7664,394,7,9.182,1.947,49,2.363],
    [9230,401,-16,7.05,1.51,43,1.782],
    [10521,460,4,9.723,2.603,44,2.2],
    [12440,321,15,7.294,1.316,51,2.183],
    [13874,391,-7,10.24,1.341,42,2.311],
    [15539,581,0,10.891,1.924,39,2.568],
    [16860,761,17,6.516,1.384,53,2.14],
    [18740,451,-7,10.82,2.321,45,2.328],
    [19640,405,18,6.74,1.346,45,1.785]
  ]
}
const turning=new WeakMap()
function pressure(route,s){
  let tab=turning.get(route)
  if(!tab){
    const length=route.length
    tab=new Float32Array(length+1)
    for(let i=0;i<=length;i++){
      const intensity=smooth(.028,.089,Math.abs(route.bends[i]))
      if(!intensity)continue
      for(let j=-28;j<=36;j++){
        const k=route.loop?route.station(i+j):clamp(i+j,0,length)
        tab[k]=Math.max(tab[k],intensity*(1.-smooth(4,32,Math.abs(j-4))))
      }
    }
    if(route.loop)tab[length]=tab[0]
    turning.set(route,tab)
  }
  const i=Math.min(route.length-1,Math.floor(s))
  return mix(tab[i],tab[i+1],s-i)
}
const target=new Vector3(),tangent=new Vector3()
export function director(cam,ride,clock,menu,reduced){
  const {route,r,lane}=ride
  const s=r.p
  const phase=route.loop?Math.PI*2*11*s/route.length:s*.0198
  const sway=reduced?0:sin(phase)
  const motion=reduced?0:sin(clock*.429)
  let yaw=11*sway,range=route.park?6.56:5.09,height=1.493,fov=47,aim=route.park?1.643:1.19
  for(const [centre,extent,a,b,c,d,e] of views[route.mode]){
    const blend=1-smooth(.244,1,Math.abs(centre-s)/extent)
    if(!blend)continue
    yaw=mix(yaw,a,blend);range=mix(range,b,blend)
    height=mix(height,c,blend);fov=mix(fov,d,blend)
    aim=mix(aim,e,blend)
  }
  const tight=pressure(route,s)
  yaw*=1-.89*tight
  height=mix(height,2.88,tight)
  aim=mix(aim,.72,tight)
  range=mix(range,5.51,tight)
  fov=mix(fov,52,tight)
  const heading=yaw*Math.PI/180+.028*motion
  const sideLimit=route.park?3.112:r.width-.182
  const side=mix(clamp(lane-range*sin(heading),-sideLimit,sideLimit),0,tight)
  const distance=Math.max(range*cos(heading),Math.sqrt(Math.max(0,range*range-(side-lane)**2)))
  const back=route.sample(s-distance,true,true)
  cam.position.fromArray(point(back,side,height+.046*motion))
  if(!route.loop&&s<distance){
    tangent.set(back.dx,back.dy,-back.dn)
    cam.position.addScaledVector(tangent,s-distance)
  }
  const separation=Math.hypot(cam.position.x-r.x-lane*r.dn,cam.position.z-r.z-lane*r.dx)
  const usable=.335*Math.max(1.65,Math.min(range,separation))*Math.tan(fov*Math.PI/360)*2
  target.fromArray(point(r,lane,Math.min(aim,usable)))
  cam.lookAt(target)
  if(tight>.001){
    const x=route.axis(s+10,0)-route.axis(s-16,0)
    const n=route.axis(s+10,1)-route.axis(s-16,1)
    const dx=target.x-cam.position.x,dn=cam.position.z-target.z
    const delta=Math.atan2(x*dn-n*dx,x*dx+n*dn)
    cam.rotateY(-tight*.371*Math.tanh(2.014*delta))
  }
  const rotate=menu?.172:-.214*sin(heading*1.768)
  cam.rotateY(rotate)
  cam.rotateZ(.063*ride.lean)
  cam.fov=fov+(cam.aspect<1?10:0)
  if(cam.aspect<.94)cam.rotateY(-rotate*.733)
}

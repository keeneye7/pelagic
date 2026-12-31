// SPDX-License-Identifier: MIT
import {Vector3} from 'three'
import {clamp,mix,smooth} from './route.js'
import {swellAt} from './surfFlow.js'

// The same centre stations are used for reflected city noise, shelter
// from rain, and lens clearance. Distances are in route metres.
export const cityBridges={
  tokyo:[187,778,1194,1677,1929,2219,2539,3006,4194],
  nyc:[2702,3172],
  seoul:[2872,4992,5512,6412,7636]
}
const galleries=new WeakMap()
function alpineRoofs(route){
  if(galleries.has(route))return galleries.get(route)
  const runs=[],a=route.roadside
  for(let i=0;i<a.length;i++)if(a[i]){
    const start=i
    while(i<a.length&&a[i])i++
    runs.push([start,i])
  }
  galleries.set(route,runs)
  return runs
}

// Smoothly fold the boom in *before* the camera enters a roof, keep
// trailing until its rear clears, and derive rain from a shorter envelope.
export function roofOpening(route,s,speed,crossings=[],lens=false){
  let open=1
  const reach=21+clamp(speed,0,23)*1.42
  function span(a,b){
    if(a-s>reach+12||s-b>reach+18)return
    const lift=lens?Math.max(smooth(8,reach+10,a-s),smooth(17,reach+18,s-b)):
      Math.max(smooth(-2,3,a-s),smooth(-2,3,s-b))
    open=Math.min(open,lift)
  }
  if(route.korea){
    for(const [kind,a,b] of route.spans??[])if(kind==='tunnel')span(a,b)
    for(const {start,finish} of crossings)span(start,finish)
  }else if(route.atlas){
    if(route.mode==='seoul')span(808,1711)
    const width=route.mode==='nyc'?22:12
    for(const x of cityBridges[route.mode]??[])span(x-width,x+width)
  }else if(route.roadside?.length){
    for(const [a,b] of alpineRoofs(route))span(a,b)
  }
  return open
}

// A breaking wave can put an opaque roof between the board and a bird
// view. Follow the folding face down into the barrel, then rise over the
// next shoulder. Sample in station/time space so the same shot works after
// a seek or pause without a camera-history warmup. No edits to the water.
export function surfOpening(ride,clock){
  const amount=ride.r.surf
  if(!(amount>.5))return 1
  const speed=clamp(ride.speed,0,30),lane=clamp(ride.lane??0,-3,3)
  const threshold=2.95-.093*lane
  let cover=0
  // Quantize prediction instants, never the boom angle. The rider moves
  // between these instants at render frequency. A fourth-power average
  // emphasizes sustained folds and ignores short low ripples.
  const phase=clock-Math.round(clock*10)*.1
  for(let i=0;i<=19;i++){
    // Six full samples are enough to lower the lens completely.
    if(cover>=6)return 0
    for(let j=i?-1:1;j<=1;j+=2){
      const dt=j*i*.1-phase
      const weight=1-smooth(.29,1.89,Math.abs(dt))
      const s=ride.s+speed*dt,t=clock+dt
      const span=Math.max(swellAt(s,t,amount).span,swellAt(s-5,t,amount).span)
      const strength=weight*smooth(threshold-.65,threshold,span)
      cover+=strength**4
    }
  }
  return 1-smooth(.06,1,Math.sqrt(Math.sqrt(cover/6)))
}

const target=new Vector3()
// Solve in the same local frame as the bicycle. Z can rebase every
// 72 m, so only take differences of bearings from the source centreline.
// No temporal filter accumulates a lag after a stop, teleport or rewind.
export function aerialCamera(camera,ride,rider,bird,reduced,free=null,follow=0){
  const {route,r,s,speed,lane}=ride
  const portrait=clamp((1.2-camera.aspect)*1.16)
  const rush=reduced?0:smooth(1,21,speed)
  const room=free??roofOpening(route,r.p??s,speed,[],true)
  const baseX=r.dx??-Math.sin(r.yaw),baseN=r.dn??1
  const radius=bird?8:5
  const station=route.alpine&&!route.loop?r.p??s:s
  const back=route.sample(station-radius,true,true)
  const ahead=route.sample(station+radius,true,true)
  const turn=clamp((r.curvature||0)*11,-1,1)
  // A broad chord dampens one-metre survey noise. Do not let its
  // azimuth reverse at a switchback or through an open route end.
  const dx=(ahead.x-back.x),dn=Number.isFinite(ahead.z-back.z)?back.z-ahead.z:radius*2
  const heading=Math.atan2(baseX,baseN)
  const delta=clamp(Math.atan2(baseN*dx-baseX*dn,baseX*dx+baseN*dn),-.43,.43)
  const angle=heading+room*(bird?.83:.61)*delta
  const x=Math.sin(angle),n=Math.cos(angle)
  const slope=clamp(r.dy??0,-.52,.52)
  // The slight trailing offset keeps lookAt away from its zenith
  // singularity, including in bird view at a complete stop.
  // Approach along the smoothed boom axis as the lens lowers. Merely
  // reducing altitude flattens the view and loses near-ground motion.
  const close=bird||reduced?0:follow
  const retreat=mix(3.68+.62*portrait,bird?1.12:8.85+1.54*rush+portrait-1.93*close,room)
  const lift=mix(2.14,bird?18.6+3.7*rush:5.61+1.32*rush+1.9*Math.abs(turn)-.81*close,room)
  const look=mix(1.63,bird?1.68:2.56+1.47*rush,room)
  const edge=clamp((r.width??3.2)-(lane??0),.12,2.35)
  const side=bird?0:room*Math.min(edge,1.51-.64*turn)*(1-.36*portrait)
  const height=lift-slope*retreat
  camera.position.set(rider.x-x*retreat+n*side,rider.y+height,rider.z+n*retreat+x*side)
  target.set(rider.x+x*look,rider.y+mix(.93,bird?.56:.83,room)+slope*look,rider.z-n*look)
  camera.lookAt(target)
  camera.fov=mix(56,bird?48:46.3+2.65*rush+2.36*close,room)+portrait*8
  return target
}

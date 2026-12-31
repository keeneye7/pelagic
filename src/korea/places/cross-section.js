// SPDX-License-Identifier: MIT
// Authored by eye against the southbound public POV references listed in
// docs/korea/cross-pov.ko.md. Numbers are *local game metres*, not video
// times. Survey spans take precedence over the estimates between anchors.
// Existing road vertices carry the finish. No meshes on top of the tarmac.
function finish(width,centre,colour,detail=0){
  return Object.freeze({width,centre,colour,detail})
}
// 0..255 for a broad road through to a narrow painted path and an absent
// through to a solid centre line. Signed colour blends limestone and oxide.
// Detail distinguishes board joints, a blue guide and a vermilion shoulder.
const square=finish(0,0,-.35,2)
const brick=finish(224,128,.81)
const red=finish(188,238,.94)
const trail=finish(236,195,-.23)
const bank=finish(198,239,-.56)
const greenway=finish(144,255,-.08)
const tarmac=finish(0,255,0)
const stripe=finish(5,255,.01,-1)
const berm=finish(0,255,.04,-2)
const timber=finish(219,74,.18,1)
const bore=finish(154,255,0)
const crossing=finish(127,183,-.26)
const towpath=finish(229,95,.37)
const boards=finish(202,58,.48,1)

// Changes along open ground. Do not override the independently surveyed
// Seoul south bank, whose paint, drains and crossings already have a map.
const surfaces={
  1:[[0,square],[9,brick],[2410,greenway],[3620,red],[9510,greenway],
     [12140,brick],[14920,bank],[18230,red],[19460,trail]],
  2:[[0,greenway],[3680,trail],[8800,greenway],[10900,trail]],
  4:[[0,greenway],[2340,trail],[8100,bank],[13680,greenway],[15760,brick]],
  5:[[0,trail],[1250,greenway],[3700,trail],[5600,red]],
  6:[[0,trail],[1840,brick],[2410,trail],[5160,greenway],[6150,trail],[13300,brick],[14300,trail]],
  7:[[0,trail],[1230,towpath],[4530,trail],[13200,brick]],
  8:[[0,trail],[3580,brick],[4460,trail],[9600,brick],[11790,red]],
  9:[[0,brick],[720,trail],[4160,red],[5580,greenway],[6880,red],[8990,brick]],
  10:[[0,trail],[5950,bank],[9700,tarmac],[12780,towpath],[15400,greenway],[18830,brick],[21820,tarmac],[24000,trail],[26800,tarmac]],
  11:[[0,tarmac],[3760,bank],[6500,trail],[14100,brick],[16040,tarmac],[19700,bank],[22640,tarmac],[23650,trail]],
  12:[[0,greenway],[3060,towpath],[4800,trail],[8570,tarmac],[14060,red],[16200,tarmac],[22000,greenway],[23100,tarmac],[26900,brick]],
  13:[[0,tarmac],[4200,stripe],[9770,tarmac],[12280,stripe],[17564,tarmac]],
  14:[[0,tarmac],[73,berm],[4740,tarmac],[12900,greenway],[17570,stripe]],
  15:[[0,brick],[3380,bank],[8770,towpath],[16310,bank],[21400,trail],[23920,towpath]],
  16:[[0,towpath],[3470,trail],[5510,stripe],[9110,greenway]],
  17:[[0,trail],[860,bank],[6070,trail],[8450,red],[9810,tarmac],[11630,bank],[14980,greenway]],
  18:[[0,trail],[5300,bank],[8300,trail],[9270,red],[9480,trail],[13220,greenway]],
  19:[[0,greenway],[5050,trail],[14700,tarmac],[15900,greenway],[21540,brick],[23800,greenway]],
  20:[[0,trail],[5210,greenway],[11450,towpath],[15700,trail],[23130,brick]],
  21:[[0,tarmac],[930,towpath],[2890,red],[5210,bank],[8980,trail],[12700,bank],[18500,trail]],
  22:[[0,berm],[3210,towpath],[8450,bank],[10720,red],[11860,tarmac],[13130,bank],[19570,trail],[29150,greenway]],
  23:[[0,trail],[4300,bank],[7420,berm],[11000,timber],[13900,tarmac],[16600,bank],[22900,tarmac],[24220,berm]],
  24:[[0,greenway],[2680,tarmac],[5930,berm],[8730,tarmac],[15170,trail],[19570,brick],[22800,tarmac]],
  25:[[0,tarmac],[738,brick],[5320,berm],[9580,red],[12400,greenway],[16420,bank]],
  26:[[0,greenway],[5310,bank],[10810,trail],[15800,towpath],[19790,bank],[23320,trail],[28000,timber]],
  27:[[0,trail],[3910,brick],[5400,greenway],[12110,brick],[22150,red],[27250,brick],[27985,square]]
}

// A physical structure gets its surveyed end points. Select by the
// containing map span rather than stretching a video to fill the stage.
export function crossingFinish(n,length){
  if(n===6&&length>550||n===11&&length>1250||n===21&&length>740&&length<805||
      n===26&&length>830)return timber
  if(n===1&&length>200||n===8&&length>930||n===16&&length>500||n===27&&length>660)return red
  if(n===4&&length>700)return boards
  if(n===24||n===25||n===19&&length>580||n===21&&length>810)return tarmac
  return crossing
}
export function crossFinish(ctx,s,bridge,tunnel){
  if(ctx.region!=='cross')return null
  const n=ctx.doc.info.n
  const list=surfaces[n]
  if(!list)return null
  if(tunnel)return n===22?red:bore
  if(bridge){
    const span=ctx.spans.find(([type,a,b])=>type==='bridge'&&s>=a&&s<=b)
    if(span)return crossingFinish(n,span[2]-span[1])
  }
  for(let k=list.length-1;k>0;k--)if(s>=list[k][0])return list[k][1]
  return list[0][1]
}

// Visual arches are open to the weather. Lower high cameras only, without
// creating fake map tunnels, changing elevation or affecting resistance.
const araArches=[[381,461],[575,651]]
const railTruss=[[4180,4360]]
const weirArches=[[25932,26016]]
const empty=[]
export function overheads(route){
  if(route.info?.group!=='cross')return empty
  switch(route.info.n){
    case 1:return araArches
    case 6:return railTruss
    case 20:return weirArches
    default:return empty
  }
}

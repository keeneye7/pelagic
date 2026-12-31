// SPDX-License-Identifier: MIT
import {clamp,mix} from '../../route.js'

const width=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])

// Distinguish two heights on the *same* curling way. A single OSM layer
// would put the return leg inside the through deck. Across the near bank
// the side lanes join the main deck; after the loop they pass underneath.
const eastLoop=59079485, westLoop=359930727, riverLoop=59079474
const seongsuWays=new Set([eastLoop,westLoop,riverLoop,59079435,967697614])
function levelAtSeongsu(way,main,r,x,z,s,height){
  const along=(x-r.x)*r.dx-(z-r.z)*r.dn
  const lane=(x-r.x)*r.dn+(z-r.z)*r.dx
  if(way===riverLoop){
    const descent=clamp((along+31)*.0165,0,1.414)*clamp((251-along)/84)
    return height-descent
  }
  if(way===eastLoop&&s>288){
    // A little over four metres of ascent from the exercise area to the
    // second crossing. Do not raise the terminal approach off the ground.
    return Math.min(height,r.y+clamp(8.212+.073*along,7.683,12.898))
  }
  if(way===eastLoop||way===westLoop){
    const merge=clamp((29-Math.abs(along))/10)*clamp((82-Math.abs(lane))/46)
    return mix(height,main.top-.287,merge)
  }
  return height
}

// A support which clears the cycle route can still pierce the lower ramp.
// Use the projected steel width plus the shaft radius, not a node index.
function overLowerLoop([x,n],lower){
  if(!lower)return false
  for(let i=1;i<lower.axis.length;i++){
    const [a,b]=lower.axis[i-1],[u,v]=lower.axis[i],dx=u-a,dn=v-b
    const f=clamp(((x-a)*dx+(n-b)*dn)/(dx*dx+dn*dn||1))
    if(Math.hypot(x-a-f*dx,n-b-f*dn)<lower.width*.5+1.65)return true
  }
  return false
}

// Only vertical geometry is inferred. Every path point is on the mapped
// deck or an immediately connected way. The two render directions share
// the same hinge, even when a connection reverses OSM's point order.
function stitch(row){
  const [head,tail]=[0,-1].map(side=>row.approaches?.find(a=>a.end===side))
  const before=head?head.axis.slice(1).reverse():[]
  const after=tail?tail.axis.slice(1):[]
  const axis=[...before,...row.axis,...after]
  const distances=[0]
  for(let j=1;j<axis.length;j++)distances.push(distances.at(-1)+width(axis[j-1],axis[j]))
  return {head,tail,axis,distances}
}

export function deckLevels(ctx,decks){
  const known=new Map()
  for(const item of ctx.primary){
    const crossing=ctx.special.corridor.passages.find(p=>p.name===item.item.name)
    for(const id of [...(item.item.ways??[]),...(crossing?.wayIds??[])])known.set(id,item.top-.292)
  }
  for(const row of decks){
    const {kind,layer,s}=row
    const extra=(kind==='footbridge'?6.941:kind==='rail'?8.274:8.92)+(layer-1)*3.89
    const track=row.crossings??[s]
    const base=Math.max(...track.map(t=>ctx.route.sample(t,true).y))+extra
    for(const id of row.wayIds)known.set(id,base)
    for(const approach of row.approaches??[])for(const id of approach.wayIds){
      if(approach.kind!=='ground')known.set(id,base)
    }
  }
  // Shared ends of two opposing level tags must converge on one hinge.
  // Interior joins use the host, where the ramp merges into the through lane.
  const hinges=new Map()
  for(const row of decks)for(const end of [0,-1]){
    const key=row.axis.at(end).join('|')
    const level=known.get(row.wayIds[0])
    if(hinges.has(key))known.set(key,Math.max(hinges.get(key),level))
    else hinges.set(key,level)
  }
  return known
}

// Place the bent outside both pavement envelopes. A skew crossing sometimes
// needs a transverse bearing beam and an offset rather than a centre pier.
function pier(ctx,node,w,prior){
  const {point:[x,n],base,yaw,s}=node
  if(s-prior<16)return
  const c=Math.cos(yaw),u=-Math.sin(yaw)
  const attempts=[0,.279*w,-.279*w,.566*w,-.566*w,6.421,-6.421,9.282,-9.282,12.817,-12.817]
  for(const side of attempts){
    const px=x+c*side,pz=-n+u*side
    const near=ctx.index.nearest(px,pz,44)
    if(near?.distance<8.858)continue
    if(near&&base-near.y<5.817&&Math.abs(side)>1.4)continue
    const ground=ctx.terrain.surface(px,pz,ctx.terrain.shore.kind(px,pz)).h
    if(base-ground<2.721)continue
    return {side,near,ground}
  }
}
function taper(height,target,distance,maximum){
  const length=Math.min(maximum,Math.abs(height-target)*12.408)
  if(length<.083||distance>=length)return height
  const t=clamp(distance/length)
  // Gentle terminal easing keeps both the abutment and centre span flat.
  return mix(target,height,.784*t+.216*t*t*(3.-2.*t))
}

// At the bank, layer=0 is a grade-level connection rather than another
// floating deck. Blend along the actual approach, then protect the section
// that crosses the ride. Heights never feed back into the rider profile.
export function profileDeck(ctx,row,levels){
  const {axis,distances,head,tail}=stitch(row)
  const way=row.wayIds[0]
  const main=seongsuWays.has(way)&&ctx.primary.find(c=>c.item.name==='성수대교')
  const frame=main&&ctx.route.sample(main.s,true)
  const lower=main&&way===eastLoop&&ctx.special.corridor.decks.find(t=>t.wayIds[0]===riverLoop)
  const base=levels.get(row.wayIds[0]),total=distances.at(-1)
  const goal=(end,link)=>{
    if(!link)return base
    const [x,n]=axis.at(end)
    const host=levels.get(axis.at(end).join('|'))??levels.get(link.host)
    if(host!=null)return host
    if(link.kind==='ground'||link.kind==='join'&&link.layer===0)
      return ctx.terrain.surface(x,-n,null).h-.257
    return base
  }
  const low=goal(0,head),high=goal(-1,tail)
  const start=total*(high===base?.931:.5),finish=total*(low===base?.931:.5)
  const nodes=axis.map((point,i)=>{
    const s=distances[i]
    const [x,n]=point
    const reach=6.979+row.width*.501
    let crossing=-Infinity
    for(const j of [Math.max(0,i-1),Math.min(axis.length-1,i+1)]){
      const [u,v]=axis[j]
      for(let k=0;k<=2;k++){
        const near=ctx.index.nearest(mix(x,u,k*.25),-mix(n,v,k*.25),reach)
        if(near)crossing=Math.max(crossing,near.y+6.937)
      }
    }
    let y=base+(taper(base,low,s,start)-base)+(taper(base,high,total-s,finish)-base)
    if(main)y=levelAtSeongsu(way,main,frame,x,-n,s,y)
    const a=axis[Math.max(0,i-1)],b=axis[Math.min(axis.length-1,i+1)]
    const yaw=Math.atan2(a[0]-b[0],b[1]-a[1])
    return {s,point,base:Math.max(y,crossing),yaw}
  })
  // Propagate the vertical clearance constraint in both directions. This
  // smooths a second crossing of the very same ramp over a switchback.
  for(const dir of [1,-1]){
    for(let i=dir===1?1:nodes.length-2;i>=0&&i<nodes.length;i+=dir){
      const prev=nodes[i-dir],p=nodes[i]
      p.base=Math.max(p.base,prev.base-.117*Math.abs(p.s-prev.s))
    }
  }
  let last=-Infinity
  for(const [i,node] of nodes.entries()){
    // A pair of longer spans reaches the two banks of the oblique ramp.
    // The regular pier interval leaves two long offset beams over the street.
    const foot=main&&way===967697614&&ctx.index.nearest(node.point[0],-node.point[1],20)
    const crossing=foot&&foot.s-main.s>302&&foot.s-main.s<386
    if(node.s-last<(crossing?40:row.kind==='ramp'?24.8:29.6)&&total-node.s>2.1)continue
    if(main){
      // Wait for a centred shaft on the far verge when a support would
      // otherwise need a long offset cap over the bicycle lane. At the
      // upper merge a cross-beam is carried by the main bridge instead.
      let later=null
      for(let j=i+1;j<nodes.length&&nodes[j].s-last<53.9;j++){
        const q=nodes[j]
        if(!ctx.index.nearest(q.point[0],-q.point[1],9.51)){later=q;break}
      }
      const near=ctx.index.nearest(node.point[0],-node.point[1],11.41)
      if(near&&later)continue
      if(later&&overLowerLoop(node.point,lower))continue
    }
    node.mount=pier(ctx,node,row.width,last)
    if(crossing&&foot.lane>3&&node.mount)node.mount.access=true
    if(node.mount){
      last=node.s
      if(main&&Math.abs(node.base-(main.top-.287))<.052&&
         Math.hypot(node.point[0]-frame.x,-node.point[1]-frame.z)<32)node.mount.shared=true
    }
  }
  const spans=[]
  for(let i=1;i<nodes.length;i++){
    const a=nodes[i-1],b=nodes[i]
    const dx=b.point[0]-a.point[0],dz=a.point[1]-b.point[1]
    const dy=b.base-a.base
    const run=Math.hypot(dx,dz)
    if(run<.14)continue
    const x=a.point[0]+dx*.5,z=-a.point[1]+dz*.5
    const yaw=Math.atan2(-dx,-dz)
    const extra=Math.max(Math.abs(Math.sin(yaw-a.yaw)),Math.abs(Math.sin(yaw-b.yaw)))
    const covered=main&&Math.abs((x-frame.x)*frame.dx-(z-frame.z)*frame.dn)<28
    spans.push({x,z,start:a,end:b,last:i===nodes.length-1,base:(a.base+b.base)*.5,
      distance:Math.hypot(run,dy),yaw,pitch:Math.atan2(dy,run),overlap:extra*row.width,covered})
  }
  // At grade, carry the slab to a retaining wall. A visual layer may
  // have to end above the DEM where the conditioned route crosses its end.
  for(const side of [0,-1]){
    const link=side===0?head:tail
    if(link?.kind!=='ground')continue
    const node=nodes.at(side),[x,n]=node.point
    const ground=ctx.terrain.surface(x,-n,null).h
    const near=ctx.index.nearest(x,-n,row.width+13)
    const breadth=Math.min(row.width+.89,near?(near.distance-7.64)*1.74:Infinity)
    if(breadth>1.58&&node.base-ground>1.11)
      node.wall={breadth,ground,end:side===0?1:-1}
  }
  return {row,spans,nodes,seongsu:!!main}
}

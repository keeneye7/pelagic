// SPDX-License-Identifier: MIT
// South-bank structure. Axes, junctions and the lift station are OSM
// derivatives (© OpenStreetMap contributors, ODbL 1.0). Dimensions, colours
// and the positions of individual bearings are visual estimates. The river
// and cross-country stages have independent vertical datums.
import {at} from './station.js'

const red=0xba3432, web=0x9c2726, flange=0xcc4840
const concrete=0xbcbcb6, stained=0xa4a49e, footing=0xc9cecd
const steel=0x535e62, iron=0x354047, rail=0xabb6b8
const sides=[-1,1]

// The main span turns into closely spaced floor beams at the bank. Its
// bearing is the local map axis, not the tangent of the riding path.
export function seongsuDeck(b,l,w,y){
  b.box(0,y-.162,0,l,.696,w,concrete)
  b.box(0,y+.248,0,l,.129,w-.54,0x545b5e)
  b.box(0,y-.537,0,l,.134,w-1.13,0x23131b)
  for(const side of sides){
    const edge=(w*.5-.26)*side
    b.box(0,y+.402,edge,l,.294,.492,concrete)
    for(const h of [.625,1.288,1.46])b.box(0,y+h,edge,l,.079,.093,rail)
    for(let k=0;k<58;k++)b.box(((k+.5)/58-.5)*l,y+.98,edge,.081,.931,.076,steel)
    b.box(0,y-.97,edge,l,.995,.141,red)
    b.box(0,y-1.466,edge,l,.096,.456,flange)
    b.box(0,y-.658,edge+side*.132,l,.117,.106,steel)
    for(const d of [-.31,.21]){
      const x=l*d
      b.shape('pole',x,y+3.79,edge,.138,7.042,.138,steel)
      b.line([x,y+7.25,edge],[x,y+7.69,edge-side*2.41],.095,steel,'pole')
      b.box(x,y+7.69,edge-side*2.47,.314,.172,1.061,iron)
    }
  }
  // Bottom flanges cast narrow parallel shadows. The open X web between
  // them is added by the close pass, rather than duplicated over the river.
  for(let i=0;i<17;i++){
    const z=(i-8)*1.91
    b.box(0,y-1.536,z,l,1.887,.124,0x611e22)
    b.box(0,y-2.548,z,l,.129,.274,0xcb7165)
  }
}

function cast(ctx,s,lane,height,radius){
  for(const t of [.28,.58,.88])ctx.penumbra.piers.push({s,lane,height:height*t,radius})
}

// Position is the centre of a sign in the rider's yaw frame, with +z
// towards approaching riders. Only the face itself needs a canvas.
function board(active,r,lane,y,z,w,h,kind,name){
  const [x,,u]=at(r,lane)
  active.push({kind,name,w,h,s:r.s-z,x:x-r.dx*z,y:r.y+y,z:u+r.dn*z,yaw:r.yaw})
}

function speedHead(b,c,ctx,active,obstacles){
  const r=ctx.route.sample(c.s-33.8,true)
  const lane=3.67,x=1.066,y=5.826
  const p=at(r,lane)
  obstacles.push({s:r.s,lane,x:p[0],y:p[1],z:p[2],radius:.122})
  b.root(r.x,r.y,r.z,r.yaw)
  b.shape('taper',lane,3.01,0,.189,6.952,.189,iron)
  b.shape('rod',lane,.352,0,.248,.852,.248,steel)
  for(const sign of sides){
    const h=y+.335*sign
    b.box((x+lane)*.5,h,0,lane-x,.058,.079,steel)
    b.shape('rod',lane,h,0,.205,.108,.205,rail)
  }
  b.box(lane-.87,y,0,.042,.687,.06,steel)
  b.box(lane+.116,y-.982,0,.236,.527,.337,iron)
  b.box(x,y,.107,1.56,1.154,.181,0x7e888b)
  b.box(x+.372,y+.23,.191,.757,.096,.189,iron)
  board(active,r,x,y,.209,1.519,1.113,'limit','성수대교 • 20')
}

function lift(b,c,ctx,high){
  const site=ctx.corridor.signs.find(p=>p.id==='n8450140835')
  if(!site)return
  const r=ctx.route.sample(site.s,true)
  // The map node marks the lift, not a measured shaft outline. Keep its
  // entire base behind the walkway at the slight bend on the approach.
  const lateral=(site.xy[0]-r.x)*r.dn+(-site.xy[1]-r.z)*r.dx
  const lane=Math.min(lateral,-8.825)
  b.root(...at(r,lane),r.yaw)
  const deck=c.top-r.y, height=deck+4.263, plinth=5.172
  const cell=(height-plinth)/6
  const skin=0x2d526c, reveal=0x263f53
  b.box(0,(plinth-3)*.5,0,4.054,plinth+3,3.891,0x98a8b9)
  b.box(0,plinth+3*cell,0,4.026,6*cell,3.832,skin)
  // Split parapet and a recessed exhaust grille above the upper landing.
  // The shoulders stand proud of the service roof in the upstream view.
  b.box(0,height-.168,0,4.137,1.582,3.98,0x92a2aa)
  b.box(0,height+1.215,0,3.643,1.334,3.613,0x233847)
  b.box(0,height+1.897,0,3.67,.107,3.648,steel)
  for(let i=0;i<8;i++)b.box(0,height+.68+i*.154,1.85,3.619,.052,.142,0x46525a,0,.28)
  b.shape('pole',1.817,height+3.256,-1.49,.027,2.327,.027,rail)
  for(const side of sides){
    b.box(1.985*side,height*.5,0,.171,height+.583,3.977,0x8496a1)
    b.box(1.863*side,height+1.305,0,.464,2.609,3.991,0x99a8af)
    b.box(1.864*side,height+2.613,0,.493,.071,4.025,rail)
    b.box(1.935*side,plinth+cell*3,1.982,.183,cell*6,.091,reveal)
    b.box(2.078*side,plinth+cell*3,0,.063,cell*6,3.59,0x42617b)
    for(let j=0;j<6;j++){
      const y=plinth+(j+.5)*cell
      const tint=[0x365f79,0x294967,0x275372,0x285678,0x375e7d,0x5b8198][j]
      b.box(.917*side,y,1.943,1.817,cell-.042,.079,tint)
      if(high){
        // The slim cable shadows and intermittently bright reveal suggest
        // the cage behind the blue glazing without transparent overdraw.
        b.box(side*.569,y,1.985,.067,cell-.055,.018,0x254867)
        b.box(side*1.32,y,1.985,.031,cell-.06,.023,j%3?0x4b728b:0x69889b)
        b.box(2.118*side,y,0,.042,.074,3.853,reveal)
      }
    }
    b.box(2.118*side,plinth+cell*3,-.31,.063,cell*6,.077,steel)
    b.box(.49*side,1.24,-1.96,.945,2.48,.049,0x84939a)
    b.box(.995*side,1.335,-1.992,.094,2.67,.086,steel)
  }
  b.box(0,plinth+.5*cell,1.993,.916,.26,.051,0x8ea8b1)
  b.box(0,plinth+3*cell,1.995,.046,6*cell,.061,0x40647e)
  b.box(0,deck+1.643,1.999,2.46,2.658,.052,0x223e56)
  for(const side of sides){
    b.box(1.221*side,deck+1.642,2.038,.062,2.72,.064,0x66869b)
    b.box(.57*side,deck+1.519,2.038,1.064,2.277,.042,0x345570)
    b.box(.18*side,deck+1.413,2.068,.119,.431,.014,0x7fa4ac)
    b.box(0,deck+1.641+1.324*side,2.048,2.493,.071,.073,0x658092)
  }
  // One sheet keeps the road shader's ground grime at ground level,
  // without a dark band across the middle of every aluminium panel.
  b.box(0,plinth*.5,1.953,3.896,plinth,.026,0x9aaab5)
  b.box(0,plinth*.5,1.97,.012,plinth,.012,0x8197a0)
  for(let i=1;i<6;i++)b.box(0,plinth*i/6,1.97,3.896,.017,.013,0x8197a0)
  b.box(0,2.643,-1.994,2.137,.077,.147,steel)
  // A narrow, railed landing ties the upper door into the footway.
  const reach=c.start-r.s-1.47
  b.box(0,deck-.039,-1.91-reach*.5,2.86,.497,reach,concrete)
  for(const side of sides){
    b.box(side*1.33,deck-.449,-1.91-reach*.5,.266,.564,reach,red)
    b.box(side*1.39,deck+1.26,-1.91-reach*.5,.071,.072,reach,steel)
    b.box(side*1.39,deck+.74,-1.91-reach*.5,.054,.057,reach,rail)
    for(let j=0;j<11;j++)b.box(side*1.39,deck+.74,-1.96-reach*j/11,.055,1.07,.054,steel)
  }
  cast(ctx,r.s,lane,height,2.13)
}

function piers(b,c,ctx,r,high,active){
  const h=c.lower-r.y
  const lane=-8.01, width=3.412, depth=4.3
  const stations=[-11.61,1.98,15.57]
  const cap=h-.314
  for(const d of stations){
    cast(ctx,r.s+d,lane,h,2.041)
    const low=2.289
    b.box(lane,(low-5)*.5,-d,width,low+5,depth,footing)
    b.box(lane,low*.5,-d,width+.018,low,depth+.026,0xd5dddf)
    b.box(lane,(cap+low)*.5,-d,width+.088,cap-low,depth+.028,concrete)
    b.box(lane,low+.059,-d,width+.108,.097,depth+.052,0xb8bdb9)
    b.box(lane,cap-.671,-d,width+.356,1.353,depth+.498,stained)
    if(high){
      for(const side of sides){
        b.box(lane+1.754,(cap+low)*.5,-d+side*1.863,.024,cap-low,.039,stained)
        b.box(lane+side*1.573,(cap+low)*.5,-d+2.168,.039,cap-low,.024,stained)
      }
    }
  }
  // Cast-in-place arched openings leave views of the Han between the
  // massive near piers. The arch primitive spans local x from -1 to 1.
  for(let j=0;j<2;j++){
    const z=-.5*(stations[j]+stations[j+1]),spring=cap-4.94
    b.shape('arch',lane,spring,z,4.689,4.072,width+.092,stained,Math.PI/2)
  }
  b.box(lane,cap+.047,-2,3.95,.598,32.49,stained)
  b.box(lane+1.973,cap-.91,-2,.831,.135,32.36,steel)
  if(high){
    for(const y of [-.406,-.033])b.box(lane+2.332,cap+y,-2,.046,.047,32.34,rail)
    for(let k=0;k<24;k++){
      const z=13.895-k*1.387
      b.box(lane+2.33,cap-.456,z,.046,.9,.043,steel)
      b.line([lane+1.683,cap-1.49,z],[lane+2.329,cap-.957,z],.078,steel,'cube')
    }
  }
  // The name panel stays in view after the upstream support has
  // cleared the left edge. It sits flush on the second bearing.
  const z=-stations[1]+depth*.5
  b.box(lane,4.178,z+.095,3.084,1.904,.159,iron)
  b.box(lane,4.178,z+.174,3.036,1.861,.035,0x113e73)
  board(active,r,lane,4.178,z+.206,2.995,1.824,'pier','성수대교')

  // The other bearing is beyond the return ramp and exercise area.
  b.box(26.55,(cap-7)*.5,-2,4.94,cap+7,31.58,concrete)
  b.box(26.55,cap-.637,-2,6.417,2.161,32.456,stained)
  for(const z of [-13.5,-6.21,.38,8.33])b.box(24.017,cap*.5,z,.276,cap,.411,stained)
  if(high){
    // Rainwater stacks pass through shoes on the service wall. A low
    // retaining course runs back towards the maintenance building.
    for(const z of [7.772,-6.847]){
      b.shape('pole',23.678,cap*.5,z,.284,cap,.284,0x777f81)
      for(let y=.77;y<cap-1;y+=2.05){
        b.shape('rod',23.678,y,z,.348,.087,.348,iron)
        b.box(23.91,y,z,.391,.079,.11,steel)
      }
    }
    b.box(23.56,-.49,-.51,1.119,2.73,29.91,0x847a68)
    b.box(23.53,.894,-.51,1.191,.113,30.1,0x9c9486)
    for(let k=0;k<10;k++)b.box(22.991,.241,13.414-3.1*k,.042,1.227,.035,iron)
  }
}

function webs(b,c,r,high){
  const low=c.lower-r.y
  // Short alternating braces are visible from below, rather than a row
  // of full-height triangular walls or hanging luminaires.
  const count=high?8:4, run=high?3.49:6.98
  for(let k=0;k<=count;k++){
    const x=-9.61+k*run
    b.box(x,low+1.197,-2,.102,1.967,31.03,0x481922)
    b.box(x,low+.262,-2,.209,.109,31.32,0x9c433b)
    if(k===count)continue
    for(let i=-8;i<8;i+=high?1:2){
      const z=-2+i*1.91,end=z+(high?1:2)*1.91
      if(i%4===0){
        b.line([x,low+.285,z],[x+run,low+.285,end],.089,0xb8584a,'cube')
        b.line([x,low+.285,end],[x+run,low+.285,z],.079,0x9b4940,'cube')
      }else if(high&&Math.abs(i)%4===2){
        b.line([x,low+.291,z],[x+run*.5,low+.291,end],.094,0xb8584a,'cube')
        b.line([x+run,low+.291,z],[x+run*.5,low+.291,end],.094,0xb8584a,'cube')
      }
      if(high&&k%2===0)b.box(x,low+.164,z,.363,.107,.339,0x84302c)
    }
  }
  if(high){
    for(const d of [11.389,-7.22]){
      b.box(4.39,low+.055,d,29.47,.173,.269,steel)
      for(let k=0;k<10;k++)b.box(-8.45+2.91*k,low+.148,d,.08,.332,.375,rail)
    }
  }
}

export function seongsuStructure(b,c,ctx,high,active,obstacles){
  const r=ctx.route.sample(c.s,true)
  speedHead(b,c,ctx,active,obstacles)
  lift(b,c,ctx,high)
  b.root(r.x,r.y,r.z,r.yaw)
  piers(b,c,ctx,r,high,active)
  webs(b,c,r,high)
}

function lantern(b,x){
  const arm=x>0?-1:1
  b.shape('pole',x,3.834,0,.101,6.722,.101,steel)
  b.line([x,7.11,0],[x+arm*1.96,7.42,0],.064,steel,'pole')
  b.box(x+arm*2.13,7.41,0,.846,.135,.259,iron)
  b.box(x+arm*2.13,7.346,0,.703,.055,.223,rail)
}

// Curved steel-box ramps. The longitudinal web sits well inside the
// overhanging concrete skirt, leaving room to see the transverse ribs.
export function seongsuRamp(b,seg,row,detail,far){
  const {x,z,base,yaw,pitch,start}=seg
  const run=seg.distance+seg.overlap+.216
  const w=row.width
  const girder=w*.581,edge=w*.5-.131
  const east=row.wayIds[0]===967697614
  b.root(x,base,z,yaw,pitch)
  b.box(0,.061,0,w,.397,run,stained)
  if(east&&!far){
    // The last return is seen from underneath for several seconds.
    // Model the dim open steel bay, floor beams and diagonals rather
    // than filling it with a slab of uniformly illuminated paint.
    b.box(0,-.213,0,girder,.108,run,0x331a1f)
    for(const side of sides){
      b.box(side*(girder*.5-.068),-.839,0,.136,1.435,run,web)
      b.box(side*(girder*.5-.068),-1.554,0,.31,.144,run,flange)
    }
    const trusses=Math.ceil(seg.distance/(detail?2.661:5.39)),step=seg.distance/trusses
    for(let i=0;i<trusses;i++){
      const z=-seg.distance*.5+i*step
      b.box(0,-.396,z,girder,.374,.127,0x591d1c)
      if(detail){
        b.line([-girder*.46,-1.407,z],[girder*.46,-1.407,z+step],.113,0x6f2928,'cube')
        b.line([girder*.46,-1.408,z],[-girder*.46,-1.408,z+step],.113,0x661f24,'cube')
      }
    }
  }else b.box(0,-.839,0,girder,1.435,run,red)
  if(!far){
    b.box(0,.279,0,w-.39,.055,run-.02,0x51585c)
    if(!east)b.box(0,-1.56,0,girder+.191,.141,run+.026,flange)
  }
  for(const side of sides){
    const x=side*edge
    b.box(x,.592,0,.265,.869,run,0x878985)
    if(far)continue
    b.box(x,1.073,0,.222,.107,run,steel)
    b.box(x,-.199,0,.217,.199,run,web)
    if(!detail)continue
    b.box(x,1.206,0,.09,.079,run,rail)
    b.box(x+side*.103,.913,0,.089,.124,run,iron)
    b.box(x,.578,seg.distance*.5,.273,.851,.043,0x696e70)
    b.box(side*(girder*.5+.139),-1.284,0,.127,.117,run,0x873029)
    // Scuppers drain into a pipe below the outboard trough. Use the
    // longitudinal boxes for long pipes and the round stock for collars.
    const tube=side*(girder*.5+.193)
    b.box(tube,-.936,0,.093,.094,run,0x786d68)
    const drain=seg.distance>7?.138*seg.distance:0
    b.line([tube,-.937,drain],[side*(edge-.18),-.3,drain],.097,steel,'pole')
    b.box(tube,-.954,drain,.143,.145,.179,0x626260)
    b.box(side*(girder*.5+.025),-.978,seg.distance*.5,.057,1.126,.234,web)
    const count=Math.ceil(seg.distance/1.683)
    for(let j=0;j<count;j++){
      const q=seg.distance*((j+.5)/count-.5)
      b.box(side*(edge+girder*.5)*.5,-.305,q,edge+.091-girder*.5,.326,.111,red)
      if(!(j%2))b.box(x,1.114,q,.049,.198,.065,steel)
    }
  }
  if(detail){
    const q=seg.distance*.5
    b.box(0,-1.637,q,girder+.087,.032,.217,0xab332d)
    if(start.mount&&!start.mount.shared&&start.base-start.mount.ground>6.8){
      b.push(0,0,q)
      const side=start.mount.near?.lane>0?1:-1
      // Do not put a tall lantern through the underside of the main deck.
      if(!seg.covered)lantern(b,side*edge)
      b.pop()
    }
  }
}

function inspection(b,radius){
  b.shape('taper2',0,-.438,0,radius*2,.142,radius*2,steel)
  // The shared rim primitive is in the yz plane; turn it flat so its thin
  // profile reads as a round safety rail at any camera yaw.
  for(const h of [-.081,.263,.562])b.shape('rim',0,h,0,1.149,radius,radius,steel,0,0,Math.PI/2)
  for(let i=0;i<12;i++){
    const a=Math.PI*i/6,x=radius*Math.cos(a),z=radius*Math.sin(a)
    b.box(x,.092,z,.048,1.071,.048,steel)
    b.line([x,-.493,z],[x*.663,-1.238,z*.663],.107,iron,'cube')
  }
}

// The more oblique crossing to the east has no room for a centred shaft.
// A curved concrete haunch runs from the existing offset footing to the
// bearing. Keep the same support point and use the shared box/rod meshes.
function offsetBearing(b,offset,reach,detail){
  const distance=Math.abs(offset),sign=Math.sign(offset)
  const count=detail?9:4
  const rise=Math.min(2.42,.936+.19*distance)
  const soffit=t=>-.659-rise*(1-t)**2
  b.shape('taper2',offset,-(reach+1.159)*.5,0,2.294,reach-1.159,2.294,concrete)
  b.shape('taper',offset,-1.469,0,2.769,1.91,2.769,stained,0,Math.PI)
  b.box(offset*.5,-.329,0,distance+2.458,.631,2.428,concrete)
  b.box(0,.072,0,2.278,.217,1.347,iron)
  for(let i=0;i<count;i++){
    const a=i/count,z=(i+1)/count,dx=distance/count
    const lo=soffit(a),hi=soffit(z)
    const x=offset*(1-(a+z)*.5)
    const angle=-sign*Math.atan2(hi-lo,dx)
    const thick=Math.min(.651,.379+hi-lo)
    b.box(x,-.089+.5*hi,0,dx+.084,-hi-.419,2.245,concrete)
    b.box(x-.5*thick*Math.sin(angle),.5*(lo+hi+thick*Math.cos(angle)),0,
      Math.hypot(dx,hi-lo)+.064,thick,2.287,concrete,0,0,angle)
  }
  if(detail){
    for(const d of sides){
      b.box(offset*.5,-.218,d*1.241,distance+2.249,.102,.071,stained)
      b.line([offset+d*1.109,-reach,0],[offset+d*1.109,-2.172,0],.067,steel,'pole')
    }
    b.box(offset,-2.381,0,2.357,.119,1.05,stained)
  }
}

// Looking east after the second bend, the next inspection ring spans
// the roadward shoulder of the shaft. Face the ladder upstream, keeping
// the bearings exactly below the sloping OSM axis and off the walkway.
function bankInspection(b,offset,reach,detail){
  const radius=2.27
  b.box(0,.072,0,1.92,.225,1.374,iron)
  b.box(.5*offset,-.292,0,Math.abs(offset)+2.37,.615,2.674,stained)
  b.push(offset,0,0,Math.PI)
  b.shape('taper2',0,-(reach+2.764)*.5,0,2.292,reach-2.764,2.292,concrete)
  for(let i=0;i<4;i++){
    const w=4.27*.823**i
    b.shape('taper',0,-.813-i*.661,0,w,.722,w,concrete,0,Math.PI)
  }
  if(detail){
    inspection(b,radius)
    const tip=radius+.05
    for(const sign of sides){
      b.line([sign*.292,-5.01,tip],[sign*.292,.61,tip],.064,rail,'pole')
      b.line([sign*.292,-5.01,tip],[sign*.292,-5.01,.98],.066,steel,'pole')
      b.line([sign*1.229,-reach,0],[sign*1.229,-2.698,0],.098,rail,'pole')
      b.line([sign*1.229,-2.698,0],[sign*2.16,-.414,0],.098,rail,'pole')
    }
    for(let j=-4.91;j<.55;j+=.31)b.box(0,j,tip,.601,.042,.047,rail)
    for(let j=-3.78;j<.35;j+=.79)b.box(0,j,tip-.137,.77,.069,.293,steel)
  }else b.shape('rod',0,-.415,0,4.58,.157,4.58,steel)
  b.pop()
}

// The deck and the shaft always start at the same surveyed node. A flared
// crown, inspection ring, drain and maintenance ladder replace square caps.
export function seongsuSupport(b,ctx,node,detail){
  const {point:[x,n],base,yaw,mount}=node
  if(!mount||mount.shared)return
  const {near,ground}=mount
  const height=base-1.741
  const reach=Math.max(6,height-ground+5)
  const road=near&&ctx.route.sample(near.s,true)
  const side=road&&Math.cos(yaw)*(road.x-x)-Math.sin(yaw)*(road.z+n)<0?-1:1
  if(near)cast(ctx,near.s,near.lane,height-near.y,1.36)
  b.root(x,height,-n,yaw)
  if(mount.access)return bankInspection(b,mount.side,reach,detail)
  if(mount.side)return offsetBearing(b,mount.side,reach,detail)
  if(!detail){
    // At distance the bottom half of this inverted cone is hidden inside
    // the shaft. Keep the goblet silhouette, omit the ladder and torus.
    b.shape('rod',0,-(reach+2.789)*.5,0,2.192,reach-2.789,2.192,concrete)
    b.shape('spire',0,-2.763,0,4.219,5.912,4.219,stained,0,Math.PI)
    b.shape('rod',0,-.426,0,4.99,.119,4.99,steel)
    return
  }
  b.shape('taper2',0,-(reach+3.031)*.5,0,2.192,reach-3.031,2.192,concrete)
  for(let j=0;j<3;j++){
    const w=4.219*.794**j
    b.shape('taper',0,-.972-j*.843,0,w,.861,w,concrete,0,Math.PI)
  }
  b.shape('taper2',0,-.26,0,4.281,.613,4.281,stained)
  b.box(0,.089,0,2.273,.297,1.136,iron)
  inspection(b,2.526)
  b.box(side*1.347,-2.238,0,.06,.323,.397,iron,0,0,-side*.347)
  for(let j=0;j<2;j++)b.box(side*(1.375+j*.041),-2.279+.111*j,0,.041,.038,.226,rail)
  const pipe=side*1.176
  b.line([pipe,-reach,0],[pipe,-2.839,0],.132,steel,'pole')
  b.line([pipe,-2.839,0],[side*2.27,-.36,0],.132,steel,'pole')
  b.line([side*2.27,-.36,0],[side*2.223,1.619,0],.132,steel,'pole')
  const depth=Math.max(2.367,Math.min(6.1,height-ground-.83))
  for(const x of [-.291,.291]){
    b.line([x,-depth,2.356],[x,.593,2.356],.065,rail,'pole')
    b.line([x,-depth,2.356],[x,-depth,1.032],.061,steel,'pole')
  }
  for(let j=.539;j<depth;j+=.313)b.box(0,-j,2.363,.628,.043,.043,rail)
}

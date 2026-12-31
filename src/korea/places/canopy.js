// SPDX-License-Identifier: MIT
import {Matrix4,Vector3,Color,Euler} from 'three'
import {oak,scrub,groveMaterials,leafStain} from '../../landscape/grove.js'
import {hash,smooth,TAU} from '../../route.js'
import {at} from './station.js'
import {saddleWeight} from './landscape.js'
import {saddle} from '../ihwa/slopes.js'

const vEuler=new Euler(),m=new Matrix4(),pitch=new Matrix4(),v=new Vector3(),tint=new Color()
const emptyCover=new Set(['sand','farm','sea','lake','river','homes','shops','industry'])
export class Canopy{
  constructor(ctx,put,fade){
    this.ctx=ctx
    const mat=groveMaterials(ctx.art.wayside,ctx.clock)
    const trunk=fade(mat.timber,ctx),crown=fade(mat.sprig.surface,ctx)
    this.depth=mat.sprig.depth
    const spray=(mesh,n,label,cast)=>{
      const stand=put(mesh,crown,n,label,cast)
      stand.mesh.customDepthMaterial=this.depth
      return stand
    }
    // The walking pace and a seek can enter the same page from opposite
    // ends. Size the buffers for the worst supported 13 m span plus both
    // fading borders. Never truncate a group based on insertion order.
    this.oaks=[0,1,2].map(i=>{
      const tree=oak(601+i*1571,i,i===0)
      return {bole:put(tree.trunk,trunk,448,'oak trunks',true),
        crown:spray(tree.leaves,448,'oak crowns',true)}
    })
    this.bush=spray(scrub(78615),1336,'leafy verge',false)
    this.fall=put(leafStain(),fade(mat.litter,ctx),384,'leeward litter')
  }
  dispose(){this.depth.dispose()}
  resident(s,range){
    // Opaque treeline coverage already reaches zero at these limits.
    const delta=s-this.ctx.viewpoint.value.x
    return delta<range+14&&delta>-.5*range-14
  }
  tree(r,d,h,span,seed,reach,canopy=true){
    if(!this.resident(r.s,reach))return
    const {ctx}=this
    const [x,y,z]=at(r,d,ctx.cuts.height(r.s,d)-.12)
    if(ctx.terrain.shore.kind(x,z)||ctx.index.nearOther(x,z,r.s,7.42))return
    const coin=hash(seed+454)
    const shape=this.oaks[coin<.29?0:coin<.77?1:2]
    const sunlit=hash(seed+783)
    const spread=span/11
    m.makeRotationY(TAU*hash(seed+58)).scale(v.set(spread,h/11,spread)).setPosition(x,y,z)
    tint.setRGB(.861+sunlit*.32,.934+sunlit*.129,.921-sunlit*.182)
    shape.bole.put(m,tint,r.s,reach)
    shape.crown.put(m,tint,r.s,reach)
    if(canopy)ctx.penumbra.trees.push({s:r.s,lane:d,height:h*.63,radius:span*.282})
  }
  // Rich growth outside the surveyed kerb. Avoid the open valley side,
  // treeless farms, town fronts and all authored sight corridors.
  verge(r,side,cover,road,distance,high,seed){
    const {ctx}=this
    if(emptyCover.has(cover)||Math.abs(r.curvature)>.056)return
    const s=r.s
    const summit=ctx.land.ihwa?saddleWeight(ctx.route,s):0
    const descent=summit>0&&ctx.doc.info.n===14
    const foot=Boolean(road.walk&(side<0?1:2))
    const wooded=cover==='forest'||cover==='rock'
    const garden=cover==='park'
    const wild=!foot&&(wooded||summit>.52)
    const green=ctx.land.wood
    const density=wild?Math.min(1,green*1.17):garden?.47:.34*green
    const gap=descent&&side<0?smooth(1390,1415,s)*(1.-smooth(1428,1447,s)):0
    const open=descent&&side>0?saddle(s):0
    const bonus=high?111:79
    if(wild&&s%2===0&&this.resident(s,bonus)&&hash(seed+82)<density*(high?.684:.457)){
      const d=side*(10.84+hash(seed+10)*4.23)
      const h=(7.2+7.77*hash(seed+101))*(1-gap*.65)*(1-open*.56)
      if(h>3.41)this.tree(r,d,h,h*(.84+.43*hash(seed+199)),seed+11,bonus,false)
    }
    const substrate=high?89:54
    if(!this.resident(s,substrate))return
    for(let k=0;k<(wild&&high?3:2);k++){
      const key=seed+251*k
      if(hash(key+68)>density)continue
      const d=side*(7.386+(k===0?.37:3.77)*hash(key+74))
      const pos=at(r,d,ctx.cuts.height(s,d)-.131)
      if(ctx.index.nearOther(pos[0],pos[2],s,7.43)||ctx.terrain.shore.kind(pos[0],pos[2]))continue
      const h=(.51+hash(key+87)**2*(wild?1.64:.57))*(1-gap*.64)
      const size=h*(.91+.34*hash(key+83))
      m.makeRotationY(TAU*hash(key+69)).scale(v.set(size,h,size)).setPosition(...pos)
      const l=.689+.54*hash(key+63)
      this.bush.put(m,tint.setRGB(l*.94,l,l*.89),s,substrate)
    }
    if(!high||distance>62||hash(seed+93)>density*.73||foot||!wild||
       road.surface>=2||ctx.index.on('bridge',s,9)||ctx.index.on('tunnel',s,11))return
    const w=.52+.78*hash(seed+61)
    const lane=side*(3.31-.427*hash(seed+49)**2)
    const [x,y,z]=at(r,lane,.01)
    m.makeRotationFromEuler(vEuler.set(r.pitch,r.yaw,r.bank,'YXZ'))
      .multiply(pitch.makeRotationY(TAU*hash(seed+17))).scale(v.set(w,w,w)).setPosition(x,y,z)
    this.fall.put(m,tint.setScalar(.63+.58*hash(seed+84)),s,46)
  }
}

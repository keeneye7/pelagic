// SPDX-License-Identifier: MIT
import * as T from 'three'
import {Foliage,palm} from '../../models.js'
import {grow} from '../../atlas/sakura.js'
import {fir,needles} from '../../forest.js'
import {hash,rng,TAU} from '../../route.js'
import {Foreshore} from './foreshore.js'
import {Canopy} from './canopy.js'
import {bankHeight} from './littoral.js'
import {saddleWeight} from './landscape.js'
import {Understory,distantPalm} from './understory.js'
import {fillBeds,flowerSheet,treeWell} from './borders.js'
import {at} from './station.js'
import {crossPlantings} from './cross-details.js'
import {ShadowRow} from './shadow-row.js'
import {coverage} from './visibility.js'
import {roadLevel} from './corridor.js'
import {waterSide,built} from './roadside.js'
import {clearView} from './furniture.js'
import {seongsuOffset,seongsuStation} from './seongsu.js'
import {SouthGarden,treeClearance,treePage} from './seongsu-green.js'
import {underBridge} from './crossings.js'

// Reuse the branching, arch and fork solver of the Sumida tree system.
// Bake a few metres-scale templates. A blossom canopy can then use a single
// instance matrix on a road that is hundreds of kilometres long.
const v=new T.Vector3(),m=new T.Matrix4(),p=new T.Vector3()
const plantRoll=new T.Matrix4()
const base=new T.Color(),tint=new T.Color()
function limbs(groups,detail){
  const g=new Foliage(),anchors=[]
  for(const k of detail?[2,3]:[0,1]){
    const row=groups[k]
    if(!row)continue
    for(let i=0;i<row.count;i++){
      m.fromArray(row.m,i*16)
      base.fromArray(row.c,i*3).multiplyScalar(.68)
      const n=detail?3:5
      if(detail)pin(anchors,m,(n+1)*2)
      for(let j=0;j<=n;j++){
        const a=j*TAU/n
        v.set(Math.cos(a),0,Math.sin(a)).applyMatrix4(m)
        const j0=g.add(v.x,v.y,v.z,j/n,0,base)
        v.set(.641*Math.cos(a),1,.641*Math.sin(a)).applyMatrix4(m)
        g.add(v.x,v.y,v.z,j/n,.75,base)
        if(j)g.quad(j0-2,j0,j0-1,j0+1)
      }
    }
  }
  const geo=g.build(false)
  if(detail)geo.setAttribute('krPin',new T.Float32BufferAttribute(anchors,3))
  return geo
}
function shoots(groups,detailed,blossom){
  const g=new Foliage(),anchors=[]
  for(const rowId of detailed?[6]:[4,5]){
    const row=groups[rowId]
    for(let i=0;i<row.count;i++){
      m.fromArray(row.m,i*16)
      const cell=blossom?(i%4):8+i%4
      const u=blossom?(cell%2)*.5:cell%4*.25
      const w=blossom?Math.floor(cell/2)*.5:.25,edge=blossom?.5:.25
      base.fromArray(row.c,i*3).multiplyScalar(blossom?1.018:.764)
      const scale=detailed?1.15:1.16
      const corners=[[-.5,0,-.13],[0,0,.01],[.5,0,-.13],[-.5,1,-.14],[0,1,.15],[.5,1,-.14]]
      const first=g.pos.length/3
      if(detailed)pin(anchors,m,corners.length)
      for(const [x,y,z] of corners){
        v.set(x*scale,y*scale,z).applyMatrix4(m)
        tint.copy(base).multiplyScalar(y?1.14:.81)
        g.add(v.x,v.y,v.z,u+.004+(x+.5)*(edge-.008),w+.004+y*(edge-.008),tint)
      }
      g.quad(first,first+1,first+3,first+4)
      g.quad(first+1,first+2,first+4,first+5)
    }
  }
  const out=g.build(false)
  if(detailed)out.setAttribute('krPin',new T.Float32BufferAttribute(anchors,3))
  const positions=out.attributes.position,n=out.attributes.normal
  for(let j=0;j<positions.count;j++){
    v.fromBufferAttribute(positions,j)
    v.y-=3.78
    v.normalize()
    n.setXYZ(j,v.x,v.y,v.z)
  }
  return out
}

// Each fine twig or leaf card contracts to its own attachment point.
// The main crown and shadows never change. Loading a 13 m page only
// adds degenerate triangles outside the appearance band. No alpha blend,
// second draw, per-frame matrix upload, or history across seeks is needed.
function pin(anchors,matrix,n){
  const a=matrix.elements
  for(let i=0;i<n;i++)anchors.push(a[12],a[13],a[14])
}
function fineDetail(material,ctx){
  const decorate=material.onBeforeCompile.bind(material)
  const key=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>key+'-attached'
  material.onBeforeCompile=(shader,renderer)=>{
    decorate(shader,renderer)
    shader.uniforms.krViewpoint=ctx.viewpoint
    shader.vertexShader=`
      attribute vec2 krReach;
      attribute vec3 krPin;
      uniform vec3 krViewpoint;
    `+shader.vertexShader.replace('#include <project_vertex>',`
      if(krReach.y>0.){
        float dKr=abs(krViewpoint.x-krReach.x);
        float leafSize=1.-smoothstep(.61*krReach.y,krReach.y,dKr);
        transformed=mix(krPin,transformed,leafSize);
      }
      #include <project_vertex>
    `)
  }
  return material
}

// The alpine close mesh begins with the same three crossed cards as
// the distant fir. The trunk already stays in the permanent batch. Draw
// only lateral sprays in colour. Let the persistent core cast the shadow.
function firTips(core){
  const geo=fir(true,true)
  const pos=geo.attributes.position
  const anchors=new Float32Array(pos.count*3)
  for(let i=0;i<pos.count;i+=4){
    const y=(pos.getY(i)+pos.getY(i+2))*.5
    for(let j=0;j<4;j++)anchors[(i+j)*3+1]=y
  }
  geo.setAttribute('krPin',new T.BufferAttribute(anchors,3))
  geo.setDrawRange(core.index.count,geo.index.count-core.index.count)
  return geo
}

// Blend the distant tree line into the surrounding landscape BEFORE the
// next page enters. Negative reach means a world-space grove, positive
// reach means an avenue along the road. Zero keeps surveyed gardens whole.
// Opaque fragments retain depth and do not require a transparency sort.
function treeline(material,ctx){
  material.userData.treeline=true
  return coverage(material,ctx,'treeline','attribute vec2 krReach;',`
    krDensity=1.;
    if(krReach.y!=0.){
      float offsetKr=krReach.x-krViewpoint.x;
      float dKr=krReach.y<0.?length(instanceMatrix[3].xz-krViewpoint.yz):abs(offsetKr);
      float edgeKr=abs(krReach.y);
      if(krReach.y>0.&&offsetKr<0.)edgeKr*=.5;
      krDensity=1.-smoothstep(.78*edgeKr,edgeKr,dKr);
    }
  `)
}

function floretSheet(){
  if(typeof document==='undefined')return null
  const rand=rng(87016),side=256
  const c=document.createElement('canvas')
  c.width=c.height=side*2
  const g=c.getContext('2d')
  function oval(x,y,r,h,a,ink){
    g.fillStyle=ink
    g.beginPath()
    g.ellipse(x,y,r,h,a,0,TAU)
    g.fill()
  }
  function blossom(x,y,size){
    const a=TAU*rand()
    const pink=rand()<.26?'#f9afb1':rand()<.6?'#fbe1dc':'#fff8ef'
    for(let i=0;i<5;i++){
      const d=a+TAU*i/5
      oval(x+Math.sin(d)*size*.53,y+Math.cos(d)*size*.53,.43*size,.59*size,-d,pink)
    }
    oval(x,y,.27*size,.27*size,0,'#de7978')
    oval(x-.59,y-.13,.131*size,.118*size,0,'#ffd9a5')
  }
  function twig(x,y,ex,ey,w){
    g.strokeStyle='#5e4237';g.lineWidth=w
    g.beginPath();g.moveTo(x,y);g.lineTo(ex,ey);g.stroke()
  }
  for(let j=0;j<4;j++){
    g.save()
    g.translate(j%2*side,Math.floor(j/2)*side)
    const tip=94+rand()*52
    const stem=u=>[126*(1-u)+tip*u+14*Math.sin((u-.5)*3),245-212*u]
    for(let i=0;i<6;i++)twig(...stem(i/6),...stem((i+1)/6),3.55-.403*i)
    const nodes=[]
    for(let i=0;i<18;i++){
      const u=.093+i*.048
      const [x,y]=stem(u)
      const ex=x+(i%2?1:-1)*(42+rand()*47)*(1-.43*u),ey=Math.max(21,y-20-rand()*37)
      twig(x,y,ex,ey,1.65)
      for(let k=0;k<6;k++){
        const d=.147+.88*rand()
        const x1=x+(ex-x)*d,y1=y+(ey-y)*d
        const x2=x1+(rand()-.5)*32,y2=y1-22*rand()
        twig(x1,y1,x2,y2,.94)
        if(rand()<.61)oval(x1,y1,6.13,2.65,-rand()*2,'#7a8355')
        nodes.push([x2,Math.max(12,y2)])
      }
    }
    for(const [x,y] of nodes){
      for(let k=0;k<3;k++)blossom(x+11*(rand()-.5),y+13*(rand()-.5),3.14+rand()*5.72)
    }
    g.restore()
  }
  const sheet=new T.CanvasTexture(c)
  sheet.colorSpace=T.SRGBColorSpace
  sheet.anisotropy=2
  return sheet
}

function leaves(map,ctx,palmCrown=false){
  const m=new T.MeshLambertMaterial({map:map??null,side:T.DoubleSide,vertexColors:true,alphaTest:.269})
  m.customProgramCacheKey=()=>palmCrown?'kr-fronds':'kr-foliage'
  m.onBeforeCompile=shader=>{
    shader.uniforms.krTime=ctx.clock
    shader.uniforms.krSun=ctx.finishes.uniforms.krSun
    shader.vertexShader='uniform float krTime;varying vec3 krLeaf;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 loc=instanceMatrix[3].xyz;
      float sway=sin(loc.x*.36+krTime*1.1+position.z*.73)+.34*sin(loc.z*.54+krTime*1.73+position.y);
      ${palmCrown?'sway*=smoothstep(.24,2.87,length(position.xz-vec2(.357,-.574)));':''}
      transformed.x+=.0082*position.y*sway;
      krLeaf=(instanceMatrix*vec4(transformed,1.)).xyz;
    `)
    shader.fragmentShader='varying vec3 krLeaf;uniform vec3 krSun;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>','normal=normalize(vNormal);')
      .replace('#include <opaque_fragment>',`
        vec3 dirKr=normalize(krLeaf-cameraPosition);
        float rimKr=pow(max(0.,dot(dirKr,krSun)),5.);
        outgoingLight+=diffuseColor.rgb*(.142+rimKr*vec3(.68,.476,.177));
        #include <opaque_fragment>
      `)
  }
  return m
}
function clump(cell,span=1,cols=4){
  const edge=1/cols
  const g=new Foliage(),u=(cell%cols)*edge,w=1-edge-Math.floor(cell/cols)*edge
  for(let i=0;i<3;i++){
    const a=i*Math.PI/3,x=.5*span*Math.cos(a),z=.5*span*Math.sin(a)
    base.setRGB(.557,.587,.534)
    const n=g.add(-x,0,-z,u+.004,w+.004,base)
    g.add(x,0,z,u+edge-.004,w+.004,base)
    base.setRGB(.97,1.,.956)
    g.add(-x,1,-z,u+.004,w+edge-.004,base)
    g.add(x,1,z,u+edge-.004,w+edge-.004,base)
    g.quad(n,n+1,n+2,n+3)
  }
  return g.build(true)
}

class Stand{
  constructor(root,g,material,capacity,name,casts=false,owns=true){
    this.owns=owns
    const m=this.mesh=new T.InstancedMesh(g,material,capacity)
    m.name='Korea • '+name
    m.visible=false
    m.castShadow=casts
    m.receiveShadow=true
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.setColorAt(0,new T.Color(1,1,1))
    m.instanceColor.setUsage(T.DynamicDrawUsage)
    if(g.hasAttribute('krPin')||material.userData.treeline){
      this.reach=new T.InstancedBufferAttribute(new Float32Array(capacity*2),2)
      this.reach.setUsage(T.DynamicDrawUsage)
      g.setAttribute('krReach',this.reach)
    }
    // Only substantial shadow casters benefit from sorting. A three-card
    // roadside shrub is cheaper to submit directly.
    if(casts&&material.userData.treeline&&g.index.count>36)this.shadows=new ShadowRow(m)
    this.limit=capacity
    root.add(m)
  }
  reset(){this.mesh.count=0}
  put(matrix,color,station=0,radius=0){
    const mesh=this.mesh
    if(mesh.count===this.limit)return
    this.reach?.setXY(mesh.count,station,radius)
    mesh.setMatrixAt(mesh.count,matrix)
    mesh.setColorAt(mesh.count++,color)
  }
  seal(centre){
    const m=this.mesh
    m.visible=m.count>0
    if(!m.visible)return
    if(this.reach){
      this.reach.clearUpdateRanges()
      this.reach.addUpdateRange(0,m.count*2)
      this.reach.needsUpdate=true
    }
    for(const a of [m.instanceMatrix,m.instanceColor]){
      a.clearUpdateRanges()
      a.addUpdateRange(0,m.count*a.itemSize)
      a.needsUpdate=true
    }
    if(this.shadows)this.shadows.order(centre)
    else m.computeBoundingSphere()
  }
  dispose(){this.mesh.removeFromParent();if(this.owns)this.mesh.geometry.dispose();this.mesh.dispose()}
}

function petals(){
  // Half-folded falling flowers, initialized with a seed per tree.
  const g=new T.BufferGeometry()
  const points=[],phase=[],colors=[]
  const r=rng(69543)
  for(let i=0;i<52;i++){
    const z=r()*7-3.5,x=r()*8-6
    const y=5.2+r()*2.2,a=TAU*r(),u=.0135+r()*.0174
    const tint=.672+.328*r()
    for(const [dx,dy,dz] of [[-1,0,0],[0,.69,.43],[1.18,0,0],[-1,0,0],[1.18,0,0],[0,-.81,.4]]){
      points.push(x+dx*u,y+dy*u,z+dz*u)
      phase.push(a)
      colors.push(1.12,.696*tint,.776*tint)
    }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('phase',new T.Float32BufferAttribute(phase,1))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  return g
}
function falling(ctx){
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  mat.customProgramCacheKey=()=>'kr-blossom-fall'
  mat.onBeforeCompile=shader=>{
    shader.uniforms.krTime=ctx.clock
    shader.vertexShader='uniform float krTime; attribute float phase;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float t=fract(.123*krTime+phase*.157+instanceMatrix[3].z*.017);
      transformed.x+=sin(t*9.+phase)*.53-t*2.7;
      transformed.z+=sin(t*11.+phase)*.71;
      transformed.y-=t*6.77;
    `)
  }
  return mat
}

export class Trees{
  constructor(root,ctx){
    this.ctx=ctx
    this.stands=[]
    this.materials=[]
    const {art}=ctx
    const put=(geo,mat,n,label,casts=false,owns=true)=>{
      const stand=new Stand(root,geo,mat,n,label,casts,owns)
      this.stands.push(stand)
      if(!this.materials.includes(mat))this.materials.push(mat)
      return stand
    }
    this.understory=new Understory(ctx,put,leaves)
    if(ctx.shore)this.foreshore=new Foreshore(ctx,put,treeline,leaves)
    if(ctx.cuts)this.canopy=new Canopy(ctx,put,treeline)
    const bark=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
    const foliage=treeline(leaves(art?.canopy,ctx),ctx)
    const timber=treeline(bark.clone(),ctx)
    if(Number.isFinite(seongsuStation(ctx.route))){
      this.makeGarden=()=>new SouthGarden(ctx,put,leaves,bark)
    }
    const sheet=this.sheet=floretSheet()
    const bloom=treeline(leaves(sheet??art?.canopy,ctx),ctx)
    const twigs=fineDetail(bark.clone(),ctx)
    const tips=fineDetail(leaves(art?.canopy,ctx),ctx)
    const flowers=fineDetail(leaves(sheet??art?.canopy,ctx),ctx)
    this.templates=[0,1,2].map(i=>{
      const cherry=i!==0
      const groups=grow({x:0,z:0,h:8,cherry,base:0,d:8.9,ux:-1,uz:0,i:133+i*351,dx:0,dz:0})
      return {
        trunk:put(limbs(groups,false),timber,cherry?124:272,'limbs',true),
        twig:put(limbs(groups,true),twigs,48,'twigs'),
        crown:put(shoots(groups,false,cherry),cherry?bloom:foliage,cherry?124:272,cherry?'cherry':'canopy',true),
        leaves:put(shoots(groups,true,cherry),cherry?flowers:tips,72,'boughs')
      }
    })
    const cone=art?.fir?treeline(needles(art.fir,{value:0}),ctx):foliage
    const core=fir(false,false),tipsGeo=firTips(core)
    this.pine=put(core,cone,1184,'fir',true)
    const fineFir=fineDetail(art?.fir?needles(art.fir,{value:0}):leaves(art?.canopy,ctx),ctx)
    // The shadow of a tree at a hairpin can reach another leg of the
    // road even though the two positions are far apart in route metres.
    this.needles=put(tipsGeo,fineFir,60,'needles')
    this.groves=[12,13,14].map(i=>put(clump(i,i===14?.67:.94),foliage,640,'distant trees'))
    if(ctx.region==='cross'&&ctx.doc.info.n!==3&&art?.canopy){
      this.vines=put(clump(4),foliage,448,'cross-country foliage',true)
      if(ctx.doc.info.n===1)this.sprig=put(clump(9),foliage,756,'Ara vine tips',true)
    }
    this.banks=[0,1,2,4,5,6,7].map(i=>put(clump(i),foliage,236,'park border'))
    if(ctx.urban){
      this.wells=put(treeWell(),bark,192,'tree wells')
      const flower=this.flower=flowerSheet()
      const mesh=leaves(flower??art?.canopy,ctx)
      this.beds=[0,1,2,3].map(i=>put(clump(i,1,2),mesh,641,'flowerbeds',true))
    }
    this.petals=put(petals(),falling(ctx),19,'falling petals')
    if(ctx.region==='jeju'){
      const [trunk,fronds]=palm()
      const rough=new T.MeshLambertMaterial({map:art?.bark??null,color:0x947459})
      this.stem=put(trunk,rough,36,'island palms',true)
      const canopy=leaves(null,ctx,true)
      this.fronds=put(fronds,canopy,8,'island fronds',true)
      this.palmLOD=put(distantPalm(fronds),canopy,this.stem.limit,'distant fronds')
    }
  }
  update(s,high,focus,camera){
    const {route,index,climb,urban,han,coast,terrain}=this.ctx
    const key=Math.floor(s/treePage)+'|'+high+'|'+(focus?.name??'')
    if(this.key===key)return
    this.key=key
    if(this.makeGarden&&!this.garden&&Math.abs(seongsuOffset(route,s))<692)this.garden=this.makeGarden()
    this.ctx.penumbra.trees.length=0
    for(const stand of this.stands)stand.reset()
    const centre=route.sample(s,true,true)
    const from=Math.max(0,Math.floor(s-(high?166:97)))
    const to=Math.min(Math.ceil(s+(high?318:199)),route.length)
    const treeRange=high?302:183
    const spacing=urban?14:climb?7:han?9:13
    const jamsil=this.ctx.primary.find(p=>p.item.name==='잠실대교')
    const olympic=this.ctx.primary.find(p=>p.item.name==='올림픽대교')
    const jeju=this.ctx.region==='jeju'
    const street=this.ctx.street
    const inventory=[...this.ctx.corridor.signs,...street.trees]
      .filter(row=>row.kind==='tree'&&row.s>=from&&row.s<to&&!street.replaced.has(row))
    const dense=climb||!urban&&!han&&!coast
    for(let j=from;j<to;j++){
      if(index.on('bridge',j,3)||index.on('tunnel',j,8)||underBridge(this.ctx.crossings,j,8))continue
      const r=route.sample(j,true,true)
      const distance=Math.abs(j-s)
      const saddle=this.ctx.land?.ihwa?saddleWeight(route,j):0
      for(const side of [-1,1]){
        const bank=seongsuOffset(route,j)
        if(bank>-197&&bank<382)continue
        if(street.occupied(j,side))continue
        // Leave the former railway platform and the estuary forecourt open.
        if(this.ctx.region==='cross'){
          const leg=route.info.n
          if(side<0&&(leg===5&&route.length-j<189||leg===6&&j<247))continue
          if(leg===27&&route.length-j<82)continue
          if(this.ctx.booths.some(p=>p.side===side&&Math.abs(j-p.s)<4))continue
        }
        const seed=j*87+side*43+1225
        const cover=this.ctx.roadside.cover(j,side)
        const plain=cover==='farm'||cover==='sand'||cover==='industry'
        const riparian=waterSide(cover)||han&&side<0
        const gap=clearView(this.ctx,r,side,focus)
        const poplar=(j>jamsil?.s-1490&&j<jamsil?.s-68)||(j>olympic?.s-611&&j<olympic?.s-41)
        const patch=Math.floor(j/61)+side*176
        const flower=!(bank>-197&&bank<426)&&!poplar&&(urban||han||this.ctx.region==='namsan')&&hash(seed+673)<(han?.57:.43)
        const natural=this.canopy&&!gap&&!riparian&&!urban&&!plain&&!built(cover)
        const wild=natural&&(cover==='forest'||saddle>.44)
        if(natural)this.canopy.verge(r,side,cover,this.ctx.roadside.read(j),distance,high,seed)
        const line=side*(wild?7.43+hash(seed+5)*1.58:
          (urban?9.79:8.36)+hash(seed+5)*(urban||han?1.38:3.61))
        const base=poplar?11:plain?31:wild?4:cover==='forest'?6:cover==='park'?9:spacing
        const block=Math.floor(j/base)
        const shift=hash(block*167+side*41)
        const slot=Math.floor((side<0?.126:.421)*base+shift*base*.49)
        const vigorous=urban||han||hash(patch*5961+seed)>(.42*hash(patch*311))
        if(j%base===slot&&vigorous&&!gap&&Math.abs(r.curvature)<.076){
          const shelf=this.ctx.shore?.at(j,side)
          const [x,y,z]=at(r,line,shelf?.edge?bankHeight(shelf,line)-.23:-.23)
          if(!index.nearest(x,z,urban?7.92:7.24)&&(!riparian||hash(seed)>.891)&&!terrain.shore.kind(x,z)){
            if(urban){
              m.makeRotationY(r.yaw).scale(v.set(1.28,.665,1.42)).setPosition(x,y+.231,z)
              this.wells.put(m,tint.setRGB(.859,.897,.963))
            }
            const pine=(climb||cover==='forest')&&!jeju&&hash(seed+2)>(wild?.751+.209*saddle:.373)
            const yaw=r.yaw+(side<0?Math.PI:0)+(hash(seed+28)-.5)*(urban?.749:1.261)
            const h=(poplar?13.52:pine?10.6:jeju?5.412:flower?7.28:7.83)*(.747+.479*hash(seed+9))
            const sx=h*(poplar?.411+hash(seed+12)*.128:jeju?1.11+.361*hash(seed):.721+.388*hash(seed+12))
            const oak=this.canopy&&!flower&&!jeju&&!poplar&&!pine&&(wild||hash(seed+472)<.65)
            if(oak){
              const height=wild?9.12+hash(seed+99)*5.75:h*1.086
              this.canopy.tree(r,line,height,height*(.783+.37*hash(seed+52)),seed,Math.min(treeRange,high?211:139))
              continue
            }
            this.ctx.penumbra.trees.push({s:j,lane:line,height:h*.644,radius:sx*(pine?.252:.361)})
            const light=.771+.335*hash(seed+56)
            const yellow=flower?0:hash(patch*441+side)*.242+hash(seed+48)*.146
            tint.setRGB((.841+yellow)*light,(.924+.121*yellow)*light,(1.068-.773*yellow)*light)
            const island=jeju&&this.stem.mesh.count<this.stem.limit&&distance<(high?121:71)&&
              (cover==='park'||cover==='homes'||hash(seed+42)<.397)
            if(island){
              const w=h/6.892
              m.makeRotationY(yaw).scale(v.set(w,w,w)).setPosition(x,y,z)
              this.stem.put(m,tint)
              if(high&&distance<36&&this.fronds.mesh.count<this.fronds.limit)this.fronds.put(m,tint)
              else this.palmLOD.put(m,tint)
            }else if(pine){
              m.makeRotationY(yaw).scale(v.set(sx,h,sx)).setPosition(x,y,z)
              this.pine.put(m,tint,j,treeRange)
              const reach=high?72:33
              if(distance<reach+treePage)this.needles.put(m,tint,j,reach)
            }else{
              const proxy=this.templates[flower?1+(seed%2):0]
              m.makeRotationY(yaw).scale(v.set(sx/8,h/8,sx/8)).setPosition(x,y,z)
              proxy.trunk.put(m,tint,j,treeRange)
              proxy.crown.put(m,tint,j,treeRange)
              const reach=high?45:24
              if(distance<reach+treePage){
                proxy.twig.put(m,tint,j,reach)
                proxy.leaves.put(m,tint,j,reach)
                if(high&&flower&&distance<35)this.petals.put(m,tint)
              }
            }
          }
        }
        if(distance<(high?104:63)&&!gap&&(!urban||j%4===0)&&Math.abs(r.curvature)<.07&&hash(seed+13)>(plain?.53:climb?.071:.146)){
          if(urban&&side<0&&j>1916&&j<2104)continue
          const line=side*(urban?7.959:7.44+hash(seed+7)*.59)
          const shelf=this.ctx.shore?.at(j,side)
          const [x,y,z]=at(r,line,urban?.097:shelf?.edge?bankHeight(shelf,line)-.081:-.081)
          if(index.nearest(x,z,urban?7.624:6.85))continue
          if(urban){
            const intensity=.853+.17*hash(seed+363)
            m.makeRotationY(r.yaw).scale(v.set(1,1,1.24)).setPosition(x,y-.097,z)
            this.wells.put(m,tint.setRGB(intensity,intensity,intensity))
          }
          const i=urban||han?3+Math.floor(hash(seed+821)*4):Math.floor(hash(seed+823)*(climb||plain?3:5))
          const h=(i>=3?.86:.39)*(.573+.86*hash(seed+77))
          m.makeRotationY(hash(seed+7)*TAU).scale(v.set(1.33,h,1.13)).setPosition(x,y,z)
          this.banks[i].put(m,tint.setRGB(.956,.937,1.014),j,high?89:48)
        }
      }
    }
    for(const tree of inventory){
      const [x,n]=tree.xy,z=-n
      if(index.nearest(x,z,7.86)||terrain.shore.kind(x,z))continue
      const r=route.sample(tree.s,true)
      const line=(x-r.x)*r.dn+(z-r.z)*r.dx
      if(clearView(this.ctx,r,Math.sign(line),focus))continue
      const point=seongsuOffset(route,tree.s)
      const limit=point> -195&&point<417?this.garden?.decks:null
      if(limit&&line<0&&point> -55)continue
      const rise=6.8+hash(x*54+z)*3.3
      const h=limit?treeClearance(limit,x,z,r.y,rise):rise
      if(limit&&this.garden.touchesStone(x,z,h*.55))continue
      if(h<1.6)continue
      const proxy=this.templates[0]
      const shade=.711+hash(n)*.29
      tint.setRGB(shade,.97*shade,.89*shade)
      m.makeRotationY(hash(n)*TAU).scale(v.set(h/9,h/8,h/9)).setPosition(x,roadLevel(this.ctx,x,z)-.076,z)
      proxy.trunk.put(m,tint,tree.s,treeRange)
      proxy.crown.put(m,tint,tree.s,treeRange)
      this.ctx.penumbra.trees.push({s:tree.s,lane:line,height:h*.614,radius:h*.311})
    }
    // A fixed world lattice is stable when streaming through hairpins.
    if(!urban){
      const step=dense?10:19
      const radius=dense?high?23:15:high?13:10
      // A tree's species and silhouette belong to its site. Using its
      // distance to the current grid centre swapped entire trees on bends.
      // Keep the more detailed specimen within the fixed road corridor.
      const x0=Math.floor(centre.x/step),z0=Math.floor(centre.z/step)
      const forestEdge=dense?31:51
      // Account for a whole grid cell, a page advance and rounding.
      const outer=-(step*(radius-Math.SQRT2)-treePage-1)
      for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++){
        if(i*i+j*j>radius*radius)continue
        const a=x0+i,b=z0+j,k=a*52969+b*7837
        const patch=hash(Math.floor(a/4)*1765+Math.floor(b/5)*3671)
        if(hash(k+83)<(dense?.021+.221*patch:.21+.45*patch))continue
        const x=(a+hash(k+1))*step,z=(b+hash(k+9))*step
        const edge=index.nearest(x,z,this.ctx.roadside.info?171:forestEdge)
        if(edge?.distance<16.7||terrain.shore.kind(x,z))continue
        if(edge&&this.ctx.roadside.info){
          const bank=seongsuOffset(route,edge.s)
          if(bank>-55&&bank<385&&edge.lane<0)continue
          const tag=this.ctx.roadside.cover(edge.s,edge.lane)
          if((built(tag)||tag==='sand'||tag==='farm'||waterSide(tag))&&hash(k+711)>.034){
            // A water-facing shoulder does not describe the hillside on
            // the other bank. Reject wet cells above, then recognise the
            // rising shore beyond the actual mapped water polygon.
            if(!terrain.shelf||!waterSide(tag)||edge.distance<34||
              terrain.raw(x,z)<edge.y+2.2||tag==='sea'||!this.ctx.cuts?.highland)continue
          }
        }
        if(focus){
          const u=focus.xy[0]-centre.x,w=-focus.xy[1]-centre.z
          if(Math.abs(u*(z-centre.z)-w*(x-centre.x))<17*Math.hypot(u,w))continue
        }
        const rise=(jeju?3.8:6)+hash(k+71)*(climb?14:jeju?3.8:8)
        const y=terrain.surface(x,z,null).h
        const local=edge&&seongsuOffset(route,edge.s)
        const h=local!=null&&local> -202&&local<408&&this.garden?
          treeClearance(this.garden.decks,x,z,y,rise):rise
        if(h<1.681)continue
        const w=h*(.756+.476*hash(k+91))
        if(this.garden&&this.garden.touchesStone(x,z,w*.55))continue
        m.makeRotationY(hash(k+14)*TAU).scale(v.set(w,h,w)).setPosition(x,y-1.39,z)
        const shade=.681+.459*hash(k+356)
        const yellow=hash(k+761)*.366
        tint.setRGB((.831+yellow)*shade,shade,(.917-.411*yellow)*shade)
        if(climb&&hash(k)>.439)this.pine.put(m,tint,0,outer)
        else if(high&&edge&&edge.distance<forestEdge&&hash(k+842)>.619){
          const proxy=this.templates[0]
          m.makeRotationY(hash(k+14)*TAU).scale(v.set(w/8,h/8,w/8)).setPosition(x,y-1.39,z)
          proxy.trunk.put(m,tint,0,outer);proxy.crown.put(m,tint,0,outer)
        }else this.groves[Math.floor(hash(k+6)*3)].put(m,tint,0,outer)
      }
    }
    if(this.vines)crossPlantings(this.ctx,s,high,([x,y,z],yaw,tilt,w,h,d,key,shoot,station)=>{
      const value=.79+.48*hash(key+814)
      m.makeRotationY(yaw).multiply(plantRoll.makeRotationZ(tilt))
        .scale(v.set(w,h,d)).setPosition(x,y,z)
      const shade=shoot?tint.setRGB(.783*value,.92*value,.676*value):tint.setRGB(.812*value,.923*value,.837*value)
      const group=shoot?this.sprig:this.vines
      group.put(m,shade,station,high?108:73)
    })
    this.garden?.stream(s,high,this.templates[0],this.understory)
    this.foreshore?.update(s,high)
    this.understory.refresh(s,high)
    if(this.beds)fillBeds(this.ctx,this.beds,s,high)
    for(const stand of this.stands)stand.seal(centre)
  }
  dispose(){
    for(const s of this.stands)s.dispose()
    for(const m of this.materials)m.dispose()
    this.canopy?.dispose()
    this.sheet?.dispose()
    this.garden?.dispose()
    this.flower?.dispose()
  }
}

// SPDX-License-Identifier: MIT
import * as T from 'three'
import {hash,clamp,mix,smooth} from '../../route.js'
import {groundShader} from './sunprint.js'
import {turf,forecourtStone} from './groundcover.js'
import {ridgeCover} from './catchment.js'
import {Water} from './water.js'
import {Basins,waterEdges} from './basin.js'
import {Shelf} from './shelf.js'
import {built} from './roadside.js'
import {bridgeType} from './guide.js'

// Pack coordinates are east, north in metres. Only the scene's z is flipped.
export function elevation(pack,x,z){
  const {dx,x:e,n,width:w,height:h,grid}=pack
  const u=clamp((x-e)/dx,0,w-1.000001),v=clamp((-z-n)/dx,0,h-1.000001)
  const j=Math.floor(u)+w*Math.floor(v)
  return mix(mix(grid[j],grid[j+1],u%1),mix(grid[j+w],grid[j+w+1],u%1),v%1)
}

// Even/odd scan conversion retains islands within the water polygons. The
// table is indexed by row, so a 2,000-point coastline isn't tested per vertex.
export class Shore{
  constructor(pack,special){
    const polys=pack.water??special?.river?.map(ring=>({kind:'river',rings:[ring]}))??[]
    this.bands=new Map()
    this.kinds=[]
    for(const {kind,rings} of polys){
      const id=this.kinds.push(kind)-1
      for(const ring of rings){
        for(let i=0;i<ring.length;i++){
          const [x,n]=ring[i],[x2,n2]=ring[(i+1)%ring.length]
          if(n===n2)continue
          const z=-n,z2=-n2
          const low=Math.min(z,z2),high=Math.max(z,z2)
          const edge={x,z,low,high,dx:(x2-x)/(z2-z),id}
          for(let k=Math.floor(low/96);k<=Math.floor(high/96);k++){
            if(!this.bands.has(k))this.bands.set(k,[])
            this.bands.get(k).push(edge)
          }
        }
      }
    }
  }
  spans(z){
    const edges=this.bands.get(Math.floor(z/96))
    if(!edges)return []
    const cuts=new Map()
    for(const {low,high,x,z:a,dx,id} of edges){
      if(z<low||z>=high)continue
      if(!cuts.has(id))cuts.set(id,[])
      cuts.get(id).push(x+(z-a)*dx)
    }
    const result=[]
    for(const [id,xs] of cuts){
      xs.sort((a,b)=>a-b)
      for(let j=1;j<xs.length;j+=2)result.push([xs[j-1],xs[j],this.kinds[id],id])
    }
    return result
  }
  kind(x,z){
    return this.spans(z).find(([lo,hi])=>x>=lo&&x<hi)?.[2]
  }
}
const lampColors=[0x5d794c,0x81965d,0xaab56c,0x6e945e]
const passColors=[0x344f3e,0x476e4c,0x617a54,0x577351]
const streetColors=[0xaaa396,0xafa999,0xb6afa1,0xb2a895]
const earthColors=[0x6d755b,0x818a61,0x84915f,0x93a06f]
const swatches=[lampColors,passColors,streetColors,earthColors].map(q=>q.map(c=>new T.Color(c)))

function terrainMaterial(ctx){
  const {art}=ctx
  const textured=art?.grass&&art?.rock
  const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  if(!textured)return m
  const woodland=!!(ctx.land&&art.groves&&ctx.land.name!=='han'&&!ctx.urban)
  m.customProgramCacheKey=()=>woodland?'kr-earth-canopy':'kr-earth-cover'
  m.onBeforeCompile=shader=>{
    groundShader(shader,ctx)
    if(woodland){
      shader.uniforms.krWoods={value:art.groves}
      shader.uniforms.krGrove={value:new T.Vector3(ctx.land.wood,ctx.land.bank,Number(ctx.region==='jeju'))}
    }
    shader.uniforms.fieldTile={value:art.grass}
    shader.uniforms.soilTile={value:art.dirt??art.grass}
    shader.uniforms.stoneTile={value:art.basalt?.face??art.rock}
    shader.uniforms.sandTile={value:art.sand??art.rock}
    shader.uniforms.krCut={value:new T.Vector2(Number(!!ctx.climb),Number(!!ctx.urban))}
    const vary='varying vec3 krEarth,krSlope; varying vec4 krDistrict;\n'
    shader.vertexShader=vary+'attribute vec4 krCover;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nkrEarth=position;krSlope=normal;krDistrict=krCover;')
    shader.fragmentShader=vary+(woodland?'uniform sampler2D krWoods;uniform vec3 krGrove;\n':'')+
      'uniform sampler2D fieldTile,soilTile,stoneTile,sandTile;uniform vec2 krCut;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      ${turf('fieldTile','soilTile')}
      vec2 p=krEarth.xz;
      float weed=sodMat.g;
      float d=length(cameraPosition-krEarth);
      vec3 terrainN=normalize(krSlope);
      float grade=1.-abs(terrainN.y);
      // Average normals give continuous exposure across adjacent triangles.
      // Project strata against both banks of a bend instead of stretching
      // a top-down sample over the cut. Soil carries into their crevices.
      float layers=dot(p,vec2(.163,-.094))-.913*krEarth.y;
      vec2 face=terrainN.xz*terrainN.xz;
      float side=(face.x+.013)/(face.x+face.y+.026);
      vec2 bent=.028*(sodBed.rb-vec2(.16,.077));
      vec3 east=texture2D(stoneTile,vec2(p.y,layers)/vec2(27.,15.)+bent).rgb;
      vec3 north=texture2D(stoneTile,vec2(p.x,layers)/vec2(31.,16.)-bent+.432).rgb;
      vec3 formation=mix(north,east,side);
      float chip=dot(formation,vec3(.324,.587,.089));
      float oxide=smoothstep(.142,.302,sodBed.r);
      vec3 slate=mix(vec3(chip),formation,.38)*mix(vec3(.797,.936,.993),vec3(1.15,.914,.803),oxide);
      float fissure=1.-smoothstep(.038,.129,chip);
      float reliefKr=.44*(chip-.127)+.52*(sodBed.g-.14)+.138*(sodLight-.914);
      float scarp=smoothstep(.106,.392,grade+reliefKr);
      float rockMask=max(krDistrict.z,scarp*mix(.48,.994,krCut.x));
      vec3 moss=sodField*vec3(.436,.573,.484);
      vec3 granite=mix(slate*(.847+.219*sodLight),moss,.61*fissure);
      vec3 bed=sodField*mix(vec3(1.),vec3(.703,.762,.779),krCut.x);
      bed=mix(bed,diffuseColor.rgb*(.734+.268*sodLight),.208+.792*krCut.y);
      bed=mix(bed,sodSoil,smoothstep(.037,.239,grade)*(.24+.51*sodDry));
      vec2 farm=mat2(.822,-.569,.569,.822)*p/vec2(36.81,61.84);
      vec2 aa=max(fwidth(farm),vec2(.0007));
      vec2 furrow=abs(fract(farm+.5)-.5);
      vec2 ridges=1.-smoothstep(vec2(.011)-aa,vec2(.011)+aa,furrow);
      float line=max(ridges.x,ridges.y)*(1.-smoothstep(.038,.21,max(aa.x,aa.y)));
      float seed=fract(sin(dot(floor(farm),vec2(61.231,3.716)))*1717.794);
      float row=cos(farm.x*171.62)*(1.-smoothstep(.001,.024,aa.x));
      vec3 crop=mix(vec3(.122,.182,.075),vec3(.323,.351,.067),seed)*(.817+row*.132+.761*weed);
      crop=mix(crop,vec3(.208,.17,.081),line);
      vec3 sand=texture2D(sandTile,p*.071).rgb;
      vec3 beach=vec3(.71,.52,.311)*(.486+.801*sand.r+.212*weed);
      vec3 built=vec3(.265,.259,.241)*(.637+.79*weed);
      bed=mix(bed,crop,krDistrict.x);
      bed=mix(bed,beach,krDistrict.y);
      bed=mix(bed,built,krDistrict.w);
      float hillMask=krCut.y*smoothstep(39.,83.,krEarth.y);
      if(krCut.y>.5){
        ${forecourtStone}
        float forecourt=(1.-smoothstep(93.,177.,d))*(1.-smoothstep(.023,.148,grade));
        bed=mix(bed,stoneKr,forecourt);
        bed=mix(bed,sodField*vec3(.512,.603,.659),hillMask);
      }
      diffuseColor.rgb=mix(bed,granite,rockMask);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.044,.108,.098),.59*smoothstep(365.,1770.,d));
      ${woodland?ridgeCover:''}
      diffuseColor.rgb*=1.-groundShadowKr()*mix(.26,.55,smoothstep(16.,53.,d));
      float reliefHeight=mix(sodRelief,.228*chip-.042*fissure,rockMask);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      // Shading only. The clipped DEM, shores, route and collision checks
      // all use the existing positions. Bound normal changes at grazing angles.
      vec3 krU=dFdx(-vViewPosition),krV=dFdy(-vViewPosition);
      vec3 krA=cross(krV,normal),krB=cross(normal,krU);
      float detKr=dot(krU,krA);
      vec3 krBump=(krA*dFdx(reliefHeight)+krB*dFdy(reliefHeight))*
        sign(detKr)/max(1.e-8,abs(detKr));
      float closeKr=1.-smoothstep(37.,126.,d);
      normal=normalize(normal-krBump*closeKr*inversesqrt(1.+5.61*dot(krBump,krBump)));
    `).replace('#include <fog_fragment>',`
      vec3 beforeMist=gl_FragColor.rgb;
      #include <fog_fragment>
      #if defined(USE_FOG) && defined(FOG_EXP2)
        // On a clear day the distant ridgeline rises above the basin haze.
        // Leave the fog setting and the exposure of nearby surfaces alone.
        float hazeKr=fogDensity*vFogDepth;
        float airKr=exp(-.326*hazeKr*hazeKr)-exp(-hazeKr*hazeKr);
        gl_FragColor.rgb+=hillMask*airKr*(beforeMist-fogColor);
      #endif
    `)
  }
  return m
}
// A terrain page moves by 64 m. Keep each nested sample interval a
// divisor of that stride. The old 12/24 m lattice changed the phase of
// every distant field, river and hillside at once. Snap the outer rows
// (where intervals exceed 64 m) to a fixed projected-world grid too.
function ticks(high,origin){
  const half=[]
  for(let i=0;i<160;i+=high?4:8)half.push(i)
  for(let i=160;i<224;i+=high?8:16)half.push(i)
  for(let i=224;i<448;i+=high?16:32)half.push(i)
  for(let i=448;i<=1088;i+=high?32:64)half.push(i)
  const far=high?128:192,count=high?18:12
  const axis=half.slice(1).reverse().map(x=>-x).concat(half)
  const left=Math.ceil((origin-1088)/far),right=Math.floor((origin+1088)/far)
  for(let i=1;i<=count;i++){
    axis.unshift((left-i)*far-origin)
    axis.push((right+i)*far-origin)
  }
  return axis
}
function grid(vertices,triangles,extra,name,size){
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(vertices,3))
  geometry.setAttribute(name,new T.BufferAttribute(extra,size))
  geometry.setIndex(triangles)
  if(name==='color')geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  return geometry
}

// The height envelope is local. Broad DEM cells are cropped at road cuts,
// never fed back into the grade or trainer. A second nearby branch of a
// switchback participates even when it is far outside the current draw window.
export class Terrain{
  constructor(root,ctx){
    this.root=root
    this.ctx=ctx
    this.shore=new Shore(ctx.pack,ctx.special)
    if(!ctx.han)this.basins=new Basins(ctx.pack,this.shore)
    if(ctx.land&&!ctx.han&&!ctx.urban&&ctx.pack.water?.length)this.shelf=new Shelf(ctx,this.basins)
    this.cityGrid=new Set()
    // In SRTM the roofs of flat river districts appear as isolated hills.
    // Clip them only within the footprint neighbourhood. Distant relief stays.
    for(const [x,n] of ctx.special?.buildings??[]){
      const a=Math.floor(x/115),b=Math.floor(-n/115)
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)this.cityGrid.add((a+i)*65536+b+j)
    }
    // Index foundation catchments once. Satellite elevations in the sports
    // complex include the roof; its entire mapped precinct is one podium.
    this.pads=new Map()
    for(const l of ctx.special?.landmarks??[]){
      if(bridgeType(l.type))continue
      const yard=({oct:10,pavilion:8,tower:24,theatre:44,stadium:l.width*.53,king:7})[l.type]??Math.min(120,l.width*.53)
      const reach=yard+114
      const [x,n]=l.xy
      for(let i=Math.floor((x-reach)/128);i<=Math.floor((x+reach)/128);i++){
        for(let j=Math.floor((-n-reach)/128);j<=Math.floor((-n+reach)/128);j++){
          const cell=i*65536+j
          if(!this.pads.has(cell))this.pads.set(cell,[])
          this.pads.get(cell).push({x,z:-n,yard,base:l.base})
        }
      }
    }
    this.ground=terrainMaterial(ctx)
    this.water=new Water(ctx)
    this.rebuilds=0
  }
  raw(x,z){return elevation(this.ctx.pack,x,z)}
  surface(x,z,kind,id){
    const {han,urban,coast,climb,index}=this.ctx
    const r=index.nearest(x,z,urban?101:62)
    const d=r?.distance??Infinity
    const dem=this.raw(x,z)
    let h=dem-(urban?10:han?5:0)
    const ocean=kind==='sea'
    let water=ocean?0:han?2.94:Math.max(0,dem-.87)
    if(kind&&!ocean&&this.basins){
      if(id===undefined)id=this.shore.spans(z).find(([a,b,k])=>k===kind&&x>=a&&x<b)?.[3]
      water=this.basins.level(id,x,z,water)
    }
    if(r){
      const tunnel=index.on('tunnel',r.s)
      const bridge=index.on('bridge',r.s)
      const dr=bridge?3.85:1.34
      const cut=r.y-dr
      const w=smooth(13,60,d)
      // Leave the decorative services and distant cliffs visible.
      h=mix(cut,Math.min(h,cut+Math.max(0,d-13)*(climb?.87:.43)),w)
      if(tunnel)h=Math.min(h,cut+Math.max(0,d-9)*.54)
      if(this.shelf&&kind&&!ocean){
        const low=Math.min(water,r.y-.89+Math.max(0,d-12)*.038)
        water=mix(low,water,smooth(22,62,d))
      }else if(d<36)water=Math.min(water,r.y-.89+Math.max(0,d-12)*.064)
    }
    const town=(han||urban)&&this.cityGrid.has(Math.floor(x/115)*65536+Math.floor(z/115))
    if(han&&!kind)h=Math.max(3.14,Math.min(h,town?7.16:13.4+(d===Infinity?84:0)))
    if(urban&&!kind){
      // City levelling ends outside mapped blocks. Preserve the measured
      // crown of Bugak above the palace, even on the northernmost DEM rows.
      if(town||r)h=Math.max(18.5,Math.min(h,town?22.1:30))
      else h=Math.max(18.5,mix(h,dem,smooth(66,136,dem)))
    }
    const pads=this.pads.get(Math.floor(x/128)*65536+Math.floor(z/128))
    if(pads)for(const l of pads){
      const shift=Math.max(0,Math.hypot(l.x-x,l.z-z)-l.yard)
      if(shift>=114)continue
      const clip=Math.min(h,l.base-.27+shift*.43)
      const floor=d>14&&climb?Math.max(clip,l.base-.51-shift*.42):clip
      h=mix(floor,h,smooth(76,114,shift))
    }
    if(han&&d<42&&!kind&&!index.on('bridge',r.s)&&!index.on('tunnel',r.s)){
      // The national route has a different vertical datum to the shorter
      // Han ride. Anchor the toe of its embankment before smoothing into
      // the district's flat foundation level, without raising the water.
      h=mix(r.y-1.34,h,smooth(14,42,d))
    }
    if(urban&&d<101&&!kind){
      // Meet the city forecourts continuously. SRTM between buildings
      // contains large pits caused by sparse samples around roof returns.
      h=mix(r.y-.413,h,smooth(42,101,d))
    }
    if(d<14)h=Math.min(h,r.y-(urban?.38:1.04))
    if(this.shelf&&!kind)h=this.shelf.bank(x,z,h,d)
    if(kind)h=Math.min(h,water-1.32)
    else water=Math.min(water,h-.19,coast?0:Infinity)
    if(this.water?.seongsu)h=this.water.seongsu.ground(h,r,kind,x,z)
    return {h,water,ocean,edge:r}
  }
  clear(){
    for(const m of [this.land,this.sheet])if(m){
      m.removeFromParent()
      m.geometry.dispose()
    }
    this.land=this.sheet=null
  }
  update(mid,high){
    const x0=Math.round(mid.x/64)*64,z0=Math.round(mid.z/64)*64
    const key=x0+'|'+z0+'|'+Number(high)
    if(key===this.key)return
    this.key=key;this.rebuilds++
    this.water.update(mid)
    const {urban,coast,climb}=this.ctx
    const palette=swatches[urban?2:climb?1:coast?3:0]
    const east=ticks(high,x0),south=ticks(high,z0),n=east.length
    const points=new Float32Array(n*n*3),colors=new Float32Array(n*n*3)
    const wave=new Float32Array(n*n*3),wet=new Float32Array(n*n*2)
    const ground=[],surface=[],rims=[]
    const cover=new Uint8Array(n*n*4),boundaries=new Map()
    for(let j=0;j<n;j++){
      const z=z0+south[j]
      const spans=this.shore.spans(z)
      for(let i=0;i<n;i++){
        const x=x0+east[i],k=i+n*j
        const span=spans.find(([a,b])=>x>=a&&x<b),kind=span?.[2]
        const {h,water,ocean,edge}=this.surface(x,z,kind,span?.[3])
        if(!kind&&this.ctx.roadside.info){
          // Resolve a broad field or beach once per 24 m cell outside
          // the 62 m road-cut band. Never extrapolate a tag to the horizon.
          let verge=edge
          if(!verge&&Math.max(Math.abs(east[i]),Math.abs(south[j]))<254){
            const e=Math.floor(x/24),a=Math.floor(z/24),cell=e*65536+a
            if(!boundaries.has(cell))boundaries.set(cell,this.ctx.index.nearest(e*24+12,a*24+12,183))
            verge=boundaries.get(cell)
          }
          if(verge){
            const land=this.ctx.roadside.cover(verge.s,verge.lane)
            const v=Math.round(255*(1-smooth(112,183,verge.distance)))
            if(land==='farm')cover[k*4]=v
            if(land==='sand')cover[k*4+1]=v
            if(land==='rock')cover[k*4+2]=v
            if(built(land))cover[k*4+3]=v
          }
        }
        points[k*3]=wave[k*3]=x
        points[k*3+1]=h
        wave[k*3+1]=water
        points[k*3+2]=wave[k*3+2]=z
        const col=palette[Math.floor(hash(x*449+z*643)*4)]
        col.toArray(colors,3*k)
        wet[k*2]=kind?1:0
        wet[k*2+1]=ocean?1:0
        if(i&&j){
          const a=k-n-1,b=k-n,c=k,d=k-1
          ground.push(a,d,c,a,c,b)
          const fill=wet[a*2]+wet[b*2]+wet[c*2]+wet[d*2]
          if(fill){
            surface.push(a,d,c,a,c,b)
            if(fill<4)rims.push(a,b,c,d)
          }
        }
      }
    }
    this.clear()
    const relief=grid(points,ground,colors,'color',3)
    relief.setAttribute('krCover',new T.BufferAttribute(cover,4,true))
    this.land=new T.Mesh(relief,this.ground)
    this.land.name='Korea • relief'
    this.land.receiveShadow=true
    this.root.add(this.land)
    if(surface.length){
      waterEdges(wave,wet,n,rims)
      this.sheet=new T.Mesh(grid(wave,surface,wet,'krChannel',2),this.water.material)
      this.sheet.name='Korea • mapped water'
      this.root.add(this.sheet)
    }
  }
  dispose(){this.clear();this.ground.dispose();this.water.dispose()}
}

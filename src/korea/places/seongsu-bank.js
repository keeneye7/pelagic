// SPDX-License-Identifier: MIT
// Geometry is computed at runtime from the stage's OSM shore, bridge axes,
// mapped building footprints and local piers. Canopies, façade materials,
// flood terrace and the visual cut below the verge are scenic estimates.
import * as T from 'three'
import {clamp,hash,mix,smooth} from '../../route.js'
import {seongsuStation,seongsuWeight} from './seongsu.js'
import {seongsuBlocks,seongsuTransform} from './seongsu-blocks.js'

const width=512,height=256,cell=1.25
const u0=-224,v0=-24
const riverLevel=2.94
const local=(frame,x,z)=>{
  const dx=x-frame.x,dz=z-frame.y
  return [frame.z*dx+frame.w*dz,frame.w*dx-frame.z*dz]
}
const world=(frame,u,v)=>[frame.x+frame.z*u+frame.w*v,frame.y+frame.w*u-frame.z*v]

// Bake only the curved interchange into a small local plan. R/G are the
// lower and upper ramps, B is the foot of a pier, A is its contact shadow.
// The shader intersects this with a moving ray, not a fixed image on water.
function rampField(ctx,frame,crossing){
  const data=new Uint8Array(width*height*4)
  const centre=ctx.route.sample(crossing,true,true).y
  const split=centre+9.52
  const area=[0,0],total=[0,0],piers=[]
  const draw=(a,b,r,channel)=>{
    const x0=(a[0]-u0)/cell,z0=(a[1]-v0)/cell
    const x1=(b[0]-u0)/cell,z1=(b[1]-v0)/cell
    const dx=x1-x0,dz=z1-z0,radius=r/cell
    const den=Math.max(.001,dx*dx+dz*dz)
    const lo=Math.max(1,Math.floor(Math.min(x0,x1)-radius-1))
    const hi=Math.min(width-2,Math.ceil(Math.max(x0,x1)+radius+1))
    const top=Math.max(1,Math.floor(Math.min(z0,z1)-radius-1))
    const end=Math.min(height-2,Math.ceil(Math.max(z0,z1)+radius+1))
    for(let j=top;j<=end;j++)for(let i=lo;i<=hi;i++){
      const u=i+.5-x0,v=j+.5-z0,t=clamp((u*dx+v*dz)/den)
      const d=Math.hypot(u-t*dx,v-t*dz)
      const cover=channel===3?1-smooth(0,radius,d):clamp(radius+.62-d)
      const k=4*(j*width+i)+channel
      data[k]=Math.max(data[k],Math.round(255*cover))
    }
  }
  for(const {row,nodes,spans} of ctx.corridor.decks){
    if(Math.abs(row.s-crossing)>395||row.atGrade)continue
    for(const seg of spans){
      const [x,n]=seg.start.point,[u,v]=seg.end.point
      const a=local(frame,x,-n),b=local(frame,u,-v)
      const y=seg.base-1.49
      const layer=Number(y>split)
      draw(a,b,row.width*.52,layer)
      if(a[1]<0||a[1]>height*cell+v0)continue
      area[layer]+=seg.distance
      total[layer]+=seg.distance*y
    }
    for(const {point:[x,n],yaw,mount,base} of nodes){
      if(!mount||mount.shared)continue
      const px=x+Math.cos(yaw)*mount.side,pz=-n-Math.sin(yaw)*mount.side
      if(ctx.terrain.shore.kind(px,pz)!=='river')continue
      piers.push({x:px,z:pz,h:base-riverLevel-1.26})
      const p=local(frame,px,pz)
      draw(p,p,1.33,2)
      draw(p,p,5.7,3)
    }
  }
  const map=new T.DataTexture(data,width,height)
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return {map,piers,levels:total.map((sum,i)=>area[i]?sum/area[i]:split+4*i-2)}
}

// A cylindrical range profile of the nearest support along each bearing.
// Two kilopixels are enough for the metre-wide legs. The projection depends
// on camera position, not camera rotation or animation time. Premultiplied
// ranges keep the end of a column still as it crosses an angular bin.
const bins=2048,radToBin=bins/(2*Math.PI)
function pierMap(){
  const map=new T.DataTexture(new Uint8Array(4*bins),bins,1)
  map.magFilter=map.minFilter=T.LinearFilter
  map.wrapS=T.RepeatWrapping
  return map
}
// The blue channel is free in the pier profile. Use it for the
// angular height of the additional north-bank survey. At these ranges a
// sub-metre camera move changes a contour by less than one bin.
function projectBuildings(heights,blocks,x,z,y){
  heights.fill(0)
  for(const [east,north,base,w,d,h] of blocks){
    const a=east-x,b=-north-z,distance=Math.hypot(a,b)
    const centre=(bins*.5+Math.atan2(b,a)*radToBin)|0
    const spread=Math.round(.44*Math.hypot(w,d)*radToBin/distance)
    const top=Math.round(255*clamp((base+h-y)/(distance*.19)))
    for(let i=centre-spread;i<=centre+spread;i++){
      const k=(i+bins)%bins
      heights[k]=Math.max(heights[k],top)
    }
  }
}
function projectPiers(map,piers,heights,x,z){
  const pixels=map.image.data
  pixels.fill(0)
  for(let i=0;i<bins;i++)pixels[i*4+2]=heights[i]
  for(const pier of piers){
    const u=pier.x-x,v=pier.z-z,d=Math.hypot(u,v)
    if(d<3||d>=352)continue
    const centre=bins*.5+Math.atan2(v,u)*radToBin
    const half=Math.atan2(1.13,d)*radToBin
    const height=clamp(pier.h/40)
    const fade=1-smooth(228,352,d)
    for(let i=Math.floor(centre-half-.5);i<=Math.ceil(centre+half);i++){
      const amount=Math.round(255*fade*clamp(half+.5-Math.abs(i+.5-centre)))
      const k=((i+bins)%bins)*4
      if(!amount||pixels[k+3]&&pixels[k]*352<d*pixels[k+3])continue
      pixels[k]=Math.round(d*amount/352)
      pixels[k+1]=Math.round(height*amount)
      pixels[k+3]=amount
    }
  }
  map.needsUpdate=true
}

// Extract a single facing bank, with an opening at the mouth of Jungnangcheon.
// Following the ring in the projected stage avoids drawing an inland strip
// along a guessed parallel offset on tight bends.
function shoreRows(pack,frame){
  const rows=[]
  for(const polygon of pack.water??[]){
    if(polygon.kind!=='river')continue
    const ring=polygon.rings[0].map(([x,n])=>local(frame,x,-n))
    for(let j=0;j<ring.length;j++){
      const [a,b]=ring[j],[c,d]=ring[(j+1)%ring.length]
      if(Math.max(a,c)<-826||Math.min(a,c)>3030||Math.max(b,d)<323||Math.min(b,d)>803)continue
      const first=Math.ceil(Math.max(-826,Math.min(a,c))/9)
      const last=Math.min(3030,Math.max(a,c))
      for(let i=first;i*9<last;i++){
        const v=mix(b,d,(i*9-a)/(c-a))
        if(v>323&&v<803)rows.push([i*9,v])
      }
    }
  }
  return rows.sort((a,b)=>a[0]-b[0])
}

// Only the Seongsu supplement is stored in decimetres. Its inverse
// projection fit is verified against every original point by the generator.
function extraBuildings(route){
  const [tx,tn,angle]=route.mode==='kr-cross-03'?seongsuTransform:[0,0,0]
  const c=.1*Math.cos(angle),s=.1*Math.sin(angle)
  return seongsuBlocks.map(([id,x,n,base,w,d,h,a])=>[
    x*c-n*s+tx,n*c+x*s+tn,base*.1,w*.1,d*.1,h*.1,a*.001+angle,id
  ])
}
function skylineGeometry(ctx,frame,blocks){
  const vertices=[],colours=[],details=[],index=[]
  const colour=new T.Color()
  const vertex=(x,y,z,tint,shade,u=0,v=0,style=0)=>{
    vertices.push(x,y,z)
    colour.setHex(tint).multiplyScalar(shade)
    colours.push(colour.r,colour.g,colour.b)
    details.push(u,v,style)
    return vertices.length/3-1
  }
  const quad=(a,b,c,d)=>index.push(a,b,d,b,c,d)
  // Clad existing structures and close gaps from the separate OSM survey.
  // The service core occupies the top of a surveyed mass, staying beneath
  // the supplied roof level. Do not infer taller buildings to fill a gap.
  const city=ctx.special.skyline??[]
  for(const [i,[x,n,base,w,d,h,angle,id]] of city.concat(blocks).entries()){
    const [u,v]=local(frame,x,-n)
    if(i<city.length&&(v<377||u< -1490||u>3100||Math.hypot(u,v)>3200))continue
    const glass=h>=117,key=hash(id+184)
    const tint=glass?(key>.5?0x24577d:0x246487):key>.62?0xb5aa92:key>.36?0x829aa8:0xadb4b5
    const cs=Math.cos(angle),sn=Math.sin(angle)
    const axis=(a,b)=>[x+a*cs+b*sn,-n+b*cs-a*sn]
    const top=base+h
    const cap=i>=city.length&&h>30&&key<.8?2.6+key*3.26:0
    const l=.5*w+.19,r=.5*d+.19
    const box=(halfW,halfD,y0,y1,tone,shift)=>{
      const points=[axis(-halfW+shift,-halfD),axis(halfW+shift,-halfD),
        axis(halfW+shift,halfD),axis(-halfW+shift,halfD)]
      const first=vertices.length/3
      for(let j=0;j<4;j++){
        const [x0,z0]=points[j],[x1,z1]=points[(j+1)%4]
        const span=Math.hypot(x1-x0,z1-z0),style=glass?2:1
        const light=tone*(.49+.592*clamp(((x1-x0)*.524+(z1-z0)*.85)/span))
        const start=key*16.72,end=start+span
        const a=vertex(x0,y0,z0,tint,light*.66,start,y0-base,style)
        vertex(x1,y0,z1,tint,light*.66,end,y0-base,style)
        vertex(x1,y1,z1,tint,light,end,y1-base,style)
        vertex(x0,y1,z0,tint,light,start,y1-base,style)
        quad(a,a+1,a+2,a+3)
      }
      quad(first+3,first+7,first+11,first+15)
    }
    // A few far footprints extend beyond the outer low-detail terrain row.
    // Drop the plinth below its horizon, even from the overhead camera.
    box(l,r,-11,top-cap,1,0)
    if(cap)box(l*.478,r*.71,top-cap-.19,top,.78,l*(.31-key*.8))
  }
  // A low stepped flood wall and a broken belt of broadleaf crowns give
  // scale to the opposite bank, especially below the glass towers.
  const leaf=(x,y,z,tint,shade)=>vertex(x,y,z,tint,shade,x*.91+z*.487,y+z*.347,-1)
  const rows=shoreRows(ctx.pack,frame)
  let prior=null
  for(const [u,v] of rows){
    const grove=smooth(-385,-108,u)*(1-smooth(693,892,u))
    const a=vertex(...bankPoint(u,v+.66,riverLevel-.61),0x565e53,.72)
    vertex(...bankPoint(u,v+4.5,6.13),0x9c9e95,.84)
    vertex(...bankPoint(u,v+5.6,7.28),0xe1dac7,.96)
    vertex(...bankPoint(u,v+17.4,8.96),0x688652,.78)
    if(prior&&u-prior.u===9&&Math.abs(v-prior.v)<21){
      for(let j=0;j<3;j++)quad(prior.a+j,a+j,a+j+1,prior.a+j+1)
    }
    prior={u,v,a}
    for(let j=0;j<2;j++){
      const seq=u+109*j
      const density=hash(seq+33)
      if(j&&density>grove+.43)continue
      const spread=5.9+5.8*hash(seq+37)+1.71*grove
      const offset=j?55:23
      const [x,z]=world(frame,u+6*hash(seq+52)-3,v+offset+11*density)
      const top=9+(j?5:0)+4*density+4*hash(seq+22)+grove*6
      const tint=hash(seq+6)>.48?0x40563e:0x697445
      const ring=vertices.length/3
      for(let k=0;k<5;k++){
        const angle=k*2*Math.PI/5+4*density
        const sx=Math.cos(angle)*spread,sz=Math.sin(angle)*spread
        leaf(x+sx,5,z+sz,tint,.43)
        leaf(x+sx*.79,top-1.7-hash(seq+k)*3.4,z+sz*.79,tint,.62+.48*hash(seq-k))
      }
      const apex=leaf(x+5*density-2,top,z,tint,1.15)
      for(let k=0;k<5;k++){
        const c=ring+k*2,e=ring+((k+1)%5)*2
        quad(c,c+1,e+1,e)
        index.push(c+1,apex,e+1)
      }
    }
  }
  function bankPoint(u,v,y){
    const [x,z]=world(frame,u,v)
    return [x,y,z]
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  geometry.setAttribute('krBankFace',new T.Float32BufferAttribute(details,3))
  geometry.setIndex(index)
  geometry.computeBoundingSphere()
  return geometry
}

function skyline(ctx,frame,amount,blocks){
  const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,
    polygonOffset:true,polygonOffsetFactor:-.3,polygonOffsetUnits:-2})
  mat.customProgramCacheKey=()=>'kr-seongsu-north-bank'
  mat.onBeforeCompile=shader=>{
    shader.uniforms.krSeongsu=amount
    shader.uniforms.krDusk=ctx.finishes.uniforms.krDusk
    shader.vertexShader='attribute vec3 krBankFace;varying vec3 ssPanel;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nssPanel=krBankFace;')
    shader.fragmentShader='varying vec3 ssPanel;uniform float krSeongsu,krDusk;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        if(krSeongsu<.999){
          float dither=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
          if(dither>krSeongsu)discard;
        }
        if(ssPanel.z>.5){
          // Filter the mullions out before a floor falls below a pixel.
          vec2 scale=max(fwidth(ssPanel.xy),vec2(.01));
          vec2 freq=ssPanel.xy/vec2(7.62,3.28);
          vec2 modulation=cos(6.28318*freq)*(1.-smoothstep(vec2(.89,.47),vec2(4.86,1.95),scale));
          float glass=step(1.5,ssPanel.z);
          float rib=cos(.39*ssPanel.x)*.14+.18*modulation.x;
          float recess=.73+.27*smoothstep(-.81,-.42,cos(.203*ssPanel.x));
          float band=.89+.11*cos(.73*ssPanel.y);
          diffuseColor.rgb*=recess*band*(.97+rib+.142*modulation.y);
          diffuseColor.rgb+=glass*vec3(.015,.067,.096)*(.6+.4*cos(ssPanel.x*.16));
        }else if(ssPanel.z<-.5){
          vec2 foliage=ssPanel.xy;
          float canopy=sin(foliage.x*1.34+foliage.y*1.21)*cos(foliage.y*.93);
          float fade=1.-smoothstep(1.53,4.52,length(fwidth(foliage)));
          diffuseColor.rgb*=.95+.285*canopy*fade;
        }
        diffuseColor.rgb*=mix(vec3(1.),vec3(.813,.588,.501),krDusk);
      `).replace('#include <fog_fragment>',`
        #if defined(USE_FOG) && defined(FOG_EXP2)
          // Retain the clear-day silhouette while honouring the mist preset.
          float density=.00027+max(0.,fogDensity-.00059);
          float haze=density*vFogDepth;
          gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,1.-exp(-haze*haze));
        #else
          #include <fog_fragment>
        #endif
      `)
  }
  const mesh=new T.Mesh(skylineGeometry(ctx,frame,blocks),mat)
  mesh.name='Seongsu • Seoul Forest and opposite waterline'
  return mesh
}

export class SeongsuBank{
  constructor(ctx){
    this.ctx=ctx
    this.crossing=seongsuStation(ctx.route)
    const q=ctx.route.sample(this.crossing,true,true)
    const p=ctx.route.sample(this.crossing+300,true,true)
    const d=Math.hypot(p.x-q.x,p.z-q.z)
    const frame=new T.Vector4(q.x,q.z,(p.x-q.x)/d,(p.z-q.z)/d)
    this.uniforms={
      krSeongsu:{value:0},krSeongsuAxis:{value:frame},
      krRampHeight:{value:new T.Vector2()},krRampMap:{value:null},krPierArc:{value:null}
    }
  }
  ground(h,r,kind,x,z){
    if(kind)return h
    if(!r){
      const frame=this.uniforms.krSeongsuAxis.value
      if(Math.abs(frame.x-x)>440||Math.abs(frame.y-z)>250)return h
      r=this.ctx.index.nearest(x,z,116)
    }
    if(!r||r.lane>=-7.06)return h
    const weight=seongsuWeight(this.ctx.route,r.s)*smooth(-37,-12,r.s-this.crossing)
    if(!weight)return h
    const d=-r.lane
    // SRTM posts in this narrow strip contain the elevated highway.
    // Lower only the dry bank beyond the sidewalk down to a flood bench.
    const cut=mix(r.y-1.34,riverLevel+.285,smooth(7,21,d))
    return mix(h,Math.min(h,cut),weight*(1-smooth(96,116,d)))
  }
  update(s){
    const u=this.uniforms
    u.krSeongsu.value=seongsuWeight(this.ctx.route,s)
    // Stagger the two CPU builds before a rolling approach. A direct
    // bookmark inside the passage still has both resources on its first frame.
    const offset=s-this.crossing,frame=u.krSeongsuAxis.value
    if(!this.piers&&offset>=-262&&offset<=432){
      const {map,levels,piers}=rampField(this.ctx,frame,this.crossing)
      u.krRampHeight.value.set(...levels)
      u.krRampMap.value=map
      u.krPierArc.value=pierMap()
      this.piers=piers
      this.blocks=extraBuildings(this.ctx.route)
      this.heights=new Uint8Array(bins)
    }
    if(!this.mesh&&offset>=-226&&offset<=396){
      this.mesh=skyline(this.ctx,frame,u.krSeongsu,this.blocks)
      this.ctx.terrain.root.add(this.mesh)
    }
    if(this.mesh)this.mesh.visible=u.krSeongsu.value>0
  }
  reflect(x,z,y){
    if(!this.uniforms.krSeongsu.value||!this.piers)return
    if(x===this.x&&z===this.z&&y===this.y)return
    this.x=x;this.z=z;this.y=y
    if(this.bx===undefined||Math.hypot(x-this.bx,z-this.bz,y-this.by)>1.42){
      projectBuildings(this.heights,this.blocks,x,z,y)
      this.bx=x;this.bz=z;this.by=y
    }
    projectPiers(this.uniforms.krPierArc.value,this.piers,this.heights,x,z)
  }
  dispose(){
    this.uniforms.krPierArc.value?.dispose()
    this.uniforms.krRampMap.value?.dispose()
    if(this.mesh){
      this.mesh.removeFromParent()
      this.mesh.geometry.dispose()
      this.mesh.material.dispose()
    }
  }
}

// Build the sampling transform from the same extent as the CPU plan.
export const rampProjection=`
  uniform vec4 krSeongsuAxis;
  uniform vec2 krRampHeight;
  uniform sampler2D krRampMap,krPierArc;
  uniform float krSeongsu;
  vec2 seongsuLocal(vec2 p){
    return vec2(dot(p,krSeongsuAxis.zw),dot(p,vec2(krSeongsuAxis.w,-krSeongsuAxis.z)));
  }
  const vec2 ssScale=vec2(${1/(width*cell)},${1/(height*cell)});
  float rampKr(vec2 uv,float y,vec3 ray){
    vec2 stepRay=seongsuLocal(ray.xz)*ssScale/max(.024,ray.y);
    vec2 rise=krRampHeight-y;
    float lower=texture2D(krRampMap,uv+stepRay*rise.x).r;
    float upper=texture2D(krRampMap,uv+stepRay*rise.y).g;
    return max(lower,upper)*smoothstep(.003,.062,ray.y);
  }
`

export const rampLight=`
  if(krSeongsu>0.){
    vec2 localKr=seongsuLocal(p-krSeongsuAxis.xy);
    vec2 uvKr=(localKr-vec2(${u0}.,${v0}.))*ssScale;
    vec4 wetPier=texture2D(krRampMap,uvKr);
    float overpass=rampKr(uvKr,krPos.y,krSun);
    float mirrored=rampKr(uvKr,krPos.y,reflected);
    vec4 pier=texture2D(krPierArc,vec2(az,.5));
    vec2 pillar=pier.rg*vec2(352.,40.)/max(.01,pier.a);
    float reach=pillar.x-length(cameraPosition.xz-p);
    float strike=reach*reflected.y/max(.041,length(reflected.xz));
    float column=pier.a*smoothstep(-1.1,.67,reach)*smoothstep(-.5,.28,strike)
      *(1.-smoothstep(pillar.y-.94,pillar.y+.78,strike));
    float stem=max(wetPier.b,column);
    float sill=pier.b*.19;
    float city=(1.-smoothstep(sill-.009,sill+.016,reflected.y))*smoothstep(0.,.011,sill);
    sky=mix(sky,vec3(.056,.129,.155),.26*city*krSeongsu);
    vec3 iron=mix(vec3(.098,.053,.054),vec3(.146,.052,.037),krDusk);
    float influence=max(mirrored,stem*.91);
    float occlusion=max(overpass,.82*wetPier.a);
    float shimmer=.54*slope.x-.25*slope.y+.071*gustKr;
    sky=mix(sky,mix(iron,vec3(.053,.081,.099),stem),krSeongsu*influence*.81);
    deep*=1.+krSeongsu*clamp(shimmer-.52*wetPier.a,-.56,.21);
    crossing=max(crossing,krSeongsu*influence);
    shade=max(shade,krSeongsu*occlusion);
  }
`

// SPDX-License-Identifier: MIT
import * as T from 'three'
import {MeshData,random,point,tube,TAU,tint,V,clamp} from './geometry.js'
import {bankHeight,saddle} from './slopes.js'
import {smooth} from '../../route.js'

const wind=`
#include <begin_vertex>
vec3 seedGust=position;
#ifdef USE_INSTANCING
  seedGust+=instanceMatrix[3].xyz;
#endif
float gust=sin(seedGust.x*.62+seedGust.z*.353+1.13*breeze)
  +.42*cos(seedGust.y*1.67+seedGust.z*.83+breeze*1.83);
transformed.xz+=vec2(.017,.011)*gust*pliancy;
`
export function foliage(map,breeze,key){
  const surface=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,
    alphaTest:.238,alphaToCoverage:true})
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map,
    side:T.DoubleSide,alphaTest:.443})
  for(const mat of [surface,depth]){
    mat.customProgramCacheKey=()=>key+(mat===surface?'/leaf':'/depth')
    mat.onBeforeCompile=shader=>{
      shader.uniforms.breeze=breeze
      shader.vertexShader='attribute float pliancy;\nuniform float breeze;\n'+
        shader.vertexShader.replace('#include <begin_vertex>',wind)
      if(mat===depth)return
      // Backlight through a broad leaf, attenuated by the same canopy
      // shadow as the front. Cap the dark side without adding emissive.
      const lambert=T.ShaderChunk.lights_lambert_pars_fragment.replace(
        'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',
        `float facing=dot(geometryNormal,directLight.direction);
         float dotNL=.08+.86*max(0.,facing)+.52*max(0.,-facing);
         float through=pow(max(0.,dot(-geometryViewDir,directLight.direction)),5.);
         dotNL+=through*.52;`)
      shader.fragmentShader=shader.fragmentShader.replace('#include <lights_lambert_pars_fragment>',lambert)
        .replace('#include <color_fragment>',`#include <color_fragment>
          vec3 pigment=diffuseColor.rgb;
          float leafLuma=dot(pigment,vec3(.25,.6,.15));
          diffuseColor.rgb=mix(leafLuma*vec3(1.04,1.02,.876),pigment,.61)*1.19;`)
    }
  }
  return {surface,depth}
}

// A cluster is rooted at a real fork. Outer leaf tips carry wind, while
// each stem stays welded to its limb. No rotation toward the camera.
export class Sprays extends MeshData{
  constructor(size=2){
    super()
    this.cells=size
    this.bend=[]
  }
  leaf(at,yaw,angle,width,length,tile,c,vigor=1,twist=0){
    const f=V(Math.cos(yaw),0,Math.sin(yaw))
    const direction=V(f.x*Math.cos(angle),Math.sin(angle),f.z*Math.cos(angle))
    const side=V(-f.z,0,f.x).applyAxisAngle(direction,twist)
    const n=this.cells
    const l=(tile%n)/n,base=1-(Math.floor(tile/n)+1)/n
    const shade=c.clone().multiplyScalar(.58)
    const foot=at.clone().addScaledVector(direction,-length*.041)
    const tip=at.clone().addScaledVector(direction,length)
    const i=this.add(foot.clone().addScaledVector(side,-width/2),l+.003,base+.003,shade)
    this.add(foot.clone().addScaledVector(side,width/2),l+1/n-.003,base+.003,shade)
    this.add(tip.clone().addScaledVector(side,width/2),l+1/n-.003,base+1/n-.003,c)
    this.add(tip.clone().addScaledVector(side,-width/2),l+.003,base+1/n-.003,c)
    this.quad(i,i+1,i+2,i+3)
    this.bend.push(0,0,vigor,vigor)
  }
  draw(root,material,label,cast=true){
    const obj=this.mesh(root,material.surface,label,cast)
    if(!obj)return
    obj.geometry.setAttribute('pliancy',new T.Float32BufferAttribute(this.bend,1))
    obj.customDepthMaterial=material.depth
  }
}

function leafType(rnd,hue){
  const v=rnd()
  return hue===3?(v<.56?3:2):hue===2?(v<.48?2:0):hue===1?(v<.72?1:0):(v<.69?0:1)
}
const oakTones=[0xeee2c4,0xd5d3b8,0xf5ddae,0xe3cca1]

export function deciduous(trunks,crown,root,height,radius,hue,rand,near,branch=tube){
  const tilt=rand()*TAU
  const trunkTint=tint(0xf0eae4,.62+.57*rand())
  const foliageTint=tint(oakTones[hue],.81+rand()*.54)
  const taper=[1.66,1.27,.99,.89,.73,.51,.35,.13]
  const levels=[-.06,.014,.122,.248,.391,.53,.70,.86]
  const line=levels.map((f,i)=>{
    const lean=f*height*(.061+.11*f)
    const p=root.clone().add(V(Math.sin(tilt)*lean,f*height,Math.cos(tilt)*lean))
    if(i>1)p.add(V((rand()-.5)*.36,0,(rand()-.5)*.36))
    return p
  })
  branch(trunks,line,taper.map(w=>radius*w),near?10:6,
    i=>trunkTint.clone().multiplyScalar(i===0?.23:i===1?.49:1),
    {repeat:2.45,around:1.19,rough:.113,offset:rand()*8})
  if(near){
    for(let j=0;j<5;j++){
      const yaw=1.256*j+tilt
      const foot=root.clone().add(V(Math.sin(yaw)*radius*3.47,-radius*1.34,Math.cos(yaw)*radius*3.47))
      branch(trunks,[line[1],foot.clone().lerp(root,.42).add(V(0,radius,0)),foot],
        [radius*.67,radius*.34,.017],6,trunkTint,{repeat:1.69,around:.37,rough:.09})
    }
  }
  const count=near?9:6
  const fan=(origin,az,angle,size,vigor)=>{
    const col=foliageTint.clone().multiplyScalar(vigor)
    const tile=leafType(rand,hue)
    crown.leaf(origin,az,angle,size*(.86+rand()*.38),size,tile,col,1,rand()*.83-.415)
    crown.leaf(origin,az+1.36+rand()*.46,angle+.37,size*.84,size*.91,tile,
      col.clone().multiplyScalar(.87),.82,rand()*1.7-.85)
    if(near)crown.leaf(origin,az-1.77,angle-.34,size*.85,size*.86,leafType(rand,hue),col,.81,rand()*.94-.47)
  }
  const spread=Math.min(4.5,height*(.21+rand()*.153))
  for(let j=0;j<count;j++){
    const f=j/count,az=j*2.39996+tilt+rand()*.33
    const level=Math.floor(3.56+3.86*f)
    const origin=line[level].clone().lerp(line[Math.min(level+1,7)],rand())
    const size=spread*(.88+.36*rand())*(1-.52*f)
    const high=Math.max(.81,height*(.21+rand()*.095)*(1.-f*.37))
    const p=(a,k,y)=>origin.clone().add(V(Math.cos(a)*k*size,y*high,Math.sin(a)*k*size))
    const knee=p(az-.18,.35,.46),elbow=p(az+.041,.72,.61)
    const tip=p(az,.97,1.)
    const w=radius*(.48-.282*f)
    branch(trunks,[origin,knee,elbow,tip],[w,w*.67,w*.37,.014],near?6:4,trunkTint,
      {around:.4,repeat:2.07,rough:.077})
    const length=Math.max(.84,spread*(.46+.32*rand()))
    fan(tip.clone().lerp(elbow,.23),az,.27+rand()*.94,length,1.14)
    const twig=p(az+1.1,.84,.88+rand()*.27)
    const joint=twig.clone().lerp(knee,.5).add(V(.04,.22,.09))
    branch(trunks,[knee,joint,twig],[w*.48,w*.31,.009],4,trunkTint,{around:.27,repeat:1.5})
    fan(twig.clone().lerp(joint,.16),az+.97,.33+rand()*.76,length*.9,.92)
    if(near){
      const fork=p(az-.68,.94,.78)
      branch(trunks,[elbow,fork],[w*.29,.009],4,trunkTint,{around:.23})
      fan(fork,az-.48,.17+rand()*.81,length*.867,.84)
      if(j%2===0)fan(knee,az+.35,.84,length*.95,.7)
    }
  }
  for(let j=0;j<4;j++)fan(line.at(-1),tilt+j*1.571,1.21,Math.max(1.34,spread*.67),1.14)
}

function typeAt(s,rng){
  const tinting=Math.sin(s*.076+1.61)*.064+Math.cos(s*.156)*.052+rng()
  return tinting>.966?3:tinting>.77?2:tinting>.42?0:1
}

// The long left aperture near 1,405 m is the opening toward the ridges.
// Different cross-slopes and inter-tree spacing preserve the sight line.
function plantTrees(root,route,materials,a,b,seed){
  const trunks=new MeshData(),tips=new Sprays()
  const plant=(s,d,h,r,hue,rng,near)=>{
    const at=point(route.sample(s),d,bankHeight(s,d))
    deciduous(trunks,tips,at,h,r,hue,rng,near)
  }
  const close=[
    [1358,-4.1,13,.31,0],[1367,-4.56,11,.17,0],[1374,-4.1,15,.32,1],
    [1384,-4.77,12,.21,2],[1390,-4.14,13.8,.29,0],[1399,-3.89,16,.24,0],
    [1406.4,-4.23,14.1,.234,0],[1410.6,-4.08,11.4,.154,1],[1422,-4.24,6.44,.135,2],
    [1434,-4.94,9.26,.182,1],[1438,6.87,9.1,.17,0],[1432,8.9,6.3,.18,2],[1443,-4.1,15.2,.34,1],[1447,-5.32,12,.18,0],
    [1456,-3.94,13.4,.237,2],[1463,-4.28,10,.17,0],[1475,-4.49,15,.321,1],
    [1482,-3.81,13.7,.25,0],[1492,-4.76,10.4,.19,0],[1503,-4.1,11.83,.24,2],
    [1509,-4,15.1,.26,0],[1516,-5.23,12,.19,1],[1526,-4.76,13,.2,1]
  ]
  for(const [s,d,h,r,m] of close){
    if(s<a||s>=b)continue
    plant(s,d,h,r,m,random(Math.floor(s*319)),true)
  }
  for(const [side,min,max,step] of [[-1,5.95,11.3,3.61],[-1,11.36,15.73,2.68],
    [1,4.68,7.8,3.38],[1,8.21,14.6,2.77]]){
    const rng=random(seed+Math.trunc(min*392))
    for(let s=a+step*rng();s<b;s+=step*(.54+.89*rng())){
      const d=side*(min+rng()*(max-min))
      const gap=side<0?smooth(1396,1415,s)*(1.-smooth(1428,1447,s)):0
      let h=6.3+rng()*9.37-gap*6.48
      if(d>0)h*=1-saddle(s)*.616
      if(h<3.61)continue
      if(d<-11&&s>1430)h+=2.86
      plant(s,d,h,h*(.009+.011*rng()),typeAt(s,rng),rng,Math.abs(d)<6.38)
    }
  }
  trunks.mesh(root,materials.trunk,'Forked oaks • '+a)
  tips.draw(root,materials.leaf,'Oak crowns • '+a)
}

function understory(root,route,materials,a,b,seed){
  const brush=new Sprays(),grass=new Sprays(4),rand=random(seed*103)
  for(let j=0;j<(b-a)*15;j++){
    const s=a+(b-a)*rand(),right=rand()>.37
    const d=right?4.34+6.86*rand()**1.66:-3.43-7.32*rand()**1.43
    const p=point(route.sample(s),d,bankHeight(s,d)-.12)
    const gap=smooth(1395,1415,s)*(1.-smooth(1427,1449,s))
    const size=Math.min((.43+rand()**2*1.47)*(right?1.19:.97-.38*gap),right?(d-3.956)*.72:Math.abs(d+2.95)*.85)
    const hue=rand()>.954?2:rand()>.68?0:1
    const c=tint(oakTones[hue],.44+rand()*.72)
    for(let k=0;k<5;k++){
      const az=TAU*(k/5+rand()*.12),pitch=.4+rand()*1.14
      brush.leaf(p,az,pitch,size*(.68+rand()*.45),size*(.76+rand()*.49),leafType(rand,hue),c,.53,rand()-.5)
    }
  }
  for(let j=0;j<(b-a)*22;j++){
    const s=a+(b-a)*rand(),right=rand()>.56
    const d=right?4.18+2.71*rand():-3.241-1.39*rand()**2
    const p=point(route.sample(s),d,bankHeight(s,d)-.031)
    const size=.149+.44*rand()**2
    const id=rand()<.12?2:rand()<.33?1:rand()>.48?8:9
    const c=tint(0xd4dab5,.57+rand()*.42)
    const base=rand()*TAU
    for(let k=0;k<3;k++){
      grass.leaf(p,base+k*2.094,1.03+rand()*.56,size*1.26,size,id,c,.37,rand()-.5)
    }
  }
  brush.draw(root,materials.leaf,'Young broadleaf scrub • '+a)
  grass.draw(root,materials.ground,'Ripening seed heads • '+a,false)
}

export function woodland(root,route,tex,art,breeze){
  const materials={
    leaf:foliage(tex.leaves,breeze,'i-canopy'),
    ground:foliage(art.canopy,breeze,'i-grass'),
    trunk:new T.MeshLambertMaterial({map:tex.bark,vertexColors:true})
  }
  for(let a=1330;a<1570;a+=30){
    const seed=45293+a*137
    plantTrees(root,route,materials,a,a+30,seed)
    understory(root,route,materials,a,a+30,seed)
  }
  return materials
}

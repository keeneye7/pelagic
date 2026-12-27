import * as T from 'three'
import {sin,cos,PI,TAU,abs,min,max,smooth,noise,mix,clamp,rng,floor,hash} from './route.js'
import {Model,Foliage,V,paint,palm} from './models.js'
import {cloudShadow} from './atmosphere.js'
import {coastX,haze} from './tropic.js'
import {plantingOffset} from './verge.js'

const crownProfiles=new WeakMap()

const leafTint=paint(0xfffdec)
function leaves(art,light){
  const leaf=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.982,
    map:art.canopy,alphaTest:.341})
  leaf.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{tide:light.now,advance:light.zTravel})
    shader.vertexShader='varying vec3 pos;uniform float tide,advance;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec4 v=vec4(position,1.);
        #ifdef USE_INSTANCING
          v=instanceMatrix*v;
        #endif
        pos=(modelMatrix*v).xyz;
        // Accumulate an integer number of gusts in 92,160 m.
        float phase=(pos.z+advance)*(6.28318530718/92160.);
        float gust=.75*sin(tide*1.7+10854.*phase+pos.x*.515)+
                     .37*sin(tide*2.22+7334.*phase+pos.y*.74);
        transformed.x+=.036*fract(uv.y*4.)*gust;
        #ifndef USE_INSTANCING
          float dist=distance(cameraPosition,pos);
          float forest=1.-step(.5,uv.y);
          float fade=mix(5.1*smoothstep(82.,141.,dist),34.*smoothstep(578.,818.,dist),forest);
          transformed.y-=fade;
        #endif
      `)
    shader.fragmentShader='varying vec3 pos;uniform float tide,advance;\n'+cloudShadow+'\n'+shader.fragmentShader
      .replace('#include <fog_fragment>',haze)
      .replace('#include <normal_fragment_maps>','normal=normalize(vNormal);')
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        float tone=dot(diffuseColor.rgb,vec3(.24,.67,.09));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(tone),.206)*vec3(.90,.80,1.11);
      `)
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        float shadow=cloudShade(pos,tide,advance);
        reflectedLight.directDiffuse*=shadow;
        reflectedLight.directSpecular*=.028;
        reflectedLight.indirectSpecular*=.028;
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*.106;
      `)
  }
  return leaf
}

// Leaf clusters face several different azimuths. Their normals represent
// the volume of a branch rather than the angle of its individual leaves.
function cluster(g,x,y,z,w,h,id,angle,shade,pitch=0,lean=0,n=2,east=0,north=0){
  const u=(id%4)*.25,v=1-floor(id/4)*.25
  const dx=w*.5,dz=h*sin(pitch),offset=.0013
  const top=leafTint.clone().multiplyScalar(shade)
  const foot=top.clone().multiplyScalar(id>=12?.46:.37)
  for(let j=0;j<n;j++){
    const a=angle+j*PI/n,s=sin(a),c=cos(a)
    const e=x+dz*s,y2=y+h*cos(pitch),f=z+dz*c
    const lift=clamp(dx*(east*c+north*s),-.74*h,.74*h)
    const k=g.add(x-dx*c,y-lift,z+dx*s,u+offset,v-.25+offset,foot)
    g.add(x+dx*c,y+lift,z-dx*s,u+.25-offset,v-.25+offset,foot)
    g.add(e-dx*c,y2+lean-.53*lift,f+dx*s,u+offset,v-offset,top)
    g.add(e+dx*c,y2-lean+.53*lift,f-dx*s,u+.25-offset,v-offset,top)
    g.quad(k,k+1,k+2,k+3)
  }
}
function tropical(seed,kind){
  const m=new Model(),f=new Foliage(),rand=rng(seed)
  const wood=0xc8ae8e
  const hue=kind?10:8
  const top=kind?8.8:6.8
  const lean=rand()-.45
  const stem=t=>[t*lean+.19*sin(t*TAU),top*t-1.2,.28*sin(t*PI)]
  for(let j=0;j<7;j++){
    const q=j/7
    m.line(stem(q),stem((j+1)/7),.34-.23*q,.316-.23*q,wood,8)
  }
  for(let j=0;j<5;j++){
    const a=j*TAU/5,w=.49+rand()*.216
    m.line(stem(.24),[w*cos(a),-2.57,w*sin(a)],.164,.21,0xa99377,5)
  }
  for(let i=0;i<13;i++){
    const a=i*2.4,c=cos(a),s=sin(a)
    const t=.48+i*.039
    const root=stem(t)
    const side=(3.-.113*i+(rand()-.5)*1.37)*(kind?.78:1.18)
    const main=[root[0]+c*side,root[1]+1.22+rand()*1.14,root[2]+s*side]
    const branch=t=>{
      const f=Math.sin(PI*t)
      return [mix(root[0],main[0],t)+.189*f*s,
        mix(root[1],main[1],t)+.181*f,
        mix(root[2],main[2],t)-.189*f*c]
    }
    let end=root
    for(let j=1;j<=3;j++){
      const next=branch(j/3)
      m.line(end,next,.164-.003*i-.031*j,.137-.003*i-.031*j,wood,5)
      end=next
    }
    const size=(2.31+rand()*1.14)*(kind?1.14:1.17)
    const index=rand()<.63?hue:kind?8:11
    cluster(f,end[0],end[1]-size*.303,end[2],size,size*.937,index,a+.49,.68+rand()*.41,(rand()-.5)*.35,.36*sin(i),3)
    for(let k=0;k<3;k++){
      const b=a+(k-1)*.92,w=.6+rand()*.91
      const shoot=[end[0]+w*cos(b),end[1]+.28+rand()*1.07,end[2]+w*sin(b)]
      m.line(k===1?end:branch(.76),shoot,.062,.02,wood,5)
      cluster(f,shoot[0],shoot[1]-size*.257,shoot[2],size*.74,size*.71,index,b+.9,1.03+rand()*.31,-.41+rand()*.81,.11,2)
    }
  }
  const geo=f.build(false),p=geo.attributes.position,normal=geo.attributes.normal
  for(let k=0;k<p.count;k++){
    const v=V(p.getX(k)*.5,1.4+max(0,p.getY(k)-top)*.66,p.getZ(k)*.5).normalize()
    normal.setXYZ(k,v.x,v.y,v.z)
  }
  return [m.build(),geo]
}
function flax(){
  const g=new Foliage(),rand=rng(6382)
  const stem=paint(0x589332),edge=paint(0x94ba39),shade=paint(0x205632)
  for(let i=0;i<21;i++){
    const theta=i*2.399+.11*rand(),s=sin(theta),c=cos(theta)
    const length=1.83+rand()*1.21
    const radius=.18*length
    let last
    for(let j=0;j<=8;j++){
      const t=j/8
      const width=radius*sin(PI*t)**.76*.47+.003
      const arm=t*length*(.35+i*.023)
      const y=length*(t*(1.55-.038*i)-.744*t*t)-.07
      const h=arm*c,z=arm*s
      const a=g.add(h-s*width,y,z+c*width,0,t,shade)
      g.add(h,y+.31*width,z,.5,t,edge)
      g.add(h+s*width,y,z-c*width,1,t,stem)
      if(j){
        g.quad(last,last+1,a,a+1)
        g.quad(last+1,last+2,a+1,a+2)
      }
      last=a
    }
  }
  return g.build(true)
}

// Shadowed gullies receive less direct light than exposed crowns.
const exposure=grade=>.51+.51*smooth(-.48,.59,
  (.74-.45*grade[0]-.63*grade[1])/Math.hypot(1,grade[0],grade[1]))

// Clumps follow watercourses. Three crossed planes keep the far canopy
// closed on top when seen from a steeply descending ridge.
function woodland(g,path,route,surface){
  const rnd=rng(floor(path[0].s*7479+route.seed*5387+47737)),grade=[0,0]
  for(let row=0;row+3<path.length;row+=3)for(const side of [-1,1]){
    for(let col=0;col<23;col++){
      const j=row+floor(rnd()*3),r=path[j]
      if(r.presence<.993||r.water>.035)continue
      const d=11+2.8*(rnd()+col)**1.44
      if(d<45&&r.town>.3)continue
      const climate=noise(.023*r.s+.017*d+17*side)+.588*noise(.036*d-.0098*r.s+181)
      const grove=smooth(.24,.87,climate)
      const shade=clamp(.94-.25*r.high-.17*r.trail)
      if(rnd()>.62*grove*shade)continue
      const off=(r.width+d)*side,north=max(-j,.77*(rnd()-.5)),x=coastX(r,off)
      const y=surface(r,off,north,x,grade)
      if(y<2.9)continue
      const hillside=Math.hypot(grade[0],grade[1])
      if(hillside>1.19||hillside>.76&&rnd()<.44)continue
      const height=(5.98+rnd()*8.3)*(.736+.446*smooth(6,112,d))
      const scrubs=hillside>.73||rnd()<.49
      const cell=y<28&&rnd()<.71?15:r.trail>.47&&rnd()<.31?14:rnd()<.67?12:13
      const h=height*(scrubs?.776:1.22),w=h*(scrubs?1.24:.962)*(.83+rnd()*.42)
      const brightness=(.438+rnd()*.319)*(.81+grove*.224)*exposure(grade)
      // Broad cards on a far hillside can still reach a narrow trail at a
      // steep diagonal. Protect the road from their projected footprint.
      const radius=w*.5+h*.11
      if(d<radius*Math.hypot(1,abs(r.dx)+.57)+1.)continue
      surface.shade(r,off,w*.994,.684)
      cluster(g,x,y-h*(scrubs?.261:.165),-j-north,w,h,cell,rnd()*PI,brightness,
        .19*(rnd()-.5),h*(rnd()-.5)*.138,3,.58*grade[0],.58*grade[1])
    }
  }
}

const fullDetail=155

export function botany(register,art,light){
  const canopy=leaves(art,light)
  const wood=new T.MeshStandardMaterial({map:art.bark,roughness:.94,side:T.DoubleSide})
  const branches=new T.MeshStandardMaterial({map:art.bark,vertexColors:true,roughness:1})
  const [trunk,fronds]=palm(),profiles=[]
  profiles[2]=fronds.attributes.position.array
  crownProfiles.set(canopy,profiles)
  register('palm',trunk,wood,true,fullDetail)
  register('crown',fronds,null,true,fullDetail)
  register('flax',flax(),null,true,132)
  for(let i=0;i<2;i++){
    const [stem,top]=tropical(635+i*2464,i)
    profiles[i]=top.attributes.position.array
    register('stem'+i,stem,branches,true,fullDetail)
    register('broad'+i,top,canopy,true,fullDetail)
  }
  return canopy
}

export function vegetation(chunk,path,route,leaf,put,surface){
  const silhouettes=new Foliage(),grade=[0,0]
  const foliage=new Foliage(),forest=new Foliage(),rand=rng(floor(path[0].s*3849+route.seed*919+79081))
  function bush(r,side,j,name,h,w,d,brightness,detail=true){
    const wall=r.town>.39?.951:.035
    const span=.505*w+.122*h
    const bend=Math.min(.53,.6*span*Math.abs(r.curvature)*(1+r.dx*r.dx)**1.5)
    const off=(r.width+max(d,span*Math.hypot(1,Math.abs(r.dx)+bend)+wall))*side
    const q=max(-j,rand()-.5)
    const X=coastX(r,off)+r.dx*q,Z=-j-q
    const y=surface(r,off,q,X,grade)-.08
    if(y<.09)return
    const tilt=Math.hypot(grade[0],grade[1])
    const pitch=rand()*PI,lean=(rand()-.5)*.21,lift=h*(rand()-.5)*.17
    if(tilt>1.53&&h>1.9)return
    const fit=detail?.87:.58
    if(h>1.4)surface.shade(r,off,w*.852,.49)
    cluster(detail?foliage:forest,X,y-h*(detail?.245:.228),Z,w,h*(detail?1.18:1),
      name,pitch,brightness*.768*exposure(grade),lean,lift,detail?2:3,fit*grade[0],fit*grade[1])
  }
  function tree(r,side,j,away,kind,scale,brightness=1){
    const angle=TAU*rand()
    if(surface(r,(r.width+away)*side)<.577)return
    const palm=kind===2,tilt=palm?(rand()-.51)*.24:(rand()-.5)*.113
    const h=palm?scale*(.93+rand()*.35):scale,width=palm?scale:scale*(.8+rand()*.47)
    const off=plantingOffset({path,j,side,route,root:d=>surface(r,d),away,angle,tilt,
      w:width,h,positions:crownProfiles.get(leaf)[kind]})
    const x=r.x+off,y=surface(r,off,0,x,grade)-(palm?.52:.247)
    if(y<.33)return
    surface.shade(r,off,2.847*scale,.522)
    if(palm){
      cluster(silhouettes,x,y-.39*h,-j,10.7*scale,11.29*h,15,angle,brightness*.79*exposure(grade))
      put('palm',x,y,-j,scale,h,scale,angle,brightness*1.62,tilt)
      put('crown',x,y,-j,scale,h,scale,angle,brightness*1.045,tilt)
    }else{
      cluster(silhouettes,x,y-.65*scale,-j,11.6*width,(kind?13.95:12.25)*scale,12+kind,angle,brightness*.87*exposure(grade))
      put('stem'+kind,x,y,-j,width,scale,width,angle,brightness*1.54,tilt)
      put('broad'+kind,x,y,-j,width,scale,width,angle,brightness,tilt)
    }
  }
  for(let j=0;j+1<path.length;j++){
    const r=path[j],s=r.s
    if(r.softness<.995||r.water>.025||r.y<.16)continue
    const trail=r.trail>.47
    for(const side of [-1,1]){
      const below=side>0
      const shade=.68+.31*noise(.087*s+side*8)
      const open=below?clamp(.81*r.ridge+.67*r.high):clamp(.4*r.ridge+.3*r.high)
      const flower=(r.town>.32||r.low>.19||trail)&&noise(.084*s+side*44)>.563
      const band=noise(s*.12+side*2.31)
      const tropical=!trail&&r.high<.592
      const town=r.town>.38
      if(town){
        if(rand()<.089){
          const h=6.4+rand()*6.8
          bush(r,side,j,14,h,h*(.314+rand()*.175),3.9+rand()*2.9,.64,false)
        }
        if(rand()<.46){
          const h=1.47+rand()*.87
          bush(r,side,j,rand()<.33?6:4,h,h*(.86+rand()*.83),2.218+rand()*4.27,shade*.89,false)
        }
        if(rand()<.39){
          const h=6.01+rand()*7.213
          bush(r,side,j,rand()<.49?13:14,h,h*(.61+rand()*.34),12+rand()*35,shade*.74,false)
        }
      }
      for(let i=0;i<(town?4:9);i++){
        const d=.093+rand()**2*(i<6?1.4:6.1)
        const big=town?i===3:i>5
        if(big&&below&&r.high>.48&&rand()<.69)continue
        const w=(big?.813+rand()*1.54:.31+rand()*.73)*(.73+.52*band)
        const h=(big?.81+rand()*.65:.33+rand()*.453)*(.64+.73*band)*(1-open*.33)
        const type=big?(flower?5+floor(hash(53+side+floor(s/16))*3):4):
          (rand()<.15&&flower?3:rand()>.5?0:r.jungles>.52?2:1)
        bush(r,side,j,type,h,w,d,shade*(.82+rand()*.57))
      }
      if(tropical&&rand()<.18*(1-open)*(1-.74*r.town)){
        const d=2.31+rand()*2.64,m=.52+rand()*.62
        const off=side*(r.width+max(d,2.61*m*Math.hypot(1,r.dx)+.12)),y=surface(r,off)
        if(y>.42)put('flax',r.x+off,y-.12,-j,m,m,m,rand()*TAU,shade)
      }
      if(rand()<.79*(1-.947*r.town)){
        const d=5.4+rand()*16
        const h=.86+rand()*3.54
        bush(r,side,j,4,h,h*(.9+rand()),d,shade*(.76+rand()*.47))
      }
      const grove=noise(.029*s+side*51)+noise(.008*s+side*67)*.46
      if(trail){
        if(grove>.613&&rand()<.29){
          const d=3.1+rand()*17.4,h=5.95+rand()*9.6
          bush(r,side,j,14,h,h*.76,d,shade*.89,false)
        }
      }else{
        const arbour=(.058+.109*r.jungles)*(1.-open*.91)
        if(grove>.473&&r.town<.68&&rand()<arbour){
          const kind=rand()<.36?1:0
          const scale=.74+rand()*.632
          tree(r,side,j,2.4+rand()*4.14,kind,scale,shade)
        }
        if(tropical&&(s+(below?1:8))%(town?33:below?18:15)===0&&r.salt<.95&&r.high<.63)
          tree(r,side,j,1.38+rand()*3.29,2,.66+rand()*.589,shade)
      }
      if(!town&&(grove>.47||!below)){
        for(let i=0;i<3;i++){
          if(rand()>.42*(.75+.25*grove)*(1-.81*open))continue
          const d=9.36+rand()**1.3*53
          const height=(6.46+rand()*9.84)*(.95+.19*grove)
          const type=trail?14:r.y<55&&rand()>.64?15:12+floor(rand()*1.94)
          bush(r,side,j,type,height,height*(.78+rand()*.54),d,shade*(.53+rand()*.57),false)
        }
      }
    }
  }
  // Occasional wind-pruned trees on the inner shoulder frame the open
  // views. The full transformed crown goes through the same clearance test.
  for(let j=0;j+1<path.length;j++){
    const r=path[j],cell=floor(r.s/83)
    if(r.s!==cell*83+floor(12+57*hash(812+cell+route.seed)))continue
    if(r.high<.67||r.ridge<.53||r.trail>.1||r.water>0||r.softness<.995)continue
    tree(r,-1,j,2.12+rand(),1,1.04+.314*rand(),.88)
  }
  woodland(forest,path,route,surface)
  const add=(geo,range,shadow,near=-Infinity)=>{
    if(!geo.pos.length)return
    const data=geo.build(false),n=data.attributes.normal.array
    for(let i=0;i<n.length;i+=3){
      const x=n[i]*.36,z=n[i+2]*.36
      const up=1/Math.sqrt(x*x+z*z+1)
      n[i]=x*up;n[i+1]=up;n[i+2]=z*up
    }
    const mesh=new T.Mesh(data,leaf)
    mesh.userData.near=near
    mesh.castShadow=shadow;mesh.receiveShadow=shadow;mesh.userData.range=range
    chunk.add(mesh)
  }
  add(foliage,143,true)
  add(forest,822,false)
  add(silhouettes,822,false,fullDetail)
}

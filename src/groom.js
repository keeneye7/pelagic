import {compactLocks} from './sceneCells.js'
import * as T from 'three'
import {V,paint} from './models.js'
import {waves,sable,slipstream,tiedWave,looseBangs} from './waves.js'
import {RideStrands} from './rideStrands.js'
import {tailMotion} from './portraitMotion.js'
import {tones,tints,kits,haircut} from './fit.js'
import {TAU,PI,cos,sin,mix,smooth} from './route.js'

const silk=new T.MeshStandardMaterial({vertexColors:true,roughness:.551,metalness:.048})
silk.customProgramCacheKey=()=> 'rider-locks'
silk.onBeforeCompile=s=>{
  const vars='varying vec2 hairUV; varying vec3 along;\n'
  s.vertexShader=vars+'attribute vec3 tangentHair;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    hairUV=uv;
    along=normalMatrix*tangentHair;
  `)
  s.fragmentShader=vars+s.fragmentShader
    .replace('#include <color_fragment>',`
      #include <color_fragment>
      float u=hairUV.x*6.283185;
      float f=hairUV.y;
      float strand=u*19.+1.6*sin(3.*u+f*6.)+.44*cos(7.*u-f*4.);
      float lod=1.-smoothstep(.6,3.,fwidth(strand));
      float fine=cos(strand)*.19+sin(1.91*strand+.52)*.12;
      float comb=cos(u*6.-.31*sin(7.*f))*.164+sin(11.*u+f*2.5)*.093;
      comb*=1.-smoothstep(.6,4.2,fwidth(u*6.));
      diffuseColor.rgb*=1.+comb+fine*lod;
    `)
    .replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      vec3 eye=normalize(vViewPosition);
      float lobe=dot(normalize(along),normalize(eye+vec3(.37,.84,.41)));
      lobe+=.083*comb;
      float sheen=pow(max(0.,1.-lobe*lobe),70.);
      float haze=pow(max(0.,1.-(lobe-.155)*(lobe-.155)),18.);
      sheen+=.22*haze;
      reflectedLight.indirectSpecular+=sheen*(.1+.3*diffuseColor.rgb)*
        (.4+.58*comb+fine*lod)*smoothstep(.0,.64,dot(normal,eye));
    `)
}

// An elliptic ribbon with parallel-transport frames. Tip taper, parting,
// flyaways and dye variation survive a full turn, including backlighting.
class Locks {
  pos=[];rgb=[];uv=[];tangent=[];index=[];edges=[];spans=[]
  constructor(color){this.color=paint(color)}
  lock(path,size,thin,value=1,steps=16,sides=7,axis=[1,0,0],loose=false){
    // A cubic uniform B-spline refinement avoids sharp turns over the
    // shoulder, especially where the roots are close to the next point.
    let points=path.map(p=>V(...p))
    if(loose&&points.length>6)points=points.map((v,i)=>
      !i||i===points.length-1?v:v.clone().multiplyScalar(4).add(points[i-1]).add(points[i+1]).multiplyScalar(1/6))
    const curve=new T.CatmullRomCurve3(points)
    const k=this.pos.length/3
    this.spans.push([k,steps,sides])
    let right=V(...axis)
    const vector=V(),normal=V()
    for(let i=0;i<=steps;i++){
      const t=i/steps,p=curve.getPoint(t),a=curve.getTangent(t)
      if(Math.abs(a.dot(right))>.999)right.set(0,0,1)
      right.addScaledVector(a,-right.dot(a)).normalize()
      normal.crossVectors(a,right).normalize()
      const radius=loose?size*(.116+.891*smooth(0,.082,t))*(1-.998*smooth(.615,1,t)):size*(.071+1.07*smooth(0,.179,t))*(1-.998*smooth(.48,1,t))
      this.edges.push(k+i*(sides+1),sides)
      for(let j=0;j<=sides;j++){
        const angle=TAU*j/sides
        const f=radius*(1+.04*cos(4*angle+t*7))
        vector.copy(p).addScaledVector(right,f*cos(angle)).addScaledVector(normal,f*thin*sin(angle))
        this.pos.push(vector.x,vector.y,vector.z)
        const shade=value*(.79+.25*t+.09*cos(3*angle+t*1.31))
        this.rgb.push(this.color.r*shade,this.color.g*shade,this.color.b*shade)
        this.uv.push(j/sides,t)
        this.tangent.push(a.x,a.y,a.z)
        if(j===sides||i===steps)continue
        const l=k+i*(sides+1)+j
        this.index.push(l,l+1,l+sides+1,l+1,l+sides+2,l+sides+1)
      }
    }
  }
  build(root,material=silk){
    const g=new T.BufferGeometry()
    for(const [field,values,dim] of [['position',this.pos,3],['color',this.rgb,3],['uv',this.uv,2],['tangentHair',this.tangent,3]])
      g.setAttribute(field,new T.Float32BufferAttribute(values,dim))
    g.setIndex(this.index);g.computeVertexNormals()
    const normals=g.attributes.normal,norm=V(),other=V()
    for(let k=0;k<this.edges.length;k+=2){
      const i=this.edges[k],j=i+this.edges[k+1]
      norm.fromBufferAttribute(normals,i).add(other.fromBufferAttribute(normals,j)).normalize()
      normals.setXYZ(i,norm.x,norm.y,norm.z);normals.setXYZ(j,norm.x,norm.y,norm.z)
    }
    const o=new T.Mesh(g,material);o.castShadow=o.receiveShadow=true
    root.add(o)
    return o
  }
}
const dye=new T.MeshStandardMaterial({vertexColors:true,roughness:.527})
// Follow geodesics over a fitted cranium. The roots meet the hairline,
// and each ribbon turns in the direction of the fastening at the nape.
// A shared base mesh prevents gaps even when the camera looks up.
function sweptHair(root,locks,low,female,crop=false,roots=null){
  const nx=192,ny=36
  const pole=crop?V(-.081,.883,.462).normalize():low?V(0,-.163,.987).normalize():V(0,.792,.611).normalize()
  const color=locks.color
  function curve(a){
    const temple=Math.abs(a)
    const arcTop=crop?.058+.004*sin(5*a)**2-.009*smooth(.08,.89,temple):.061+.0036*sin(4.5*a)**2
    const line=arcTop+.0013*sin(10*a)+.00067*sin(55*a+.38*sin(9*a))
      -(crop?.041:.054)*smooth(.34,1.264,temple)+.009*smooth(1.307,1.58,temple)
      -(crop?.096:.087)*smooth(1.64,2.54,temple)-.009*smooth(2.39,3.,temple)
    const y=(line-.013)/.104
    const r=Math.sqrt(1-y*y)
    const origin=V(r*sin(a),y,-r*cos(a))
    const angle=Math.acos(Math.min(1,origin.dot(pole)))
    const arc=pole.clone().addScaledVector(origin,-origin.dot(pole)).normalize()
    return (t,float=0)=>{
      const q=origin.clone().multiplyScalar(cos(angle*t)).addScaledVector(arc,sin(angle*t))
      const f=t*angle
      const lift=smooth(-.04,.114,f)*(1-smooth(.932,1,t))
      const bunch=.71*cos(29*a+.29*sin(6*f))+.41*sin(79*a-.17*cos(4*f))
      const taper=smooth(.012,.92,q.y)
      const templeBump=.058*smooth(.091,.72,q.z)*(1.-smooth(.29,.74,q.y))
      const depth=(crop?.947+.051*taper:.946)+lift*(crop?.063+.013*bunch+.034*taper:.119+.013*bunch)+float+templeBump
      const edge=roots?.079*(1-smooth(0,.093,f))*(1-smooth(1.1,1.67,temple)):0
      const c=smooth(.48,.986,t)
      const turn=c*.224
      return V((q.x*cos(turn)-(q.y-pole.y)*sin(turn))*(female?.0803:.085)*depth,
        .013+(pole.y+(q.y-pole.y)*cos(turn)+q.x*sin(turn))*(female?.104:.109)*depth,
        -.008+q.z*(female?.1024:.109)*(depth-edge))
    }
  }
  const base=new Locks(0)
  for(let i=0;i<=nx;i++){
    const a=(i/nx-.5)*TAU,point=curve(a)
    for(let j=0;j<=ny;j++){
      const t=j/ny
      const p=point(t),d=point(t+.002).sub(point(t-.002)).normalize()
      const shift=.82+.153*sin(38*a-.17*cos(11*t))+.083*cos(51*a+.38*t)
      const shade=shift*(.57+.46*smooth(0,.071,t))*(1-.53*smooth(.79,.996,t))
      // The first few millimetres carry scalp colour between the roots.
      const mix=roots?(1-smooth(0,.074,t))*(1-smooth(.78,1.43,Math.abs(a)))*(.21+.068*cos(a*214)):0
      base.rgb.push(color.r*shade+mix*(roots?.r||0),color.g*shade+mix*(roots?.g||0),color.b*shade+mix*(roots?.b||0))
      base.pos.push(p.x,p.y,p.z);base.tangent.push(d.x,d.y,d.z)
      base.uv.push(i/nx*27,t)
      if(i===nx||j===ny)continue
      const k=i*(ny+1)+j
      base.index.push(k,k+1,k+ny+1,k+1,k+ny+2,k+ny+1)
    }
  }
  for(let j=0;j<=ny;j++)base.edges.push(j,nx*(ny+1))
  base.build(root)
  if(roots)return
  for(let i=0;i<267;i++){
    const a=((i+.18*sin(i*2.3))/267-.5)*TAU
    const point=curve(a)
    const airy=i%7===2
    const lift=airy?.042+.017*sin(i*5.4):.003+.009*sin(i*3.31)
    const path=[]
    for(let j=0;j<=12;j++){
      const t=j/12
      const p=point(t-(1-t)*(.009+.014*cos(i*17.21)),lift*(.58+.53*sin(t*PI)))
      p.x+=.0012*sin(t*11+i*7.12)*sin(t*PI)
      path.push(p.toArray())
    }
    locks.lock(path,airy?.00039:i%2?.00165:.00068,.43,.95+.58*cos(i*4.61),23,5,[cos(a),0,sin(a)])
  }
  for(const s of [-1,1]){
    for(let j=0;j<27;j++){
      const u=j/26
      const z=-.049+.031*u
      const length=(crop?.005:.012)+(crop?.023:.021)*u+.011*sin(7*j)
      const w=female?.0755:.078
      locks.lock([[s*.061,.051,z],[s*(w-.007+.008*u),.028,z],
        [s*(w-.0007+.004*u),.005,z+.004],[s*(w-.004+.006*u),-length,z+.007+.004*sin(j*3.17)]],
        j%3?.00063:.00148,.67,1.04+.41*cos(j*2.28),10,5,[0,0,1])
    }
    for(let j=0;j<26;j++){
      const u=j/25
      const x=s*(.005+.049*u),z=.076-.033*u*u
      locks.lock([[x,-.022,z],[x,-.049+.01*u,z+.005],[x,-.073+.014*u,z-.009],
        [x-.004*sin(j*8),-.084+.017*u+.009*cos(j*6.94),z-.023]],
        j%4?.00047:.00147,.62,.72+.31*cos(4*j),9,5)
    }
  }
}

export function chignon(root,color){
  const hair=new Locks(color)
  for(let i=0;i<32;i++){
    const offset=TAU*i/32
    const fine=i%4===0
    const shell=(fine?.0136:.009)+.0017*sin(i*3.6)
    const path=[]
    for(let j=0;j<=49;j++){
      const t=j/49
      const theta=t*TAU*2.31-.74
      const d=offset+9*t
      const r=.034-.03*t+.009*sin(PI*Math.sqrt(t))+shell*cos(d)
      const z=.091+.034*sin(PI*t*.76)+shell*sin(d)-.004*t
      path.push([r*cos(theta),-.019+r*sin(theta)*.959,z])
    }
    hair.lock(path,fine?.00051:.0064,.742,1.13+.51*cos(i*3.6),74,6,[0,0,1])
  }
  for(let i=0;i<17;i++){
    const a=TAU*i/17
    hair.lock([[.019*sin(a),-.013+.019*cos(a),.064],[.026*sin(a),-.016+.027*cos(a),.094],
      [.022*sin(a+.8),-.017+.022*cos(a+.8),.115],[.009*sin(a+2),-.02+.009*cos(a+2),.12]],.012,.66,.88,13,7)
  }
  hair.build(root)
}


function shortCut(root,locks,female){
  sweptHair(root,locks,false,female,true)
  // Two banks part off-centre. The hair follows the dome from the
  // crown, then each lock bends independently over the forehead.
  for(const side of [-1,1]){
    const main=side===1
    const count=main?118:74
    for(let j=0;j<count;j++){
      const v=(j+.27*sin(3.71*j))/count
      const x=main?-.026+.081*v:-.029-.033*v
      const fold=sin(3.1*v),t=sin(71.29*j)
      const airy=j%5===1,thick=j%3===0
      const lift=(main?.007:.003)+.0054*t+(airy?.003:0)
      const slope=1.-.348*Math.abs(x/.064)**2.18
      const round=Math.sqrt(1.-(x/.081)**2)
      const length=.027+.032*fold+.014*sin(6.67*j)
      const sweep=side*((main?.021:.012)*fold+.011*t)
      const path=[
        [x*.79,.09*slope,.059],
        [x*.76-.01,(.116+lift)*slope,.023],
        [x*.84-.007,(.12+lift)*slope,-.019],
        [x+sweep*.37,(.108+lift)*slope,-.057*round],
        [x+sweep*.81,(.084+lift)*slope,-(.096+lift)*round],
        [x+sweep,(.073-length*.41+lift)*slope,-(.11+.008*t)*round],
        [x+.64*sweep-.007,(.078-length+lift)*slope,-(.116+.008*t)*round]
      ]
      locks.lock(path,airy?.00056:thick?.0054:.00207,thick?.48:.65,.91+.38*sin(2.397*j),22,airy?5:7)
    }
  }
}
function curtain(locks,style,helmet=false){
  const bob=style==='bob',length=bob?.124:.272
  const count=helmet?19:49
  for(let i=0;i<count;i++){
    const a=(i/(count-1)-.5)*(bob?4.31:3.39),x=sin(a),z=cos(a)
    const drop=length+.009*sin(i*2.7)+.008*cos(4.36*i)
    const r=.104+.005*sin(i*3.66)
    const path=[
      [.052*x,helmet?.023:.084,.069*z],
      [.085*x,helmet?-.011:.038,.112*z],
      [.092*x,-.043,(r+.009)*z+.006],
      [.089*x,-.094,r*z+.008]]
    if(!bob)path.push([.081*x,-.158,.117*z+.027],[.098*x,-.208,.106*z+.067])
    path.push([(bob?.078:.101)*x-.006*sin(i*7.3),-drop,r*z+(bob?.009:.082)])
    locks.lock(path,helmet?.015:.012,.64,.918+.27*sin(i*1.34),helmet?12:23,7,[cos(a),0,-sin(a)])
  }
}
// Fine locks sweep around both ears, shading the temples and joining
// the scalp to the movable tie underneath the rear retention dial.
function helmetLocks(locks,style){
  const crop=style==='crop'
  const gathered=['knot','braid','tail','cascade'].includes(style)
  for(const side of [-1,1]){
    for(let j=0;j<18;j++){
      const u=j/17,x=side*(.061+.014*u)
      const hint=.0031*sin(j*3.7)
      const edge=-.052+.04*u
      locks.lock([[x,.06,edge+.009],[x+.003*side,.032,edge],
        [x+.002*side,.014,edge+.006],[x+.001*side,-.001+.012*u,edge+.015],
        [side*(.069+.009*u),-.023+.026*u+hint,edge+.026]],
        j%4?.005:.0014,.52,1.07+.32*sin(j*2.23),10,5,[0,0,1],true)
    }
    for(let j=0;j<33;j++){
      const k=j/32,m=.003*sin(j*3.5),w=sin(1.51*k)
      const x=side*(.076+.004*k)
      const path=[[x,.043,-.033+.085*k],[x,.021,-.022+.083*k],
        [x*.981,.014-.041*k,.012+.046*w],
        [x*.82,.013-.058*k,.056+.024*w+m],
        [x*.53,.01-.072*k,.093-.009*k+m],
        [x*.21,.006-.076*k,.108-.018*k+m]]
      if(gathered){
        path.push([x*.093,-.011-.044*k,.116-.006*k],[.003*side,-.022-.013*k,.137+m])
      }else if(crop){
        path[4][1]+=.01*k
        path[5][1]+=.017*k
      }
      locks.lock(path,j%3===2?.0016:.0083,.57,.84+.38*sin(8.5*j),14,6,[0,1,0],true)
    }
  }
}
export function rideFringe(gear,p,style){
  const locks=new Locks(tints[p.tint])
  helmetLocks(locks,style)
  if(style==='bob')curtain(locks,style,true)
  if(style==='wave')for(const side of [-1,1])for(let i=0;i<22;i++){
    const k=i/22,a=side*Math.PI*.47*k,x=sin(a),z=cos(a)
    const depth=.091+.004*cos(i*2.76)
    locks.lock([[.056*x,.047,.058*z],[.075*x,.011,depth*z+.003],
      [.079*x,-.039,depth*z+.014],[.084*x,-.068,.076*z+.036],
      [.07*x,-.082,.063*z+.062]],i%3?.009:.0031,.61,.82+.27*sin(i*3.7),15,6,[z,0,-x],true)
  }
  if(style!=='crop'&&p.fringe!=='slick')for(const side of [-1,1])for(let i=0;i<3;i++){
    const s=side,t=i/3
    locks.lock([[.076*s,.039,-.055],[.081*s,-.008,-.044+t*.011],
      [.078*s,-.045,-.041+t*.012],[s*(.072+.012*t),-.089+(p.fringe==='swept'?side*.021:0)+.012*sin(i*3),-.027+.014*t]],
      .0046,.53,.83+.32*t,10,5)
  }
  const wave=style==='cascade'||style==='wave'
  if(wave&&p.fringe!=='slick'){
    // Bring a little of the swept fringe out under the rim. Stay inside
    // the visor and end in front of the ear rather than under the straps.
    for(const s of [-1,1])for(let i=0;i<19;i++){
      const u=i/19,a=sin(2.57*i),d=.003*a,full=p.fringe==='part'||s===1
      const fall=full?.012:.001
      const x=.061+.013*u+d
      locks.lock([[s*(x-.026),.064,-.081],[s*(x-.019),.05,-.094+d],
        [s*(x-.012),.043+.008*u,-.097+d+.012*u],
        [s*(x-.004),.027+.008*u-fall,-.083+d+.008*u],
        [s*(x+.005),.006+.014*u-fall,-.064+d],
        [s*(x+.008),-.032+.023*u,-.043+d],
        [s*(x+.009+.006*a),-.07+.033*u+.017*a,-.039-.008*a]],
        i%4===0?.00026:.0012+.00074*u,.54,.96+.38*a,18,5,[0,0,1],true)
    }
  }
  compactLocks(locks.build(gear,wave?sable:silk).geometry,locks.spans)
}
function pony(root,color,style,accent,side=0){
  const twins=style==='twins',offset=style==='sideTail'?-1:side
  const locks=new Locks(color)
  const tie=style==='knot'?V(0,-.029,.093):offset?V(offset*.071,.041,.063):V(0,.084,.075)
  const braid=style==='braid',knot=style==='knot'
  const count=braid?12:knot?22:47
  const flow=style==='cascade'||style==='tail'
  if(flow)tiedWave(locks,style==='cascade')
  else
  for(let i=0;i<count;i++){
    const a=TAU*i/count,x=cos(a),d=sin(a)
    const points=[[.013*x,-.03,-.043],[.013*x,-.006,.001+d*.012],[.014*x,.012,.016+d*.014]]
    if(knot){
      points.push([x*.029,.031+.012*d,.033],[x*.034,.021*d,.056],[x*.019,-.025,.046],[0,-.021,.026])
    }else if(braid){
      for(let j=0;j<39;j++){
        const t=j/38,angle=TAU*(2.72*t+Math.floor(i/4)/3)
        const taper=1-.892*smooth(.246,.886,t)
        // The bundles alternate in front and behind one another.
        points.push([(.019*cos(angle)+.004*x)*taper,.028-.32*t,
          .054+.011*sin(PI*t)+(.009*sin(2*angle)+.0034*d)*taper])
      }
      points.push([x*.022,-.341+.009*d,.064+.022*d])
    }else{
      const length=.369+.043*sin(5.71*i)-.037*x*x
      const loose=i%4===3
      const wave=.006*cos(i*2.987),v=d*(loose?1.22:1)
      points.push([.038*x,.039+.023*v,.045],
        [.046*x+.004,.009+.027*v,.081],
        [.051*x+.008,-.067+.011*v,.093+.032*v],
        [.044*x+.011+wave,-.15+.028*sin(i*8.1),.087+.035*v+wave],
        [.055*x+.008+wave,-.226+.017*sin(i*4.3),.093+.032*v+wave*1.6],
        [.046*x+wave,-.295+wave,.102+.029*v+.019*sin(i*3.41)],
        [.042*x+.016*sin(19*i),-length,.105+.03*v+.014*sin(i*3.4)])
    }
    if(offset)for(let k=0;k<points.length;k++){
      const point=points[k],f=k/(points.length-1)
      point[0]=point[0]*(twins?.63:.9)+offset*(.046*sin(PI*f)+.036*f)
      point[1]*=twins?.72:.85
      point[2]*=.72
    }
    locks.lock(points,braid?.012:knot?.014:i%4===3?.00118:i%3?.0142:.0088,braid?.69:.67,
      .94+.32*sin(i*9.37),braid?82:knot?22:41,8)
  }
  const o=locks.build(root,flow?sable:silk);o.position.copy(tie)
  const band=new T.CylinderGeometry(twins?.018:flow?.020:.024,twins?.019:flow?.021:.026,flow?.016:.023,30)
  const c=paint(accent).lerp(paint(color),flow?.51:0),colors=[]
  for(let i=0;i<band.attributes.position.count;i++)colors.push(c.r,c.g,c.b)
  band.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const ribbon=new T.Mesh(band,dye)
  ribbon.position.copy(tie)
  if(!knot&&!offset)ribbon.position.add(V(0,.004,.006))
  ribbon.rotation.x=knot?1.36:.83;ribbon.castShadow=true
  root.add(ribbon)
  let end
  if(braid){
    end=ribbon.clone();end.position.set(0,-.249,.056)
    end.rotation.x=.04;end.scale.set(.375,.494,.375)
    o.add(end)
  }
  const geometry=o.geometry,pos=geometry.attributes.position
  const swing=new Float32Array(pos.count*3),lift=new Float32Array(pos.count*3)
  const flex=y=>smooth(.017,style==='cascade'?.461:braid?.347:twins?.255:.385,-y)
  for(let i=0;i<pos.count;i++){
    const f=flex(pos.getY(i))
    swing[3*i]=f;lift[3*i+1]=.241*f;lift[3*i+2]=f
  }
  geometry.morphTargetsRelative=true
  geometry.morphAttributes.position=[swing,lift].map(values=>new T.BufferAttribute(values,3))
  o.updateMorphTargets()
  o.frustumCulled=false
  const stiffness=braid?.52:twins?.8:1
  return motion=>{
    const x=motion.sway*stiffness,z=motion.lift*(braid?1.17:twins?.64:1)
    o.morphTargetInfluences[0]=x;o.morphTargetInfluences[1]=z
    if(end)end.position.set(flex(-.249)*x,-.249+.241*flex(-.249)*z,.056+flex(-.249)*z)
  }
}
export function groom(root,p){
  const style=haircut(p),female=p.model==='female',color=tints[p.tint]
  const locks=new Locks(color)
  if(style==='wave'){
    const skin=paint(tones[p.skin])
    sweptHair(root,locks,false,female,false,skin)
    return waves(root,locks,p.fringe,female,skin)
  }
  if(style==='crop'){
    shortCut(root,locks,female)
  }else{
    sweptHair(root,locks,style==='knot',female)
    if(['bob','half','long'].includes(style))curtain(locks,style)
    looseBangs(locks,p.fringe,female,style==='cascade')
  }
  locks.build(root,sable)
  if(style==='knot'){chignon(root,color);return null}
  if(['crop','bob','long'].includes(style))return null
  const ties=new T.Group();root.add(ties)
  const motions=(style==='twins'?[-1,1]:[0]).map(side=>pony(ties,color,style,kits[p.jersey][2],side))
  return (time,bend)=>{
    const motion=tailMotion(time,bend)
    for(const move of motions)move(motion)
  }
}

// On the road a lower tie exits behind the helmet. Transport the first
// few centimetres with the actual nape, then hand off to torso space.
// Relative morphs move each strand with wind and steering on the GPU.
export function rideHair(torso,head,style,color,signal,powder,pack){
  const locks=new Locks(color),braid=style==='braid',waves=style==='wave'||style==='cascade'
  const depth=pack?.309:powder?.227:.19
  const twins=style==='twins',wide=style==='long'||style==='half'
  const tied=style==='cascade',elastic=tied||braid||style==='tail'
  const clearance=pack?.145:0
  const root=V(0,.556,.054),count=braid?9:twins||wide?26:16
  if(waves)slipstream(locks,pack,style==='cascade')
  else for(let i=0;i<count;i++){
    const a=i*TAU/count,x=cos(a),d=sin(a)
    const path=elastic?[
      [.014*x,.581,.009],[.016*x,.552,.05+.011*d],
      [.011*x,.534,.074+.007*d],[.011*x,.525,.086+.033*clearance+.007*d],
      [.013*x,.51,.099+.061*clearance+.008*d]
    ]:[[.01*x,.545,.042],[.009*x,.52,.079+.004*d],
      [.011*x,.483,.112+.005*d],[.012*x,.47,.139+.006*d]]
    if(braid){
      for(let j=0;j<=40;j++){
        const t=j/40,f=TAU*(3.57*t+Math.floor(i/3)/3)
        const width=(1-.84*smooth(.34,.946,t))*(.57+.43*smooth(0,.135,t))
        const z=.111+.023*smooth(0,.32,t)+.024*sin(PI*t)+.014*t+
          (depth-.19)*smooth(0,.24,t)
        path.push([(.014*sin(f)+.003*x)*width,.496-.37*t,
          z+(.008*sin(f*2)+.003*d)*width])
      }
    }else{
      if(elastic)path.push([.019*x,.477,.12+clearance*.39+.013*d])
      path.push([.026*x,.429,depth-.018+.013*d],[.042*x,.373,depth+.018+.018*d],
        [.034*x+.009,.282,depth+.016*d],[.026*x+.022,.223,depth+.007+.014*d],
        [.033*x+.034,.173+.034*sin(i*5.3),depth+.014*d-.015])
    }
    const lateral=twins?(i%2?1:-1):style==='sideTail'?-1:0
    for(let k=0;k<path.length;k++){
      const f=k/(path.length-1)
      if(lateral)path[k][0]=x*(twins?.017:.025)*f+lateral*(.062+.071*f)
      if(wide&&(style==='long'||i%2===0)){
        path[k][0]+=.06*x
        path[k][2]+=.009*d
        path[k][1]-=.023*f
      }
    }
    locks.lock(path,braid?.0106:i%4?.0141:.0064,.68,.91+.39*sin(2.36*i),braid?77:22,7)
  }
  const tie=new T.Group();tie.name='tail';torso.add(tie)
  const body=locks.build(tie,waves?sable:silk),geo=body.geometry
  compactLocks(geo,locks.spans)
  const strands=new RideStrands(geo,locks.edges,braid,elastic,pack)
  body.frustumCulled=false
  const bandGeo=new T.CylinderGeometry(tied?.018:.017,tied?.02:.017,.014,28,9)
  const rgb=[],thread=paint(signal),edge=paint(0x24202a)
  for(let i=0;i<bandGeo.attributes.position.count;i++){
    const y=bandGeo.attributes.position.getY(i)
    const c=Math.abs(y)<.0012?thread:edge
    rgb.push(c.r,c.g,c.b)
  }
  bandGeo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  const ribbon=new T.Mesh(bandGeo,dye)
  ribbon.rotation.x=-.976;ribbon.castShadow=true
  ribbon.visible=tied||!waves&&!twins&&style!=='sideTail'&&style!=='long'
  const axis=V(0,1,0),bind=V()
  const anchor=.525,rootBlend=smooth(.418,.516,anchor)
  tie.add(ribbon)
  const delta=V(),inverse=new T.Quaternion()
  function move(time,speed,lean,fit,crank=0,rise=0,dynamics){
    delta.set(0,-.021,.089).multiplyScalar(fit.head*(powder?1.04:1)).applyQuaternion(head.quaternion)
      .add(head.position).sub(torso.position).applyQuaternion(inverse.copy(torso.quaternion).invert())
      .divide(torso.scale).sub(root)
    strands.step(time,speed,lean,delta,torso.rotation.x,dynamics)
    if(elastic){
      ribbon.position.set(0,anchor,.086+.033*clearance).addScaledVector(delta,rootBlend)
      bind.set(0,.022,-.023-.043*clearance)
        .addScaledVector(delta,smooth(.418,.516,.534)-smooth(.418,.516,.512))
      ribbon.quaternion.setFromUnitVectors(axis,bind.normalize())
      return
    }
    ribbon.position.set(0,.47,.135).addScaledVector(delta,smooth(.418,.516,.47))
  }
  move.strands=strands
  return move
}

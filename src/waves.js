import * as T from 'three'
import {TAU,sin,cos,smooth,mix,rng} from './route.js'

// Wide, overlapping sheets of fibres. Each root follows a section of
// the scalp and narrows into one of several waves below the shoulders.
export const sable=new T.MeshStandardMaterial({vertexColors:true,roughness:.73,metalness:0})
sable.customProgramCacheKey=()=> 'loose-wave-1'
sable.onBeforeCompile=s=>{
  const shared='varying vec2 strandUV; varying vec3 flow;\n'
  s.vertexShader=shared+'attribute vec3 tangentHair;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    strandUV=uv;
    flow=normalMatrix*tangentHair;
  `)
  s.fragmentShader=shared+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float a=6.283185*strandUV.x;
    float t=strandUV.y;
    float u=a+.027*sin(7.*t+2.*a)+.011*cos(19.*t+4.*a);
    float clumps=cos(6.*u-.49*t)*.163+.101*cos(11.*u+.43*t);
    float thread=cos(22.*u+1.21*sin(5.*u+4.69*t))+.45*cos(35.*u-.79*sin(8.*u-5.*t));
    float mip=1.-smoothstep(.33,3.1,fwidth(26.*a));
    float shade=clumps*(1.-smoothstep(.6,4.4,fwidth(7.*a)))+thread*.175*mip;
    diffuseColor.rgb*=1.+shade;
  `).replace('#include <lights_fragment_end>',`
    #include <lights_fragment_end>
    vec3 v=normalize(vViewPosition);
    vec3 tangent=normalize(flow);
    float face=smoothstep(-.04,.68,dot(v,normal));
    vec3 key=vec3(.51,.69,.19);
    vec3 falloff=vec3(.72);
    #if NUM_DIR_LIGHTS > 0
      key=directionalLights[0].direction;
      falloff=clamp(.19*directionalLights[0].color,vec3(.16),vec3(1.22));
    #endif
    float phi=dot(tangent,normalize(v+key))+.115*shade;
    float strand=exp(-66.*(phi+.095)*(phi+.095));
    float outer=dot(tangent,normalize(v+vec3(-.33,.85,.21)));
    float light=exp(-20.*(phi-.108)*(phi-.108))+.37*exp(-9.*outer*outer);
    float glow=.0027+.011*pow(max(0.,1.-dot(normal,v)),3.);
    reflectedLight.directSpecular*=.39;
    reflectedLight.indirectSpecular+=falloff*strand*(.044+.019*thread*mip+.021*clumps)*face;
    reflectedLight.indirectSpecular+=vec3(1.,.88,.86)*(glow+
      (.027+.006*thread*mip+.019*clumps)*light*face);
  `)
}

// Hair follows the head through the first few centimetres. Lower down
// it rests against the back or hangs in front of the rider's shoulder.
function drape(mesh,overShoulder){
  const g=mesh.geometry,base=g.attributes.position
  const contact=[]
  const columns=Array.from({length:5},()=>new T.BufferAttribute(new Float32Array(base.count*3),3))
  for(let i=0;i<base.count;i++){
    const x=base.getX(i),depth=base.getZ(i),y=base.getY(i)
    const reach=smooth(.033,.451,-y),taper=smooth(.058,.287,-y)
    const outer=smooth(-.045,.079,depth)
    if(overShoulder[i]&&y<-.063)contact.push(i)
    const upright=1.-outer
    columns[0].setXYZ(i,-.017*taper*upright,.084*reach*outer-.019*reach*upright,
      (.165*reach+.012*taper)*outer-.037*upright*taper)
    columns[1].setX(i,reach*(1.+.24*sin(x*47.)))
    columns[2].setZ(i,taper*(outer-.48)*1.58)
    columns[3].setX(i,depth*taper)
    columns[4].setZ(i,-x*taper)
  }
  g.morphTargetsRelative=true;g.morphAttributes.position=columns
  mesh.updateMorphTargets()
  mesh.frustumCulled=false
  const w=mesh.morphTargetInfluences
  // In the loose lock above the collar, use the relative transform of the
  // skull and rib cage. Interpolate its path into the chest frame. This
  // keeps the ends clear of the collar when the rider tilts her head.
  // The front lock is the only hand-posed patch. Avoid sending the full
  // scalp back to WebGL when just the shoulder contacts move.
  const first=contact[0],last=contact[contact.length-1]
  if(contact.length)base.setUsage(T.DynamicDrawUsage)
  const rest=base.array.slice(),transform=new T.Matrix4(),inv=new T.Matrix4(),v=new T.Vector3()
  return (time,bend,head,torso,fit)=>{
    w[0]=bend
    w[1]=.009*sin(1.84*time)+.003*sin(3.74*time)+bend*.017*sin(1.48*time)
    w[2]=.004*sin(2.74*time+.54)+bend*.007*sin(2.31*time)
    w[3]=w[4]=-.031*sin(1.34*time)
    if(!contact.length||!fit)return
    const ratio=fit.chest/fit.head
    inv.compose(head.position,head.quaternion,head.scale).invert()
    transform.makeRotationFromQuaternion(torso.quaternion).setPosition(torso.position)
    transform.premultiply(inv)
    for(const i of contact){
      const x=rest[3*i],y=rest[3*i+1],z=rest[3*i+2]
      const k=smooth(.066,.236,-y)
      const current=-y/ratio
      const t=smooth(.167,.354,current)
      const surface=.024+.127*t-.019*smooth(.356,.479,current)
      const lay=surface+.008-.045*smooth(.064,.138,x)
      const depth=-z+.32*bend*current
      const d=lay+.37*Math.max(0,depth-lay)+.0099*sin(61*y+27*x)
      const scale=fit.girth*(fit.female?1:1.24)
      const lane=.007*(1.-smooth(.204,.363,current))
      v.set((x-lane-.041*bend)*fit.girth,.713*fit.chest+y*fit.head,-d*scale-.007)
      v.applyMatrix4(transform)
      base.setXYZ(i,mix(x,v.x,k),mix(y,v.y,k),mix(z,v.z,k))
    }
    base.clearUpdateRanges()
    base.addUpdateRange(3*first,3*(last-first+1))
    base.needsUpdate=true
  }
}
// Fine strands crossing the boundary of the forelock. They originate
// below the volume of the part. Only the changing perimeter is exposed.
function edges(locks,mode,female,tied=false){
  if(mode==='slick')return
  const r=rng(425608),jitter=()=>2*r()-1
  const swept=mode==='swept',part=swept?-.011:.002
  for(const s of [-1,1]){
    const full=swept?s===1:true
    for(let i=0;i<17;i++){
      const k=jitter(),u=i/17
      const w=full?.012:.001,arc=full?.018:.003
      const y=.003*jitter()+u*.01+(tied?.005:0)
      const z=.0025*jitter()+.002*u
      const fly=(i%7===2?.008:.002)+.003*k-(tied?.004:.001)
      const bank=.003*jitter()
      const d=.071-w-.55*fly+.0027*k
      const path=[
        [part-.002*s,.087,-.064],
        [part+.004*s,.07+y,-.097],
        [part+.014*s,.068+y+.003*k,-.108-z],
        [part+s*(.036-arc*.37-fly),.054+y-w,-.116-z],
        [s*(.049-w-1.2*fly),.03+y-.7*arc,-.114-z-.005*k],
        [s*d,.013+y-arc,-.097-.003*k],
        [s*(d+.012+bank),-.014+y-arc,-.076-.004*k],
        [s*(d+.01-.003*k),-.047-arc+bank,-.059-.006*k],
        [s*(d+.019*jitter()),-.086-arc+.027*k,-.069+.018*jitter()]]
      if(!female)for(const p of path){p[0]*=1.05;p[1]*=1.036;p[2]*=1.04}
      locks.lock(path,i%7===2?.000183:.000157+.00032*r(),.69,1.02+.64*r(),29,4,[0,1,0],true)
    }
  }
}
// A tapered transition from skin to the larger locks. Model the roots
// from below the forehead outwards, with a different arc on either side
// of the part. No transparent cards or alpha sorting are needed.
function hairline(locks,offset,female,skin){
  const random=rng(33498),noise=()=>random()*2-1
  const scale=female?1:1.044
  for(let i=0;i<201;i++){
    const u=(i+.45*noise())/201
    const x=(u-.5)*.104
    const s=Math.sign(x-offset),d=Math.abs(x-offset)
    const fly=i%9===0
    const h=.063+.0012*sin(108*x)-.006*(x/.054)**2+.0031*noise()-(fly?.0032:.001)
    const z=-.093+.018*(x/.053)**2+.0014*noise()
    const lift=.0021*noise()
    const sweep=s*(.0082+.015*random())*(.68+.32*smooth(.001,.027,d))
    const dx=.0026*noise()
    const p=[[x+dx,h-.003,z+.0057],[x+sweep*.16+dx,h+.001,z+lift],[x+sweep*.49,h+.006,z-.0038+lift],
      [x+sweep*.63,h+.013,z-.0054+lift],[x+sweep,h+.023,z+.007]]
    for(const v of p)for(let j=0;j<3;j++)v[j]*=scale
    const first=locks.rgb.length
    locks.lock(p,.000047+.00009*random(),.64,1.24+1.62*random(),11,4,[1,0,0])
    // Subpixel roots are partly covered by skin. Fade their colour at
    // the base without introducing transparent sorting or extra passes.
    for(let n=first;n<locks.rgb.length;n+=3){
      const alpha=.81*(1-smooth(.24,.69,(n-first)/180))
      locks.rgb[n]=mix(locks.rgb[n],skin.r,alpha)
      locks.rgb[n+1]=mix(locks.rgb[n+1],skin.g,alpha)
      locks.rgb[n+2]=mix(locks.rgb[n+2],skin.b,alpha)
    }
  }
}
export function waves(root,locks,fringe,female,skin){
  const rand=rng(97311),noise=()=>2*rand()-1
  const locksOver=[]
  const offset=fringe==='swept'?-.012:fringe==='part'?.002:-.006
  const mm=(x,y,z)=>[x*.001,y*.001,z*.001]
  function lay(points,w,thin,tone,n=42,sides=7,axis=[1,0,0]){
    locks.lock(points,w*.001,thin,tone,n,sides,axis,true)
  }
  // The back. Rows range from the nape to the visible crown. Locks split
  // as they fall over the shoulder blades, then turn back toward the spine.
  for(const side of [-1,1]){
    for(let j=0;j<128;j++){
      const wisp=j>=73,fine=j>=38
      const u=(j%38+.5)/38
      const phi=u*1.62
      const x=sin(phi),z=cos(phi)
      const depth=j<38?.18:rand()
      const k=side*noise(),phase=1.57+7.21*u+.41*k+side*.26
      const x0=offset*1000
      const r=depth*15+(wisp?4:0)+noise()*2
      const reach=539-81*u+noise()*56
      const list=[
        mm(x0*.46+side*7*x,93,19),
        mm(x0*.31+side*32*x,118+r*.31,41*z+12),
        mm(x0*.27+side*65*x,98+r*.48,79*z+13),
        mm(side*(83+r*.31)*x,62+r*.28,104*z+11+r*.26),
        mm(side*(86+r*.66)*x,1+k*7,111*z+16+r),
        mm(side*(92+r*.84)*x,-53+9*k,96*z+27+r*.88),
        mm(side*(97+r*.97)*x,-103+8*k,84*z+44+r*.98)]
      for(let i=0;i<=15;i++){
        const t=i/15,y=143+t*(reach-143)
        const grow=smooth(0,.32,t)
        const a=phase+TAU*t*(1.32+.24*u)+.3*cos(10*t+phi)
        const sway=cos(a)*(.64+.4*sin(6*t+1.2))
        const bend=sin(a+.4)*(.7+.36*cos(9*t))
        const breadth=99+32*sin(t*3.1)-6*t*t+r*.76
        list.push(mm(side*(breadth*x+6*k+(.51+.49*grow)*(26*sway+4*sin(a*2.29)))+7*sin(9*t),
          -y,(69*z+43+r*1.33)+grow*(45-27*x*x-38*t+21*bend)+4*k))
      }
      lay(list,wisp?.22+rand()*.61:fine?2+rand()*4.1:10.2+rand()*4.8,wisp?.8:.65,
        .59+.29*depth+rand()*.51,wisp?36:52,wisp?4:8,[cos(phi),0,-side*sin(phi)])
    }
  }
  // Curved part and temple. The first row leaves the scalp at almost
  // right angles to the part, turns, then settles against the ear.
  for(const side of [-1,1]){
    const full=side>0
    const free=fringe!=='slick'
    const xo=offset*1000
    for(let j=0;j<143;j++){
      const wisp=j>=77,thin=j>=36
      const u=(j%36+.46)/36
      const a=noise(),k=noise(),r=(wisp?10:thin?5:0)+a*3.5
      const edge=fringe==='part'?.7:full?1:.28
      const sweep=edge*(1.-smooth(.018,.41,u))*+(free)
      const z=-65+u*103
      const h=119-21*(z/65)**2
      const hairline=62+54*u-26*u*u
      const crown=72-74*u
      const points=[
        mm(xo+side*(2.1+k),h-12,z),
        mm(xo+side*11,h+6+r*.36,z-7),
        mm(xo+side*(31+8*u),h+8+r*.57,z-14),
        mm(xo*.45+side*(57+4*u-16*sweep),h-4-18*sweep+r*.79,z-23-12*sweep),
        mm(side*(76+5*u-28*sweep+r*.49),hairline-3-26*sweep+r*.72,-crown-15-28*sweep+r*.26),
        mm(side*(88-25*sweep+r),41+30*u-25*sweep+7*a,-crown-7-23*sweep-r*.45+24*u),
        mm(side*(91+r-17*sweep),-6+21*u+7*a,-crown+3-18*sweep+31*u),
        mm(side*(87+r-16*sweep),-47+9*a,-crown+7-9*sweep+47*u)]
      const over=free&&full&&u<.35
      const short=free&&u<(full?.054:.19)
      if(short){
        points.push(mm(side*(74+16*u+3*a),-79+5*a,-58+75*u+9*a),
          mm(side*(58+4*a),-124+23*k,-56+63*u+3*k),
          mm(side*(61+12*a),-163+20*k,-84+52*u+20*k))
      }else if(over){
        const drop=432+58*k,phi=6.72*u+k*.68
        points.push(mm(side*(86+r*.82+6*k),-89,-54+u*76+7*a),
          mm(side*(91+r+10*k),-125,-54+66*u+5*k))
        for(let i=0;i<=11;i++){
          const t=i/11
          const q=TAU*(t-.18)*1.07+phi
          points.push(mm(side*(91+14*sin(q)+16*k+6*cos(11*t+q)-12*t),
            -162-(drop-162)*t,-55-116*smooth(205,337,162+(drop-162)*t)-14*cos(q)+9*k))
        }
      }else{
        const long=383+74*u+53*k
        const phase=TAU*u+side*1.49+.45*a
        points.push(mm(side*(93+9*k+r),-91,-crown+19+76*u),
          mm(side*(102+16*k+r),-133,-crown+43+79*u))
        for(let i=0;i<=14;i++){
          const t=i/14
          const q=TAU*t*1.46+phase
          points.push(mm(side*(113+r+27*sin(t*3.14)+15*cos(q)+12*k),
            -169-(long-169)*t,36+96*u+(108-63*u)*smooth(-.02,.39,t)-37*t+20*sin(q)+18*a))
        }
      }
      const alpha=.73+.24*k+(wisp?.5:thin?.24:.06)+.22*rand()
      const start=locks.pos.length/3
      lay(points,wisp?.19+.46*rand():thin?1.4+3.17*rand():7.6+rand()*5.7,
        wisp?.72:.64,alpha,wisp?34:54,wisp?4:8,[0,0,1])
      if(over&&!short)locksOver.push([start,locks.pos.length/3])
    }
  }
  // Trace the leading arc back into the part to soften the front edge.
  // A few lighter strands leave the sheet early and frame the brow.
  for(const side of [-1,1]){
    const left=side>0,swept=fringe==='swept'
    const xo=offset*1000
    const freedom=fringe==='slick'?.09:swept?(left?.91:.46):.76
    for(let k=0;k<74;k++){
      const u=(k%26+.5)/26
      const fine=k>=26,flyaway=k>51
      const drift=noise(),r=3*drift+(flyaway?4:0)
      const f=freedom*(1-u)
      const bang=20*f+(flyaway?8+4*drift:0)
      const xx=xo+side*u*5
      const layer=[
        mm(xx-side*(1.65+.72*drift),60+36*u+1.86*drift,-80+34*u),
        mm(xx+side*1,73+28*u+r,-104+37*u-r),
        mm(xx+side*(12+4*u),81+32*u+r,-107+31*u-r),
        mm(xx+side*(31+6*u-14*f),70+37*u+r-11*f,-112+33*u-r),
        mm(xx*.46+side*(51+4*u-bang),55+34*u-26*f+r,-113+38*u-7*f-r),
        mm(side*(67+4*u-bang),31+34*u-18*f+r,-101+36*u-4*f-r),
        mm(side*(78+3*u-bang*.92),10+25*u-13*f+r,-85+42*u-4*f-r),
        mm(side*(86+6*u-bang),-10+11*u+r,-67+41*u-8*f-r)]
      if(!left&&u>(swept?.085:.28)){
        layer.push(mm(-85-r,-46+31*u,-32+37*u),
          mm(-82-r,-70+21*u,34+23*u),mm(-103-r,-176+51*u,43+42*u))
      }else{
        const tip=-145+43*noise()
        layer.push(mm(side*(81+4*u-bang*.86),-49+4*r,-71+42*u-r),
          mm(side*(65+12*u-bang*.34),-91+7*r,-58+36*u-2*r),
          mm(side*(65+22*u-12*f+15*drift),tip,-78+49*u+13*drift))
      }
      lay(layer,flyaway?.16+.22*rand():fine?.91+1.7*rand():4.5+rand()*2.9,
        fine?.74:.54,.81+rand()*.68,flyaway?26:34,fine?5:7,[0,1,0])
    }
  }
  // Tuck the far side behind the ear. Preserve the few loose wisps that
  // drop forward from the part without bending them into the lobe.
  if(fringe==='swept')for(let k=0;k<locks.pos.length;k+=3){
    const x=locks.pos[k],y=locks.pos[k+1],z=locks.pos[k+2]
    const w=smooth(.03,.062,-x)*smooth(-.139,-.093,z)
      *smooth(.042,-.027,y)*smooth(-.245,-.156,y)
    const limit=.044+.049*smooth(-.039,-.21,y)
    const lift=.5*(limit-z+Math.hypot(limit-z,.021))
    locks.pos[k]+=w*.007
    locks.pos[k+2]+=w*lift
  }
  if(fringe==='swept')for(let k=0;k<21;k++){
    const d=noise(),t=k/21,r=noise()
    lay([mm(-28,102,-42),mm(-64,65,-67),mm(-81+r*3,19,-55+8*t),
      mm(-76+d*4,-13,-43+13*t),mm(-69+7*d,-51,-41+14*t),
      mm(-67+9*r,-91-27*d,-32+14*t),mm(-63+13*r,-109-22*d,-42+29*t)],k%3?.31:.79,.65,.81+.53*rand(),26,5,[0,0,1])
  }
  hairline(locks,offset,female,skin)
  edges(locks,fringe,female)
  const body=locks.build(root,sable)
  if(!female)body.scale.set(1.062,1.026,1.067)
  const fore=new Uint8Array(locks.pos.length/3)
  for(const [lo,hi] of locksOver)fore.fill(1,lo,hi)
  return drape(body,fore)
}

// The root group is transported with the helmet by rideHair. Free ends
// sit in torso space, fanning out over the shoulder blades with the
// shortest row against the back. Extra length stays above the saddle.
export function slipstream(locks,pack,tied=false){
  const random=rng(91864)
  const depth=pack?.145:0
  for(let k=0;k<129;k++){
    const wisp=k>=68,row=Math.floor(k/32)
    const u=((k%32)+.5)/16-1
    const x=sin(u*1.32)
    const offset=random()-.5
    const r=.01*row+.004*offset
    const phi=8.17*u+.43*row+offset
    const z=Math.sqrt(Math.max(.01,1-x*x))
    const path=tied?[
      [.049*x,.59,.003],[.053*x,.569,.027*z+.014],[.039*x,.551,.019*z+.041+r*.16],
      [.017*x,.534,.068+.006*z+depth*.018],[.011*x,.525,.079+depth*.033+.004*z+r*.06],
      [.015*x,.512,.091+depth*.061+.007*z+r*.11],[.027*x,.497,.105+depth*.128+.015*z+r*.27],
      [.037*x,.469,.118+depth*.47+.014*z+r*.28]
    ]:[
      [.037*x,.58,.002],[.049*x,.561,.032*z],[.059*x,.536,.062*z+.016],
      [.068*x,.506,.059*z+.06+r],[.077*x,.477,.045*z+.078+r+.4*depth]]
    const tip=(tied?.077:.069)+.062*x*x+.081*offset+.014*sin(phi*1.8)
    for(let j=0;j<=15;j++){
      const f=j/15,t=TAU*f*1.41+phi
      const y=.438+f*(tip-.438)
      const wind=smooth(0,.24,f)
      const swell=sin(7.65*f+.43*u+.64)
      if(tied){
        const w=.037+.018*sin(f*3.51)+.006*f+.25*r
        const curl=.019*wind*swell+(.003+.01*f)*sin(11*f+phi)
        // Flatten the bundle where it rests on the shoulder blades. Let
        // the lower lengths fan back out once clear of the shoulder.
        const free=smooth(.05,.72,f),roll=.004+.007*free
        const lay=.117+.012*z+.28*r+depth*(.76+.24*wind)+.017*f
        path.push([w*x+curl,y,lay+.011*sin(3.6*f+.67)+roll*cos(t)+roll*cos(7.56*f+.74*u)])
      }else{
        const w=.083+.023*sin(f*3.36)+r*.73
        path.push([w*x+sin(t)*(.004+.014*wind)+.01*wind+.011*swell*wind,y,
          .094+.045*z+r+depth+.015*cos(t)+.016*sin(4.*f+.6)-.016*f])
      }
    }
    const radius=wisp?.00063+.00151*random():tied?.0065+.0049*random():.009+.007*random()
    locks.lock(path,radius,.677,.68+.38*random()+.048*row,
      wisp?27:37,wisp?4:7,[1,0,-x*.47],true)
  }
}

// Tapered locks rising from a narrow elastic. A staggered S-curve keeps
// the silhouette split on both sides in a rear camera. Straighter lengths
// share the same anchor for the original high ponytail.
export function tiedWave(locks,curved){
  const random=rng(62651)
  for(let i=0;i<117;i++){
    const theta=TAU*i/28+.184*random()
    const airy=i>63,fray=i>96
    const r=.49+.185*Math.floor(i/28)+.12*random()
    const x=r*cos(theta),z=r*sin(theta)
    const off=random()-.5
    const layer=curved?.454:.419
    const length=layer+.085*off-.048*x*x
    const phase=theta*.27+off*.98
    const path=[
      [.019*x,-.032,-.038+.015*z],
      [.015*x,-.008,-.011+.009*z],
      [.014*x,.001,.003+.011*z],
      [.022*x,.013+.016*z,.024],
      [.034*x,.009+.022*z,.041],
      [.037*x,-.015+.019*z,.053],
      [.04*x,-.045,.063+.021*z]]
    for(let j=0;j<=17;j++){
      const t=j/17
      const wave=2.37*t+7.89*t*t+phase
      const a=(curved?1:.28)*(.13+smooth(.008,.39,t)*.87)
      const sway=(.011+.013*t)*sin(wave+.32*x)*a
      const roll=(.011+.009*t)*cos(wave-.75*z)*a
      const loose=(fray?.016:.007)*sin(24*t+theta)*smooth(.44,1,t)
      const width=.043+.005*t+.011*sin(t*3.41)
      path.push([x*width+sway+loose+.014*t,-.068-(length-.068)*t,
        .059+.022*z+roll+.007*sin(t*13+theta)+.009*t])
    }
    const w=airy?.00035+random()*.00142:i<24?.009+random()*.005:.003+random()*.0056
    locks.lock(path,w,.63,.66+.64*random(),airy?32:46,airy?4:7,[1,0,0],true)
  }
}
export function looseBangs(locks,mode,female,soft=false){
  if(soft)edges(locks,mode,female,true)
  if(mode==='slick')return
  const random=rng(17077)
  const swept=mode==='swept'
  for(const s of [-1,1]){
    const close=s===1
    const part=swept?-.011:.003
    for(let j=0;j<80;j++){
      const u=(j%26+.29+random()*.32)/26
      const wisp=j>48,narrow=j>26
      const k=random()-.5
      const a=random()-.5
      const lift=(wisp?.003:.0014)+.005*k
      const weight=swept?(close?.98:.53):.65
      const reach=weight*(1.-smooth(.017,.53,u))
      const deep=.022*reach+(wisp?.0074:0)+.007*k
      const x=part+s*.009*u
      const root=.060+.046*u
      const end=(close?-.138:-.101)+.083*u+.054*k
      const path=[
        [x*.74-s*.005,root,-.092+.073*u],
        [x+s*.003,.075+.046*u+lift,-.101+.07*u],
        [part+s*(.019+.009*u),.083+.038*u+lift-.006*reach,-.107+.066*u],
        [part*.87+s*(.046+.012*u-deep*.64),.071+.04*u-.021*reach+lift,-.109+.054*u-.005*reach],
        [part*.41+s*(.071+.001*u-deep),.048+.042*u-.029*reach+lift,-.1+.053*u-.01*reach-lift],
        [s*(.078-.61*deep+.004*u),.018+.034*u-.019*reach,-.083+.061*u-.008*reach-lift],
        [s*(.079-.34*deep+.004*u),-.021+.031*u,-.058+.046*u-.019*reach-lift],
        [s*(.069+.011*u-.26*deep),-.056+.049*u,-.044+.026*u-.021*reach-lift],
        [s*(.062+.012*u+.019*a),end,-.043+.026*u+.021*k]]
      if(!female)for(const p of path){p[0]*=1.05;p[1]*=1.036;p[2]*=1.04}
      const w=wisp?.00021+.00039*random():narrow?.0013+random()*.002:.004+random()*.002
      locks.lock(path,w,wisp?.66:.53,.74+.5*random(),wisp?25:32,wisp?4:7,[1,0,0],true)
    }
  }
}

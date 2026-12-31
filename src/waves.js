import {TAU,sin,cos,smooth,mix,rng} from './route.js'

import {drape,fitFrontLocks} from './shoulder.js'
import {fibreMaterial} from './fibre.js'

export const sable=fibreMaterial()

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
  for(let i=0;i<302;i++){
    const u=(i+.48*noise())/302
    const x=(u-.5)*.104
    const s=Math.sign(x-offset),d=Math.abs(x-offset)
    const fly=i%9===0
    const h=.068+.0018*sin(163*x)-.005*(x/.054)**2+.0031*noise()-(fly?.0048:.0004)
    const z=-.093+.018*(x/.053)**2+.0014*noise()
    const lift=.0021*noise()
    const sweep=s*(.0031+.013*random())*(.63+.37*smooth(.001,.027,d))
    const dx=.0023*noise()
    const p=[[x+dx,h-.002,z+.0067],[x+sweep*.094+dx,h+.002,z+.0013+lift],
      [x+sweep*.33-dx*.37,h+.006,z-.0031+lift],[x+sweep*.62,h+.012,z-.0067+lift],
      [x+sweep,h+.023,z+.002]]
    for(const v of p)for(let j=0;j<3;j++)v[j]*=scale
    const first=locks.rgb.length
    locks.lock(p,.000023+.000046*random(),.64,1.33+2.14*random(),11,4,[1,0,0])
    // Subpixel roots are partly covered by skin. Fade their colour at
    // the base without introducing transparent sorting or extra passes.
    for(let n=first;n<locks.rgb.length;n+=3){
      const alpha=.73*(1-smooth(.157,.483,(n-first)/180))
      locks.rgb[n]=mix(locks.rgb[n],skin.r,alpha)
      locks.rgb[n+1]=mix(locks.rgb[n+1],skin.g,alpha)
      locks.rgb[n+2]=mix(locks.rgb[n+2],skin.b,alpha)
    }
  }
}
export function* waves(root,locks,fringe,female,skin,layered=false,frontPanel=null){
  const rand=rng(97311),noise=()=>2*rand()-1
  const locksOver=[],atEar=[]
  const offset=fringe==='swept'?-.012:fringe==='part'?.002:-.006
  const mm=(x,y,z)=>[x*.001,y*.001,z*.001]
  function lay(points,w,thin,tone,n=42,sides=7,axis=[1,0,0]){
    locks.lock(points,w*.001,thin,tone,n,sides,axis,true)
  }
  // The back. Rows range from the nape to the visible crown. Locks split
  // as they fall over the shoulder blades, then turn back toward the spine.
  for(const side of [-1,1]){
    for(let j=0;j<128;j++){
      if(j%12===0)yield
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
        mm(x0*.46+side*7*x,102+3*k,14+3*k),
        mm(x0*.31+side*32*x,125+r*.41+3*k,42*z+10+6*k),
        mm(x0*.27+side*65*x,103+r*.49+2*k,78*z+13+6*k),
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
        .59+.29*depth+rand()*.51,wisp?32:52,wisp?3:8,[cos(phi),0,-side*sin(phi)])
    }
  }
  // Curved part and temple. The first row leaves the scalp at almost
  // right angles to the part, turns, then settles against the ear.
  for(const side of [-1,1]){
    const full=side>0
    const free=fringe!=='slick'
    const xo=offset*1000
    for(let j=0;j<143;j++){
      if(j%12===0)yield
      const wisp=j>=77,thin=j>=36
      const u=(j%36+.46)/36
      const a=noise(),k=noise(),r=(wisp?10:thin?5:0)+a*3.5
      const edge=fringe==='part'?.7:full?1:.28
      const sweep=edge*(1.-smooth(.018,.41,u))*+(free)
      const z=-65+u*109+3.7*k
      const h=118-22*(z/65)**2+1.7*sin(16*u+.762*side)+1.3*k
      const hairline=62+61*u-54*u*u+4.1*sin(u*7+1.27*side)
      const crown=72-84*u-3*k
      const points=[
        mm(xo+side*(2.1+k),h-12,z),
        mm(xo+side*11,h+6+r*.46,z-7+1.3*k),
        mm(xo+side*(31+8*u),h+8+r*.69,z-14+2.1*k),
        mm(xo*.45+side*(57+4*u-16*sweep),h-4-18*sweep+r*.88,z-23-12*sweep+5*k),
        mm(side*(76+5*u-28*sweep+r*.49),hairline-3-26*sweep+r*.72,-crown-15-28*sweep+r*.26+5*k),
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
      const alpha=.75+.189*k+(wisp?.5:thin?.24:.06)+.22*rand()
      const size=wisp?.113+.284*rand():thin?1.26+2.85*rand():7.4+rand()*4.1
      if(over&&!short)locksOver.push({points,size,alpha,wisp})
      else if(layered&&short)atEar.push({points,size,wisp,alpha})
      else lay(points,size,wisp?.72:.64,alpha,wisp?31:53,wisp?3:8,[0,0,1])
    }
  }
  // Mark whole ribbons, including their tips. A position test on z would
  // tear a single curled lock between the cheek and the back at a bend.
  const rearEnd=layered?locks.pos.length/3:0
  for(const {points,size,wisp,alpha} of atEar){
    lay(points,size,wisp?.72:.64,alpha,wisp?31:53,wisp?3:8,[0,0,1])
  }
  // Trace the leading arc back into the part to soften the front edge.
  // A few lighter strands leave the sheet early and frame the brow.
  for(const side of [-1,1]){
    const left=side>0,swept=fringe==='swept'
    const xo=offset*1000
    const freedom=fringe==='slick'?.09:swept?(left?.91:.46):.76
    for(let k=0;k<74;k++){
      if(k%12===0)yield
      const u=(k%26+.5)/26
      const fine=k>=18,flyaway=k>42
      const drift=noise(),r=4.1*drift+(flyaway?6:0)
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
      lay(layer,flyaway?.16+.22*rand():fine?.91+1.7*rand():3.4+rand()*2.9,
        fine?.74:.54,.81+rand()*.68,flyaway?26:34,fine?5:7,[0,1,0])
    }
  }
  // Tuck the far side behind the ear. Preserve the few loose wisps that
  // drop forward from the part without bending them into the lobe.
  if(fringe==='swept')for(let k=0;k<locks.pos.length;k+=3){
    if(k%24576===0)yield
    const x=locks.pos[k],y=locks.pos[k+1],z=locks.pos[k+2]
    const w=smooth(.03,.062,-x)*smooth(-.139,-.093,z)
      *smooth(.042,-.027,y)*smooth(-.245,-.156,y)
    const limit=.044+.049*smooth(-.039,-.21,y)
    const lift=.5*(limit-z+Math.hypot(limit-z,.021))
    locks.pos[k]+=w*.007
    locks.pos[k+2]+=w*lift
  }
  if(fringe==='swept')for(let k=0;k<21;k++){
    if(k%12===0)yield
    const d=noise(),t=k/21,r=noise()
    lay([mm(-28,102,-42),mm(-64,65,-67),mm(-81+r*3,19,-55+8*t),
      mm(-76+d*4,-13,-43+13*t),mm(-69+7*d,-51,-41+14*t),
      mm(-67+9*r,-91-27*d,-32+14*t),mm(-63+13*r,-109-22*d,-42+29*t)],k%3?.31:.79,.65,.81+.53*rand(),26,5,[0,0,1])
  }
  // Loose flyaways bridge the crown into the back section. Most
  // settle back inside the main lock before it reaches the shoulder.
  for(const side of [-1,1])for(let i=0;i<61;i++){
    if(i%12===0)yield
    const u=(i+rand())/61,q=3.14*u*.5
    const x=sin(q),z=cos(q),k=noise(),v=noise()
    const off=-2+2.4*k+3.1*noise()+1.36*sin(21*u)
    const deep=34*z+12*k
    const path=[
      mm(2*side,109+4*k,7-33*u),mm(17*side,128+off,16-37*u+6*v),
      mm((31+8*x+4*v)*side,129+off+1*x,19+deep-34*u),
      mm((34+36*x+6*v)*side,110+7*x+off,42+deep-37*u),
      mm((33+57*x+7*v)*side,71+18*x+off,66*z+11+deep-36*u),
      mm((32+65*x+8*v)*side,16+20*x+8*k,109*z+11-56*u+7*v),
      mm((33+66*x+5*v)*side,-39+27*x+11*v,114*z+4-63*u+11*k),
      mm((23+66*x)*side,-109+15*x+13*v,102*z+21-51*u+13*k)]
    lay(path,.044+rand()*.092,.69,1.06+.87*rand(),20,3,[z,0,-side*x])
  }
  // Fine flyaways turn back over the root or spill across the part.
  // Anchor below the inner layer. Only the changing arc can catch light.
  const fuzz=rng(572321)
  for(const side of [-1,1])for(let i=0;i<97;i++){
    if(i%12===0)yield
    const u=(i+fuzz())/97,v=fuzz(),w=fuzz(),f=fuzz()
    const x0=offset*1000+side*(2.3-8.6*v),sway=10.1*w-3.1
    const h=62+27*u+3.1*Math.sin(7*u+side)+7.2*(v-.5)
    const z=-85+32*u+3.1*w
    const bend=fringe==='slick'?0:5.7*(1-u)
    const arc=9.1+7.3*v+2.7*f
    lay([mm(x0,h-3,z+7),mm(x0+side*1.1,h+9,z-10),
      mm(x0+side*(6+3*v),h+arc,z-25-sway),
      mm(x0+side*(16+4*u-bend),h+arc+3-7.6*w,z-29-sway),
      mm(x0+side*(32-1.6*bend),h-3-8.1*w,z-29-sway),
      mm(x0+side*(48-1.4*bend),h-18-8*v,z-22-3*w),
      mm(x0+side*57,h-24-11*f,z+2)],.043+.076*f,.74,.91+v*1.56,13,3)
  }
  hairline(locks,offset,female,skin)
  yield* wisps(locks,fringe,female)
  edges(locks,fringe,female)
  // Keep the shoulder patch last and contiguous. Only it needs finer
  // sampling, a dynamic position upload and a new reflection tangent.
  const edge=locks.pos.length/3
  if(frontPanel&&locksOver.length)fitFrontLocks(locksOver,frontPanel)
  let draped=0
  for(const {points,size,alpha,wisp} of locksOver){
    if(draped++%8===0)yield
    lay(points,size,wisp?.72:.64,alpha,wisp?70:118,wisp?3:8,[0,0,1])
  }
  // A few thinner filaments bridge neighbouring locks instead of
  // following the exact same arc. Let them escape below the ear only.
  const loose=rng(3199)
  for(let i=0;i<locksOver.length*2;i++){
    if(i%12===0)yield
    const {points}=locksOver[i%locksOver.length]
    const phase=loose()*TAU,slant=(loose()-.5)*.028
    const u=.004+loose()*.013,depth=.011+.026*loose()
    const sweep=points.slice(5).map(([x,y,z])=>{
      const grow=smooth(.012,.132,-y)
      const lift=grow*(1-smooth(.235,.424,-y))
      const curl=phase+19*y
      return [x+lift*(slant+u*cos(curl)),y*(1+.031*grow*sin(phase)),
        z-lift*(depth+.009*sin(curl))]
    })
    lay(sweep,.043+.091*loose(),.8,.81+1.25*loose(),48,3,[0,0,1])
  }
  yield
  const body=yield* locks.meshSteps(root,sable)
  yield
  if(!female)body.scale.set(1.062,1.026,1.067)
  return drape(body,edge,rearEnd)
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
export function looseBangs(locks,mode,female,soft=false,studioSkin=null,layered=false){
  if(soft)edges(locks,mode,female,true)
  if(studioSkin)hairline(locks,mode==='swept'?-.011:.003,female,studioSkin)
  if(mode==='slick')return
  const random=rng(17077)
  const swept=mode==='swept'
  for(const s of [-1,1]){
    const close=s===1
    const part=swept?-.011:.003
    for(let j=0;j<(studioSkin?120:80);j++){
      const u=(j%26+(studioSkin?.06+random()*.84:.29+random()*.32))/26
      const wisp=j>(studioSkin?75:48),narrow=j>26
      const k=random()-.5
      const a=random()-.5
      const lift=studioSkin?(wisp?.004:.0022)+.0092*k:(wisp?.003:.0014)+.005*k
      const weight=swept?(close?.98:.53):.65
      const reach=weight*(1.-smooth(.017,.53,u))
      const deep=.022*reach+(wisp?.0074:0)+.007*k
      const x=part+s*.009*u
      const root=studioSkin?.0635+.044*u+.006*a:.060+.046*u
      const end=studioSkin?(close?-.128:-.101)+.08*u+.064*k:(close?-.138:-.101)+.083*u+.054*k
      const path=[
        studioSkin?[x*.74-s*.003+.0022*k,root,-.088+.068*u]:[x*.74-s*.005,root,-.092+.073*u],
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
      if(studioSkin)for(let n=1;n<path.length;n++){
        const phase=.74*n+2.1*a+9.2*u
        path[n][0]+=s*(.0034*sin(phase)+.0022*a)*smooth(1,4,n)
        path[n][1]+=.00152*cos(phase*1.61)+.0031*a
        path[n][2]+=.0026*sin(phase*1.36)
      }
      if(layered&&studioSkin){
        // Keep the side curtain outside the swept-back underlayer. Apply
        // the clearance to the spline guides before generating tangents.
        // The roots, flyaway tips and ponytail anchor stay in place.
        for(let n=3;n<=7;n++){
          const p=path[n],y=(p[1]-.013)/.104,z=(p[2]+.008)/.1024
          const radius=1.156+.028*k+.015*a
          const span=.0803*Math.sqrt(Math.max(0,radius*radius-y*y-z*z))
          const lift=Math.min(.0095,Math.max(0,span-s*p[0]))
          const temple=smooth(.033,.066,s*p[0])*smooth(-.040,.008,p[1])
          p[0]+=s*lift*temple
        }
      }
      const width=studioSkin?w*(wisp?.63:narrow?.8:.87):w
      locks.lock(path,width,wisp?.66:studioSkin?.42:.53,studioSkin?.68+.61*random():.74+.5*random(),wisp?25:32,wisp?4:7,[1,0,0],true)
    }
  }
}

// Fine baby hairs start just under the scalp. The second family leaves
// the surface briefly at the parting, catching the backlight in profile.
export function* wisps(locks,fringe,female,short=false){
  const next=rng(short?53417:64953),rand=()=>2*next()-1
  const k=female?.00099:.001
  const v=(x,y,z)=>[k*x,k*y,k*z]
  const o=fringe==='swept'?(short?-33:-12):short?-9:2
  for(let i=0;i<241;i++){
    if(i%28===0)yield
    const x=-56+112*(i+next())/241
    const y=(short?58:57)-6*(x/53)**2+4.8*rand()
    const s=x>o?1:-1
    const z=-97+.0074*x*x+1.4*rand()
    const span=s*(8.6+rand()*6)
    const arc=rand()*2.4
    const path=[v(x-.44*span,y-3,z+5),v(x-.27*span,y,z+.4),v(x,y+3,z-1.8+arc),
      v(x+.45*span,y+10,z-6+arc),v(x+span,y+17,z-6.7),v(x+1.35*span,y+25,z+5)]
    locks.lock(path,.000029+.000056*next(),.64,1.21+1.35*next(),9,4)
  }
  for(const s of [-1,1])for(let i=0;i<61;i++){
    if(i%28===0)yield
    const j=rand(),a=rand()
    const u=(i+next())/61
    const lift=(short?2.1:1.34)+4.62*rand()
    const amp=short?1:.954
    const rise=short?60+48*u:67+49*u
    const z=-87+79*u
    const d=(79-s*o)*amp
    const pts=[
      v(o+2*j,rise-8,z+9),
      v(o+s*7,rise+7+lift,z-16+3*j),
      v(o+s*.31*d,rise+22+lift,z-28-6*j),
      v(o+s*.64*d,rise+9+lift,z-32-9*j),
      v(o+s*.9*d,rise-18+lift,z-22+5*a),
      v(s*(83+8*a),12+41*u,-68+u*77),
      v(s*79,5+19*j,-33+u*77)]
    locks.lock(pts,.000047+.000109*next(),.74,.95+1.23*next(),19,4,[0,0,1],true)
  }
}

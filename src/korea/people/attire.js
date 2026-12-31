import {Color,Float32BufferAttribute,MeshStandardMaterial} from 'three'
import {longSleeve} from './identity.js'
import {hem} from '../../fit.js'
import {streetwear} from './cotton.js'
import {streetHand} from './streetHands.js'
import {wristwatch} from './watch.js'
import {carriesPhone,placePhone} from './phone.js'
import {wrap} from '../../skort.js'
import {Shape,trimMaterial} from './shape.js'

const {abs,cos,sin,max,min}=Math
const dark=0x222c38,pale=0xf5efe5,fabric=0x3f5471
const white=new Color(pale)
const casual=new MeshStandardMaterial({vertexColors:true,roughness:.81})
casual.customProgramCacheKey=()=> 'korea-cotton-v1'
casual.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 cutPoint; varying vec3 cotton;\n'+
    s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n cotton=cutPoint;')
  s.fragmentShader='varying vec3 cotton;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float grain=sin(dot(cotton,vec3(1842.,1963.,641.)))*sin(dot(cotton,vec3(-763.,1298.,857.)));
    float mask=(1.-smoothstep(.0011,.0042,length(fwidth(cotton))))*smoothstep(-.85,-.64,cotton.y);
    diffuseColor.rgb*=1.+.086*mask*grain;
  `).replace('#include <lights_fragment_end>',`
    #include <lights_fragment_end>
    float fuzz=pow(clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.),3.);
    reflectedLight.indirectSpecular+=fuzz*vec3(.023,.026,.032);
  `)
}
const smooth=(a,b,x)=>{
  const t=min(1,max(0,(x-a)/(b-a)))
  return t*t*(3-2*t)
}

// The casual cut uses the original body, garment zones, weights and seam.
// A little ease at the waist, folded cuffs and a windbreaker yoke separate
// streetwear from the riding kit. The portable model stores these dyes per vertex.
export function dress(mesh,a,portable=false,close=false){
  const g=mesh.geometry
  const {position:p,normal:n,zones:z,cutPoint:base,fabric:uv}=g.attributes
  const jacket=longSleeve(a.gear.clothes),shorts=a.gear.clothes==='windbreaker'
  const sport=a.gear.clothes==='sport',pleated=a.gear.clothes==='skirt'
  if(sport&&!portable){
    const m=mesh.material
    m.defines={...m.defines,KR_TEXTILE:1}
    m.userData.textilePixel={value:1}
    return
  }
  const top=new Color(a.palette.top),bottom=new Color(a.palette.trim)
  const accent=new Color(a.palette.accent),skin=new Color(a.palette.skin)
  const ink=top.clone().lerp(bottom,shorts?.185:jacket?.51:.32)
  const cropped=a.options.walkStyle==='run'&&a.walk&&!jacket
  const low=sport||shorts?hem(a.fit):pleated?(a.foot?-.187:-.317):cropped?-.251:-.751
  const dye=new Color()
  const colors=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){
    const x=base.getX(i),y=base.getY(i),u=base.getZ(i),arm=z.getX(i),hand=z.getW(i)
    const along=uv.getX(i),shade=.21+.79*uv.getY(i),side=abs(x)
    const legs=y<(sport?.095:.041)&&arm<.43
    const end=jacket?.449:sport?.169:.235
    const neck=sport||jacket?.527+.012*smooth(.003,.058,side)+.007*smooth(-.011,.048,u)+.044*smooth(.042,.092,side):
      .490+.027*smooth(-.011,.048,u)+.08*smooth(.042,.092,side)+.013*smooth(.012,.056,side)
    const cover=arm>.4?1-smooth(end,end+.012,along):1-smooth(neck-.003,neck+.003,y)
    let seam=0
    if(legs){
      dye.copy(bottom)
      const cuff=smooth(low,low+.019,y)*(1-smooth(low+.036,low+.044,y))
      dye.lerp(sport?accent:ink,cuff*(sport?.71:.39))
      if(y<low)dye.copy(y>-.721?skin:white)
      seam=(sport?.0004:shorts?.007:.012)*smooth(low-.019,low+.017,y)
      seam+=.002*cos(191*y+23*x)*smooth(low,low+.014,y)
      if(y<-.762)seam=0
    }else{
      dye.copy(top)
      if(jacket){
        const yoke=smooth(.295+.4*side,.308+.4*side,y)
        dye.lerp(ink,yoke+.72*smooth(.189,.234,side)*(1-arm))
        if(u<-.032&&side<.008)dye.lerp(bottom,.89)
        if(arm>.59&&along>end-.026)dye.lerp(ink,.87)
      }else if(sport){
        dye.lerp(accent,smooth(.276,.286,y)*(1-smooth(.315,.331,y))*(1-arm))
      }else{
        if(y<.07||arm>.69&&along>end-.031)dye.lerp(ink,.46)
        if(y>neck-.014&&arm<.4)dye.lerp(ink,.32*smooth(neck-.014,neck-.011,y))
        if(pleated&&arm<.19&&y>.158&&y<.311){
          const print=1-smooth(.001,.006,abs(sin(122*y+.45*sin(12*x)))*.01)
          dye.lerp(white,.224*print)
        }
      }
      dye.lerp(skin,max(1-cover,hand))
      seam=sport?.001:cover*((jacket?.018:.009)+.008*smooth(.314,.104,y)*(1-arm))
      seam+=(sport?.0004:.0024)*sin(129*y+18*x+1.7*sin(18*x+16*u))*cover
      seam*=smooth(.5,.36,y)*(1-hand)
    }
    dye.multiplyScalar(shade).toArray(colors,3*i)
    // Do not expand through the inside leg, the chin or the wrist opening.
    seam*=smooth(.021,.109,side)*.52+.48
    if(y<-.07&&side<.123)seam*=.27
    p.setXYZ(i,p.getX(i)+n.getX(i)*seam,p.getY(i)+n.getY(i)*seam,p.getZ(i)+n.getZ(i)*seam)
  }
  g.setAttribute('color',new Float32BufferAttribute(colors,3))
  if(!sport&&(!portable||close))return mesh.material=streetwear(a,top,ink,skin,bottom,low)
  mesh.material=casual
}

// The pleated walking layer shares the existing skort's pelvis and thigh
// influences. On a bike the outer pleats fold away, leaving a split liner.
export function walkingLayer(mesh,a){
  let layer=mesh.getObjectByName('Wrap')
  if(a.gear.clothes!=='skirt'){
    if(layer&&a.gear.clothes!=='sport')layer.visible=false
    return null
  }
  if(!a.foot){
    if(layer)layer.visible=false
    return null
  }
  if(!layer){
    const tailor=wrap(mesh,a.fit)
    tailor.resize(a.fit)
    layer=mesh.getObjectByName('Wrap')
  }
  const {position:p,uv,color:c}=layer.geometry.attributes
  const dye=new Color(a.palette.trim),line=new Color(a.palette.accent),tint=new Color()
  for(let i=0;i<p.count;i++){
    const u=uv.getX(i),v=uv.getY(i)
    const sweep=v**1.7,fold=.66*cos(18*u)+.34*sin(36*u)
    const ease=1.056+.071*v+.104*sweep+.051*fold*sweep
    p.setXYZ(i,p.getX(i)*ease,p.getY(i)-sweep*(.089+.006*fold),p.getZ(i)*ease)
    tint.copy(dye).multiplyScalar((.91+.24*fold)*(.9+.16*v))
    if(v>.931&&v<.967)tint.lerp(line,.29)
    if(v<.109)tint.multiplyScalar(.73)
    c.setXYZ(i,tint.r,tint.g,tint.b)
  }
  layer.geometry.computeVertexNormals()
  return layer
}

export function bag(a,simple){
  const b=new Shape(simple),trim=a.palette.trim
  if(a.low){
    b.box([.167,.265,.146],[.093,.214,.129],trim,[.13,0,.08])
    b.box([.203,.273,.146],[.032,.123,.121],fabric)
    return b
  }
  b.oval([0,.262,.153],[.145,.203,.082],trim)
  b.oval([0,.229,.206],[.126,.101,.039],fabric)
  b.box([0,.204,.241],[.115,.013,.011],a.palette.accent)
  for(const s of [-1,1]){
    const x=.103*s
    b.tube([[x,.381,.155],[x,.494,.059],[x,.463,-.078],[x,.359,-.128],
      [x,.237,-.104],[x*1.56,.147,-.027],[x*1.27,.152,.128]],.015,dark)
    b.box([x,.363,-.135],[.039,.021,.016],trim)
  }
  return b
}

export function prop(a,simple){
  const b=new Shape(simple)
  if(a.motion.cheer==='flag'&&a.fan){
    b.line([0,-.086,0],[0,.563,0],.007,pale)
    b.oval([0,.557,0],[.014,.016,.014],a.palette.accent)
    for(let j=0;j<6;j++){
      const y=.458+.019*sin(j*.94)
      b.box([.027+j*.05,y,0],[.054,.18,.011],j===1||j===2?0xf6f5eb:a.palette.top,[.07,0,.05*cos(j)])
    }
  }else{
    const video=a.fan&&a.motion.cheer==='video'
    b.box([0,0,0],[.146,.078,.014],dark)
    b.box([0,0,.008],[.134,.067,.003],video?0x879eb0:0x72b7b3)
    b.box([0,0,-.008],[.138,.073,.003],fabric)
    for(const x of [-.011,.011]){
      b.oval([x,.022,-.011],[.009,.009,.004],0x0f1627)
      b.oval([x+.002,.024,-.015],[.0036,.0036,.001],0x486681)
    }
    b.oval([.048,.024,.011],[.005,.005,.003],video?0xff2834:pale)
  }
  return b
}

export function glove(a,s,simple){
  const b=new Shape(simple),skin=a.palette.skin,color=a.city?skin:dark
  const stitch=a.city?new Color(skin).multiplyScalar(.779):0x414952
  b.oval([0,.013,.003],[.044,.032,.055],color,[-.24,0,0])
  if(!simple){
    b.oval([0,.022,.031],[.038,.027,.033],color,[-.32,0,0])
    if(!a.city){
      b.oval([0,.036,.018],[.034,.01,.031],stitch,[.19,0,0])
      b.box([0,.041,.034],[.071,.007,.013],dark,[.238,0,0])
      b.box([-.013*s,.046,.034],[.027,.003,.009],a.palette.accent,[.238,0,0])
      for(let i=-1;i<=1;i++)b.line([i*.014,.044,.005],[i*.015,.044,.019],.0016,dark,undefined,5)
    }
  }
  // Four fingers curl around the grip. Extend the index slightly toward
  // the lever and separate the thumb on the inboard side of the bar.
  for(let j=0;j<4;j++){
    const x=s*(j-1.5)*.0185
    const z=-.04+.0025*(j-1)**2
    const y=j===0?.005:0
    const t=j===3?.009:.0107
    b.oval([x,y-.005,z],[t,.026,.015],simple?color:skin,[.29,0,0])
    if(!simple){
      b.oval([x,y+.018,z+.011],[t+.0015,.016,.024],color,[-.75,0,.08*s])
      b.oval([x,-.027+y,z+.013],[t,.011,.017],skin,[.43,0,0])
      b.line([x-t*.63,y+.031,z+.002],[x+t*.63,y+.031,z+.002],.00125,stitch,undefined,5)
      if(!a.city)b.line([x,y+.034,z+.01],[x,y+.042,z+.023],.0019,stitch,undefined,5)
    }
  }
  b.oval([-.038*s,-.005,-.001],[.014,.021,.032],color)
  if(!simple)b.oval([-.028*s,-.022,-.018],[.017,.011,.021],skin,[.13,-.55*s,.15*s])
  if(!a.city)b.box([0,.043,.006],[.053,.006,.009],a.palette.accent)
  return b
}
export function personalItems(a,root,torso,head,simple,suit){
  const gear=a.gear
  if(gear.accessory==='bag')bag(a,simple).add(torso,'Carry')
  if(gear.accessory==='cap'){
    const cap=new Shape(simple)
    if(gear.helmet==='none')cap.oval([0,.067,.004],[.098,.071,.118],a.palette.top)
    cap.oval([0,.042,-.116],[.094,.005,.065],a.palette.top,[.132,0,0])
    cap.add(head,'Peak')
  }
  const record=a.fan&&a.motion.cheer==='flag'||carriesPhone(a)
  const device=record?prop(a,simple).add(root,'Signal',trimMaterial):null
  const watch=gear.accessory==='watch'?wristwatch(root,suit,simple):null
  const hands=!simple&&(a.city||a.low)?[-1,1].map(s=>streetHand(root,suit,a,s)):null
  const gloves=a.foot||!simple?[]:[-1,1].map(s=>glove(a,s,simple).add(root,'Grip_'+(s<0?'L':'R')))
  return p=>{
    watch?.(p.legs[0])
    if(device){
      if(p.gesture==='flag'){
        device.position.copy(p.staff.centre)
        device.quaternion.copy(p.staff.q)
      }else placePhone(a,p,device.position,device.rotation)
    }
    if(hands)for(const [i,h] of hands.entries())h.pose(p.legs[i].hand)
    for(const [i,m] of gloves.entries()){
      m.position.copy(p.legs[i].hand)
      if(a.low)m.rotation.set(.077,0,p.legs[i].side*1.31)
      else if(a.city)m.rotation.set(.027,-p.legs[i].side*.36,0)
      else m.rotation.set(-.162,p.legs[i].side*.41,.072*p.legs[i].side)
    }
  }
}

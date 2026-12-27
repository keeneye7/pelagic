// Bicycle attachments are modelled in metres. Forward is -Z, the hub axis is X.
import * as T from 'three'
import {mountScreen} from './instrument.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {Model,Foliage,V,paint} from './models.js'
import {PI,TAU,sin,cos,mix,smooth,abs,rng} from './route.js'

const sides=[-1,1],ink=0x121924,carbon=0x24303c,titanium=0x7f9099,alloy=0xc0ced1
const gold=0xf3ac3d,coral=0xff481c,teal=0x10cbcf,ivory=0xfff5d9
const group=parent=>{const root=new T.Group();parent.add(root);return root}
const surface=(roughness,metalness=0)=>new T.MeshStandardMaterial({vertexColors:true,roughness,metalness})
const hardware=surface(.36,.35),epoxy=surface(.248,.13),nylon=surface(.78),rubber=surface(.79,.04)
const mesh=(parent,geo,material=hardware)=>{
  const item=new T.Mesh(geo,material)
  item.castShadow=item.receiveShadow=true;parent.add(item)
  return item
}
function tube(m,points,r,col,steps=12,sides=5){
  const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)))
  m.put(new T.TubeGeometry(curve,steps,r,sides),col,[0,0,0])
}
// Ruled surface. A closed profile passes (u,0) and (u,1) through the seam.
function loft(rows,cols,point,flip=false){
  const f=new Foliage()
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
    const u=i/rows,v=j/cols
    const [p,col,x=u,y=v]=point(u,v)
    const k=f.add(...p,x,y,col)
    if(i<rows&&j<cols){
      const b=k+1,d=k+cols+1
      if(flip)f.quad(k,d,b,d+1)
      else f.quad(k,b,d,d+1)
    }
  }
  return f.build()
}

const sailcloth=[]
function membrane(guide){
  if(sailcloth[+guide])return sailcloth[+guide]
  const canvas=document.createElement('canvas')
  const w=canvas.width=1024,h=canvas.height=512,ctx=canvas.getContext('2d')
  const warm=guide?'#047e8d':'#c94222',bright=guide?'#47d4c4':'#f4a54b',dark='#142b37'
  ctx.fillStyle='#e0dcca';ctx.fillRect(0,0,w,h)
  function stripe(offset,thickness,color){
    ctx.fillStyle=color;ctx.beginPath()
    ctx.moveTo(0,offset);ctx.bezierCurveTo(434,offset+44,761,offset+71,w,offset+265)
    ctx.lineTo(w,offset+265+thickness)
    ctx.bezierCurveTo(761,offset+71+thickness,434,offset+44+thickness,0,offset+thickness)
    ctx.closePath();ctx.fill()
  }
  stripe(-294,328,warm);stripe(-294,243,dark);stripe(38,10,bright)
  stripe(61,6,dark);stripe(77,2,dark)
  function polygon(color,...pairs){
    ctx.beginPath()
    pairs.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
    ctx.closePath();ctx.fillStyle=color;ctx.fill()
  }
  polygon(dark,[0,0],[154,0],[67,249],[0,316])
  polygon(warm,[0,181],[144,0],[163,0],[0,273])
  polygon(dark,[0,473],[341,482],[610,460],[736,409],[913,311],[1024,229],[1024,512],[0,512])
  polygon(warm,[670,512],[915,110],[1024,100],[1024,512])
  polygon(bright,[636,512],[797,293],[687,512])
  polygon(dark,[728,512],[926,180],[934,512])
  polygon(dark,[943,512],[980,182],[984,512])
  polygon(dark,[0,323],[361,512],[0,512])
  polygon(bright,[0,303],[288,448],[0,319])
  // Cut-and-sewn panels, doubler tape, stitching and ripstop reinforcement.
  for(let panel=0;panel<10;panel++){
    const x=w*panel/10,b=w/10
    const shade=ctx.createLinearGradient(x,0,x+b,0)
    shade.addColorStop(0,'rgba(14,22,29,.44)');shade.addColorStop(.048,'rgba(16,27,32,.08)')
    shade.addColorStop(.37,'rgba(255,255,221,.06)');shade.addColorStop(.93,'rgba(22,22,24,.09)')
    shade.addColorStop(1,'rgba(25,27,32,.30)')
    ctx.fillStyle=shade;ctx.fillRect(x,0,b,h)
    ctx.fillStyle='#12242a7a';ctx.fillRect(x,0,1.5,h)
    ctx.fillStyle='#ffecd4aa';for(let y=0;y<h;y+=10)ctx.fillRect(x+2,y,1.2,6)
  }
  const rnd=rng(45)
  // Bias-cut reinforcements and the diagonal creases where the ripstop
  // is pulled taut along each rib. The other skin sees the same seams.
  for(let panel=0;panel<10;panel++){
    const x=w*panel/10
    for(let j=0;j<33;j++){
      const y=rnd()*h,s=rnd()<.5?1:-1
      const dx=s*(4+24*rnd()),dy=(.5-rnd())*28
      ctx.lineWidth=.67+1.46*rnd();ctx.strokeStyle='rgba(28,39,50,.12)'
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy);ctx.stroke()
      ctx.lineWidth=1.18;ctx.strokeStyle='rgba(255,251,213,.22)'
      ctx.beginPath();ctx.moveTo(x,y+1);ctx.lineTo(x+dx,y+dy+1);ctx.stroke()
    }
    for(const y of [26,435]){
      polygon('#27313785',[x-11,y],[x+11,y],[x,y+(y>99?-58:42)])
      ctx.fillStyle=dark;ctx.fillRect(x-4,y-3,8,6)
    }
  }
  for(const y of [172,364]){
    ctx.fillStyle='#303e4543';ctx.fillRect(0,y,w,2)
    ctx.fillStyle='#fff7e045';ctx.fillRect(0,y+2,w,1.5)
  }
  for(let x=0;x<w;x+=6){ctx.fillStyle='#14172109';ctx.fillRect(x,0,1,h)}
  for(let y=0;y<h;y+=10){ctx.fillStyle='#31231d11';ctx.fillRect(0,y,w,1)}
  // Geometric petrel insignia inlaid on the inboard bay.
  polygon(dark,[134,210],[284,270],[236,286],[202,330],[213,278])
  polygon(warm,[244,291],[309,264],[237,323])
  ctx.fillStyle=dark;ctx.fillRect(0,0,w,11);ctx.fillRect(0,h-17,w,17)
  ctx.fillStyle=bright;ctx.fillRect(0,h-23,w,4)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;map.flipY=false
  const mat=surface(.676,.018);mat.map=map
  // Thin cloth transmits the rear light, the spars and end caps stay opaque.
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      vec2 st=vMapUv*vec2(10.,1.);
      float rib=cos(st.x*6.283185);
      float wrinkle=sin(st.y*92.+st.x*7.7+sin(st.y*28.+st.x*2.1));
      float ripple=sin(st.x*35.+2.1*sin(st.y*21.))*.27+wrinkle*.62;
      float mm=1.-smoothstep(.069,.388,max(length(dFdx(st)),length(dFdy(st))));
      float relief=.00164*(.37+.63*max(.0,rib))*ripple*mm;
      vec3 du=dFdx(-vViewPosition),dv=dFdy(-vViewPosition);
      vec3 U=cross(dv,normal),W=cross(normal,du);
      float area=dot(du,U);
      vec3 slope=sign(area)*(U*dFdx(relief)+W*dFdy(relief));
      normal=normalize(normal-slope/max(.00000001,abs(area)));
    `).replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      #if NUM_DIR_LIGHTS > 0
        vec3 s=directionalLights[0].direction;
        float rear=clamp(-dot(s,normalize(vViewPosition)),0.,1.);
        float lobe=.31+.69*rear*rear;
        float trans=(.137+.166*max(0.,-dot(normal,s)))*(.866-.164*rib);
        totalEmissiveRadiance+=diffuseColor.rgb*directionalLights[0].color*(lobe*trans);
      #endif
    `)
  }
  sailcloth[+guide]=mat
  return mat
}

// Ten fabric cells on each side. The top and lower skins meet at a rounded
// leading edge. A reflex at the trailing edge washes out toward the tip.
export function sail(root,side,guide){
  const hinge=group(root)
  hinge.position.set(side*.186,.654,.014)
  const frame=new Model(),signal=guide?teal:coral
  function at(u,v,upper=1){
    const x=.022+u*2.82-.085*u**12
    const chord=1.566-.413*u-.522*u*u-.416*u**9
    const z=-.862+.168*u+1.714*u*u+.085*u**11+v*chord
    const arch=.07*sin(1.72*PI*u)+.21*u+.49*u**7+.131*smooth(.922,1,u)
    const t=Math.sqrt(Math.max(0,sin(PI*v)))
    const cell=sin(PI*10*u)**2
    const camber=.064*sin(PI*v)+.037*(1-2*v)
    const thickness=t*(.069*(1-.65*v)+.027*cell)*(.99-.72*u**6)
    const y=arch+chord*(camber+upper*thickness)-.037*sin(v*PI*.69)*u
    return [side*x,y,z]
  }
  const canopy=loft(80,32,(u,t)=>{
    const v=(1-cos(t*TAU))*.5
    const shade=(t<.5?1:.723)*(.77+.23*smooth(0,.189,u))
    return [at(u,v,t<.5?1:-1),new T.Color(shade,shade,shade),u,v]
  },side<0)
  mesh(hinge,canopy,membrane(guide))
  const edge=(v)=>Array.from({length:35},(_,i)=>at(i/34,v))
  tube(frame,edge(0),.023,ink,40,8)
  tube(frame,edge(1),.011,carbon,48)
  // Chordwise carbon battens, thread pockets and rib caps.
  for(let i=0;i<=10;i++){
    const u=i/10
    const rib=Array.from({length:10},(_,k)=>at(u,k/9))
    tube(frame,rib,i%5?.00351:.008,i%5?0x786e57:carbon,12)
    frame.ball(at(u,.005),[.022,.025,.028],i%5?alloy:signal)
    frame.ball(at(u,1),[.017,.013,.027],i%2?gold:carbon)
  }
  for(const u of [0,1]){
    const rim=[]
    for(let i=0;i<=20;i++){
      const [x,y,z]=at(u,(1-cos(i*PI/10))*.5,i<10?1:-1)
      rim.push([x,y,z])
    }
    tube(frame,rim,.014,ink,24)
    const cap=loft(1,12,(t,v)=>[at(u,v,t?1:-1),paint(ink)],(side<0)===(u===1))
    mesh(hinge,cap,hardware)
  }
  const mast=[side*.071,.416,-.131]
  frame.line([0,0,0],mast,.026,.018,carbon,9)
  frame.line([0,0,.27],mast,.021,.017,carbon)
  frame.line([0,0,.18],at(.511,.305,-1),.02,.01,carbon,8)
  frame.line([0,-.174,-.317],at(.677,.17,-1),.021,.009,carbon,8)
  frame.ball(mast,[.034,.032,.046],titanium)
  for(const [u,v] of [[.364,.11],[.658,.064],[.873,.732],[.476,.914]]){
    const target=at(u,v),a=V(...mast),b=V(...target)
    frame.line(mast,target,.0042,.0029,ink,4)
    frame.line(a.clone().lerp(b,.019).toArray(),a.lerp(b,.136).toArray(),.009,.007,gold)
    frame.ball(target,[.021,.019,.017],ink)
  }
  frame.ball(at(.997,.123),[.024,.032,.05],ivory)
  frame.ball(at(.999,.24),[.021,.029,.056],side<0?coral:teal)
  frame.line([0,0,-.34],[0,0,.385],.035,.026,titanium,10)
  frame.line([-side*.158,.067,-.364],[0,0,-.34],.027,.022,ink)
  frame.line([-side*.15,.004,.295],[0,0,.311],.021,.027,carbon)
  for(const z of [-.34,.06,.311])frame.cyl([0,0,z],.045,.045,.086,ink,12,[0,0,PI/2])
  mesh(hinge,frame.build())
  // A continuous strain profile bends both skins, the carbon spar, feet
  // and guy lines together. Only its amplitude changes at render time.
  for(const item of hinge.children){
    const g=item.geometry,base=g.attributes.position
    const high=base.clone(),normals=g.attributes.normal.clone()
    for(let i=0;i<base.count;i++){
      const x=base.getX(i),z=base.getZ(i),u=x/2.76
      high.setXYZ(i,x-.031*u*u*u,base.getY(i)+u*u*(.197+.044*z),z+.058*u*u)
      const n=V().fromBufferAttribute(normals,i)
      n.x-=u*(.157+.032*z)*n.y+.042*u*n.z
      n.z-=.044*u*u*n.y;n.normalize()
      normals.setXYZ(i,n.x,n.y,n.z)
    }
    g.morphAttributes.position=[high];g.morphAttributes.normal=[normals]
    item.updateMorphTargets()
  }
  return hinge
}

const laminate=[]
function deckSkin(guide){
  if(laminate[+guide])return laminate[+guide]
  const canvas=document.createElement('canvas')
  const w=canvas.width=512,h=canvas.height=1536
  const c=canvas.getContext('2d')
  c.fillStyle=guide?'#2b5c73':'#144c59'
  c.fillRect(0,0,w,h)
  // Rails are one continuous sheet under the foam traction pads.
  for(const side of sides){
    c.save();c.translate(w/2,0);c.scale(side,1)
    c.fillStyle='#1c2d38';c.beginPath()
    c.moveTo(0,0);c.lineTo(37,0);c.quadraticCurveTo(145,380,193,538)
    c.lineTo(160,1311);c.lineTo(94,h);c.lineTo(0,h);c.fill()
    c.lineWidth=10;c.strokeStyle=guide?'#21c6cb':'#df562c'
    c.beginPath();c.moveTo(10,0);c.lineTo(150,358);c.lineTo(122,637);c.stroke()
    c.lineWidth=3;c.strokeStyle='#ded9c2'
    c.beginPath();c.moveTo(11,0);c.lineTo(133,371);c.lineTo(108,617);c.stroke()
    for(let i=0;i<21;i++){
      c.lineWidth=3.4;c.strokeStyle='#62909358'
      c.beginPath();c.moveTo(161,632+i*24)
      c.quadraticCurveTo(155+i*2,674+i*24,230,690+i*24);c.stroke()
    }
    for(let i=0;i<3;i++){
      c.fillStyle=i===2?'#ec5f36':'#ded8c3'
      c.beginPath();c.moveTo(95,1229+24*i);c.lineTo(185,1283+24*i)
      c.lineTo(182,1296+24*i);c.lineTo(95,1244+24*i);c.fill()
    }
    c.restore()
  }
  c.translate(w*.5,0);c.fillStyle='#b5c6c1';c.textAlign='center'
  c.font='italic 900 41px Arial';c.fillText('PELAGIC',0,349,197)
  for(let i=-w;i<2*h;i+=8){
    c.lineWidth=2;c.strokeStyle='#10263338'
    c.beginPath();c.moveTo(-w*.5,i);c.lineTo(w*.5,i-w);c.stroke()
    c.strokeStyle='#d8f0f01b'
    c.beginPath();c.moveTo(-w*.5,i-w);c.lineTo(w*.5,i);c.stroke()
  }
  const tex=new T.CanvasTexture(canvas)
  tex.anisotropy=4;tex.flipY=false;tex.colorSpace=T.SRGBColorSpace
  const m=surface(.321,.161);m.map=tex
  laminate[+guide]=m;return m
}


// Surf conversion. A raised rockered nose and a swallowtail sit on continuous
// rails, with separate traction pads, axle cradles and a submerged hydrofoil.
export function foil(root,guide){
  const board=group(root),deck=group(board),m=new Model(),signal=guide?teal:coral
  const racks=[]
  const aft=.557,bow=-.609
  function point(u,a){
    const k=sin(a),taper=Math.sqrt(1-(1-u)**3)*(.958-.181*u**6)
    const x=.409*taper*k
    const z=-1.431+u*2.629+u**10*(.046*k*k-.153*Math.exp(-14*k*k))
    const rocker=.052+.291*(1-u)**6+.095*u**7
    const y=rocker+(.073-.018*u)*cos(a)*smooth(0,.061,u)
    return [x,y,z]
  }
  const shell=loft(58,64,(u,v)=>{
    const n=cos(v*TAU),p=point(u,v*TAU)
    const tint=n>.789?0xffffff:n>.677?ivory:n>.558?signal:n>-.1?0x75cecf:n>-.263?ink:0x5694ab
    return [p,paint(tint),.5+p[0]*1.25,u]
  },true)
  mesh(deck,shell,deckSkin(guide))
  const cap=loft(1,56,(u,v)=>{
    const [x,y,z]=point(1,v*TAU)
    return [[x*u,mix(.14,y,u),mix(1.038,z,u)],paint(carbon)]
  },true)
  mesh(deck,cap,epoxy)
  const support=[new Model(),new Model()]
  for(const side of sides){
    const rail=(angle)=>Array.from({length:26},(_,i)=>point(i/25,side*angle))
    tube(m,rail(.552),.01,ivory,32)
    tube(m,rail(.682),.013,signal,32)
    tube(m,rail(1.443),.011,ink,32)
    tube(m,rail(2.312),.008,gold,32)
    tube(m,Array.from({length:11},(_,i)=>point(.052+i*.015,side*.418)),.005,ivory,14)
    for(const z of [bow,aft]){
      const m=support[z===bow?0:1]
      const axle=[.084*side,.358,z]
      for(const shift of [-1,1]){
        const p=[.192*side,.151,z+.209*shift]
        m.line(p,axle,.022,.017,carbon,9)
        m.cyl(p,.031,.043,.04,alloy,12)
        m.cyl([p[0],.177,p[2]],.016,.019,.016,ink)
        m.line(p,[p[0]*.88,.196,z+.162*shift],.026,.024,signal,8)
      }
      m.cyl(axle,.041,.041,.042,titanium,11,[0,0,PI/2])
      m.cyl([.111*side,.358,z],.024,.024,.021,gold,9,[0,0,PI/2])
      m.box([.187*side,.137,z],[.083,.027,.535],ink)
    }
    // Dual canted rear fins and a tail bumper.
    m.ball([side*.249,-.005,.873],[.023,.217,.126],ink,[-.612,0,side*.201])
    m.ball([side*.262,-.052,.957],[.017,.196,.073],signal,[-.628,0,side*.214])
    m.line([side*.135,.193,.995],[side*.224,.199,.917],.014,.016,ivory)
    m.line([side*.135,.193,.995],[0,.205,.93],.016,.014,signal)
  }
  for(let i=0;i<23;i++){
    const z=.706+.0138*i,h=.151+.00228*i
    m.box([0,h,z],[.38-i*.005,.023,.011],i<19?ink:signal,[-.15,0,0])
  }
  m.box([0,.128,-.117],[.233,.025,1.61],carbon)
  for(let i=0;i<18;i++)m.box([0,.149,-.61+i*.051],[.214,.015,.009],0x444e53)
  m.ball([0,.19,-1.016],[.065,.01,.068],ink,[.29,0,0])
  m.ball([0,.201,-1.017],[.047,.008,.048],signal,[.29,0,0])
  m.ball([0,.206,-1.017],[.037,.008,.039],carbon,[.29,0,0])
  m.box([0,-.231,.169],[.067,.648,.179],carbon,[.056,0,0])
  m.line([0,-.514,-.607],[0,-.555,.89],.045,.026,titanium,9)
  m.line([0,-.509,-.745],[0,-.514,-.606],.006,.045,signal,9)
  for(const side of sides){
    m.ball([side*.343,-.56,-.348],[.388,.036,.119],carbon,[0,-.237*side,-.127*side])
    m.ball([side*.184,-.524,.722],[.232,.024,.078],titanium,[0,-.262*side,.126*side])
    m.ball([side*.692,-.603,-.259],[.051,.024,.07],signal)
  }
  mesh(deck,m.build(),hardware)
  for(const [i,z] of [bow,aft].entries()){
    const geo=support[i].build().translate(0,-.358,-z)
    const rack=mesh(board,geo,hardware)
    rack.position.set(0,.358,z)
    racks.push(rack)
  }
  // Telescoping carriers deploy at the hub centres before the float
  // opens. The lower joint follows the deck height on either transition.
  board.deploy=amount=>{
    board.visible=amount>.001
    if(!board.visible)return 0
    const hinge=smooth(.008,.279,amount),reach=smooth(.021,.394,amount)
    const fill=.613*reach+.387*smooth(.084,.799,amount)
    const lift=.693*smooth(.058,.946,amount)+.307*fill
    deck.visible=lift>.002
    deck.scale.set(fill,lift,.65+.35*reach)
    for(const rack of racks){
      rack.visible=hinge>.002
      rack.scale.set(hinge*(.404+.596*fill),hinge*(.358-.151*lift)/.207,hinge*(.28+.72*fill))
    }
    return lift
  }
  return board
}

// A broad rear contact patch, carbide-edged ski and trussed axle carriage.
export function snowGear(parent,rear){
  const body=group(parent),ski=group(body),frame=new Model(),rim=new Model()
  ski.position.set(0,.358,-.609)
  const rot=[0,PI/2,0]
  rim.put(new T.TorusGeometry(.294,.062,14,72),0x1d232b,[0,0,0],rot)
  for(const side of sides){
    rim.put(new T.TorusGeometry(.294,.015,6,60),0x252b31,[side*.052,0,0],rot)
    rim.put(new T.TorusGeometry(.253,.006,5,60),0x86949b,[side*.051,0,0],rot)
    for(let j=0;j<48;j++){
      const a=TAU*(j+.32*side)/48
      rim.box([side*.033,.345*cos(a),.345*sin(a)],[.059,.021,.02],j%6?ink:0x596773,[a,side*.317,-side*.19])
    }
    const strut=[side*.059,0,0]
    for(const z of [-.315,.286]){
      frame.line(strut,[side*.075,-.282,z],.019,.025,ink,9)
      frame.line([side*.07,-.249,z*.883],[side*.074,-.296,z],.024,.024,coral)
    }
    frame.line([side*.074,-.276,.316],[side*.074,-.279,-.321],.019,.015,carbon)
    frame.line([side*.069,-.113,.091],[side*.074,-.278,-.198],.017,.021,alloy)
    frame.cyl(strut,.044,.044,.05,titanium,15,[0,0,PI/2])
    frame.cyl([side*.093,0,0],.024,.024,.027,gold,9,[0,0,PI/2])
  }
  const tyre=mesh(rear,rim.build(),rubber)
  function runner(u,v){
    const x=sin(TAU*v)*(.106+.04*(1-u)**3+.018*u**9)*Math.sqrt(smooth(0,.094,u))
    const y=-.331+.225*(1-u)**6+.093*u**8+.022*cos(v*TAU)
    return [x,y,-.818+1.369*u]
  }
  mesh(ski,loft(56,32,(u,v)=>{
    const k=abs(sin(v*TAU))
    const color=k>.91?alloy:k>.79?coral:u<.21||u>.927?0xe36a38:carbon
    return [runner(u,v),paint(color)]
  },true),epoxy)
  for(const side of sides){
    const edge=Array.from({length:30},(_,i)=>runner(i/29,side*.24))
    tube(frame,edge,.009,ink,32)
    tube(frame,[[side*.073,-.293,-.289],[side*.086,-.274,-.476],[side*.06,-.143,-.688],[0,-.108,-.746]],.013,carbon)
  }
  frame.line([0,-.092,-.733],[0,-.021,.004],.004,.006,gold)
  mesh(ski,frame.build())
  return {body,tyre,ski}
}

export function computer(parent,light){
  const canvas=document.createElement('canvas')
  canvas.width=176;canvas.height=268
  const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const display=new T.Mesh(new T.PlaneGeometry(.073,.112),mountScreen(light,map))
  display.rotation.x=.273-PI*.5
  display.position.set(0,1.058,-.544)
  parent.add(display)
  const bevel=new Model(),tilt=[.273,0,0]
  const pod=(p,size,r,col)=>bevel.put(new RoundedBoxGeometry(...size,2,r),col,p,tilt)
  pod([0,1.038,-.55],[.091,.031,.137],.0097,ink)
  pod([0,1.049,-.547],[.087,.0135,.131],.005,carbon)
  pod([0,1.053,-.545],[.079,.007,.118],.003,0x0f161a)
  for(const s of sides){
    for(const z of [-.577,-.553,-.525]){
      const y=1.039-.28*(z+.55)
      pod([s*.045,y,z],[.005,.013,.017],.0025,s<0&&z>-.54?coral:titanium)
    }
    pod([s*.041,1.053,-.546],[.004,.008,.119],.0019,ink)
  }
  pod([0,1.037,-.488],[.029,.007,.005],.002,carbon)
  mesh(parent,bevel.build())
  let last='',then=-10
  return (r,state,time)=>{
    if(time>then&&time-then<.111)return
    then=time
    const mode=r.air>.5?'GLIDE':r.surf>.5?'FOIL':r.powder?'SNOW':'RIDE'
    const speed=Math.round(3.6*state.speed),power=Math.round(state.watts||state.power||0)
    const key=mode+' '+speed+' '+power
    if(last===key)return
    last=key
    ctx.textAlign='center';ctx.fillStyle='#0d202a';ctx.fillRect(0,0,176,268)
    const label=(s,y,size,c)=>{
      ctx.font='bold '+size+'px Arial';ctx.fillStyle=c;ctx.fillText(s,88,y)
    }
    label(mode,31,30,'#75ead5')
    ctx.fillStyle='#dbe7e0';ctx.fillRect(0,43,176,111)
    label(speed,134,111,'#0a121c')
    ctx.fillStyle='#ff7833';ctx.fillRect(0,156,Math.min(176,power*.46),8)
    label(power+' W',224,49,'#fffde9')
    for(let i=0;i<14;i++){
      ctx.fillStyle=i*3.7<speed?'#75ead5':'#335468';ctx.fillRect(4+12*i,237,9,15)
    }
    map.needsUpdate=true
  }
}

// The vents are recessed in the brow and crown, so their silhouette follows
// the shell. A separate wraparound lens has a coloured reflective coating.
const lens=surface(.15,.28),brimCloth=surface(.602)
brimCloth.side=T.DoubleSide
export function helmet(root,powder,guide,expedition=false){
  const head=group(root),m=new Model(),signal=guide?teal:coral
  const scale=powder?1.09:1
  const dome=loft(34,88,(u,v)=>{
    const angle=.01+u*1.726
    const a=TAU*v,x=sin(a)*sin(angle),z=cos(a)*sin(angle)
    const slot=Math.min(abs(abs(x)-.214),abs(abs(x)-.523))
    const channel=(slot/.094)**2+(abs(z-.047)/.673)**6
    const recessed=(1-smooth(.54,1,channel))*(powder?.39:1)
    const depth=1-recessed*.092
    const pos=[.132*x*depth,.048+.137*cos(angle)*depth,.008+.163*z*depth]
    const c=recessed>.21?ink:u>.947?carbon:abs(x)>.811?0x263342:
      powder?0x344452:abs(x)<.067?signal:expedition?(guide?0x8ea8a6:0xc8c7be):0xe4e8e4
    return [pos,paint(c).multiplyScalar(1-recessed*.73)]
  },true)
  mesh(head,dome,epoxy)
  m.ball([0,.017,.002],[.122,.098,.144],ink)
  m.ball([0,-.041,-.034],[.102,.095,.117],carbon)
  m.ball([0,-.052,-.076],[.09,.081,.091],0x29333f)
  m.ball([0,-.062,-.091],[.092,.071,.074],ink)
  for(let i=0;i<4;i++){
    const y=-.059-.01*i
    m.line([-.054,y,-.148],[0,y-.009,-.164+.003*i],.004,.004,0x37404a)
    m.line([.054,y,-.148],[0,y-.009,-.164+.003*i],.004,.004,0x37404a)
  }
  const brim=powder?-.103:-.144
  if(expedition){
    const peak=loft(7,28,(u,v)=>{
      const a=(v-.5)*2.76,k=sin(a),front=cos(a)
      const depth=(powder?.202:.232)-.091*u
      const pos=[.142*k,.079+.014*front-.021*k*k-.016*u,-depth*front]
      return [pos,paint(u>.71?carbon:u<.134?0x73858a:ink)]
    },true)
    mesh(head,peak,brimCloth)
    tube(m,[[-.109,-.018,-.065],[-.091,-.087,-.114],[0,-.108,-.159],
      [.091,-.087,-.114],[.109,-.018,-.065]],.019,carbon,23)
    for(const side of sides){
      m.cyl([side*.126,.047,-.044],.019,.019,.013,ink,14,[0,0,PI/2])
      m.cyl([side*.134,.047,-.044],.01,.01,.007,0x6d7980,9,[0,0,PI/2])
    }
  }else{
    m.ball([0,.074,brim],[.138,.013,.091],ink,[.123,0,0])
    m.ball([0,.08,brim],[.132,.011,.092],powder?carbon:0xd3d5c9,[.123,0,0])
  }
  m.box([0,.012,.147],[.135,.047,.037],ink,[.137,0,0])
  m.box([0,.013,.166],[.069,.021,.009],signal)
  for(let i=0;i<4;i++)m.box([-.024+.016*i,.012,.172],[.008,.012,.005],ivory)
  for(const s of sides){
    m.ball([s*.103,-.024,.022],[.019,.064,.052],ink)
    tube(m,[[s*.117,.034,-.09],[s*.132,.033,-.006],[s*.123,.027,.068],[s*.067,.012,.15]],.019,carbon)
    m.box([s*.13,.026,.007],[.009,.026,.042],signal)
    tube(m,[[s*.104,.007,-.065],[s*.089,-.081,-.021],[s*.05,-.127,-.054]],.009,ink)
    tube(m,[[s*.109,.035,.054],[s*.105,-.001,.041],[s*.089,-.082,-.021]],.009,carbon)
    m.ball([s*.085,.058,.127],[.014,.022,.015],ink,[.04,s*.47,0])
  }
  mesh(head,m.build(),nylon)
  function visor(u,v){
    const a=(u-.5)*2.49,k=sin(a)
    const bridge=.028*(1-smooth(0,.36,abs(k)))
    return [.133*k,mix(-.046+.01*k*k+bridge,.061-.014*k*k,v),-.018-.153*cos(a)-.013*sin(v*PI)]
  }
  const shield=loft(48,14,(u,v)=>{
    const h=.452+.031*sin(12*u)+.053*cos(21*u)
    const edge=abs(u-.5)*2
    const c=paint(powder?0x802711:0x0b2e4d)
    c.lerp(paint(powder?0xff8b29:0x009eb4),smooth(.01,.57,v))
    c.lerp(paint(powder?0xf9ce7d:0xaee7f1),smooth(.44,.68,v))
    c.lerp(paint(powder?0x84394a:0x385587),smooth(.71,1,v))
    c.multiplyScalar((.32+.72*smooth(h-.008,h+.01,v))*(1-.38*edge))
    return [visor(u,v),c]
  },false)
  mesh(head,shield,lens)
  const seal=new Model()
  for(const v of [0,1])tube(seal,Array.from({length:31},(_,i)=>visor(i/30,v)),.009,ink,30)
  for(const u of [0,1])tube(seal,[visor(u,0),visor(u,.5),visor(u,1)],.009,ink,5)
  if(powder){
    seal.ball([0,.004,.061],[.165,.163,.125],0x384950)
    seal.ball([0,-.084,.022],[.175,.097,.156],0x415158)
    tube(seal,[[-.129,-.071,-.062],[-.154,.044,-.016],[-.081,.142,.063],[0,.157,.058],[.081,.142,.063],[.154,.044,-.016],[.129,-.071,-.062]],.022,0x54656e,24)
  }
  mesh(head,seal.build(),nylon)
  head.scale.setScalar(scale)
  return head
}

export function harness(parent,powder,guide){
  const p=group(parent),m=new Model(),signal=powder?0xb6d1d1:guide?teal:coral
  const w=powder?.157:.126,h=powder?.204:.173,d=powder?.192:.157,y=powder?.289:.311
  // A soft water-resistant pack follows the spine. Edge piping, side
  // compression, the zip and the shock cord all follow this same pattern.
  function pack(u,a,out=0){
    const end=Math.sqrt(Math.max(.0001,1-(2*u-1)**6))
    const s=sin(a),c=cos(a)
    const crease=sin(37*u+3*a)*.003+.0036*sin(17*u+4*a)
    const width=w*(.892+.128*u+.039*sin(u*PI*2))+crease
    const depth=(powder?.083:.066)*(.933+.195*sin(PI*u))+crease
    return [(width*end+out)*s,y+(u*2-1)*h,d+.009*u+(.051+depth*end+out)*c*.75]
  }
  const bag=loft(26,38,(u,v)=>{
    const a=v*TAU,t=abs(sin(a))
    const tint=t>.81?0x171e26:u<.24?0x212d38:t>.51?0x263440:0x2c3943
    return [pack(u,a),paint(tint).multiplyScalar(.68+.33*sin(PI*u))]
  })
  mesh(p,bag,nylon)
  const strip=(a,b,fn)=>Array.from({length:19},(_,i)=>fn(mix(a,b,i/18)))
  for(const s of sides){
    const shoulder=(powder?.152:.123)*s,near=powder?-.181:-.122
    const web=[
      [s*.076,.433,d],[shoulder,.501,.066],[shoulder,.48,-.062],
      [shoulder*.86,.371,near],[shoulder*1.16,.223,near*.66],[shoulder*1.24,.21,.065],[w*s*.72,.198,d]
    ]
    tube(m,web,powder?.024:.018,ink,16)
    const latch=shoulder*.917
    m.box([latch,.335,near],[.049,.031,.018],carbon,[.14,0,-s*.091])
    m.line([latch,.33,near],[0,.337,near-.009],.009,.009,ink)
    tube(m,strip(.052,.973,t=>pack(t,s*(.904+.213*cos(PI*t)),.004)),.005,ink,19)
    tube(m,strip(.283,.884,t=>pack(t,s*(.702+.093*sin(t*PI)),.004)),.0039,0x596470,18)
    for(const t of [.31,.58,.737]){
      const p=pack(t,s*.74,.006)
      m.box(p,[.024,.016,.011],t>.7?signal:ink,[0,s*.74,0])
      tube(m,strip(.76,1.7,a=>pack(t,a*s,.005)),.0086,ink,9)
    }
    for(const t of [.324,.459]){
      tube(m,strip(-.748,.748,a=>pack(t+.13*(a/1.496+.5),a*s,.009)),.0033,ink,14)
    }
    m.line(pack(.24,s*.19,.006),pack(.173,s*.24,.011),.0039,.0034,signal)
    tube(m,strip(.63,.88,t=>pack(t,s*(.335+.203*(1.-t)),.004)),.0036,ink,9)
    if(powder){
      const x=w*s
      m.line([x*.974,.138,d],[x*1.03,.309,d],.016,.021,carbon)
      m.line([x*.974,.217,d],[x,.244,d],.021,.023,ink)
    }
  }
  tube(m,strip(-1.091,1.103,a=>pack(.24+.032*cos(a),a,.007)),.0051,ink,17)
  tube(m,strip(-.641,.641,a=>pack(.887+.027*cos(a),a,.003)),.0056,ink,13)
  for(let i=0;i<3;i++){
    const a=i*.157-.157
    m.line(pack(.64,a,.006),pack(.727,a+.069,.009),.0048,.005,i===2?signal:0xcfd4cf,5)
  }
  const top=pack(.956,0)
  tube(m,[top,[-.021,top[1]+.022,d+.048],[.021,top[1]+.022,d+.048],pack(.956,.24)],.0057,0x434d55,16)
  mesh(p,m.build(),nylon)
  return p
}

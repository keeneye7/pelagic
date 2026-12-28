import * as T from 'three'
import {onWater} from './breaker.js'
import {gazeState,readAhead} from './riderGaze.js'
import {PedalDynamics,holdState} from './pedalDynamics.js'
import {effortPose} from './pedalMotion.js'
import {defaults,profile,dimensions,limitHip,reachBar,pedal,kits,tones,paints} from './fit.js'
import {jerseyCut,tailor,bibShape} from './tailoring.js'
import {drape} from './drape.js'
import {shoeGeometry} from './shoes.js'
import {athlete} from './athlete.js'
import {groom} from './groom.js'
import {timing,headMotion} from './portraitMotion.js'
import {portrait} from './portrait.js'
import {retireFrame,saddle} from './frames.js'
import {foil,sail,snowGear,helmet,harness,computer} from './gear.js'
import {gripCentre} from './roadPose.js'
import {bareArm,raceShoe,jerseyCloth,pockets} from './roadWear.js'
import {Cockpit} from './cockpit.js'
import {TrailBars} from './kitBars.js'
import {fitJacket} from './kitSleeve.js'
import {fabric,shellShape,trailShoe,trousers} from './kitWear.js'
import {Model,V,paint} from './models.js'
import {PI,TAU,mix,clamp,sin,cos,smooth,abs} from './route.js'

const black=0x141b26,carbon=0x202934,rubber=0x19191d,white=0xf5ead2,silver=0x99a2ab
const detail=0x394453,mustard=0xffbb4c
const group=parent=>{const obj=new T.Group();parent.add(obj);return obj}
const material=(opt={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:.69,...opt})
const frameMat=material({roughness:.33,metalness:.32}),tyreMat=material({roughness:.63,metalness:.19})
const cloth=material(),shell=material({roughness:.22,metalness:.11})
// Keep the full cyclist in the light's depth pass when the lens is at
// eye height. Clip these meshes in the main view without altering materials
// shared by other riders.
const shadowOnly=new T.ShaderMaterial({
  vertexShader:'void main(){gl_Position=vec4(2.,2.,2.,1.);}',
  fragmentShader:'void main(){gl_FragColor=vec4(0.);}',
  depthWrite:false,colorWrite:false
})
function attach(parent,geo,mat=frameMat){
  const mesh=new T.Mesh(geo,mat)
  mesh.castShadow=true;mesh.receiveShadow=true
  parent.add(mesh);return mesh
}
function arc(m,pos,r,b,c,rot=[0,0,0],sides=56){
  m.put(new T.TorusGeometry(r,b,7,sides),c,pos,rot)
}
function pipe(m,points,r,c,n=12){
  const path=new T.CatmullRomCurve3(points.map(p=>V(...p)))
  m.put(new T.TubeGeometry(path,n,r,6),c,[0,0,0])
}
// Closed sectioned silhouette along a bone. Higher-frequency fabric folds
// run diagonally around the limb while the larger rings describe anatomy.
function lathe(rings,n=24,wrinkle=0,jacket=false){
  const pos=[],ix=[],uv=[],rgb=[]
  const [low,,,a,start=0]=rings[0],[high,,,b,end=0]=rings[rings.length-1]
  const sections=[[low-.012,0,0,a,start]]
  for(let i=0;i<rings.length-1;i++){
    const r=rings[i],s=rings[i+1]
    sections.push(r)
    const divisions=jacket?Math.ceil((s[0]-r[0])/.015):s[0]-r[0]>.048?2:1
    for(let k=1;k<divisions;k++){
      const t=k/divisions
      sections.push([mix(r[0],s[0],t),mix(r[1],s[1],t),mix(r[2],s[2],t),r[3],mix(r[4]||0,s[4]||0,t)])
    }
  }
  sections.push(rings[rings.length-1],[high+.012,0,0,b,end])
  sections.forEach(([y,w,d,col,bend=0],i)=>{
    const colour=paint(col)
    for(let j=0;j<=n;j++){
      const a=TAU*j/n
      const crease=sin(i*2.437+1.61*sin(2*a+.41*i))*(.54+.46*cos(3*a+i*.81))
      const fold=wrinkle*(.83*crease+.27*sin(a*7+i*1.43))*smooth(0,.038,w)
      const seam=smooth(.937,.999,abs(sin(a)))
      const shadow=(1+.114*crease-.154*seam)*(.937-.065*cos(a)**2)
      const panel=jacket?.35*seam*(1-smooth(.36,.472,y)):0
      pos.push((w+fold)*sin(a),y,bend+(d+fold)*cos(a))
      rgb.push(colour.r*shadow*(1-panel),colour.g*shadow*(1-.7*panel),colour.b*shadow)
      uv.push(j/n,i/(sections.length-1))
      if(i<sections.length-1&&j<n){
        const k=(n+1)*i+j
        ix.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)
      }
    }
  })
  const g=new T.BufferGeometry()
  g.setIndex(ix)
  for(const [name,b,k] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(b,k))
  g.computeVertexNormals()
  const normals=g.getAttribute('normal')
  for(let i=0;i<sections.length;i++){
    const k=(n+1)*i,avg=V().fromBufferAttribute(normals,k).add(V().fromBufferAttribute(normals,k+n)).normalize()
    normals.setXYZ(k,avg.x,avg.y,avg.z);normals.setXYZ(k+n,avg.x,avg.y,avg.z)
  }
  return g
}
// A shared mould for each wheel. The tyre is round across its shoulders,
// with a lower centre tread and staggered biting edges on the sidewalls.
const wheels=[]
function buildWheel(front){
  const m=new Model(),rot=[0,PI/2,0],hub=[0,0,PI/2]
  const form=(rows,col)=>{
    const profile=rows.map(([x,r])=>new T.Vector2(r,x))
    m.put(new T.LatheGeometry(profile,68),col,[0,0,0],[0,0,-PI/2])
  }
  form([[-.017,.302],[-.026,.314],[-.031,.327],[-.029,.34],
    [-.021,.348],[-.011,.352],[.011,.352],[.021,.348],
    [.029,.34],[.031,.327],[.026,.314],[.017,.302]],0x242527)
  form([[-.018,.308],[-.015,.288],[-.01,.277],[.01,.277],[.015,.288],
    [.018,.308],[-.018,.308]],0x242c33)
  function ring(x,r,width,c,a=0,len=TAU){
    m.put(new T.RingGeometry(r,r+width,Math.max(3,Math.ceil(11*len)),1,a,len),c,[x,0,0],[0,Math.sign(x)*PI/2,0])
  }
  for(const side of [-1,1]){
    ring(side*.0299,.316,.0079,0x806549)
    ring(side*.0191,.299,.002,0x596873)
    for(let j=0;j<3;j++){
      const a=j*TAU/3
      ring(side*.0314,.326,.003,0xb09f86,a,.208)
      ring(side*.0154,.286,.008,0x798389,a+.1,.147)
      ring(side*.0155,.286,.008,0xcc633f,a+.27,.046)
    }
    m.cyl([.037*side,0,0],.027,.027,.009,detail,15,hub)
    for(let i=0;i<14;i++){
      const a=TAU*(i+(side===1?.5:0))/14,b=a+(i%2?1.02:-1.02)
      m.line([side*.036,.025*sin(b),.025*cos(b)],[0,.282*sin(a),.282*cos(a)],.00165,.00136,0x565f67,4)
    }
  }
  m.cyl([0,0,0],.022,.022,.157,black,16,hub)
  for(let i=0;i<55;i++){
    const a=TAU*i/55
    const tooth=(x,d,r,w,sweep,tilt)=>{
      m.put(new T.BoxGeometry(w,.0095,.014).rotateY(sweep).rotateZ(tilt).rotateX(d),
        rubber,[x,r*cos(d),r*sin(d)])
    }
    tooth(i%2?.006:-.006,a,.3534,.024,i%2?.253:-.253,0)
    for(const s of [-1,1])tooth(s*.0232,a+s*.039,.347,.014,.24*s,-.472*s)
  }
  // Ventilated disc and a dark, spider-mounted wide-range cassette.
  for(let i=0;i<7;i++){
    const a=i*TAU/7
    m.line([-.058,.02*sin(a+.62),.02*cos(a+.62)],[-.058,.088*sin(a),.088*cos(a)],.006,.0045,0x8c9497)
    ring(-.061,.086,.008,0xa5aaab,a,.79)
  }
  arc(m,[-.058,0,0],.088,.004,0x7e858a,rot,42)
  if(!front){
    for(let i=0;i<7;i++){
      const a=i*TAU/7
      m.line([.046,0,0],[.046,.093*sin(a),.093*cos(a)],.013,.007,black,6)
    }
    for(let i=0;i<10;i++){
      const x=.045+.0036*i,r=.102-.0088*i
      m.put(new T.CylinderGeometry(r,r,.003,30,1,true),0x495155,[x,0,0],hub)
      ring(x+.00167,r-.013,.013,i%3?0x535a5e:0x737778)
    }
  }
  return m.build()
}
function wheel(parent,front){
  const rim=attach(parent,wheels[+front]??=buildWheel(front),tyreMat)
  rim.position.set(0,.358,front?-.609:.557)
  return rim
}
function frame(parent,front,profile,guide){
  const col=guide?0x17202d:paints[profile.paint][0]
  const aero=profile.bike==='aero',gravel=profile.bike==='gravel'
  const m=new Model(),fork=new Model()
  const hub=[0,0,PI/2],orange=guide?0xc04e2c:paints[profile.paint][1],bronze=gravel?0x505965:0xaa7146
  for(const i of [-1,1]){
    const rear=[i*.079,.358,.557],pivot=[i*.046,.66,.146],axle=[i*.075,.358,-.609]
    m.line(rear,[i*.058,.323,.092],.012,.022,black,9)
    m.line(rear,pivot,.012,.017,col,9)
    m.line(pivot,[i*.03,.61,-.048],.023,.013,detail,9)
    for(const p of [pivot,rear])m.cyl(p,.024,.024,.026,carbon,13,hub)
    m.cyl([i*.067,.66,.146],.011,.011,.011,silver,6,hub)
    fork.line(axle,[i*.073,.656,-.511],.021,.027,black,14)
    fork.line([i*.073,.649,-.516],[i*.073,.813,-.463],.0176,.0176,bronze,14)
    fork.line([i*.073,.811,-.463],[0,.826,-.456],.023,.031,carbon,10)
    fork.line([i*.073,.643,-.514],[i*.073,.66,-.511],.028,.027,detail,12)
    fork.line([i*.073,.817,-.461],[i*.073,.836,-.455],.017,.014,i<0?orange:0x426b83,9)
    fork.cyl(axle,.024,.024,.037,carbon,12,hub)
    fork.cyl([i*.096,.358,-.609],.012,.012,.007,0xb3bdc6,6,hub)
    for(let j=0;j<3;j++){
      const start=[i*.087,.513+.016*j,-.582+.005*j]
      fork.line(start,[i*.087,start[1]+.01,start[2]+.003],.011,.011,j?0x687480:orange)
    }
    for(let j=0;j<3;j++){
      const p=[i*.039,.644+j*.023,-.226-j*.022]
      m.line(p,[i*.039,p[1]+.015,p[2]-.015],.0071,.0071,j?0x637480:orange)
    }
  }
  pipe(fork,[[-.073,.61,-.524],[-.059,.685,-.569],[0,.736,-.604],
    [.059,.685,-.569],[.073,.61,-.524]],.014,black,16)
  m.line([0,.314,.102],[0,.827,-.445],aero?.042:.033,gravel?.036:.046,col,14)
  m.line([0,.704,.146],[0,.766,-.11],.029,.026,col,12)
  m.line([0,.766,-.11],[0,.899,-.451],.026,.034,col,12)
  m.line([0,.312,.107],[0,.75,.167],.032,.024,carbon,12)
  m.line([0,.359,.101],[0,.46,.124],.036,.029,col,12)
  m.line([0,.758,.173],[0,.777,.179],.027,.026,detail,12)
  m.line([0,.782,-.472],[0,.977,-.406],.041,.028,col,14)
  m.line([0,.925,-.423],[0,.95,-.415],.034,.033,black,12)
  fork.line([0,.975,-.41],[0,1.002,-.512],.023,.021,black,12)
  if(gravel){
    m.box([0,.741,-.224],[.091,.112,.203],carbon,[.336,0,0])
    for(const z of [-.286,-.163])m.box([0,.748-(z+.22)*.34,z],[.098,.134,.016],black,[.336,0,0])
  }else if(aero)m.line([0,.694,.147],[0,.822,-.283],.031,.043,col,14)
  // Coil-over shock attached between the down tube and rocker.
  m.line([0,.493,-.07],[0,.668,.125],.022,.019,black)
  const coil=[]
  for(let j=0;j<=82;j++){
    const u=j/82,a=u*7*TAU
    coil.push([.032*cos(a),.513+.124*u+.023*sin(a),-.049+.139*u-.021*sin(a)])
  }
  pipe(m,coil,.0048,orange,97)
  m.cyl([0,.321,.094],.047,.047,.12,black,13,hub)
  arc(m,[.07,.321,.094],.077,.006,0x737b7e,[0,PI/2,0])
  for(let i=0;i<5;i++){
    const a=TAU*i/5
    m.line([.07,.321,.094],[.07,.321+.078*sin(a),.094+.078*cos(a)],.013,.007,carbon)
  }
  m.line([.07,.398,.098],[.065,.413,.555],.004,.004,0x737b7e)
  m.line([.07,.244,.098],[.079,.206,.561],.004,.004,detail)
  m.line([.082,.359,.555],[.084,.278,.597],.017,.014,carbon)
  m.line([.084,.278,.597],[.083,.23,.564],.011,.009,detail)
  for(const [y,z] of [[.23,.564],[.278,.597]]){
    m.cyl([.084,y,z],.024,.024,.011,black,12,hub)
    m.cyl([.091,y,z],.009,.009,.006,0x9a9e9e,6,hub)
  }
  attach(parent,m.build(),frameMat)
  attach(front,fork.build(),frameMat)
}
function ends(parent,side,powder,guide,road,expedition,p){
  if(!guide&&(road||p.outfit!=='raceKit'))return {foot:attach(parent,shoeGeometry(side,p.footwear),cloth)}
  if(expedition)return {foot:attach(parent,trailShoe(side,powder,guide),cloth)}
  if(road)return {foot:attach(parent,raceShoe(side,guide),shell)}
  const shoe=new Model(),accent=powder?0x9eafad:guide?0x13c7c0:mustard
  shoe.ball([0,-.021,-.047],[.057,.047,.142],0x262d37)
  shoe.ball([0,-.05,-.046],[.06,.02,.144],powder?0x596068:0xdedccf)
  shoe.ball([0,.001,.032],[.055,.046,.063],black)
  shoe.box([0,-.076,-.069],[.123,.021,.102],0x232c32)
  for(let i=0;i<3;i++)shoe.box([0,.022-.004*i,-.047-i*.032],[.097,.013,.015],0x626970,[.11,0,.045])
  shoe.box([0,-.014,.09],[.051,.014,.011],accent)
  if(powder){
    shoe.ball([0,.034,.021],[.063,.087,.069],carbon)
    for(let i=0;i<3;i++)shoe.box([0,.037+.019*i,-.02],[.107,.011,.037],black)
    shoe.cyl([0,.088,.018],.069,.061,.024,black)
  }
  const foot=attach(parent,shoe.build(),cloth)
  if(powder)foot.scale.setScalar(1.11)
  return {foot}
}
function outfit(root,guide,powder,road,expedition,p,fit){
  const dye=guide?null:kits[p.jersey]
  const pattern={shapes:[],dye}
  const jersey=dye?dye[0]:road?(guide?0xf2f0e4:0x273c4c):powder?(guide?0x889b99:0x59768a):expedition?(guide?0x16939a:0xc9492b):guide?0x0db3bd:0xf84923
  const panel=dye?dye[1]:road?(guide?0xabb9bf:0x314b65):powder?(guide?0x576b70:0x334c60):expedition?(guide?0x235a65:0x893222):guide?0x0d7584:0xb42615
  const stripe=dye?dye[2]:powder?0xc5d2d3:white
  const kit=group(root),torso=group(kit)
  const suit=!guide&&(road||p.outfit!=='raceKit')?athlete(kit,p):null
  const hasPack=expedition&&!suit&&(powder||guide)
  const {head,moveHair,hairdo,gear,facial}=guide?{head:helmet(kit,powder,guide,expedition)}:portrait(kit,torso,p,powder,expedition,hasPack)
  const pelvis=suit?group(kit):attach(kit,bibShape(lathe,fit,powder),cloth)
  let textile=suit?.textile,printed=null
  if(!suit){
    const shirt=powder?[
      [-.088,.138,.09,black],[-.036,.184,.144,carbon],[.026,.187,.15,carbon],
      [.038,.206,.153,panel],[.063,.212,.155,panel],[.066,.215,.152,jersey],
      [.081,.223,.158,jersey],[.103,.206,.139,jersey],[.115,.216,.155,jersey],
      [.143,.211,.158,jersey],[.174,.2,.154,jersey],[.187,.206,.151,jersey],
      [.206,.19,.15,jersey],[.218,.202,.155,jersey],[.265,.207,.168,jersey],
      [.342,.22,.168,jersey],[.389,.228,.18,jersey],[.423,.232,.176,jersey],
      [.435,.237,.177,panel],[.49,.222,.152,panel],[.526,.197,.139,panel],
      [.539,.155,.141,panel],[.555,.148,.141,jersey],[.581,.152,.125,jersey],
      [.623,.131,.114,panel],[.641,.102,.099,black]
    ]:[
      [-.063,.118,.088,black],[.013,.169,.116,black],[.092,.164,.122,carbon],
      [.116,.172,.131,carbon],[.12,.175,.132,panel],[.126,.176,.131,jersey],
      [.145,.173,.128,jersey],[.16,.172,.124,jersey],[.177,.166,.119,jersey],
      [.204,.159,.117,jersey],[.226,.163,.121,jersey],[.239,.157,.115,jersey],
      [.248,.163,.116,jersey],[.267,.16,.119,jersey],[.32,.186,.13,jersey],
      [.38,.201,.14,jersey],[.43,.209,.127,jersey],[.465,.212,.112,panel],
      [.49,.191,.103,panel],[.51,.15,.094,jersey],[.529,.109,.085,jersey],
      [.542,.078,.073,panel],[.547,.079,.074,panel],[.558,.081,.074,black],
      [.574,.079,.073,carbon],[.575,.067,.063,carbon],[.576,.051,.052,carbon],
      [.577,.039,.033,carbon],[.578,.022,.019,carbon]
    ]
    const cut=jerseyCut(shirt,fit,p,road,powder,guide)
    const body=lathe(cut,road?52:36,powder?.0095:road?.0032:.005,true)
    tailor(body,fit,road)
    if(hasPack)shellShape(body,powder)
    textile=guide?null:drape(body,p.model,road)
    textile?.resize(p)
    printed=road?jerseyCloth(guide,p.jersey):null
    attach(torso,body,printed??(expedition?fabric(false):cloth))
    const trim=new Model(),zipper=cut.filter(r=>r[0]>.117&&r[0]<.549).map(([y,,d])=>[0,y,-d-.003])
    pipe(trim,zipper,.0062,black,24)
    const zipDepth=zipper.find(v=>v[1]>.489)?.[2]??-.126
    trim.box([0,.507,zipDepth+.003],[.012,.024,.006],detail,[.33,0,0])
    trim.box([0,.51,zipDepth-.001],[.008,.014,.004],silver,[.33,0,0])
    trim.box([.051,.416,powder?-.171:-.127],[.047,.011,.008],stripe,[.156,-.23,0])
    if(road)pockets(trim,guide,p.jersey,cut)
    if(powder){
      for(const side of [-1,1]){
        const x=side*.125
        trim.box([x,.315,-.139],[.087,.105,.031],panel,[.091,-side*.48,0])
        trim.box([x,.348,-.153],[.083,.016,.024],carbon,[.117,-side*.48,0])
        trim.line([x,.365,-.167],[x+.014,.317,-.174],.004,.005,silver)
        trim.line([x,.506,-.116],[x*.81,.432,-.173],.006,.005,black)
        trim.ball([x*.81,.432,-.173],[.009,.018,.009],mustard)
      }
      trim.ball([0,.539,.102],[.182,.104,.089],panel)
      trim.ball([0,.558,.095],[.174,.102,.099],jersey)
    }
    attach(torso,trim.build(),cloth)
  }
  const pack=hasPack?harness(torso,powder,guide):group(torso)
  const wide=powder?1.256:expedition?.963:1,fold=powder?.0059:.0036
  const sleeve=(rings)=>lathe(rings.map(([y,w,d,c])=>[y,w*wide,d*wide,c]),24,fold)
  const skin=tones[p.skin],shadow=paint(skin).multiplyScalar(.54)
  const upperArm=suit?null:road?lathe([
    [-.154,.019,.021,panel],[-.116,.054,.052,panel],[.014,.075,.071,panel],
    [.118,.077,.075,jersey],[.248,.072,.073,jersey],[.35,.064,.065,jersey],
    [.472,.06,.06,jersey],[.591,.059,.058,panel],[.603,.06,.058,stripe],
    [.619,.059,.058,panel],[.65,.055,.055,panel],[.655,.055,.056,jersey],
    [.662,.053,.051,shadow],[.695,.054,.052,skin],[.728,.053,.052,skin],
    [.85,.045,.046,skin],[.949,.042,.046,skin],[1.021,.043,.043,skin],[1.11,.019,.021,shadow]
  ],28,.0012):sleeve([
    [-.099,.024,.022,panel],[.016,.073,.072,panel],[.121,.084,.086,panel],[.186,.083,.079,jersey],
    [.261,.081,.081,jersey],[.314,.077,.074,jersey],[.357,.074,.074,jersey],
    [.389,.074,.072,panel],[.397,.075,.071,stripe],[.417,.075,.07,stripe],[.427,.073,.069,jersey],
    [.504,.063,.064,jersey],[.541,.064,.067,jersey],[.574,.067,.066,jersey],[.676,.062,.063,jersey],
    [.721,.062,.059,jersey],[.761,.056,.059,jersey],[.799,.065,.064,jersey],[.842,.057,.057,panel],
    [.88,.061,.062,panel],[1,.056,.056,panel],[1.08,.037,.037,panel]
  ])
  const lowerArm=road||suit?lathe([
    [-.103,.025,.028,shadow],[-.052,.037,.038,skin],[0,.042,.044,skin],
    [.062,.044,.045,skin,.002],[.169,.047,.051,skin,.003],[.209,.048,.052,skin,.003],
    [.291,.048,.05,skin,.004],[.344,.045,.047,skin,.003],[.406,.042,.044,skin,.002],
    [.478,.039,.04,skin,.001],[.538,.037,.038,skin],[.61,.034,.035,skin],
    [.678,.031,.034,skin],[.737,.029,.033,skin],[.787,.029,.032,skin],
    [.834,.03,.034,skin],[.872,.029,.033,skin],[.883,.029,.032,shadow],
    [.893,.031,.035,black],[.916,.032,.036,carbon],[.949,.033,.035,rubber],[1.032,.033,.032,black]
  ],48,.000247):sleeve([
    [-.092,.028,.03,panel],[0,.061,.064,panel],[.073,.061,.064,jersey],[.11,.064,.062,jersey],
    [.174,.067,.067,jersey],[.221,.062,.062,jersey],[.249,.064,.061,jersey],[.33,.058,.058,jersey],
    [.381,.055,.056,jersey],[.428,.056,.055,panel],[.443,.056,.054,stripe],[.47,.056,.054,stripe],
    [.482,.054,.053,carbon],[.537,.052,.052,carbon],[.548,.053,.051,jersey],
    [.62,.05,.05,jersey],[.669,.051,.051,jersey],[.698,.048,.046,jersey],[.722,.052,.05,jersey],
    [.76,.046,.045,jersey],[.789,.05,.047,jersey],[.822,.047,.047,jersey],[.855,.043,.043,panel],
    [.864,.046,.046,carbon],[.942,.044,.045,black],[.957,.044,.043,detail],[1,.037,.037,black],[1.054,.02,.024,black]
  ])
  const pants=powder?0x394550:black
  const bib=0x242935
  const pantsSet=expedition&&!suit?trousers(lathe,powder):null
  const thighShape=suit?null:pantsSet?.[0]??(road?lathe([
    [-.145,.036,.067,pants,.003],[-.089,.079,.094,bib,.009],
    [.004,.094,.101,bib,.011],[.136,.098,.107,bib,.013],
    [.284,.095,.096,bib,.006],[.37,.086,.091,bib],
    [.465,.083,.088,bib,-.002],[.523,.079,.083,bib,-.003],
    [.671,.073,.078,0x2d323b,-.003],[.689,.074,.079,bib,-.002],
    [.695,.074,.078,stripe],[.707,.073,.078,bib],[.749,.071,.076,0x1d242b],
    [.75,.069,.074,shadow],[.782,.069,.074,skin],[.833,.063,.068,skin],
    [.891,.054,.063,skin],[.96,.049,.058,skin],[1.025,.046,.058,skin],[1.07,.036,.041,shadow]
  ],28,.0016):lathe([
    [-.08,.055,.062,black],[0,.096,.099,carbon],[.23,.097,.10,carbon],[.53,.085,.084,pants],
    [.71,.072,.076,pants],[.76,.074,.076,detail],[.78,.073,.074,black],[.86,.064,.069,road?skin:black],
    [.96,.058,.064,road?skin:carbon],[1.07,.042,.048,road?shadow:carbon]
  ],22,.003))
  const sock=white
  const calfShape=suit?null:pantsSet?.[1]??(road?lathe([
    [-.077,.035,.037,shadow],[.012,.047,.055,skin],[.093,.046,.054,skin,.003],
    [.17,.051,.062,skin,.006],[.265,.058,.063,skin,.009],[.321,.057,.061,skin,.009],
    [.39,.053,.057,skin,.007],[.475,.047,.049,skin,.005],[.549,.042,.045,skin,.003],
    [.582,.039,.041,shadow],[.585,.043,.044,sock],[.599,.043,.045,sock],
    [.661,.039,.042,0xebeee9],[.686,.037,.041,detail],[.7,.037,.04,sock],
    [.734,.036,.04,sock],[.834,.033,.037,sock],[.927,.033,.036,sock],[1,.037,.037,sock],
    [1.06,.029,.031,white]
  ],26,.00085):lathe([
    [-.079,.045,.048,road?shadow:carbon],[.03,.062,.062,road?skin:carbon],[.19,.066,.071,road?skin:pants],
    [.39,.06,.065,road?skin:pants],[.55,.046,.052,road?shadow:pants],[.57,.044,.048,sock],[.68,.041,.046,sock],
    [.71,.041,.045,black],[.76,.038,.041,sock],[.99,.033,.033,sock],[1.08,.022,.025,black]
  ],22,.0016))
  const limbs=[-1,1].map(side=>{
    const crank=new Model()
    crank.line([side*.091,0,0],[side*.099,0,.17],.017,.012,black,10)
    crank.cyl([side*.09,0,0],.022,.022,.023,carbon,13,[0,0,PI/2])
    crank.cyl([side*.104,0,0],.011,.011,.005,silver,8,[0,0,PI/2])
    crank.cyl([side*.113,0,.17],.008,.008,.051,silver,9,[0,0,PI/2])
    const platform=new Model()
    platform.box([side*.128,0,0],[.052,.014,.061],carbon)
    for(const z of [-.024,.024])platform.box([side*.128,.007,z],[.046,.008,.006],silver)
    crank.cyl([side*.159,0,.17],.005,.005,.006,silver,8,[0,0,PI/2])
    const link=attach(kit,crank.build());link.position.set(0,.321,.094)
    const pedalBody=attach(link,platform.build());pedalBody.position.z=.17
    const [thigh,calf,upper,forearm]=[thighShape,calfShape,upperArm,lowerArm].map(geometry=>geometry&&attach(kit,geometry,cloth))
    if(expedition&&!suit){thigh.material=calf.material=fabric(true);upper.material=fabric(false)}
    const {foot}=ends(kit,side,powder,guide,road,expedition,p)
    if(road||suit)forearm.material=bareArm()
    const lining=expedition&&!suit?attach(forearm,lowerArm,shadowOnly):null
    return {side,thigh,calf,upper,forearm,link,pedalBody,foot,lining}
  })
  const hidden=[torso,head,pelvis,suit?.mesh,...limbs.flatMap(l=>[l.upper,l.thigh,l.calf,l.foot])].filter(Boolean)
  const solids=[]
  for(const item of hidden)item.traverse(mesh=>{if(mesh.isMesh||mesh.isPoints)solids.push([mesh,mesh.material])})
  let pov=false
  function eyes(first){
    if(first===pov)return
    pov=first
    for(const [mesh,material] of solids)mesh.material=first?shadowOnly:material
  }
  // Some geometries are shared by both sides. Keep the original shapes
  // before the jacket swaps to its high detail first-person pattern.
  const shapes=new Set()
  kit.traverse(o=>{if(o.geometry)shapes.add(o.geometry)})
  const dispose=()=>{
    kit.removeFromParent()
    hairdo?.traverse(o=>{if(o.geometry)shapes.add(o.geometry)})
    for(const g of shapes)g.dispose()
    for(const g of pattern.shapes)g?.dispose()
    suit?.dispose()
    facial?.dispose()
    printed?.dispose()
  }
  return {kit,suit,torso,textile,pelvis,head,moveHair,hairdo,gear,facial,pack,limbs,powder,racing:road,expedition,eyes,pattern,dispose}
}
const up=V(0,1,0)
function bone(mesh,a,b){
  const axis=b.clone().sub(a)
  mesh.position.copy(a)
  mesh.scale.y=axis.length()
  mesh.quaternion.setFromUnitVectors(up,axis.normalize())
}
// Analytic two-link inverse kinematics with an explicit pole vector.
// The ankle follows the rotating crank while the pelvis can rock freely.
function joint(a,b,la,lb,pole){
  const axis=b.clone().sub(a),d=axis.length()
  axis.normalize()
  const l=(d*d+la*la-lb*lb)/(2*d)
  const h=Math.sqrt(Math.max(0,la*la-l*l))
  pole.addScaledVector(axis,-axis.dot(pole)).normalize()
  return a.clone().addScaledVector(axis,l).addScaledVector(pole,h)
}
export class Cyclist {
  constructor(scene,guide=false,light){
    const root=this.root=group(scene)
    this.guide=guide
    this.dynamics=guide?null:new PedalDynamics()
    this.gaze=gazeState()
    this.mtb=group(root)
    this.profile=defaults
    this.fit=dimensions(defaults)
    this.kits=new Map()
    this.road=new Cockpit(root,guide,light,defaults)
    this.bars=new TrailBars(this.mtb,guide,light,shadowOnly)
    const front=this.bars.front
    this.mtbSeat=saddle(this.mtb,false)
    this.refinish(defaults)
    if(!guide)this.display=computer(front,light)
    this.wheels=[wheel(this.mtb,false),wheel(front,true)]
    this.board=foil(root,guide)
    this.sails=[sail(root,-1,guide),sail(root,1,guide)]
    this.dress(false,false,false)
  }
  refinish(profile){
    if(this.frame){retireFrame(this.frame);retireFrame(this.fork)}
    this.frame=group(this.mtb);this.fork=group(this.bars.front)
    frame(this.frame,this.fork,profile,this.guide)
  }
  configure(raw){
    if(this.guide)return
    const p=profile(raw),prev=this.profile
    if(prev.bike!==p.bike||prev.paint!==p.paint){
      this.road.refinish(p)
      this.refinish(p)
    }
    this.profile=p;this.fit=dimensions(p)
    // Height is continuous. Only a pattern or pigment change has to
    // replace geometry. Build each terrain variant on first use.
    if(['model','face','build','skin','hair','helmetHair','fringe','tint','jewel','visor','jersey','outfit','shorts','inseam','footwear'].some(key=>p[key]!==prev[key])){
      for(const kit of this.kits.values())kit.dispose()
      this.kits.clear();this.variant=''
    }else{
      // Sliders are continuous. Preserve skeletons, hair simulation and
      // the current stroke across every already visited terrain.
      for(const kit of this.kits.values()){
        if(kit.suit)kit.suit.reshape(p)
        else kit.textile?.resize(p)
        kit.facial?.reshape(p)
      }
    }
  }
  dress(powder,road,winterRoad){
    const key=road?'race':winterRoad?'thermal':powder?'powder':'trail'
    if(this.variant===key)return
    if(!this.kits.has(key))this.kits.set(key,outfit(this.root,this.guide,powder,road,!road&&!winterRoad,this.profile,this.fit))
    if(powder&&!this.snow)this.snow=snowGear(this.bars.front,this.wheels[0])
    if(this.kit)this.kit.visible=false
    Object.assign(this,this.kits.get(key))
    this.variant=key;this.kit.visible=true
    if(this.snow)this.snow.body.visible=this.snow.tyre.visible=powder
    this.wheels[1].visible=!powder
  }
  holdDynamics(){
    if(!this.dynamics)return
    const restore=[holdState(this.dynamics)]
    const kits=new Set(this.kits.values())
    for(const {suit,moveHair} of kits){
      if(suit)restore.push(suit.surface.checkpoint(),holdState(suit.inertia))
      if(moveHair?.strands)restore.push(moveHair.strands.checkpoint())
    }
    return ()=>{
      for(const resume of restore)resume()
      // An export can be the first visit to a different riding kit.
      // Invalidate temporary history before it can reuse a frame number.
      for(const kit of this.kits.values())if(!kits.has(kit)){
        if(kit.suit)kit.suit.inertia.time=NaN
        if(kit.moveHair?.strands)kit.moveHair.strands.time=NaN
        kit.suit?.surface.invalidate()
      }
    }
  }
  portrait(time,bend=0,exercise=false){
    const {fit,head,torso}=this
    this.gear.visible=false;this.hairdo.visible=true
    if(!this.hairdo.children.length){
      this.hairdo.userData.tie=groom(this.hairdo,this.profile)
    }
    this.torso.children.forEach(m=>{if(m.name==='tail')m.visible=false})
    const {suit,pelvis}=this
    const breath=.0024*sin(time*2.031)
    // In the warm-up the feet stay planted. Send the hips back before
    // bending the knees, then reach the arms forward as a counterweight.
    const balance=(.72+.27*cos(time*1.096))*(1-bend)
    torso.rotation.set(-.014-.611*bend+breath-(fit.sculpt?.027*(1.-bend):0),.062*balance,.048*balance)
    pelvis.rotation.set(-.069-.278*bend+(fit.sculpt?.067*(1.-bend):0),-.067*balance,-.06*balance)
    const hip=torso.position
    hip.set((fit.sculpt?.027:.034)*fit.girth*balance,.08*fit.shoe+(fit.thigh+fit.shin)*(.988-.317*bend**1.74),
      (.011+.177*bend)*fit.girth)
    headMotion(head.rotation,time,bend,balance,timing(this.profile))
    head.position.copy(hip).add(V(0,.713*fit.chest+breath,-.001).applyQuaternion(torso.quaternion))
    this.hairdo.userData.tie?.(time,bend,head,torso,fit)
    suit.spine(torso,pelvis,fit,true)
    this.facial.neckPose(head,torso,true,suit.collar)
    this.facial.gaze.set(0,0,0)
    this.facial.blink(time)
    this.facial.jewel?.(time,head.rotation.z,0)
    suit.textile(0,time,0,torso.rotation.z,0,bend,0,true,exercise)
    for(const {side,foot} of this.limbs){
      const shoulder=hip.clone().add(V(side*fit.shoulder,.454*fit.chest,.014).applyQuaternion(torso.quaternion))
      const reach=bend*(1.68-.68*bend)
      const a=reach*1.604-.133+side*.055*balance+.025*sin(time*1.754)
      const b=a+.335-.179*reach
      // The relaxed fingers turn inwards. Give the thigh room to widen
      // without moving the shoulder socket, the riding grips or the squat.
      const width=Math.max(0,this.profile.thighs*.0068+this.profile.hips*.0032)
      const clearance=fit.female?(.033+width*.034-.073*(fit.long-1)):width*.01
      const armX=.244-.184*reach+(.48*clearance-(fit.sculpt?.038:0))*(1-reach)
      const elbow=shoulder.clone().add(V(side*armX,-cos(a),-sin(a)).normalize().multiplyScalar(.968*fit.humerus))
      const end=elbow.clone().add(V(side*(.081-.141*reach+.52*clearance*(1-reach)),-cos(b),-sin(b)).normalize().multiplyScalar(.931*fit.radius))
      suit.arm(side,shoulder,elbow,end,fit)
      const socket=hip.clone().add(V(fit.socket*side,0,0).applyQuaternion(pelvis.quaternion))
      const stance=fit.sculpt&&!exercise?.038:0
      const ankle=V(side*(.117-.011*side-stance)*fit.girth,.08*fit.shoe,side>0?.036+.36*stance:-.047-.25*stance)
      const knee=joint(socket,ankle,fit.thigh,fit.shin,V(side*.04,0,-1))
      suit.leg(side,socket,knee,ankle,fit)
      this.recordPose?.(side,shoulder,elbow,end,socket,knee,ankle)
      foot.position.copy(ankle);foot.rotation.set(0,-side*.14,0)
    }
  }
  pose(r,state,time,base,first=false,standing=false){
    const {lane,crank,wheel,lean=0,flying=0,flyV=0,boost=0}=state
    r=onWater(r,time,lane,state)
    const powder=!!r.powder
    this.dress(powder,!!r.alpine&&!r.snow,!!r.alpine&&!!r.snow)
    if(this.gear){this.gear.visible=true;this.hairdo.visible=false;this.torso.children.forEach(m=>{if(m.name==='tail')m.visible=true})}
    const w=r.surf||0,a=r.air||0,root=this.root
    const bob=.004*w*sin(time*3.7)+.13*a*sin(time*1.8)
    this.height=r.y+r.bank*lane+flying+bob+.26*a
    root.position.set(r.x+lane*(r.dn??1),this.height,r.alpine?r.z+lane*r.dx:base-r.s)
    const steerAngle=r.alpine?clamp(Math.atan2(state.steer||0,Math.max(3,state.speed)),-.155,.155):0
    root.rotation.set(r.pitch+flyV*.022+(.017*w+.033*a)*sin(time*3),r.yaw-steerAngle,r.bank+lean+.043*w*sin(time*2.5),'YXZ')
    this.mtb.visible=!r.alpine
    this.road.update(state,r,first,time,this.close)
    this.bars.update(state,r,time,first)
    if(first&&!r.alpine)this.display?.(r,state,time)
    this.pack.visible=!r.alpine
    const hydro=this.board.deploy(a>0?w:smooth(.325,.836,w))
    this.wheels.forEach(wheelMesh=>{
      wheelMesh.rotation.x=-wheel
      wheelMesh.scale.set(1-.16*hydro,1-.51*hydro,1-.51*hydro)
    })
    if(powder)this.snow.ski.rotation.set(.085*smooth(.01,.8,flying),-.141*lean,.28*lean)
    this.sails.forEach((m,i)=>{
      const side=2*i-1
      m.visible=a>.001
      if(!m.visible)return
      const open=smooth(0,.966,a),inflate=smooth(0,.634,a)
      const gust=.28*sin(time*1.61+.11*side)+.131*sin(time*3.74+1.37)
      const flex=clamp(.42+gust-.21*side*lean-.025*flyV)
      m.scale.set(a*(.68+.32*inflate),inflate*(.58+.42*open),inflate*(.54+.46*open))
      m.rotation.set(.019*sin(1.81*time)-side*.138*lean,
        side*(open-1)*.773,side*(.013*gust+clamp(-flyV,-3,3)*.011)-.19*lean,'YXZ')
      for(const skin of m.children)skin.morphTargetInfluences[0]=flex
    })
    const turning=Math.tanh(lean*1.95)
    const pressure=r.alpine?this.road.pressure:this.bars.pressure
    const motion=effortPose(state,r,pressure)
    const {rise,sprint,fold,rest,side:weightShift,push}=motion
    const effort=motion.load
    const drive=(r.alpine?1:.43)*smooth(.1,1.98,effort)*(1-.77*Math.abs(turning))*(1-pressure)
    // Rock the frame about its contact line. Counterweight in bike
    // coordinates keeps the rider's centre closer to the road centre.
    // The standing studio pose and first-person horizon stay level.
    if(!standing&&!first&&!this.reduced)root.rotation.z+=motion.rock
    this.effort=motion
    const dynamics=standing?null:this.dynamics
    const brace=dynamics?.brace(state,motion,pressure)
    const lateral=this.reduced?0:(brace?.[0]??0)
    const counter=this.reduced?0:(brace?.[1]??0)
    const settle=this.reduced?0:(brace?.[2]??0)
    // In the drops, lift and rock the pelvis under load. Shoulders and
    // head follow the outside knee rather than the steerer tube.
    const breath=r.alpine?.0057*sin(time*2.6+.21*sin(time*1.22)):0
    const tuck=(smooth(0,3,boost)+.28*a+(r.alpine?.31+.62*smooth(6,19,state.speed):0))*(1-.66*rise)+.32*fold
    const carve=powder?clamp(1.92*lean+1.27*r.bank-.26*sin((r.s??state.s??0)*.084),-.89,.89)*smooth(1,9,state.speed):0
    const corner=r.alpine?-Math.tanh(lean*2.6):0
    const dt=state.splash?state.time-state.splash.time:1.5
    const absorb=w*smooth(.0,.067,dt)*(1-smooth(.076,.418,dt))
    const pump=w*clamp((r.bank+.15)*.8+.17*(state.steer||0),0,1)
    const charge=r.alpine||powder?0:smooth(4,19,state.speed)*(1-.74*a)
    const reaction=r.alpine?0:this.bars.pressure
    const spring=powder?.061-.058*abs(carve)-.081*(state.landing||0)+.043*smooth(0,.48,flying):-.125*absorb-.065*pump+.058*w*smooth(.0,.67,flying)+.026*charge-.037*reaction
    const fit=this.fit
    const stroke=sin(crank)*(1-.79*rest)
    const lift=rise*fit.long*(.057+.002*push)
    const strokeHeight=(.006+.009*drive)*(1-.86*rest)*(1-.84*rise)
    const hip=V(lateral+(.016+.021*drive)*stroke+.081*carve+.048*corner+.035*rise*weightShift,
      1.028+strokeHeight*cos(2*crank)+.019*tuck+spring-.032*abs(corner)+.018*drive+breath+lift,
      .209-.035*tuck+.051*abs(carve)+.064*charge+.036*reaction-rise*(.125+.009*push)*fit.girth)
    const ankles=[pedal(crank,-1,fit.shoe,rise),pedal(crank,1,fit.shoe,rise)]
    hip.y+=fit.lift;hip.z+=fit.setback
    hip.y=limitHip(hip,ankles,fit)
    if(r.alpine)this.road.saddle(fit)
    else this.mtbSeat(fit)
    this.torso.position.copy(hip)
    this.torso.scale.set(fit.girth,fit.chest,fit.girth)
    this.pelvis.position.copy(hip)
    this.pelvis.scale.setScalar(fit.girth)
    if(!this.suit)this.pelvis.scale.x*=1+.00058*this.profile.hips
    this.pelvis.rotation.set(-.332+.14*rise,.036*stroke-.3*counter+.08*carve+.033*rise*weightShift,
      .054*stroke-.09*carve-.053*rise*weightShift,'XZY')
    const tilt=-.86-.163*tuck-.074*pump+.121*absorb-(r.alpine?.187*smooth(4,14,state.speed):0)+(.018+.017*drive)*(1-.87*rise)*(1-.88*rest)*cos(crank*2)+.071*drive+breath*2.5+(powder?.168-.096*abs(carve):0)
      +settle+rise*(.107-.018*push)-.19*sprint-.049*fold
    this.torso.rotation.set(tilt,counter+(.038+.051*drive)*stroke+.214*carve-.071*corner+.039*rise*sin(crank+.33),
      (.032+.071*drive)*stroke-lean*.126-.21*carve+.09*corner-.072*rise*weightShift,'XZY')
    this.suit?.spine(this.torso,this.pelvis,fit)
    this.head.scale.setScalar(fit.head*(powder?1.04:1))
    this.head.position.copy(hip).add(V(0,(powder?.682:.657)*fit.chest,(-.009+.021*tuck)*fit.girth).applyQuaternion(this.torso.quaternion))
    this.head.rotation.set(-.125-.5*settle-.083*tuck+.092*pump-.041*rise+.018*fold,-.36*counter+lean*.43-.166*pump+.22*carve-.11*corner+.032*drive*sin(time*2.4),.064*stroke-lean*.22-.235*carve-.062*rise*weightShift)
    if(!first&&!standing&&this.facial){
      const look=readAhead(this.gaze,state,root.rotation,this.reduced)
      const neck=this.head.rotation
      neck.y=neck.y*(1-.66*look.weight)+look.turn
      neck.x+=look.rise
      neck.z+=look.level
      this.facial.gaze.set(look.eyeX,look.eyeY,look.weight)
      this.facial.neckPose(this.head,this.torso,false,this.suit?.collar)
      this.facial.blink(time)
    }
    if(!standing)this.facial?.jewel?.(time,lean,clamp(state.speed/16))
    this.eyes(first)
    this.grounded=!powder&&w<.028&&a<.024&&flying<.038
    for(const {side,thigh,calf,upper,forearm,link,pedalBody,foot,lining} of this.limbs){
      const {phase,pitch,x,y,z}=ankles[side<0?0:1]
      link.rotation.x=-phase;pedalBody.rotation.x=phase+pitch
      const ankle=V(x,y,z)
      foot.position.copy(ankle);foot.rotation.set(pitch,0,0)
      foot.scale.setScalar(fit.shoe)
      if(!this.suit){
        thigh.scale.x=thigh.scale.z=fit.quad*(1+.00065*this.profile.thighs)
        calf.scale.x=calf.scale.z=fit.calf*(1+.00072*this.profile.calves)
        upper.scale.x=upper.scale.z=fit.armWidth*(1+.00073*this.profile.arms)
      }
      const sleeveWidth=fit.armWidth*(1+.00025*this.profile.arms)
      forearm.scale.x=forearm.scale.z=sleeveWidth
      const socket=hip.clone().add(V(fit.socket*side,0,0))
      const knee=joint(socket,ankle,fit.thigh,fit.shin,V(side*.12+carve*.172+.099*corner+.152*Math.max(0,side*corner)*corner,0,-1))
      if(this.suit)this.suit.leg(side,socket,knee,ankle,fit)
      else{bone(thigh,socket,knee);bone(calf,knee,ankle)}
      const shoulder=hip.clone().add(V(fit.shoulder*(powder?1.102:1)*side,.442*fit.chest,0).applyQuaternion(this.torso.quaternion))
      // A guide can take the outside hand off the bar to counter a carve.
      // The other wrist remains fixed to the rotating grip.
      const balance=this.guide&&powder?smooth(.21,.71,side*carve):0
      const reach=balance?shoulder.clone().add(V(side*.543,-.157+.123*abs(carve),-.149)):null
      const wrist=r.alpine?gripCentre(r.snow,side):this.bars.wrist(side,balance,reach)
      reachBar(shoulder,wrist,fit)
      const elbow=joint(shoulder,wrist,fit.humerus,fit.radius,powder?V(side*1.32,-.37,.84):r.alpine?V(side*(.106+.37*sprint),-.83,.733):V(side*(.654+.291*charge),-.546+.184*charge,.677))
      dynamics?.joint(side,shoulder,elbow,wrist,socket,knee,ankle,pitch)
      this.recordPose?.(side,shoulder,elbow,wrist,socket,knee,ankle)
      if(this.suit){
        this.suit.arm(side,shoulder,elbow,wrist,fit)
        forearm.visible=first
      }else bone(upper,shoulder,elbow)
      // With the upper arm hidden in a helmet camera the forearm should
      // continue beyond the frame even when looking up into a steep climb.
      const sleeve=!first?elbow:r.alpine?
        V(side*(r.snow?.491:.509)-.044*lean,(r.snow?1.013:1.156)+.026*sin(crank+side)+side*.118*lean,r.snow?-.137:-.322):
        V(side*((powder?.643:.571)+.038*reaction+.026*(state.landing||0))+.031*lean,
          1.064+.014*sin(crank+side)+side*.056*lean-.029*reaction,.029)
      if(r.alpine||this.suit)bone(forearm,sleeve,wrist)
      else{
        lining.visible=first
        forearm.castShadow=!first
        fitJacket(forearm,sleeve,wrist,side,this.guide,powder,first,first?this.bars.fabric:cloth,this.pattern)
        if(!first){forearm.scale.x*=sleeveWidth;forearm.scale.z*=sleeveWidth}
      }
    }
    if(!standing){
      const contact=.85*(state.landing||0)+.71*reaction+.71*absorb+.12*rise*push
      const fold=clamp(-tilt*.87),roll=lean+.054*rise*weightShift
      dynamics?.step(time,state,motion,this.torso,this.head,fold,contact,roll,r)
      this.textile?.(crank,time,state.speed,roll,effort,fold,contact,false,false,dynamics)
      this.moveHair?.(time,clamp(state.speed/16),lean,fit,crank,rise,dynamics)
    }
    return root
  }
}

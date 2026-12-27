import * as T from 'three'
import {onWater} from './breaker.js'
import {foil,sail,snowGear,helmet,harness,computer} from './gear.js'
import {gripCentre} from './roadPose.js'
import {bareArm,raceShoe,jerseyCloth,pockets} from './roadWear.js'
import {Cockpit} from './cockpit.js'
import {Model,V,paint} from './models.js'
import {PI,TAU,mix,clamp,sin,cos,smooth,abs} from './route.js'

const black=0x141b26,carbon=0x202934,rubber=0x19191d,white=0xf5ead2,silver=0x99a2ab
const detail=0x394453,vermillion=0xfe421a,mustard=0xffbb4c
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
    if(s[0]-r[0]>.048||jacket&&s[0]-r[0]>.027){
      sections.push([mix(r[0],s[0],.5),mix(r[1],s[1],.5),mix(r[2],s[2],.5),r[3],mix(r[4]||0,s[4]||0,.5)])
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
function wheel(parent,front){
  const m=new Model(),rot=[0,PI/2,0]
  arc(m,[0,0,0],.326,.032,rubber,rot,76)
  arc(m,[0,0,0],.294,.015,carbon,rot,64)
  for(let side of [-1,1]){
    arc(m,[.023*side,0,0],.31,.0054,0x826946,rot)
    arc(m,[.015*side,0,0],.292,.0027,0x637177,rot)
    m.cyl([.044*side,0,0],.031,.031,.008,silver,12,[0,0,PI/2])
    for(let i=0;i<14;i++){
      const a=TAU*(i+(side===1?.5:0))/14
      m.line([side*.044,.027*sin(a+.88),.027*cos(a+.88)],[0,.293*sin(a),.293*cos(a)],.00148,.0013,silver,4)
    }
  }
  m.cyl([0,0,0],.021,.021,.143,carbon,14,[0,0,PI/2])
  for(let i=0;i<52;i++){
    const a=TAU*i/52
    m.box([0,.355*cos(a),.355*sin(a)],[.041,.007,.013],black,[a,.22*sin(i),0])
  }
  for(let i=0;i<7;i++){
    const a=i*TAU/7
    m.line([-.06,0,0],[-.06,.087*sin(a),.087*cos(a)],.007,.0045,silver)
  }
  arc(m,[-.06,0,0],.086,.007,silver,rot,38)
  if(!front){
    for(let i=0;i<8;i++)m.cyl([.052+.004*i,0,0],.112-.011*i,.112-.011*i,.0027,i%2?0xa8a197:0x575a61,27,[0,0,PI/2])
  }
  const rim=attach(parent,m.build(),tyreMat)
  rim.position.set(0,.358,front?-.609:.557)
  return rim
}
function frame(parent,col){
  const m=new Model()
  // Chainstays, seatstays, suspension rocker and rear mech.
  for(let i of [-1,1]){
    const p=[i*.079,.36,.556],u=[i*.044,.65,.104]
    m.line(p,[i*.049,.327,.091],.014,.021,black)
    m.line(p,u,.013,.019,carbon)
    m.line(u,[0,.615,-.113],.024,.014,silver)
    m.line([i*.078,.357,-.609],[i*.078,.69,-.5],.024,.032,black,10)
    m.line([i*.078,.67,-.506],[i*.078,.839,-.453],.018,.018,0xe29c40,10)
    m.line([i*.077,.84,-.451],[0,.843,-.453],.026,.026,detail)
  }
  m.line([0,.314,.102],[0,.898,-.452],.04,.048,col,12)
  m.line([0,.713,.147],[0,.91,-.456],.028,.034,col,12)
  m.line([0,.312,.107],[0,.75,.167],.033,.027,carbon,12)
  m.line([0,.7,.16],[0,.944,.227],.021,.016,black,12)
  m.line([0,.75,-.482],[0,.977,-.406],.04,.028,black,12)
  m.line([0,.975,-.41],[0,1.002,-.512],.023,.021,black,12)
  m.ball([0,.933,.215],[.087,.029,.136],black)
  m.ball([0,.947,.226],[.078,.017,.109],carbon)
  m.line([0,.5,-.049],[0,.684,.122],.027,.027,black)
  for(let i=0;i<8;i++)m.cyl([0,.5+.022*i,-.039+.019*i],.038,.038,.01,vermillion,10,[.76,0,0])
  m.cyl([0,.321,.094],.058,.058,.12,black,13,[0,0,PI/2])
  arc(m,[.070,.321,.094],.09,.008,silver,[0,PI/2,0])
  m.line([.07,.408,.098],[.067,.442,.56],.005,.005,detail)
  m.line([.07,.234,.098],[.083,.218,.588],.005,.005,detail)
  m.line([.08,.354,.552],[.083,.218,.588],.014,.009,black)
  m.ball([.083,.218,.588],[.013,.025,.025],detail)
  m.line([0,.375,.04],[0,.526,-.10],.037,.037,0xeae4cf,12)
  m.line([0,.526,-.10],[0,.55,-.112],.029,.017,col,12)
  attach(parent,m.build(),frameMat)
  const bar=new Model()
  for(let sign of [-1,1]){
    bar.line([0,1.003,-.505],[.224*sign,1.024,-.485],.018,.014,black,12)
    bar.line([sign*.216,1.024,-.485],[sign*.385,1.03,-.479],.019,.019,carbon,12)
    for(let k=0;k<22;k++)bar.cyl([sign*(.26+.0059*k),1.029,-.481],.0203,.0203,.003,rubber,10,[0,0,PI/2])
    bar.cyl([sign*.385,1.03,-.48],.023,.023,.012,0xc49751,12,[0,0,PI/2])
    for(let x of [.212,.244])bar.cyl([sign*x,1.024,-.485],.024,.024,.013,detail,12,[0,0,PI/2])
    bar.box([sign*.248,1.011,-.505],[.04,.039,.043],black)
    bar.line([sign*.229,1.019,-.509],[sign*.34,.978,-.535],.008,.006,silver)
    pipe(bar,[[sign*.233,1.01,-.515],[sign*.2,.988,-.677],[-sign*.13,.92,-.692],[-sign*.05,.63,-.423]],.0042,black,22)
    pipe(bar,[[sign*.204,1.01,-.51],[sign*.186,.932,-.603],[-sign*.096,.87,-.578],[-sign*.05,.63,-.379]],.0032,carbon,22)
    bar.cyl([sign*.032,1.006,-.505],.024,.024,.017,detail,12,[0,0,PI/2])
    bar.cyl([sign*.062,1.009,-.499],.019,.019,.006,mustard,12,[0,0,PI/2])
  }
  bar.cyl([0,.986,-.411],.034,.034,.023,carbon,16)
  bar.cyl([0,.999,-.411],.014,.014,.006,silver,12)
  bar.box([0,1.039,-.55],[.087,.026,.131],black,[.273,0,0])
  bar.box([0,1.054,-.545],[.075,.005,.116],0x152b32,[.273,0,0])
  attach(parent,bar.build(),shell)
}
function ends(parent,side,powder,guide,road){
  if(road)return {foot:attach(parent,raceShoe(side,guide),shell),hand:group(parent)}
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
  const glove=new Model()
  glove.ball([0,.033,.01],[.055,.039,.061],black)
  glove.ball([0,.049,.006],[.049,.025,.051],0x25323f)
  glove.ball([0,.042,.051],[.044,.039,.037],rubber)
  glove.box([side*.006,.071,.003],[.042,.007,.026],black,[0,.18*side,0])
  for(let j=0;j<3;j++){
    glove.box([side*(.011*j-.008),.075,.002],[.006,.005,.019-j*.002],j===2?accent:white,[0,.27*side,0])
  }
  for(let j=0;j<4;j++){
    const x=side*(j-1.5)*.022
    glove.ball([x,.025,-.029],[.0124,.032,.023],black,[.17,0,0])
    glove.ball([x,.045,-.031],[.01,.013,.015],0x37404d)
    glove.ball([x,-.007,-.016],[.012,.014,.026],carbon)
    glove.box([x,.032,-.046],[.013,.004,.004],j?0x4d5863:accent,[.2,0,0])
  }
  glove.ball([-side*.043,.012,.015],[.019,.036,.02],carbon,[.5,0,-side*.43])
  glove.ball([-side*.04,-.009,-.006],[.017,.016,.024],black)
  for(const s of [-1,1])glove.ball([.033*s,.051,.032],[.011,.014,.023],0x3c4651,[.18,s*.17,0])
  glove.box([0,.069,.051],[.063,.006,.017],carbon,[-.1,0,.025])
  glove.box([.022*side,.072,.051],[.016,.006,.012],accent)
  const hand=attach(parent,glove.build(),cloth)
  hand.position.set((powder?.422:.316)*side,1.03,-.48)
  if(powder){hand.scale.setScalar(1.19);foot.scale.setScalar(1.11)}
  return {foot,hand}
}
function outfit(root,guide,powder,road=false){
  const jersey=road?(guide?0xf2f0e4:0x273c4c):powder?(guide?0x889b99:0x59768a):guide?0x0db3bd:0xf84923
  const panel=road?(guide?0xabb9bf:0x314b65):powder?(guide?0x576b70:0x334c60):guide?0x0d7584:0xb42615
  const stripe=powder?0xc5d2d3:white
  const kit=group(root),torso=group(kit),head=helmet(kit,powder,guide)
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
    [.498,.172,.104,panel],[.528,.117,.091,jersey],[.541,.096,.084,black],
    [.585,.079,.073,carbon],[.671,.076,.071,carbon]
  ]
  const cut=road?shirt.map(([y,w,d,c])=>[y,w*.969,d*.955,y>.106&&y<.489?0xffffff:c]):shirt
  attach(torso,lathe(cut,road?52:36,powder?.0095:road?.0032:.005,true),road?jerseyCloth(guide):cloth)
  const trim=new Model(),zipper=shirt.filter(r=>r[0]>.117&&r[0]<.549).map(([y,,d])=>[0,y,-d-.003])
  pipe(trim,zipper,.0062,black,24)
  trim.box([0,.478,powder?-.166:-.114],[.013,.038,.009],silver,[.394,0,0])
  trim.box([.051,.416,powder?-.171:-.127],[.047,.011,.008],stripe,[.156,-.23,0])
  if(road)pockets(trim,guide)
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
  const pack=harness(torso,powder,guide)
  const wide=powder?1.39:1,fold=powder?.0064:.0036
  const sleeve=(rings)=>lathe(rings.map(([y,w,d,c])=>[y,w*wide,d*wide,c]),24,fold)
  const skin=0xc78a68,shadow=0x985f45
  const upperArm=road?lathe([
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
  const lowerArm=road?lathe([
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
  const thighShape=road?lathe([
    [-.145,.036,.067,pants,.003],[-.089,.079,.094,bib,.009],
    [.004,.094,.101,bib,.011],[.136,.098,.107,bib,.013],
    [.284,.095,.096,bib,.006],[.37,.086,.091,bib],
    [.465,.083,.088,bib,-.002],[.523,.079,.083,bib,-.003],
    [.671,.073,.078,0x2d323b,-.003],[.689,.074,.079,bib,-.002],
    [.695,.074,.078,detail],[.707,.073,.078,bib],[.749,.071,.076,0x1d242b],
    [.75,.069,.074,shadow],[.782,.069,.074,skin],[.833,.063,.068,skin],
    [.891,.054,.063,skin],[.96,.049,.058,skin],[1.025,.046,.058,skin],[1.07,.036,.041,shadow]
  ],28,.0016):lathe([
    [-.08,.055,.062,black],[0,.096,.099,carbon],[.23,.097,.10,carbon],[.53,.085,.084,pants],
    [.71,.072,.076,pants],[.76,.074,.076,detail],[.78,.073,.074,black],[.86,.064,.069,road?skin:black],
    [.96,.058,.064,road?skin:carbon],[1.07,.042,.048,road?shadow:carbon]
  ],22,powder?.006:.003)
  const sock=powder?carbon:white
  const calfShape=road?lathe([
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
  ],22,powder?.006:.0016)
  if(powder){thighShape.scale(1.19,1,1.17);calfShape.scale(1.33,1,1.27)}
  const limbs=[-1,1].map(side=>{
    const crank=new Model()
    crank.line([side*.091,0,0],[side*.11,0,.17],.014,.016,black)
    const link=attach(kit,crank.build());link.position.set(0,.321,.094)
    const [thigh,calf,upper,forearm]=[thighShape,calfShape,upperArm,lowerArm].map(geometry=>attach(kit,geometry,cloth))
    const {foot,hand}=ends(kit,side,powder,guide,road)
    if(road)forearm.material=bareArm()
    return {side,thigh,calf,upper,forearm,link,foot,hand}
  })
  const hidden=[torso,head,...limbs.flatMap(l=>[l.upper,l.thigh,l.calf,l.foot])]
  const solids=[]
  for(const item of hidden)item.traverse(mesh=>{if(mesh.isMesh)solids.push([mesh,mesh.material])})
  let pov=false
  function eyes(first){
    if(first===pov)return
    pov=first
    for(const [mesh,material] of solids)mesh.material=first?shadowOnly:material
  }
  return {kit,torso,head,pack,limbs,powder,racing:road,eyes}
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
    this.mtb=group(root)
    this.road=new Cockpit(root,guide,light)
    frame(this.mtb,guide?0x17202d:0x153748)
    if(!guide)this.display=computer(this.mtb,light)
    this.wheels=[wheel(this.mtb,false),wheel(this.mtb,true)]
    this.board=foil(root,guide)
    this.sails=[sail(root,-1,guide),sail(root,1,guide)]
    this.summer=outfit(root,guide,false)
    Object.assign(this,this.summer)
  }
  dress(powder,road){
    if(this.powder===powder&&this.racing===road)return
    if(road&&!this.roadKit)this.roadKit=outfit(this.root,this.guide,false,true)
    if(powder&&!this.winter){
      this.winter=outfit(this.root,this.guide,true)
      this.snow=snowGear(this.mtb,this.wheels[0])
    }
    this.kit.visible=false
    Object.assign(this,road?this.roadKit:powder?this.winter:this.summer)
    this.kit.visible=true
    if(this.snow)this.snow.body.visible=this.snow.tyre.visible=powder
    this.wheels[1].visible=!powder
  }
  pose(r,state,time,base,first=false){
    const {lane,crank,wheel,lean=0,flying=0,flyV=0,boost=0}=state
    r=onWater(r,time,lane,state)
    const powder=!!r.powder
    this.dress(powder,!!r.alpine&&!r.snow)
    const w=r.surf||0,a=r.air||0,root=this.root
    const bob=.004*w*sin(time*3.7)+.13*a*sin(time*1.8)
    this.height=r.y+r.bank*lane+flying+bob+.26*a
    root.position.set(r.x+lane*(r.dn??1),this.height,r.alpine?r.z+lane*r.dx:base-r.s)
    const steerAngle=r.alpine?clamp(Math.atan2(state.steer||0,Math.max(3,state.speed)),-.155,.155):0
    root.rotation.set(r.pitch+flyV*.022+(.017*w+.033*a)*sin(time*3),r.yaw-steerAngle,r.bank+lean+.043*w*sin(time*2.5),'YXZ')
    this.mtb.visible=!r.alpine
    this.road.update(state,r,first,time)
    if(first&&!r.alpine)this.display?.(r,state,time)
    this.pack.visible=!r.alpine
    this.wheels.forEach(wheelMesh=>{
      wheelMesh.rotation.x=-wheel
      wheelMesh.scale.setScalar(1-w*.51)
    })
    if(powder)this.snow.ski.rotation.set(.085*smooth(.01,.8,flying),-.141*lean,.28*lean)
    this.board.scale.setScalar(w);this.board.visible=w>.001
    this.sails.forEach((m,i)=>{
      const side=2*i-1
      m.visible=a>.001
      if(!m.visible)return
      const open=smooth(0,.88,a)
      m.scale.set(a,.62*a+.38*open,.73*a+.27*open)
      m.rotation.set(.026*sin(1.81*time)-side*.19*lean,
        side*(open-1)*.872,side*(.023*sin(time*2.72)+.012*sin(time*4.21+1.37)+clamp(-flyV,-3,3)*.011)-.19*lean,'YXZ')
    })
    const turning=Math.tanh(lean*1.95)
    const effort=(state.watts??state.power??0)/Math.max(65,state.reference??165)
    const drive=r.alpine?smooth(.1,1.98,effort)*(1-.77*Math.abs(turning))*(1-this.road.pressure):0
    // In the drops, lift and rock the pelvis under load. Shoulders and
    // head follow the outside knee rather than the steerer tube.
    const breath=r.alpine?.0057*sin(time*2.6+.21*sin(time*1.22)):0
    const tuck=smooth(0,3,boost)+.28*a+(r.alpine?.31+.62*smooth(6,19,state.speed):0)
    const carve=powder?clamp(1.92*lean+1.27*r.bank-.26*sin((r.s??state.s??0)*.084),-.89,.89)*smooth(1,9,state.speed):0
    const corner=r.alpine?-Math.tanh(lean*2.6):0
    const dt=state.splash?state.time-state.splash.time:1.5
    const absorb=w*smooth(.0,.067,dt)*(1-smooth(.076,.418,dt))
    const pump=w*clamp((r.bank+.15)*.8+.17*(state.steer||0),0,1)
    const spring=powder?.061-.058*abs(carve)-.081*(state.landing||0)+.043*smooth(0,.48,flying):-.125*absorb-.065*pump+.058*w*smooth(.0,.67,flying)
    const hip=V((.016+.021*drive)*sin(crank)+.081*carve+.048*corner,1.024+(.009+.011*drive)*cos(2*crank)+.039*tuck+spring-.032*abs(corner)+.035*drive+breath,
      .205-.05*tuck+.051*abs(carve))
    this.torso.position.copy(hip)
    const tilt=-.86-.163*tuck-.074*pump+.121*absorb-(r.alpine?.187*smooth(4,14,state.speed):0)+(.018+.017*drive)*cos(crank*2)+.071*drive+breath*2.5+(powder?.168-.096*abs(carve):0)
    this.torso.rotation.set(tilt,(.038+.051*drive)*sin(crank)+.214*carve-.071*corner,(.032+.071*drive)*sin(crank)-lean*.126-.21*carve+.09*corner,'XZY')
    this.head.position.copy(hip).add(V(0,powder?.692:.675,-.085).applyQuaternion(this.torso.quaternion))
    this.head.rotation.set(-.125-.083*tuck+.092*pump,lean*.43-.166*pump+.22*carve-.11*corner+.032*drive*sin(time*2.4),.064*sin(crank)-lean*.22-.235*carve)
    this.eyes(first)
    this.grounded=!powder&&w<.028&&a<.024&&flying<.038
    for(const {side,thigh,calf,upper,forearm,link,foot,hand} of this.limbs){
      const t=crank+(side>0?PI:0)
      link.rotation.x=-t
      const ankle=V(side*.116,.397+.17*sin(t),.163+.17*cos(t))
      foot.position.copy(ankle);foot.rotation.x=.11*cos(t)-.063
      const socket=hip.clone().add(V(.088*side,0,0))
      const knee=joint(socket,ankle,.436,.443,V(side*.12+carve*.172+.099*corner+.152*Math.max(0,side*corner)*corner,0,-1))
      bone(thigh,socket,knee);bone(calf,knee,ankle)
      const shoulder=hip.clone().add(V((powder?.201:.18)*side,.442,0).applyQuaternion(this.torso.quaternion))
      hand.visible=!r.alpine
      const wrist=r.alpine?gripCentre(r.snow,side):V(side*(powder?.422:.316),1.069,-.436)
      // The lead rider counters a deep carve with the outside arm.
      // The inner wrist remains on the handlebar through the whole turn.
      if(this.guide&&powder){
        const balance=smooth(.21,.71,side*carve)
        const reach=shoulder.clone().add(V(side*.543,-.157+.123*abs(carve),-.149))
        wrist.lerp(reach,balance)
        hand.position.copy(wrist).add(V(side*.035*balance,-.039,-.044))
        hand.rotation.set(-.32*balance,-side*1.03*balance,side*.33*balance,'YXZ')
      }
      const elbow=joint(shoulder,wrist,.323,.293,powder?V(side*1.32,-.37,.84):r.alpine?V(side*.106,-.83,.733):V(side*.495,-.66,.57))
      bone(upper,shoulder,elbow)
      // With the upper arm hidden in a helmet camera the forearm should
      // continue beyond the frame even when looking up into a steep climb.
      const sleeve=!first?elbow:r.alpine?
        V(side*(r.snow?.491:.509)-.044*lean,(r.snow?1.013:1.156)+.026*sin(crank+side)+side*.118*lean,r.snow?-.137:-.322):
        V(side*(powder?.648:.564)+.031*lean,.96+.008*sin(crank+side),.083)
      bone(forearm,sleeve,wrist)
    }
    return root
  }
}

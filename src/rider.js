import * as T from 'three'
import {Model,V,paint} from './models.js'
import {PI,TAU,mix,clamp,sin,cos,smooth,abs} from './route.js'

const black=0x141b26,carbon=0x202934,rubber=0x19191d,white=0xf5ead2,silver=0x99a2ab
const detail=0x394453,vermillion=0xfe421a,mustard=0xffbb4c
const group=parent=>{const obj=new T.Group();parent.add(obj);return obj}
const material=(opt={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:.69,...opt})
const frameMat=material({roughness:.33,metalness:.32}),tyreMat=material({roughness:.63,metalness:.19})
const cloth=material(),shell=material({roughness:.22,metalness:.11})
const glass=material({roughness:.1,metalness:.3})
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
// A sectioned silhouette in the local y axis. The ring shape, fabric
// colour and folds vary along a limb, with no per-frame vertex allocations.
function lathe(rings,n=18,wrinkle=0){
  const pos=[],ix=[],uv=[],rgb=[]
  rings.forEach(([y,w,d,col,bend=0],i)=>{
    const color=paint(col)
    for(let j=0;j<=n;j++){
      const a=TAU*j/n
      const wrinkles=wrinkle*(.59+.41*cos(3*a+i*1.21))*sin(i*2.43+sin(2*a)*1.25)
      const shade=(1-.24*abs(wrinkles)*65)*(.94-.08*cos(a)*cos(a))
      pos.push((w+wrinkles)*sin(a),y,bend+(d+wrinkles)*cos(a))
      rgb.push(color.r*shade,color.g*shade,color.b*shade)
      uv.push(j/n,i/(rings.length-1))
      if(i<rings.length-1&&j<n){
        const k=(n+1)*i+j
        ix.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)
      }
    }
  })
  const g=new T.BufferGeometry()
  g.setIndex(ix)
  for(const [name,b,k] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(b,k))
  g.computeVertexNormals()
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
function helmet(parent){
  const m=new Model()
  m.ball([0,.01,-.01],[.105,.127,.119],0x273038)
  m.ball([0,-.034,-.039],[.094,.087,.103],0xb77046)
  m.ball([0,.045,.002],[.128,.122,.16],black)
  m.ball([0,.054,.005],[.124,.128,.161],0xe4e2d7)
  m.ball([0,.061,-.135],[.125,.018,.094],black,[.09,0,0])
  m.ball([0,.066,-.14],[.123,.012,.095],0xf3e8d4,[.09,0,0])
  m.ball([0,.005,-.081],[.121,.052,.067],0x142b37)
  m.ball([0,.012,-.086],[.119,.042,.069],0x258181)
  m.box([0,.019,.132],[.131,.037,.036],0x1a2733,[.2,0,0])
  m.box([0,.024,.153],[.062,.017,.007],0xff4628)
  for(let side of [-1,1]){
    for(let i=0;i<3;i++){
      const x=side*(.024+i*.036)
      const y=.176-i*.018,z=.064
      m.ball([x,y-.01,z],[.014,.011,.076],black,[.45,-side*.052,0])
      m.ball([x,.09-i*.014,.135-.018*i],[.012,.04,.017],detail,[.44,0,-side*.23])
    }
    m.line([side*.112,.028,-.043],[side*.111,-.032,.079],.011,.013,black)
  }
  return attach(parent,m.build(),glass)
}
function ends(parent,side,jersey){
  const shoe=new Model()
  shoe.ball([0,-.021,-.047],[.057,.047,.142],0x262d37)
  shoe.ball([0,-.05,-.046],[.06,.02,.144],0xdedccf)
  shoe.ball([0,.001,.032],[.055,.046,.063],black)
  shoe.box([0,-.076,-.069],[.123,.021,.102],0x232c32)
  for(let i=0;i<3;i++)shoe.box([0,.022-.004*i,-.047-i*.032],[.097,.013,.015],0x626970,[.11,0,.045])
  shoe.box([0,-.014,.09],[.051,.014,.011],0xf19c36)
  const foot=attach(parent,shoe.build(),cloth)
  const glove=new Model()
  glove.ball([0,.031,.008],[.053,.036,.058],black)
  glove.ball([0,.046,.006],[.045,.024,.048],detail)
  glove.box([side*.008,.068,.004],[.045,.004,.022],white,[0,.18,0])
  glove.box([0,.070,.004],[.014,.004,.025],0xef4521,[0,.18,0])
  for(let j=0;j<4;j++){
    const x=side*(j-1.5)*.022
    glove.ball([x,.013,-.027],[.0124,.029,.02],black,[.14,0,0])
    glove.ball([x,-.007,-.015],[.012,.013,.024],carbon)
  }
  glove.ball([-side*.043,.008,.017],[.019,.036,.018],carbon,[.5,0,-side*.43])
  const hand=attach(parent,glove.build(),cloth)
  hand.position.set(.316*side,1.03,-.48)
  return foot
}
function outfit(root,jersey){
  const torso=group(root)
  const suit=lathe([
    [-.06,.096,.082,black],[.013,.162,.111,black],[.092,.161,.12,carbon],
    [.116,.172,.13,carbon],[.123,.176,.131,jersey],[.16,.17,.121,jersey],[.204,.16,.117,jersey],
    [.226,.159,.118,jersey],[.248,.16,.116,jersey],[.32,.182,.131,jersey],
    [.38,.197,.134,jersey],[.43,.202,.124,jersey],[.465,.206,.105,jersey],
    [.498,.179,.099,jersey],[.528,.115,.087,jersey],
    [.541,.092,.083,black],[.584,.074,.064,detail],[.671,.076,.072,0x955335]
  ],30,.004)
  attach(torso,suit,cloth)
  const bag=new Model()
  bag.ball([0,.346,.126],[.117,.176,.055],black,[-.02,0,0])
  bag.ball([0,.34,.142],[.108,.155,.046],0x27313a)
  bag.box([0,.322,.187],[.039,.073,.011],carbon)
  for(let i=0;i<3;i++)bag.box([0,.302+.017*i,.195],[.038-.008*i,.006,.004],i===0?mustard:white,[0,0,.18])
  for(let side of [-1,1]){
    pipe(bag,[[side*.065,.45,.154],[side*.123,.503,.087],[side*.131,.492,-.058],[side*.104,.342,-.125],[side*.144,.204,-.07]],.024,black)
    pipe(bag,[[side*.088,.275,.147],[side*.157,.27,.075],[side*.16,.282,-.04]],.011,detail)
  }
  attach(torso,bag.build(),cloth)
  const head=helmet(root)
  return {torso,head}
}

function foil(root){
  const board=new Model()
  board.ball([0,.039,-.053],[.297,.082,1.09],0x06bbc9)
  board.ball([0,.056,-.021],[.264,.07,1.04],white)
  board.ball([0,.094,-.018],[.145,.04,.89],0x235b67)
  board.box([0,-.13,.27],[.061,.43,.19],black)
  board.ball([0,-.294,.241],[.65,.046,.17],detail)
  for(const side of [-1,1]){
    board.line([side*.106,.32,.5],[side*.181,.08,.42],.015,.018,black)
    board.line([side*.09,.32,-.545],[side*.181,.08,-.536],.015,.018,black)
  }
  return attach(root,board.build())
}
function sail(root,side){
  const bearing=group(root)
  bearing.position.set(side*.102,.541,.09)
  const sail=new Model()
  const verts=[0,0,-.31, .63,.18,-.15, 1.46,.135,.28, 2.05,.195,.78, 1.21,.08,.697, .66,.068,.59, 0,0,.66]
  const faces=[0,1,6,1,5,6,1,2,5,2,4,5,2,3,4]
  for(let i=0;i<faces.length;i+=3){
    const vs=[]
    for(const id of faces.slice(i,i+3))vs.push(verts[id*3]*side,verts[id*3+1],verts[id*3+2])
    const tri=new T.BufferGeometry()
    tri.setAttribute('position',new T.Float32BufferAttribute(vs,3))
    tri.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1],2))
    tri.computeVertexNormals()
    sail.put(tri,i>8?0xf65729:0xffe6b5,[0,0,0])
  }
  for(let i=0;i<verts.length;i+=3){
    const k=(i+3)%verts.length
    sail.line([side*verts[i],verts[i+1],verts[i+2]],[side*verts[k],verts[k+1],verts[k+2]],.018,.015,black)
  }
  for(let i of [1,2,3,4])sail.line([0,.013,-.03],[side*verts[3*i],verts[3*i+1],verts[3*i+2]],.014,.0055,0xa66c32)
  attach(bearing,sail.build(),material({side:T.DoubleSide,roughness:.46}))
  return bearing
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
function arm(jersey){
  return [lathe([
    [-.1,.022,.021,jersey],[.01,.071,.072,jersey],[.13,.082,.087,jersey],[.31,.078,.072,jersey],
    [.48,.063,.065,jersey],[.57,.065,.066,jersey],[.67,.061,.063,jersey],
    [.79,.056,.055,jersey],[.88,.058,.057,jersey],[1,.052,.052,jersey],[1.09,.032,.037,jersey]
  ],18,.0025),lathe([
    [-.078,.021,.026,jersey],[0,.057,.058,jersey],[.18,.065,.06,jersey],
    [.27,.06,.061,jersey],[.38,.052,.055,jersey],[.44,.051,.052,white],[.471,.051,.054,white],
    [.49,.054,.053,carbon],[.54,.052,.052,carbon],[.56,.051,.052,jersey],
    [.68,.05,.048,jersey],[.73,.052,.049,jersey],[.86,.045,.046,jersey],
    [.89,.045,.046,black],[1,.037,.037,black],[1.04,.02,.024,black]
  ],18,.002)]
}
const legShape=[
  lathe([[-.08,.055,.062,black],[0,.096,.099,carbon],[.23,.097,.10,carbon],[.53,.085,.084,black],
    [.71,.072,.076,black],[.76,.074,.076,detail],[.78,.073,.074,black],[.86,.064,.069,black],
    [.96,.057,.063,carbon],[1.07,.042,.048,carbon]],18,.0023),
  lathe([[-.07,.042,.047,carbon],[.03,.057,.06,carbon],[.19,.066,.071,black],
    [.39,.06,.065,black],[.55,.046,.052,black],[.57,.044,.048,white],[.68,.041,.046,white],
    [.71,.041,.045,black],[.76,.038,.041,white],[.99,.033,.033,white],[1.08,.022,.025,black]],18,.001)
]
export class Cyclist {
  constructor(scene,guide=false){
    const root=this.root=group(scene)
    const jersey=guide?0x0fb6bf:vermillion
    frame(root,guide?0x17202d:0x153748)
    this.wheels=[wheel(root,false),wheel(root,true)]
    this.board=foil(root)
    this.sails=[sail(root,-1),sail(root,1)]
    Object.assign(this,outfit(root,jersey))
    const sleeves=arm(jersey)
    this.limbs=[-1,1].map(side=>{
      const crank=new Model()
      crank.line([side*.091,0,0],[side*.11,0,.17],.014,.016,black)
      const link=attach(root,crank.build());link.position.set(0,.321,.094)
      const [thigh,calf,upper,forearm]=[...legShape,...sleeves].map(geometry=>attach(root,geometry,cloth))
      const foot=ends(root,side,jersey)
      return {side,thigh,calf,upper,forearm,link,foot}
    })
  }
  pose(r,state,time,base,first=false){
    const {lane,crank,wheel,lean=0,flying=0,flyV=0,boost=0}=state
    const w=r.surf,a=r.air,root=this.root
    const bob=w*(sin(time*3.2+r.s*.063)*.08+.035*sin(6*time))+.13*a*sin(time*1.8)
    this.height=r.y+r.bank*lane+flying+bob+.26*a
    root.position.set(r.x+lane*(r.dn??1),this.height,r.alpine?r.z+lane*r.dx:base-r.s)
    root.rotation.set(r.pitch+flyV*.022+(.045*w+.033*a)*sin(time*3),r.yaw,r.bank+lean+.11*w*sin(time*2.5),'YXZ')
    this.wheels.forEach((wheelMesh,i)=>{
      wheelMesh.rotation.x=-wheel
      wheelMesh.scale.setScalar(1-w*.51)
      wheelMesh.position.y=.358+.074*w
    })
    this.board.scale.set(w,w,w);this.board.visible=w>.001
    this.sails.forEach((m,i)=>{
      m.scale.set(a,a,a);m.visible=a>.001
      m.rotation.z=(i*2-1)*(.065*sin(time*2.5)+lean*.11)
    })
    const tuck=smooth(0,3,boost)+.28*a+(r.alpine?.31+.62*smooth(6,19,state.speed):0)
    const hip=V(.016*sin(crank),1.024+.009*cos(2*crank)+.047*tuck,.205-.05*tuck)
    this.torso.position.copy(hip)
    const tilt=-.86-.163*tuck+.018*cos(crank*2)
    this.torso.rotation.set(tilt,.038*sin(crank),.032*sin(crank)-lean*.13,'XZY')
    this.head.position.copy(hip).add(V(0,.675,-.085).applyQuaternion(this.torso.quaternion))
    this.head.rotation.set(-.125-.083*tuck,lean*.43,.064*sin(crank)-lean*.22)
    this.torso.visible=this.head.visible=!first
    for(const {side,thigh,calf,upper,forearm,link,foot} of this.limbs){
      const t=crank+(side>0?PI:0)
      link.rotation.x=-t
      const ankle=V(side*.116,.397+.17*sin(t),.163+.17*cos(t))
      foot.position.copy(ankle);foot.rotation.x=.11*cos(t)-.063
      const socket=hip.clone().add(V(.088*side,0,0))
      const knee=joint(socket,ankle,.436,.443,V(side*.12,0,-1))
      bone(thigh,socket,knee);bone(calf,knee,ankle)
      const shoulder=hip.clone().add(V(.18*side,.442,0).applyQuaternion(this.torso.quaternion))
      const wrist=V(side*.316,1.063,-.444)
      const elbow=joint(shoulder,wrist,.317,.282,V(side*.84,-.66,.57))
      bone(upper,shoulder,elbow);bone(forearm,elbow,wrist)
      upper.visible=thigh.visible=calf.visible=foot.visible=!first
    }
    return root
  }
}

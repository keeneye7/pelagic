import * as T from 'three'
import {Model,V} from './models.js'
import {paints} from './fit.js'
import {TAU,PI,cos,sin} from './route.js'

const matte=0x14191e,carbon=0x252b35,alloy=0x979fa4,brake=0xbfc6c6
const kit=new T.MeshStandardMaterial({roughness:.49,metalness:.22,vertexColors:true})
const gloss=new T.MeshStandardMaterial({roughness:.26,metalness:.36,vertexColors:true})
const rot=[0,0,PI/2]
function mount(parent,m,material=kit){
  const o=new T.Mesh(m.build(),material)
  o.castShadow=o.receiveShadow=true;parent.add(o)
  return o
}
export function retireFrame(frame){
  frame.removeFromParent()
  frame.traverse(o=>{if(o.isMesh)o.geometry.dispose()})
}

// Keep the seat tube, extension and saddle distinct. The rails travel with
// the seat while the bottom of the post stays inside the seat tube.
export function saddle(parent,road){
  const m=new Model(),post=new Model()
  const anchor=V(0,.734,road?.175:.164),top=V()
  const origin=V(0,road?.895:.891,road?.207:.21)
  post.cyl([0,.5,0],.014,.016,1,matte,18)
  const extension=mount(parent,post)
  m.cyl([0,0,0],.019,.019,.064,carbon,12,rot)
  for(const s of [-1,1]){
    m.line([.02*s,0,0],[.016*s,.037,-.093],.0045,.0045,alloy)
    m.line([.02*s,0,0],[.041*s,.037,.072],.0045,.0045,alloy)
    m.ball([s*.033,.051,.044],[.048,.018,.087],matte,[-.039,s*.11,0])
    m.ball([s*.033,.039,.04],[.046,.009,.084],carbon)
  }
  m.ball([0,.05,-.041],[.037,.016,.101],matte)
  m.box([0,.006,.037],[.041,.028,.028],matte)
  m.box([0,.006,.052],[.034,.014,.004],0xff3c18)
  const seat=mount(parent,m)
  const up=V(0,1,0)
  return ({lift,setback})=>{
    top.copy(origin);top.y+=lift;top.z+=setback
    seat.position.copy(top)
    extension.position.copy(anchor)
    top.sub(anchor)
    extension.scale.y=top.length()
    extension.quaternion.setFromUnitVectors(up,top.normalize())
  }
}

function hoop(m,r,b,c,x=0){
  m.put(new T.TorusGeometry(r,b,9,84),c,[x,0,0],[0,PI/2,0])
}
function wheel(parent,front,model,accent){
  const aero=model==='aero',gravel=model==='gravel'
  const m=new Model(),radius=gravel?.0235:.0155
  const outside=.356-2*radius+.001,inside=outside-(aero?(front?.06:.078):gravel?.033:.025)
  const width=gravel?.018:.015
  hoop(m,.356-radius,radius,0x202223)
  m.cyl([0,0,0],.018,.018,.131,matte,12,rot)
  const section=[[inside,.005],[outside-.009,width],[outside,width],
    [outside,-width],[outside-.009,-width],[inside,-.005],[inside,.005]]
  m.put(new T.LatheGeometry(section.map(([r,x])=>new T.Vector2(r,x)),84),matte,[0,0,0],rot)
  const spokes=gravel?14:aero?9:12
  for(const s of [-1,1]){
    const band=(r,w,c,x,a=0,len=TAU)=>m.put(new T.RingGeometry(r,r+w,Math.max(3,Math.ceil(len*15)),1,a,len),c,[s*x,0,0],[0,s*PI/2,0])
    if(gravel){
      band(outside-.002,.027,0xb58b59,radius+.0003)
      band(outside+.022,.004,0xdcb785,radius+.0006)
    }else hoop(m,.335,.0041,aero?0x696661:0x997551,s*.013)
    band(outside-.005,.0019,0x616773,width+.0002)
    m.cyl([s*.042,0,0],.031,.031,.008,matte,12,rot)
    for(let i=0;i<spokes;i++){
      const a=TAU*(i+s*.24)/spokes,r=inside+.004
      m.line([s*.039,.029*sin(a+s*.7),.029*cos(a+s*.7)],[0,r*sin(a),r*cos(a)],aero?.0023:.0014,.00138,0x48545e,4)
    }
    for(let j=0;j<3;j++){
      const a=(j+.015)*TAU/3
      band(outside-.015,.006,accent,width+.0001,a,.18)
      for(let k=0;k<3;k++)band(outside-.012,.004,0xc3c5c4,width+.0003,a+.2+.029*k,.017)
      if(aero){
        band(inside+.015,.018,0x353d48,width+.0001,a+.45,1.04)
        band(inside+.015,.018,0x515861,width+.0001,a+.34,.08)
      }
    }
  }
  hoop(m,.075,.006,brake,-.054)
  for(let i=0;i<6;i++){
    const a=i*TAU/6
    m.line([-.054,0,0],[-.054,.074*sin(a),.074*cos(a)],.006,.004,alloy)
  }
  if(!front)for(let i=0;i<10;i++)m.cyl([.036+.004*i,0,0],.092-.008*i,.092-.008*i,.0024,i%2?0x33373d:alloy,26,rot)
  const o=mount(parent,m)
  o.position.set(0,.355,front?-.557:.538)
  return o
}

// A tapered tube's deep axis lies in the plane of the frame. The three
// constructions have different stay junctions, forks, tyre widths and rims.
function tube(m,from,to,a,b,c,depth=1){
  const p=V(...from),q=V(...to),v=q.clone().sub(p)
  const shape=new T.CylinderGeometry(b,a,v.length(),20).scale(1,1,depth)
  shape.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()))
  m.put(shape,c,p.lerp(q,.5).toArray())
}
let lettering
function badge(parent,from,to,deep,thin,ink){
  // Wrap the wordmark around both faces of the down tube. UVs follow
  // the taper so the print stays on the surface at grazing angles.
  if(!lettering){
    const canvas=document.createElement('canvas')
    canvas.width=1024;canvas.height=144
    const c=canvas.getContext('2d')
    c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle'
    c.font='italic 900 134px Arial';c.letterSpacing='10px'
    c.fillText('PELAGIC',512,77,989)
    const map=new T.CanvasTexture(canvas);map.anisotropy=8
    lettering=new T.MeshStandardMaterial({vertexColors:true,map,alphaTest:.36,roughness:.4,polygonOffset:true,polygonOffsetFactor:-1})
  }
  const model=new Model(),a=V(...from),b=V(...to)
  const axis=b.clone().sub(a).normalize(),up=V(1,0,0).cross(axis)
  const p=V()
  for(const side of [-1,1]){
    const g=new T.PlaneGeometry(1,1,8,10)
    const {position,uv}=g.attributes
    for(let i=0;i<position.count;i++){
      const t=.597+(uv.getX(i)-.5)*side*.574
      const angle=(uv.getY(i)-.5)*(thin?1.34:1.041)
      const r=(thin?.024+.006*t:.03)+.00034
      p.copy(a).lerp(b,t).addScaledVector(up,Math.sin(angle)*r*deep)
      position.setXYZ(i,side*Math.cos(angle)*r,p.y,p.z)
    }
    g.computeVertexNormals()
    model.put(g,ink,[0,0,0])
  }
  mount(parent,model,lettering)
}

function drivetrain(m){
  const bb=[0,.321,.094]
  m.cyl(bb,.041,.041,.121,carbon,18,rot)
  m.put(new T.TorusGeometry(.096,.005,9,56),carbon,[.069,.321,.094],[0,PI/2,0])
  for(const [r,w,x,c] of [[.078,.018,.069,matte],[.084,.009,.074,carbon],[.095,.003,.072,alloy]]){
    m.put(new T.RingGeometry(r,r+w,68),c,[x,.321,.094],[0,PI/2,0])
  }
  for(let k=0;k<5;k++){
    const a=k*TAU/5
    m.line([.068,.321,.094],[.068,.321+.088*sin(a),.094+.088*cos(a)],.019,.012,matte)
    m.cyl([.075,.321+.082*sin(a),.094+.082*cos(a)],.005,.005,.008,alloy,7,rot)
  }
  for(let i=0;i<50;i++){
    const a=TAU*i/50
    m.box([.069,.321+.098*sin(a),.094+.098*cos(a)],[.005,.006,.008],i%2?alloy:0x707a84,[-a,0,0])
  }
  m.cyl([.069,.321,.094],.024,.024,.034,carbon,18,rot)
  for(const s of [-1,1])m.cyl([s*.091,.321,.094],.011,.011,.007,0x78838c,8,rot)
  // Return run follows the two small pulleys below the cassette.
  const chain=[[.069,.419,.094],[.057,.422,.538],[.061,.387,.594],
    [.08,.321,.566],[.082,.256,.598],[.081,.214,.564],[.069,.222,.094]]
  for(let i=1;i<chain.length;i++)m.line(chain[i-1],chain[i],.00266,.00266,alloy)
  m.line([.074,.354,.538],[.082,.313,.567],.019,.021,matte,9)
  m.line([.082,.313,.567],[.083,.259,.582],.019,.01,carbon)
  m.line([.083,.259,.582],[.083,.228,.553],.012,.008,matte)
  for(const [y,z] of [[.313,.567],[.259,.582],[.228,.553]]){
    m.cyl([.084,y,z],.016,.016,.009,carbon,13,rot)
    m.cyl([.091,y,z],.005,.005,.007,alloy,7,rot)
  }
}

export function roadFrame(parent,guide,{bike,paint}){
  const frame=new T.Group();parent.add(frame)
  const [col,hi,ink]=guide?[0x0f1922,0x8bced5,0xdfefff]:paints[paint]
  const aero=bike==='aero',gravel=bike==='gravel'
  const m=new Model(),bb=[0,.321,.094],shoulder=[0,.752,-.431]
  const top=[0,gravel?.691:.756,gravel?.165:.18]
  const depth=aero?1.452:gravel?1.105:1.113
  for(const s of [-1,1]){
    const dropout=[s*.069,.355,.538],fork=[s*.058,.355,-.557]
    const joint=[s*.011,aero?.599:gravel?.665:.739,aero?.146:gravel?.162:.175]
    tube(m,dropout,[s*.053,.321,.094],.01,.016,carbon,depth)
    tube(m,dropout,joint,.008,.011,col,depth)
    const bend=[s*.044,gravel?.525:.607,gravel?-.513:-.479]
    tube(m,fork,bend,.012,.017,col,depth)
    tube(m,bend,[s*.026,.75,-.433],.017,.021,col,depth)
    m.cyl([s*.063,.355,-.557],.013,.013,.016,matte,7,rot)
    m.cyl([s*.071,.355,.538],.012,.012,.015,matte,7,rot)
    if(gravel)for(let i=0;i<3;i++)m.cyl([s*.062,.532+i*.044,-.51+i*.015],.005,.005,.018,alloy,8,rot)
    for(let i=0;i<3;i++){
      const y=.634+i*.019,z=-.471+i*.005
      m.line([s*.044,y,z],[s*.044,y+.008,z+.002],.018,.018,i?hi:ink,12)
    }
  }
  tube(m,bb,shoulder,aero?.03:.024,.03,col,depth)
  badge(frame,bb,shoulder,depth,!aero,ink)
  tube(m,[0,.718,-.446],[0,.94,-.375],.035,.027,col,aero?1.37:1)
  tube(m,top,[0,.875,-.399],.015,.024,col,aero?1.41:1)
  tube(m,bb,[0,.765,.18],.027,.021,col,depth)
  tube(m,[0,.742,.175],[0,.767,.181],.024,.023,carbon,aero?1.41:1)
  for(const s of [-1,1]){
    const tubePos=t=>V(...bb).lerp(V(0,.766,.18),t)
    for(const t of [.67,.71,.744]){
      const p=tubePos(t)
      m.box([s*.024,p.y,p.z],[.003,t===.67?.01:.004,.033],t===.67?ink:hi,[.08,0,0])
    }
    m.line([s*.025,.413,.079],[s*.041,.468,.089],.004,.004,carbon)
    m.line([s*.041,.468,.089],[s*.032,.522,.092],.004,.004,carbon)
    m.line([s*.032,.522,.092],[s*.021,.556,.128],.004,.004,carbon)
  }
  drivetrain(m)
  m.line([0,.406,.07],[0,.613,.121],.036,.036,0xf2f4ea,24)
  m.line([0,.613,.121],[0,.651,.131],.033,.019,matte,24)
  m.line([0,.55,.105],[0,.57,.111],.037,.037,col,24)
  m.line([0,.58,.113],[0,.585,.114],.037,.037,hi,24)
  m.line([0,.646,.13],[0,.662,.134],.012,.012,alloy,14)
  m.cyl([0,.938,-.379],.03,.03,.018,matte,16,[.285,0,0])
  m.line([0,.895,-.388],[0,.992,-.365],.021,.019,carbon,16)
  if(gravel){
    m.box([0,.757,-.095],[.088,.099,.222],carbon,[.293,0,0])
    for(const z of [-.15,-.041])m.box([0,.757-(z+.095)*.293,z],[.094,.113,.014],matte,[.293,0,0])
    m.box([0,.772,-.095],[.092,.009,.079],hi,[.293,0,0])
  }
  mount(frame,m,gloss)
  const wheels=[wheel(frame,false,bike,hi),wheel(frame,true,bike,hi)]
  return {frame,wheels}
}

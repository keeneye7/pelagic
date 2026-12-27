import * as T from 'three'
import {computer} from './barDisplay.js'
import {grip} from './barHands.js'
import {Model,V} from './models.js'
import {TAU,PI,cos,sin,damp} from './route.js'

const matte=0x121519,carbon=0x212730,alloy=0x888e95
const kit=new T.MeshStandardMaterial({roughness:.49,metalness:.17,vertexColors:true})
const gloss=new T.MeshStandardMaterial({roughness:.27,metalness:.32,vertexColors:true})
function mount(parent,m,material=kit){
  const o=new T.Mesh(m.build(),material)
  o.castShadow=o.receiveShadow=true;parent.add(o);return o
}
function curve(m,points,r,c,n=16,k=10){
  const spline=new T.CatmullRomCurve3(points.map(p=>V(...p)))
  m.put(new T.TubeGeometry(spline,n,r,k),c,[0,0,0])
}
function hoop(m,r,b,c,x=0){
  m.put(new T.TorusGeometry(r,b,9,72),c,[x,0,0],[0,PI/2,0])
}
function wheel(parent,front){
  const m=new Model()
  hoop(m,.339,.0165,0x1e2022)
  m.cyl([0,0,0],.018,.018,.131,matte,12,[0,0,PI/2])
  // Carbon rim, thin sidewalls, straight-pull spokes and a centre-lock disc.
  m.put(new T.CylinderGeometry(.322,.322,.031,72,1,true),carbon,[0,0,0],[0,0,PI/2])
  m.put(new T.CylinderGeometry(.278,.278,.017,72,1,true),matte,[0,0,0],[0,0,PI/2])
  for(const s of [-1,1]){
    hoop(m,.334,.0054,0xa07650,s*.015)
    const rim=new T.LatheGeometry([new T.Vector2(.278,.008),new T.Vector2(.29,.013),new T.Vector2(.324,.0155)],72)
    m.put(rim,matte,[0,0,0],[0,0,-s*PI/2])
    hoop(m,.317,.00174,0x45494b,s*.0157)
    m.cyl([s*.042,0,0],.031,.031,.008,matte,12,[0,0,PI/2])
    for(let i=0;i<12;i++){
      const a=TAU*(i+s*.24)/12
      m.line([s*.039,.029*sin(a+s*.7),.029*cos(a+s*.7)],[0,.281*sin(a),.281*cos(a)],.0013,.0014,0x515964,4)
    }
    for(let j=0;j<3;j++){
      const a=(j+.015)*TAU/3
      m.put(new T.RingGeometry(.297,.303,14,1,a,.136),0x898d96,[s*.0151,0,0],[0,s*PI/2,0])
    }
  }
  hoop(m,.075,.006,alloy,-.054)
  for(let i=0;i<6;i++){
    const a=i*TAU/6
    m.line([-.054,0,0],[-.054,.074*sin(a),.074*cos(a)],.006,.004,alloy)
  }
  if(!front)for(let i=0;i<9;i++)m.cyl([.036+.004*i,0,0],.092-.008*i,.092-.008*i,.0024,i%2?0x33373d:alloy,26,[0,0,PI/2])
  const o=mount(parent,m)
  o.position.set(0,.355,front?-.557:.538)
  return o
}
function bike(parent,guide){
  const m=new Model(),col=guide?0x0f1922:0xc7321a
  const bb=[0,.321,.094]
  for(const s of [-1,1]){
    const dropout=[s*.069,.355,.538],fork=[s*.058,.355,-.557]
    const seat=[s*.013,.644,.155]
    m.line(dropout,[s*.053,.321,.094],.011,.015,matte)
    curve(m,[dropout,[s*.038,.565,.262],seat],.011,carbon,8)
    curve(m,[fork,[s*.042,.588,-.482],[s*.035,.712,-.451],[0,.744,-.433]],.017,col,14)
    m.cyl([s*.063,.355,-.557],.013,.013,.016,matte,7,[0,0,PI/2])
  }
  m.line(bb,[0,.752,-.431],.028,.034,col,14)
  m.line([0,.72,-.443],[0,.945,-.374],.034,.026,carbon,14)
  m.line([0,.761,.181],[0,.86,-.403],.016,.024,col,12)
  m.line(bb,[0,.763,.182],.027,.022,col,12)
  m.line([0,.761,.18],[0,.957,.215],.016,.013,matte,12)
  m.ball([0,.944,.214],[.083,.019,.151],matte)
  m.ball([0,.932,.199],[.046,.013,.097],carbon)
  m.box([0,.898,.255],[.044,.018,.021],0xf33e26)
  m.cyl(bb,.041,.041,.121,carbon,12,[0,0,PI/2])
  m.put(new T.TorusGeometry(.098,.008,7,48),carbon,[.069,.321,.094],[0,PI/2,0])
  for(let k=0;k<5;k++)m.line([.068,.321,.094],[.068,.321+.094*sin(k*TAU/5),.094+.094*cos(k*TAU/5)],.012,.009,matte)
  m.line([.07,.423,.099],[.066,.423,.54],.004,.004,alloy)
  m.line([.07,.22,.097],[.069,.236,.569],.004,.004,alloy)
  m.line([.074,.354,.538],[.07,.236,.569],.012,.013,matte)
  m.line([0,.406,.07],[0,.613,.121],.036,.036,0xededdf,12)
  m.line([0,.613,.121],[0,.651,.131],.033,.019,matte,12)
  m.line([0,.55,.105],[0,.57,.111],.037,.037,col,12)
  m.line([0,.895,-.388],[0,.992,-.365],.021,.019,carbon,12)
  mount(parent,m,gloss)
  return [wheel(parent,false),wheel(parent,true)]
}

export class Cockpit{
  constructor(root,guide,light){
    this.body=new T.Group();root.add(this.body)
    this.wheels=bike(this.body,guide)
    this.hands=[grip(this.body,-1,light),grip(this.body,1,light)]
    this.draw=computer(this.body,guide,light)
    this.pressure=0;this.refresh=-1;this.previous=-1;this.braking=false
  }
  update(state,r,first,time){
    this.body.visible=!!r.alpine
    if(!this.body.visible){this.previous=-1;this.refresh=-1;return}
    for(const rim of this.wheels)rim.rotation.x=-state.wheel
    const dt=time-this.previous,brake=!!state.braking
    this.pressure=dt<0||dt>.5||this.previous===-1?+brake:damp(this.pressure,+brake,14,dt)
    for(const h of this.hands)h.squeeze(this.pressure,first,!r.snow)
    if(!first)this.refresh=-1
    else if(time-this.refresh>.126||dt<=0||this.braking!==brake){
      this.refresh=time;this.draw?.(state,r)
    }
    this.previous=time;this.braking=brake
  }
}

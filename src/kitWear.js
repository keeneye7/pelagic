// Lower body and outer shell for the all-weather rider. The road outfit
// keeps its own materials, including the insulated pass variant.
import * as T from 'three'
import {Model} from './models.js'
import {smooth,abs,PI} from './route.js'

const cache=[]
export function fabric(lower){
  if(cache[+lower])return cache[+lower]
  const c=document.createElement('canvas')
  c.width=1024;c.height=512
  const g=c.getContext('2d')
  g.fillStyle='#fff';g.fillRect(0,0,1024,512)
  for(const s of [-1,1]){
    g.save();g.translate(512,0);g.scale(s,1)
    // The outside reinforcement is cranked forward over the knee.
    g.beginPath();g.moveTo(193,-5);g.bezierCurveTo(171,126,204,244,169,358)
    g.lineTo(138,518);g.lineTo(361,518);g.quadraticCurveTo(292,225,332,117)
    g.lineTo(367,-5);g.closePath()
    g.fillStyle=lower?'#99afbc':'#b5c3ce';g.fill()
    g.lineWidth=4;g.strokeStyle='#455469';g.stroke()
    g.lineWidth=1.5;g.strokeStyle='#d8dadd';g.setLineDash([6,4]);g.stroke();g.setLineDash([])
    g.strokeStyle='#8695a8';g.lineWidth=3
    g.beginPath();g.moveTo(69,517);g.bezierCurveTo(47,387,112,222,74,-5);g.stroke()
    if(lower){
      g.fillStyle='#a9b8c0';g.fillRect(208,195,92,112)
      g.fillStyle='#425068';g.fillRect(205,293,97,9)
      g.fillStyle='#777c82';g.fillRect(206,262,95,23)
      for(let i=0;i<5;i++)g.fillRect(201+20*i,424,10,36)
    }else{
      g.fillStyle='#53637a'
      g.beginPath();g.moveTo(0,0);g.lineTo(381,0);g.lineTo(339,137)
      g.lineTo(213,148);g.lineTo(165,95);g.lineTo(0,113);g.fill()
      g.fillStyle='#374358';g.fillRect(0,374,512,7)
      g.fillStyle='#cec7b3';g.fillRect(0,383,512,3)
    }
    g.restore()
  }
  const map=new T.CanvasTexture(c)
  map.wrapS=T.RepeatWrapping;map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
  const mat=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.776})
  mat.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      float fuzz=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.2);
      reflectedLight.indirectSpecular+=fuzz*vec3(.039,.046,.054);
    `)
  }
  cache[+lower]=mat
  return mat
}

export function shellShape(geo,powder){
  const {position:p,color:c}=geo.attributes
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const back=smooth(.037,.104,z)
    const hip=(1-smooth(.019,.128,y))*back
    const seat=hip*(1-smooth(.005,.058,abs(x)))
    const shade=.978-.21*hip-.283*seat-.486*back*
      (1-smooth(.094,powder?.195:.163,abs(x)))*smooth(.146,.282,y)
    p.setZ(i,z-.017*seat)
    c.setXYZ(i,c.getX(i)*shade,c.getY(i)*shade,c.getZ(i)*shade)
  }
  geo.computeVertexNormals()
  return geo
}

export function trousers(lathe,powder){
  const charcoal=0x273039,dark=0x161d24,panel=0x33414e
  const thigh=lathe([
    [-.126,.057,.062,dark],[-.068,.079,.09,charcoal],[.036,.097,.104,charcoal,.006],
    [.149,.097,.109,panel,.007],[.274,.093,.102,panel,.007],[.416,.09,.091,charcoal],
    [.573,.084,.084,charcoal],[.637,.081,.087,panel],[.69,.081,.083,panel],
    [.732,.08,.079,panel],[.765,.079,.079,dark],[.813,.067,.07,dark],
    [.912,.063,.072,charcoal],[.989,.061,.069,charcoal],[1.093,.043,.046,dark]
  ],24,powder?.0051:.0029)
  const calf=lathe([
    [-.091,.034,.037,dark],[-.041,.052,.066,charcoal],[.026,.062,.07,charcoal],
    [.092,.061,.068,charcoal],[.142,.057,.066,dark],[.217,.061,.072,dark],
    [.321,.064,.073,panel],[.392,.061,.07,panel],[.517,.058,.063,charcoal],
    [.61,.052,.056,charcoal],[.641,.051,.056,0x89979d],[.661,.05,.053,charcoal],
    [.725,.048,.05,charcoal],[.789,.046,.049,panel],[.822,.047,.051,panel],
    [.853,.045,.046,dark],[.948,.044,.046,charcoal],[1.089,.023,.029,dark]
  ],22,powder?.0055:.0028)
  if(powder){thigh.scale(1.145,1,1.117);calf.scale(1.21,1,1.16)}
  return [thigh,calf]
}

export function trailShoe(side,powder,guide){
  const m=new Model(),base=0x1c232c,tread=0x34393a
  const leather=0x3a4146,peg=guide?0x208b94:0xd35424
  m.ball([0,-.026,-.044],[.056,.051,.141],leather,[.016,0,0])
  m.ball([0,-.003,.029],[.055,.063,.065],base)
  m.ball([0,-.013,-.015],[.051,.061,.079],leather,[.354,0,0])
  m.ball([0,-.052,-.047],[.062,.021,.144],0x89837a)
  m.ball([0,-.061,-.047],[.061,.015,.144],tread)
  m.ball([0,-.036,-.139],[.052,.029,.048],base)
  for(let j=0;j<5;j++)m.box([0,-.071,-.141+.048*j],[.093,.011,.024],base)
  for(const z of [-.007,-.071]){
    const y=.029+.24*z
    m.line([-.038,y,z],[.038,y,z+.01],.008,.008,base,8)
    m.cyl([.042*side,y,z],.014,.014,.009,base,12,[0,0,-side*.95])
    m.cyl([.047*side,y+.004,z],.009,.01,.005,0x7d878e,9,[0,0,-side*.95])
  }
  if(powder){
    m.ball([0,.026,.021],[.061,.073,.072],base)
    m.cyl([0,.071,.018],.063,.061,.018,leather,16)
  }
  m.box([0,-.017,.091],[.049,.013,.013],peg)
  m.line([side*.057,-.041,-.085],[side*.046,-.019,.057],.005,.004,base)
  m.cyl([side*.024,-.078,-.066],.024,.024,.063,base,7,[0,0,PI/2])
  return m.build()
}

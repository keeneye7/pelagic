import * as T from 'three'
import {Model,V} from './models.js'
import {TAU,cos,sin,mix,smooth} from './route.js'

// Longitudinal stations on the last: fore/aft, half-width, upper, sole,
// transverse offset. All three closures share the same fixed cleat centre.
const sections=[
  [-.188,.003,-.031,-.035,-.012],[-.182,.027,-.018,-.044,-.011],
  [-.164,.043,-.009,-.052,-.007],[-.137,.051,-.004,-.058,-.004],
  [-.099,.052,.006,-.061,-.001],[-.068,.049,.019,-.063,0],
  [-.035,.045,.035,-.061,.001],[.002,.042,.043,-.057,.002],
  [.042,.043,.042,-.054,.002],[.069,.036,.035,-.052,0],
  [.082,.025,.014,-.048,0],[.089,.003,-.017,-.039,0]
]
function section(z){
  const j=sections.findIndex(a=>a[0]>=z)
  const i=j<0?sections.length-1:Math.max(1,j)
  const a=sections[i-1],b=sections[i]
  const f=(z-a[0])/(b[0]-a[0])
  return a.map((v,k)=>mix(v,b[k],f))
}
function upperSide(z,t,side){
  const [,w,y,base,x]=section(z)
  const c=Math.sqrt(Math.max(0,1-t*t))
  return [x*side+t*w*(1-.077*c),mix(base,y,.41+.59*c**.76)+.00155,z]
}
function strip(builder,curve,radius,color){
  builder.put(new T.TubeGeometry(new T.CatmullRomCurve3(curve.map(p=>V(...p))),curve.length*2,radius,5,false),color,[0,0,0])
}

export function shoeGeometry(side,style,flat=false,winter=false){
  const m=new Model()
  const lace=style==='lace',strap=style==='strap'
  const dark=0x18212c,sole=0x171b21
  const leather=lace?0x283542:strap?0xb17351:0xf1f0eb
  const edge=lace?0x8fb3b4:strap?0x543a35:0xb5bec4
  const cord=lace?0xe5ede8:strap?0x2e2323:0x555f6a
  function last(soleOnly){
    const n=soleOnly?28:48,xyz=[],ix=[]
    // Turn the vamp down into a real heel opening. A dark lining at the
    // bottom remains visible when a pair is photographed off the rider.
    const rings=soleOnly?sections:[...new Set([...sections.map(s=>s[0]),
      ...Array.from({length:27},(_,k)=>-.05+k*.0047)])].sort((a,b)=>a-b).map(section)
    for(let j=0;j<rings.length;j++){
      const [z,w,y,low,x]=rings[j]
      for(let i=0;i<n;i++){
        const a=i/n*TAU,t=sin(a),c=cos(a)
        const h=soleOnly?low-.0035+c*.0064:mix(low,y,.41+(c>0?.59:.41)*Math.sign(c)*Math.abs(c)**.76)
        const width=w*(soleOnly?1.003:1-.077*Math.max(0,c))
        const u=x*side+width*t
        const opening=(u/.034)**2+((z-.012)/.051)**2
        const inside=soleOnly||c<0?0:1-smooth(.71,1.1,opening)
        xyz.push(u,mix(h,.005+.009*opening,inside),z)
        if(j===0)continue
        const k=j*n+i,l=j*n+(i+1)%n
        ix.push(k-n,k,l-n,l-n,k,l)
      }
    }
    const end=(rings.length-1)*n
    for(let i=1;i<n-1;i++)ix.push(0,i,i+1,end,end+i+1,end+i)
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(xyz.length/3*2),2))
    g.setIndex(ix);g.computeVertexNormals()
    m.put(g,soleOnly?sole:leather,[0,0,0])
  }
  last(false);last(true)
  m.ball([0,.016,.012],[.0325,.006,.048],dark)
  m.ball([0,-.063,.048],[.036,.012,.033],sole)
  if(!flat)m.box([0,-.075,-.069],[.066,.012,.059],dark)
  else{
    // The spindle stays with the platform. Place the shoe above its
    // pins and give the sole a grippy perimeter with a recessed centre.
    for(const z of [-.164,-.142,-.12,-.097,-.073,-.05,-.025,.006,.034,.058]){
      const [,w,,base,x]=section(z)
      for(const s of [-1,1]){
        m.box([x*side+s*w*.63,base-.01,z],[w*.46,.007,.013],dark,[0,s*.21,0])
      }
      m.box([x*side,base-.008,z+.003],[w*.58,.009,.012],0x323539,[0,-.22*side,0])
    }
    // Low wraparound toe guard and an insert at the back of the heel.
    for(const [begin,end] of [[-.184,-.139],[.052,.083]]){
      for(const s of [-1,1]){
        const rim=[]
        for(let j=0;j<12;j++){
          const z=mix(begin,end,j/11)
          rim.push(upperSide(z,.957*s,side))
        }
        strip(m,rim,.0043,sole)
      }
    }
    if(winter){
      m.cyl([0,.042,.012],.049,.049,.064,dark,18)
      m.cyl([0,.067,.012],.051,.049,.012,sole,18)
      m.cyl([0,.022,.01],.052,.05,.014,cord,18)
    }
  }
  for(const s of [-1,1]){
    const hem=[],sidewall=[]
    for(let i=0;i<12;i++){
      const z=-.174+.253*i/11
      const [,w,,b,x]=section(z)
      hem.push([x*side+s*w,b-.002,z])
      sidewall.push([x*side+s*w*.988,mix(-.038,-.011,smooth(-.14,.061,z)),z])
    }
    strip(m,hem,.00185,edge);strip(m,sidewall,.0011,edge)
    const welt=[]
    for(let j=0;j<=18;j++){
      const theta=Math.PI*j/18
      const z=.012+.051*cos(theta)
      const [,w,y,low,x]=section(z)
      const t=(s*.034*sin(theta)-x*side)/w
      const c=Math.sqrt(Math.max(0,1.-t*t))
      const h=mix(low,y,.41+.59*c**.76)
      welt.push([s*.034*sin(theta),h-.001,z])
    }
    strip(m,welt,.0042,cord)
  }
  const n=lace?5:2
  for(let j=0;j<n;j++){
    const z=lace?-.119+j*.019:-.097+j*.051
    if(strap){
      const path=Array.from({length:13},(_,k)=>upperSide(z,k/6-1,side))
      for(let k=1;k<path.length;k++)m.line(path[k-1],path[k],.0095,.0095,edge,9)
      const p=upperSide(z,.61*side,side)
      m.box(p,[.017,.013,.02],0xe6c8a1,[0,0,-side*.48])
    }else{
      for(const s of [-1,1]){
        const wire=[]
        for(let i=0;i<8;i++){
          const a=i/7
          const p=upperSide(z+s*(a-.5)*(lace?.017:.029),mix(lace?-.51:-.4,lace?.51:.761,a)*side,side)
          p[1]+=s*.00092
          wire.push(p)
        }
        strip(m,wire,lace?.00187:.00102,cord)
      }
      if(!lace){
        const p=upperSide(z,.713*side,side)
        m.cyl(p,.0128,.0138,.008,dark,19,[.19,0,-side*.807])
        m.cyl([p[0]+.004*side,p[1]+.0045,p[2]],.0117,.0117,.0045,leather,19,[.19,0,-side*.807])
        m.cyl([p[0]+.006*side,p[1]+.0063,p[2]],.0046,.005,.0023,edge,15,[.19,0,-side*.807])
      }
    }
  }
  for(let i=-2;i<=2;i++)for(let j=0;j<4;j++){
    const p=upperSide(-.162+.009*j+.002*Math.abs(i),.151*i,side)
    p[1]-=.00137
    m.ball(p,[.00152,.00052,.0016],edge)
  }
  m.box([0,-.009,.086],[.021,.02,.004],cord,[.212,0,0])
  const shoe=m.build()
  if(flat)shoe.translate(0,.011,0)
  return shoe
}

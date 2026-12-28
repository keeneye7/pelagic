import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {sin,cos,PI,TAU,abs,mix,rng} from './route.js'
export const V=(...v)=>new T.Vector3(...v),paint=c=>new T.Color(c)
export class Model{
  pieces=[]
  put(geo,c,pos,rot=[0,0,0]){
    const g=geo.index?geo.toNonIndexed():geo
    g.rotateX(rot[0]);g.rotateY(rot[1]);g.rotateZ(rot[2]);g.translate(...pos)
    const color=paint(c),list=new Float32Array(g.attributes.position.count*3)
    for(let i=0;i<list.length;i+=3)color.toArray(list,i)
    g.setAttribute('color',new T.BufferAttribute(list,3))
    this.pieces.push(g)
  }
  box(p,size,c,rot){this.put(new T.BoxGeometry(...size),c,p,rot)}
  cyl(p,t,b,h,c,seg=12,rot){this.put(new T.CylinderGeometry(t,b,h,seg),c,p,rot)}
  ball(p,size,c,rot){this.put(new T.SphereGeometry(1,12,8).scale(...size),c,p,rot)}
  line(a,b,r,t,c,n=6){
    const vec=V(...b).sub(V(...a)), q=new T.Quaternion().setFromUnitVectors(V(0,1,0),vec.clone().normalize())
    this.put(new T.CylinderGeometry(t,r,vec.length(),n).applyQuaternion(q),c,V(...a).lerp(V(...b),.5).toArray())
  }
  build(){return mergeGeometries(this.pieces)}
}
export class Foliage{
  pos=[];uv=[];ix=[];rgb=[]
  add(x,y,z,u,v,c){
    this.pos.push(x,y,z);this.uv.push(u,v);this.rgb.push(c.r,c.g,c.b)
    return this.pos.length/3-1
  }
  quad(i,j,k,l){this.ix.push(i,j,k,k,j,l)}
  build(up){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    geo.setIndex(this.ix);geo.computeVertexNormals()
    if(up){
      const a=geo.attributes.normal
      for(let i=0;i<a.count;i++){
        const n=V(a.getX(i)*.36,1,a.getZ(i)*.36).normalize()
        a.setXYZ(i,n.x,n.y,n.z)
      }
    }
    return geo
  }
}
export function palm(){
  const m=new Model(),f=new Foliage(),rnd=rng(311)
  const stem=k=>[.53*k*k+.18*sin(k*5),8*k,-.4*k+.23*sin(k*4)]
  const trunk=new T.CylinderGeometry(.138,.264,8,12,31,true)
  const p=trunk.attributes.position,uv=trunk.attributes.uv
  for(let i=0;i<p.count;i++){
    const k=p.getY(i)/8+.5,[x,y,z]=stem(k)
    const w=1+.24*Math.exp((k-1)*21)+.062*cos(85*k)
    p.setXYZ(i,x+p.getX(i)*w,y,z+p.getZ(i)*w);uv.setXY(i,uv.getX(i),k*5)
  }
  trunk.computeVertexNormals()
  const [X,Y,Z]=stem(1)
  for(let i=0;i<32;i++){
    const a=i*2.399,h=i/32
    m.line([X,Y-.89+h,Z],[X+.27*cos(a),Y-.59+h,Z+.27*sin(a)],.105,.043,i%2?0x786237:0x59462a,4)
  }
  for(let i=0;i<21;i++){
    const a=i*2.399+.22*rnd(),x=cos(a),z=sin(a),len=2.8+rnd()*1.47
    const rise=mix(4.93,.317,i/20)+rnd()*.78,hang=mix(2.52,3.02,i/20)+rnd()*.71
    const tint=paint(i>=18?0x887435:[0x657a3e,0x6f843c,0x527435,0x70933c,0x4d682e][i%5])
    const curve=(rnd()-.5)*.497
    const at=(k,u,l)=>{
      const dist=k*len*(1-i/80)+u
      l+=curve*sin(k*PI)*k+sin(k*5.4)*.053
      return [X+dist*x-z*l,Y+rise*k-hang*k*k-abs(l)*.46,Z+dist*z+x*l]
    }
    for(let j=1;j<=6;j++)m.line(at((j-1)/6,0,0),at(j/6,0,0),.055*(1.16-(j-1)/6),.049*(1.1-j/6),0x868139,4)
    for(let h=0;h<35;h++){
      const t=.055+.921*h/35,L=(.25+.5*sin(t*PI))*(1-t*.34)
      for(const side of [-1,1]){
        const w=L*(.69+.41*rnd())*side,slant=.23+.27*rnd(),s=t+.026+rnd()*.017
        const c=tint.clone().multiplyScalar(.65+rnd()*.64)
        const ix=f.add(...at(t,0,0),0,0,c.clone().multiplyScalar(.59))
        f.add(...at(s,0,0),1,0,c);f.add(...at(t,slant*.49,w*.6),0,.5,c)
        f.add(...at(s,slant*.45,w*.65),1,.5,c)
        const tip=at(t+.03,slant,w);tip[1]-=.113+rnd()*.372
        f.add(...tip,.5,1,c.clone().multiplyScalar(1.26))
        f.quad(ix,ix+1,ix+2,ix+3);f.ix.push(ix+2,ix+3,ix+4)
      }
    }
  }
  // Keep the five original vertices per blade. Expanding the indexed
  // quads here also made the road clearance solver visit every seam twice.
  const stems=m.build()
  const n=stems.attributes.position.count,ix=new Uint16Array(n)
  for(let i=0;i<n;i++)ix[i]=i
  stems.setIndex(new T.BufferAttribute(ix,1))
  return [trunk,mergeGeometries([stems,f.build(true)])]
}
export function canvasAtlas(){
  const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1024
  const ctx=canvas.getContext('2d'),rnd=rng(5311)
  function dot(x,y,w,h,a,c){
    ctx.beginPath();ctx.ellipse(x,y,w,h,a,0,TAU);ctx.fillStyle=c;ctx.fill()
  }
  const line=(x,y,u,v,w,c)=>{
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()
  }
  for(let id=0;id<8;id++){
    ctx.save();ctx.translate(id%4*512,Math.floor(id/4)*512);ctx.beginPath();ctx.rect(1,1,510,510);ctx.clip()
    if(id===0||id===7){
      for(let i=0;i<365;i++){
        const a=rnd()*2-1, x=256+a*237, y=64+rnd()*360+a*a*82
        const u=253+a*130+(rnd()-.5)*104
        const g=57+~~(rnd()*111)
        const grad=ctx.createLinearGradient(0,y,0,510)
        grad.addColorStop(0,`rgb(${g*.93},${g},${g*.4})`);grad.addColorStop(1,'#263421');ctx.fillStyle=grad
        ctx.beginPath();ctx.moveTo(u,514);ctx.quadraticCurveTo(x,y+96,x+a*24,y)
        ctx.quadraticCurveTo(x+8,y+81,u+5+rnd()*5,514);ctx.fill()
        if(i%23===0)line(x+a*24,y,x+a*32,y-31,4,'#b9a96a')
      }
    }else if(id===5||id===6){
      const pine=id===6
      for(let i=0;i<127;i++){
        const k=i/127,w=(pine?k**.87:.62*sin(k*PI)**.53)*215
        for(const side of [-1,1]){
          const x=256+(rnd()*.7+.38)*w*side,y=18+437*k,h=y+(.21+k*.16)*w
          line(256,y,x,h,5,'#244738')
          for(let j=0;j<38;j++){
            const l=rnd(),u=mix(256,x,l),v=mix(y,h,l)
            dot(u,v,5+rnd()*12,10+rnd()*26,side*.47,`hsl(${92+rnd()*52} 32% ${13+rnd()*22-5*k}%)`)
          }
        }
      }
    }else{
      for(let i=0;i<110;i++){
        const a=rnd()*TAU,rad=Math.sqrt(rnd()),x=256+212*rad*cos(a),y=270+203*rad*sin(a)
        line(256,525,x,y,3,'#435626')
        for(let j=0;j<24;j++){
          const u=x+(rnd()-.5)*52,v=y+(rnd()-.5)*67
          dot(u,v,8+10*rnd(),4+5*rnd(),rnd()*PI,`hsl(${77+rnd()*36} 41% ${18+25*rnd()-12*v/512}%)`)
        }
        if(id>1&&y<353&&rnd()<.68){
          const colors=[0,0,'#ff3960','#fff3dc','#ce80ff']
          for(let k=0;k<11;k++){
            const u=x+rnd()*63-30,v=y+rnd()*51-31
            dot(u,v+4,9,8,0,id===2?'#a31641':'#773776');dot(u,v,8,7,rnd(),colors[id]);dot(u,v,2,2,0,'#ffbd57')
          }
        }
      }
    }
    ctx.restore()
  }
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  return tex
}

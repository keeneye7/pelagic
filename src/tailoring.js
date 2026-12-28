import {surfaces} from './riderData.js'
import {smooth,mix} from './route.js'
import {tones} from './fit.js'

// Pattern sections are taken across the spine. Bone length, transverse
// breadth and sagittal depth are independent. Keep the same sewing lines
// across sizes so the printed panels and rear pocket openings still meet.
export function jerseyCut(shirt,fit,p,road,powder,guide){
  const {female,power}=fit
  return shirt.map(([y,w,d,color])=>{
    const hip=1-smooth(.054,.191,y)
    const back=smooth(.24,.426,y),collar=smooth(.465,.552,y)
    const shape=mix(mix(female?.798:.958,female?.813:1.035,back),female?1.12:.985,hip)
    const width=mix(shape,female?.833:.939,collar)
    const fitFactor=1+power*mix(.031,.047,back)*(1-collar)
    const depth=mix(mix(female?.842:.946,female?1.003:1.018,back),female?1.046:1,hip)
    const volume=mix(depth,female?.825:.937,collar)
    const sleeve=powder?.83:1
    const x=w*mix(1,width*fitFactor,sleeve)
    const z=d*mix(1,volume*(1+.038*power*(1-collar)),sleeve)
    if(!guide&&!powder&&y>.576)color=tones[p.skin]
    return [y,x,z,color]
  })
}

export function tailor(g,fit,road){
  const {position:p,color:c,uv}=g.attributes
  const model=surfaces[fit.female?'female.chest':'male.chest']
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ax=Math.abs(x)
    if(model&&y>.036&&y<.471){
      const u=uv.getX(i)*32,v=(y-.036)*36/.435
      const a=Math.floor(u)%32,b=(a+1)%32,j=Math.floor(v)
      const radius=i=>mix(model[i*32+a],model[i*32+b],u%1)*.00001
      const sample=mix(radius(j),radius(j+1),v-j)
      const influence=smooth(.036,.142,y)*(1-smooth(.352,.471,y))*(road?.41:.14)
      const q=mix(1,sample/Math.max(.001,Math.hypot(x,z)),influence)
      p.setX(i,x*q);p.setZ(i,z*q)
    }
    const back=smooth(.036,.094,z),front=smooth(.034,.092,-z)
    const scapula=Math.exp(-(((ax-.084)/.064)**2+((y-.407)/.088)**2))
    const center=1-smooth(0,.027,ax)
    const valley=center*smooth(.006,.064,y)*(1-smooth(.432,.54,y))
    const rise=Math.exp(-(((ax-.065)/.067)**2+((y-.369)/.081)**2))
    const chest=fit.female?.033:.013
    const seat=(1-smooth(.024,.119,y))*back
    p.setZ(i,p.getZ(i)+back*(.011*scapula-.006*valley)-front*chest*rise-seat*center*.01)
    const ao=1-.073*valley*back-.184*seat-.055*(1-smooth(.018,.028,ax))*front
    c.setXYZ(i,c.getX(i)*ao,c.getY(i)*ao,c.getZ(i)*ao)
  }
  g.computeVertexNormals()
  return g
}

// Shape the joined bib panel over the pelvis. Its waistband is independent
// of the rotating femurs, so alternating knees never split the silhouette.
export function bibShape(lathe,fit,powder){
  const w=(fit.female?.185:.164)*(1+.032*fit.power),d=fit.female?.124:.112
  const base=powder?0x303843:0x202839,seat=0x171e2c
  const body=lathe([
    [-.095,w*.33,d*.35,seat,.008],[-.086,w*.529,d*.59,seat,.012],
    [-.074,w*.712,d*.785,seat,.019],[-.06,w*.855,d*.906,base,.019],
    [-.045,w*.931,d*.954,base,.014],[-.027,w*.979,d*.987,base,.012],
    [-.011,w*.995,d,base,.009],[.006,w,d*.993,base,.008],
    [.024,w*.994,d*.984,base,.007],[.042,w*.965,d*.968,base,.003],
    [.061,w*.923,d*.923,base],[.082,w*.872,d*.861,base,-.007],
    [.103,w*.799,d*.751,base,-.021],[.119,w*.641,d*.654,base,-.04],
    [.126,w*.512,d*.544,base,-.056]
  ],72,.00067)
  const {position:p,color:c}=body.attributes
  for(let i=0;i<p.count;i++){
    const a=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i)
    const panel=smooth(.008,.064,z)*(1-smooth(.026,.121,y))
    const seam=Math.exp(-((a/.026)**2)),curve=Math.exp(-(((a-.082)/.047)**2))
    const inset=(1-smooth(.014,.031,Math.abs(a-.106+y*.31)))*panel
    const v=panel*(.012*curve-.013*seam+.005)
    p.setZ(i,z+v)
    p.setY(i,y+panel*.013*seam)
    const dim=(1-panel*.214*seam-.11*inset)*(.55+.45*smooth(-.088,-.034,y))
    c.setXYZ(i,c.getX(i)*dim,c.getY(i)*dim,c.getZ(i)*dim)
  }
  body.computeVertexNormals()
  const n=body.attributes.normal
  for(let i=0;i<n.count;i+=73){
    const j=i+72,y=n.getY(j)+n.getY(i),z=n.getZ(j)+n.getZ(i),l=Math.hypot(y,z)||1
    n.setXYZ(i,0,y/l,z/l);n.setXYZ(j,0,y/l,z/l)
  }
  return body
}

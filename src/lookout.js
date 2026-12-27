import {PI,min,abs,mod,hash,floor} from './route.js'
import {street,registerStreet,connectDoor,reserveSteps,signAtlas,district as neighbourhood} from './coastV1Street.js'
import {villageFinish} from './coastV1Windows.js'
import {harbourBlock,terracedBlock,harbour} from './coastV1Port.js'
import {villa,bellTower,threshold,houseCount} from './coastV1Houses.js'
import {coastX} from './tropic.js'

export function villageModels(register,art,light){
  const labels=signAtlas()
  const stucco=villageFinish(art,light,labels)
  register('harbour',harbourBlock(),stucco,false,1540)
  register('courtyard',terracedBlock(),stucco,false,1540)
  for(let i=0;i<houseCount;i++)register('villa'+i,villa(i),stucco,true,1540)
  register('rooftops',villa(1,false),stucco,false,1540)
  register('terraces',villa(3,false),stucco,false,1540)
  register('tower',bellTower(),stucco,true,1540)
  registerStreet(register,villageFinish(art,light,labels,[297,392]))
}

export function village(path,surface,put,rand){
  harbour(path,surface,put)
  for(let j=0;j<path.length-1;j++){
    const r=path[j]
    if(r.town<.255||r.softness<.99)continue
    const district=neighbourhood(r.s)
    const centre=1289+district*1471
    const busy=mod(district,3)===1
    if(r.s===centre-19&&r.town>.6&&mod(district,3)!==2){
      const d=-(r.width+15),x=coastX(r,d)
      surface.shade(r,d,6.1,.714)
      put('tower',x,surface(r,d)-.16,-j,1.12,1.12,1.12,r.yaw+PI/2)
    }
    street(r,j,put)
    for(const side of [-1,1])for(let band=0;band<5;band++){
      const step=[16,19,17,23,31][band]
      if(mod(r.s+band*13+side*17,step)!==0)continue
      if(side<0&&band===1&&abs(r.s-centre+19)<9)continue
      const density=side<0?.927:busy?.827:.574
      if(rand()>density*min(1,r.town*1.28))continue
      const front=band===0
      const setback=front?(6.37+1.44*rand())*Math.hypot(1,r.dx):[0,18,31,48,70][band]+rand()*3.782
      const off=side*(r.width+setback)
      const x=coastX(r,off),h=surface(r,off)
      if(h<.45||!Number.isFinite(h))continue
      const fall=abs(surface(r,off+3)-surface(r,off-3))
      if(fall>5.12||h>r.y+19&&band>2)continue
      const size=.84+rand()*.337
      const kind=floor(hash(r.s+district*431+band*73+side*1963)*houseCount)
      const yaw=r.yaw-side*PI*.5+(rand()-.5)*(front?.29:.74)
      const model=band<1?'villa'+kind:(kind%2?'rooftops':'terraces')
      surface.shade(r,off,6.75*size,.61)
      const shade=.843+rand()*.216
      const y=h+.239+fall*.127,vertical=size*(.91+rand()*.25)
      put(model,x,y,-j,size,vertical,size,yaw,shade)
      if(front)connectDoor(path,threshold(kind),x,y,j,size,vertical,yaw,side)
    }
  }
  reserveSteps(path,surface)
}

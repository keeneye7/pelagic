// SPDX-License-Identifier: MIT
// Small pose-space corrections in the neutral garment. The live Pelagic
// skeleton and its rideSurface pass already supply gross motion. Record only
// local shape changes so they never re-apply a joint's translation.
import {longSleeve} from './identity.js'
import {DynamicDrawUsage} from 'three'
const {sin,cos,abs,exp,min,max,floor,PI}=Math
const clamp=x=>min(1,max(0,x))
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const bell=(x,c,r)=>exp(-(((x-c)/r)**2))
function station(x,y,z,arm,sport,covered){
  if(arm>.44||y<.038||y>.508||z<-.034||abs(x)>.211)return null
  const lateral=abs(x)
  const rear=smooth(.019,.079,z)
  const side=smooth(.053,.139,lateral)*(1-smooth(.15,.203,lateral))
  const blade=rear*bell(lateral,.089,.047)*bell(y,.397,.061)
  const flank=side*bell(y,.254,.129)*smooth(-.034,.046,z)
  const lumbar=rear*bell(y,.161,.072)*(1-smooth(.081,.146,lateral))
  const shoulder=rear*bell(y,.44,.036)*smooth(.036,.113,lateral)
  // Short tops keep the midriff bare. Athletic jerseys already include a
  // cloth atlas, so their extra wrinkle amplitude is deliberately small.
  const textile=covered?1:.24*smooth(.295,.36,y)*(1-smooth(.388,.411,y))
  const crease=(flank+.63*lumbar+.77*shoulder)*textile*(sport?.29:1)
  if(blade+crease<.007)return null
  return {blade,crease}
}
function interpolate(table,j,q,k,u){
  const a=table[j+((k+7)&7)*3+q],b=table[j+k*3+q]
  const c=table[j+((k+1)&7)*3+q],d=table[j+((k+2)&7)*3+q]
  return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)-a+d)))
}
function corrected(table,offset,q,k,u,rise,strength){
  const seated=interpolate(table,offset,q,k,u)
  return strength*(rise>0?seated+(interpolate(table,offset+24,q,k,u)-seated)*rise:seated)
}
export function garmentBank(mesh,a){
  const {position,normal,zones,cutPoint}=mesh.geometry.attributes
  const sport=a.gear.clothes==='sport'
  const covered=!sport||a.fit.outfit==='raceKit'
  const jacket=longSleeve(a.gear.clothes)
  const ids=[],coefficients=[]
  for(let i=0;i<position.count;i++){
    const x=cutPoint.getX(i),y=cutPoint.getY(i),z=cutPoint.getZ(i)
    const patch=station(x,y,z,zones.getX(i),sport,covered)
    if(!patch)continue
    ids.push(i)
    const {blade,crease}=patch
    const direction=Math.tanh(x*34)
    const slope=direction*(y<.31?-47:35),height=(jacket?119:135)
    const across=slope*x+height*y+1.39*sin(33*x+22*z)
    for(let rise=0;rise<2;rise++)for(let k=0;k<8;k++){
      const t=k*PI/4
      const push=direction*sin(t-.34)*(rise?1:.74)
      const reach=push*.72+.24*cos(2*t+.26)
      const tension=across+.71*push+.43*rise+.31*direction*cos(t)
      const scale=crease*(jacket?.00205:.00134)*(1+.17*reach+.21*rise)
      const radial=scale*(sin(tension)+.29*cos(1.7*tension))+
        blade*(.0028+.00354*reach+.00112*rise)
      const gradient=scale*(cos(tension)-.493*sin(1.7*tension))
      coefficients.push(radial,-gradient*slope,-gradient*height)
    }
  }
  const indices=Uint32Array.from(ids),table=Float32Array.from(coefficients)
  const prior=new Float32Array(ids.length*6)
  const p=position.array,n=normal.array
  let active=false,projected=false,lastPhase=NaN,lastRise=NaN,lastSpeed=NaN
  const bank={vertices:ids.length,maximum:0}
  const source=p.pelagicPose
  // Keep the native driver's two original body channels intact. Only the
  // WebGPU renderer subscribes to the extra normal stream. Street clothes
  // and pedestrians use this layer without the pedal-driven textile solver.
  const dynamic=!a.foot&&sport
  const layer={indices,table,dynamic,arrays:dynamic&&source?[...source.arrays,n]:[p,n],replay}
  if(source){
    source.garment=layer
    normal.setUsage(DynamicDrawUsage)
    if(!n.pelagicGarment)Object.defineProperty(n,'pelagicGarment',{value:source})
  }
  // Restore exact Float32 values instead of subtracting a floating-point
  // delta. Holding a frame or redrawing it cannot accumulate any drift.
  function beforeDynamics(){
    if(!active)return
    for(let j=0;j<indices.length;j++){
      const k=indices[j]*3,w=j*6
      for(let d=0;d<3;d++){p[k+d]=prior[w+d];n[k+d]=prior[w+d+3]}
    }
    active=false
  }
  function restore(){
    if(projected){
      projected=false
      layer.project?.(0,0,0,0)
    }else if(active){
      beforeDynamics()
      position.needsUpdate=normal.needsUpdate=true
    }
  }
  function replay(){
    if(projected)apply({phase:lastPhase,rise:lastRise,speed:lastSpeed})
    else position.needsUpdate=normal.needsUpdate=true
  }
  function apply(pose){
    const {phase,rise,speed}=pose
    if(active&&phase===lastPhase&&rise===lastRise&&speed===lastSpeed)return
    beforeDynamics()
    const t=phase*(4/PI),k=floor(t)&7,u=t-floor(t)
    const strength=.78+.22*clamp(speed*.1)
    lastPhase=phase;lastRise=rise;lastSpeed=speed
    projected=!!layer.project?.(k,u,rise,strength)
    if(projected)return
    for(let j=0;j<indices.length;j++){
      const v=indices[j]*3,w=j*6,offset=j*48
      for(let d=0;d<3;d++){prior[w+d]=p[v+d];prior[w+d+3]=n[v+d]}
      const radial=corrected(table,offset,0,k,u,rise,strength)
      const dx=corrected(table,offset,1,k,u,rise,strength)
      const dy=corrected(table,offset,2,k,u,rise,strength)
      bank.maximum=max(bank.maximum,abs(radial))
      p[v]+=radial*n[v];p[v+1]+=radial*n[v+1];p[v+2]+=radial*n[v+2]
      const x=n[v]+dx,y=n[v+1]+dy,z=n[v+2],s=1/Math.sqrt(x*x+y*y+z*z)
      n[v]=x*s;n[v+1]=y*s;n[v+2]=z*s
    }
    active=true
    position.needsUpdate=true;normal.needsUpdate=true
  }
  return Object.assign(bank,{apply,restore,beforeDynamics})
}

import * as T from 'three'
import {assemble} from './assembly.js'
import {V} from './models.js'
import {smooth} from './route.js'
import {surfaces} from './riderData.js'
import {jointForm,bendWeight} from './jointForm.js'
import {bindForm} from './form.js'
import {bodyForm} from './fit.js'
import {sculpt} from './sculpt.js'
import {wrap} from './skort.js'
import {rideSurface} from './rideSurface.js'
import {raceMaterial} from './raceSuit.js'
import {studyFor} from './openStudio/look.js'
import {shapeStudio} from './openStudio/silhouette.js'

// A single bind surface continues through both shoulders, hips and knees.
// Each transported frame has independent length and transverse scaling.
// Bone matrices remain local to the bicycle, even across origin rebases.
function frame(m,a,b,r){
  const d=b.clone().sub(a)
  const u=V(1,0,0).addScaledVector(d,-d.x/d.lengthSq()).normalize()
  const z=V().crossVectors(u,d).normalize()
  return m.makeBasis(u.multiplyScalar(r),d,z.multiplyScalar(r)).setPosition(a)
}
export function athlete(kit,profile,layer=0){
  return assemble(athleteSteps(kit,profile,layer))
}
export function* athleteSteps(kit,profile,layer=0){
  const field=k=>surfaces[profile.model+'.'+k]
  const source=field('surface'),pos=new Float32Array(source.length)
  for(let i=0;i<source.length;i++)pos[i]=source[i]/32000
  yield
  if(profile.build==='sculpt')sculpt(pos,surfaces['kit.zones'],profile.model==='female',['hardtop','contour'].includes(profile.outfit))
  // Only the off-bike finger triangles move. The common wrist ring and
  // cycling glove remain in the original bind frame.
  const hand=field('relax.ids'),curl=field('relax.xyz')
  for(let j=0;j<hand.length;j++){
    const i=3*hand[j]
    pos[i]+=curl[3*j]*1e-5
    pos[i+1]+=curl[3*j+1]*1e-5
    pos[i+2]+=curl[3*j+2]*1e-5
  }
  const study=studyFor(profile)
  const cut=study&&shapeStudio(pos,surfaces['kit.zones'],study)
  const g=new T.BufferGeometry()
  g.setIndex(new T.BufferAttribute(surfaces['kit.tri'],1))
  g.setAttribute('position',new T.BufferAttribute(pos,3))
  yield
  const form=bindForm(g,bodyForm,profile.model+'.')
  // Anchor panel seams and skin texture to the original cut. Body and
  // garment move together without the print drifting over the surface.
  g.setAttribute('cutPoint',new T.BufferAttribute(cut??form.base,3))
  g.setAttribute('skinIndex',new T.BufferAttribute(surfaces['kit.bone'],4))
  g.setAttribute('skinWeight',new T.BufferAttribute(surfaces['kit.weight'],4,true))
  g.setAttribute('action',new T.BufferAttribute(field('action'),4,true))
  g.setAttribute('zones',new T.BufferAttribute(surfaces['kit.zones'],4,true))
  const shade=field('shade'),along=field('sleeve')
  const tex=new T.BufferAttribute(new Float32Array(shade.length*2),2)
  for(let i=0;i<shade.length;i++)tex.setXY(i,along[i]/32000,shade[i]/255)
  g.setAttribute('fabric',tex)
  yield
  g.computeVertexNormals()
  // At the shared rim, body and head use the same outward-facing normals.
  const normal=g.attributes.normal,tangent=V(),radial=V()
  const rim=[]
  for(let i=0;i<shade.length;i++){
    const x=pos[3*i],y=pos[3*i+1],z=pos[3*i+2]
    const mix=smooth(.521,.558,y)*(1-smooth(.062,.109,Math.abs(x)))
    if(!mix)continue
    radial.set(x,0,z+.013).normalize()
    radial.y=.315*smooth(.578,.535,y)
    radial.normalize()
    tangent.fromBufferAttribute(normal,i).lerp(radial,mix).normalize()
    normal.setXYZ(i,tangent.x,tangent.y,tangent.z)
    rim.push([i,tangent.x,tangent.y,tangent.z])
    tex.setY(i,1-(1-tex.getY(i))*(1-mix))
  }
  yield
  const {mat,update,proofMode,inertia}=raceMaterial(profile,layer)
  jointForm(g,profile.model)
  const mesh=new T.SkinnedMesh(g,mat)
  mesh.name='GNM · '+profile.model+' · '+profile.outfit
  const bones=Array.from({length:15},()=>new T.Bone())
  const rest=Array.from({length:15},()=>new T.Matrix4())
  const bind=field('bind')
  const targets=[]
  for(const right of [false,true]){
    const k=right?5:10
    const points=Array.from({length:6},(_,i)=>V().fromArray(bind,(right?0:18)+i*3))
    const [shoulder,elbow,wrist,hip,knee,ankle]=points
    frame(rest[k+1],shoulder,elbow,1).invert()
    frame(rest[k+2],elbow,wrist,1).invert()
    frame(rest[k+3],hip,knee,1).invert()
    frame(rest[k+4],knee,ankle,1).invert()
    targets.push(shoulder)
  }
  const skeleton=new T.Skeleton(bones,rest)
  mesh.bindMode=T.DetachedBindMode
  mesh.bind(skeleton,new T.Matrix4())
  mesh.castShadow=mesh.receiveShadow=true
  mesh.frustumCulled=false
  kit.add(mesh)
  const overskirt=profile.outfit==='noir'?wrap(mesh,profile):null
  const surface=rideSurface(g,profile)
  function reshape(next){
    surface.unpose()
    if(!form.apply(next))return
    surface.resize()
    for(const [i,x,y,z] of rim)normal.setXYZ(i,x,y,z)
    overskirt?.resize(next)
  }
  yield
  reshape(profile)
  const matrices=bones.map(o=>o.matrixWorld)
  const origin=V(),scales=V(),turn=new T.Quaternion(),link=V()
  const offsets=[0,.37,.84,1,1]
  const ridingCount=surfaces['ride.count'][0]
  function spine(torso,pelvis,fit,standing=false){
    g.setDrawRange(0,standing?g.index.count:ridingCount)
    const {female,power,girth,chest}=fit
    for(let i=0;i<5;i++){
      const t=offsets[i],u=i===0?.032:i===1?.032:.045
      turn.copy(pelvis.quaternion).slerp(torso.quaternion,t)
      const sx=girth*(1+power*u)*(female?(1-.036*t):(.954+.091*t))
      const sz=girth*(1+power*.051)
      const sy=chest*(standing?1:.972)
      scales.set(sx,sy,sz)
      origin.set(0,(1-t)*.022*girth,0).applyQuaternion(turn).add(torso.position)
      matrices[i].compose(origin,turn,scales)
    }
  }
  function leg(side,hip,knee,ankle,fit){
    mesh.morphTargetInfluences[side===1?2:0]=bendWeight(hip,knee,ankle)
    const i=side===1?8:13
    frame(matrices[i],hip,knee,fit.quad*(fit.female?.974:.942))
    frame(matrices[i+1],knee,ankle,fit.calf*(fit.female?1.041:.974))
  }
  function arm(side,shoulder,elbow,wrist,fit){
    mesh.morphTargetInfluences[side===1?3:1]=bendWeight(shoulder,elbow,wrist)
    const i=side===1?5:10
    const m=matrices[i].copy(matrices[3])
    const socket=targets[+(side===1)]
    link.copy(socket).applyMatrix4(m)
    const e=m.elements
    e[12]+=(shoulder.x-link.x)*.79
    e[13]+=(shoulder.y-link.y)*.79
    e[14]+=(shoulder.z-link.z)*.79
    const size=fit.armWidth*(fit.female?1.073:.964)
    frame(matrices[i+1],shoulder,elbow,size)
    frame(matrices[i+2],elbow,wrist,size)
  }
  function textile(crank,time,speed,lean,effort,bend,contact,upright,exercise,dynamics){
    surface.apply(dynamics)
    update(crank,time,speed,lean,effort,bend,contact,upright,exercise,dynamics)
    overskirt?.(time,!!upright&&!exercise)
  }
  // Fit loose hair to the same neutral panel even after a ride has
  // displaced the live vertices. These arrays already belong to the kit.
  const frontPanel=study?.fullness?{position:form.base,index:g.index.array}:null
  return {mesh,reshape,surface,inertia,proofMode,frontPanel,spine,arm,leg,collar:matrices[4],textile,dispose(){skeleton.dispose();mat.dispose()}}
}

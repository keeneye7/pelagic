import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import validator from 'gltf-validator'
import {Group} from 'three'
import {unpack,surfaces} from '../../../src/riderData.js'
import {body} from '../../../src/korea/people/body.js'
import {rig,TAU,solve,photoLoop,pedestrianMotion} from '../../../src/korea/people/motion.js'
import {bicycle} from '../../../src/korea/people/bicycle.js'
import {members,castRoles,persona} from '../../../src/korea/people/identity.js'
import {loadModel,filename} from '../../../src/korea/people/model.js'
import {Clip} from './glb.mjs'

const cwd=new URL('../../../public/',import.meta.url)
const output=new URL('korea/models/people/',cwd)
const bones=['Pelvis','SpineA','SpineB','Chest','Neck','ShoulderR','ArmR','ForearmR','ThighR','ShinR',
  'ShoulderL','ArmL','ForearmL','ThighL','ShinL']
const digest=b=>createHash('sha256').update(b).digest('hex')
const worst=(m,n)=>Math.max(...m.elements.map((v,i)=>Math.abs(v-n.elements[i])))
export async function prepare(){
  for(const name of ['heads','body','cloth','surface','forms','expressions']){
    const bytes=await readFile(new URL('rider/'+name+'.bin',cwd))
    Object.assign(surfaces,unpack(Uint8Array.from(bytes).buffer))
  }
}
export async function exportActor(role,id,save=false){
  const a=persona(role,id),g=rig(a)
  const root=new Group(),avatar=body(root,a,true)
  const cycle=a.foot?null:bicycle(root,a,true)
  const file=filename(role,id)
  const photo=a.walk&&a.motion.walkStyle==='photo'?photoLoop(a):null
  const intervals=photo?Math.ceil(photo.duration*22):48
  const distance=a.fan?0:a.walk?(photo?.distance??g.stride):TAU*g.rear.y*(a.city?2:3)
  const duration=a.fan?TAU/(a.motion.behavior==='calm'?2.55:a.motion.behavior==='spirited'?3.82:3.13):
    a.walk?(photo?.duration??g.stride/a.motion.walkSpeed):60/a.motion.cadence
  const meta={id,role,name:a.name,source:a.member.rider,heightCm:a.fit.height,up:'+Y',forward:'-Z',
    identity:a.identity,gear:a.gear,motion:a.motion,
    metresPerCycle:+distance.toFixed(6),secondsPerCycle:+duration.toFixed(7),
    ...(a.foot?{}:{frontRadius:g.front.y,rearRadius:g.rear.y,crankMetres:+g.arm.toFixed(7)})}
  const times=Array.from({length:intervals+1},(_,j)=>duration*j/intervals)
  const clip=new Clip('Pelagic_'+a.member.rider+'_'+role,meta,times)
  const skin=avatar.suit.mesh,face=avatar.facial.face
  const joints=bones.map((name,k)=>({object:skin.skeleton.bones[k],id:clip.node(name,null,false),name,matrices:[]}))
  const objects=[...joints],weights=[],skirtWeights=[]
  const assemblies=new Map()
  let skinned,skirt
  for(let j=0;j<=intervals;j++){
    const t=j/intervals
    const travel=photo?pedestrianMotion(a,times[j]).travel:distance*t
    const phase=photo?undefined:a.motion.phase+TAU*t
    const pose=solve(a,{time:times[j],phase,travel})
    avatar.pose(pose)
    cycle?.pose(pose)
    root.updateMatrixWorld(true)
    if(j===0){
      root.traverseVisible(object=>{
        if(!object.isMesh||object.name==='Upper arch')return
        const sk=object===skin,portrait=object===face
        const name=sk?'Jersey':portrait?'Portrait':object.name||'Lashes'
        const limit=sk?4850:portrait?2840:name==='Lashes'?190:name==='Wrap'?1360:Infinity
        // Front and rear wheels share a hub and radius on the upright
        // models. Their animation nodes remain fully independent.
        const part=name==='Rear'&&g.front.y===g.rear.y?'Front':name==='Pedal_R'?'Pedal_L':name
        if(!assemblies.has(part))assemblies.set(part,clip.mesh(name,object,limit))
        const index=clip.node(name,assemblies.get(part))
        if(sk){skinned=index;clip.skin(index,skin.skeleton,joints.map(q=>q.id))}
        else if(name==='Wrap'){
          clip.doc.nodes[index].skin=0
          skirt={id:index,object}
        }else objects.push({id:index,name,object,matrices:[]})
      })
    }
    for(const o of objects)o.matrices.push(o.object.matrixWorld.clone())
    weights.push(skin.morphTargetInfluences.slice())
    if(skirt)skirtWeights.push(skirt.object.morphTargetInfluences.slice())
  }
  clip.track(skinned,'weights',weights)
  if(skirt)clip.track(skirt.id,'weights',skirtWeights)
  let closure=0
  for(const series of [weights,skirtWeights])if(series.length){
    for(const [i,v] of series[0].entries())closure=Math.max(closure,Math.abs(v-series.at(-1)[i]))
  }
  for(const o of objects){
    clip.motion(o.id,o.matrices)
    closure=Math.max(closure,worst(o.matrices.at(-1),o.matrices[0]))
  }
  assert.ok(closure<1e-5,'Loop does not close: '+file+' '+closure)
  const bytes=clip.binary()
  const {issues}=await validator.validateBytes(new Uint8Array(bytes),{uri:file,maxIssues:20})
  const {numErrors,numWarnings}=issues
  if(numErrors||numWarnings)console.error(file,issues.messages.slice(0,8))
  assert.equal(numErrors+numWarnings,0)
  const model=await loadModel(role,id,{bytes}),instance=model.instantiate()
  let error=0
  for(const t of [0,2,9,15,21,28,34,39,47]){
    const j=Math.round(t/48*intervals)
    instance.sample(times[j])
    for(const o of objects){
      const loaded=instance.root.getObjectByName(o.name)
      assert(loaded,'Missing '+o.name)
      error=Math.max(error,worst(o.matrices[j],loaded.matrixWorld))
    }
  }
  assert.ok(error<.00005,'Reloaded pose differs: '+file+' '+error)
  model.dispose()
  avatar.dispose()
  root.traverse(o=>o.geometry?.dispose())
  if(save)await writeFile(new URL(file,output),bytes)
  return {file,...meta,bytes:bytes.byteLength,sha256:digest(bytes),joints:joints.length,
    frames:times.length,numErrors,numWarnings,maxTransformError:+error.toExponential(4)}
}
async function main(){
  const save=!process.argv.includes('--trial')
  const catalog=[]
  await prepare()
  for(const role of castRoles){
    if(save)await mkdir(new URL(role+'/',output),{recursive:true})
    for(const {id} of members.slice(0,save?members.length:1))catalog.push(await exportActor(role,id,save))
    console.log(role,catalog.length,catalog.at(-1).bytes)
  }
  if(save)await writeFile(new URL('catalog.json',output),JSON.stringify(catalog,null,2)+'\n')
  console.log(JSON.stringify({validator:validator.version(),files:catalog.length,
    bytes:catalog.reduce((s,i)=>s+i.bytes,0),maxTransformError:Math.max(...catalog.map(i=>i.maxTransformError)),
    errors:catalog.reduce((s,i)=>s+i.numErrors,0),warnings:catalog.reduce((s,i)=>s+i.numWarnings,0)}))
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await main()

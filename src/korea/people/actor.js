import * as T from 'three'
import {persona} from './identity.js'
import {solve,rig as dimensionsFor} from './motion.js'
import {riderCentre} from './attention.js'
import {bodySteps,ready} from './body.js'
import {assemble} from '../../assembly.js'
import {bicycle} from './bicycle.js'
import {mount} from './shape.js'
import {Batch,screenSample} from './batch.js'
import {population,entranceCover} from './population.js'
import {layout,clearance,ridingPosition} from './layout.js'

// Player and studio use the original stitched Pelagic body and face after the
// rider assets are ready. A compact option retains the same joints and face.
export class Actor{
  constructor(parent,lighting=null){
    this.light=lighting;this.first=false
    this.root=mount(parent,'Korea_Actor')
    this.layer=mount(this.root,'Motion')
    this.batch=new Batch(this.layer)
  }
  set(role,id,options={}){
    return this.adopt(persona(role,id,options),options?.compact===true)
  }
  adopt(a,compact=false,portrait=false){
    return assemble(this.build(a,compact,portrait))
  }
  *build(a,compact=false,portrait=false){
    const {role,id}=a,loaded=ready()
    const key=JSON.stringify([role,id,a.fit,a.gear,a.options.age,a.motion.walkStyle,
      a.motion.cheer,a.motion.posture,compact,portrait,loaded,
      a.gear.accessory==='sling'?[a.motion.behavior,a.walk?a.motion.walkSpeed:0]:null])
    this.person=a
    if(key===this.key)return this
    this.clear()
    this.key=key
    this.root.name='Pelagic_'+a.member.rider+'_'+role
    this.model=mount(this.layer,'Character')
    this.compact=compact;this.loaded=loaded;this.portrait=portrait
    if(loaded){
      this.human=this.rig=yield* bodySteps(this.model,a,compact,true,portrait)
      yield
      this.rig.setFirst(this.first)
      if(!a.foot){
        this.cycle=bicycle(this.model,a,compact,this.light)
        this.cycle.setFirst?.(this.first)
      }
    }
    return this
  }
  setFirst(first=true){
    this.first=!!first
    this.rig?.setFirst(this.first)
    this.cycle?.setFirst?.(this.first)
    return this
  }
  // In Actor.root space. World position is the caller's responsibility so
  // re-centering, leaning and route pitch are applied precisely once.
  eyes(target=new T.Vector3()){
    if(!this.person)return target.set(0,1.57,0)
    const p=this.pose??solve(this.person)
    const centres=this.rig?.facial.centres
    if(centres)target.copy(centres[0]).lerp(centres[1],.5)
    else target.set(0,0,-.081)
    return target.multiplyScalar(dimensionsFor(this.person).f.head)
      .applyQuaternion(p.look).add(p.head).applyQuaternion(this.layer.quaternion)
  }
  // Only nearby crowd actors take this path. Keep the studio, the player's
  // rig and the shared accessory materials completely opaque.
  fade(alpha){
    if(!this.model)return
    if(!this.fades){
      const materials=this.fades=new Map()
      this.model.traverse(o=>{
        if(!o.isMesh)return
        const source=o.material
        if(!materials.has(source)){
          const m=source.clone()
          const key=source.customProgramCacheKey()
          m.customProgramCacheKey=()=>key+'-kr-near-v2'
          m.onBeforeCompile=(shader,renderer)=>{
            source.onBeforeCompile(shader,renderer)
            // A surface fades in exactly where the matching instance
            // fades out. Never hash individual limbs in object space.
            shader.fragmentShader=shader.fragmentShader.replace('#include <alphahash_fragment>',`
              if(opacity<.999 && (opacity<=0. || ${screenSample}<1.-opacity))discard;
            `)
          }
          m.alphaHash=true
          materials.set(source,m)
        }
        o.material=materials.get(source)
      })
    }
    for(const mat of this.fades.values())mat.opacity=alpha
  }
  update(input={}){
    if(!this.person)return null
    if(!this.loaded&&ready())this.adopt(this.person,this.compact,this.portrait)
    const p=this.pose=solve(this.person,input)
    this.layer.rotation.z=p.rise*.063*Math.sin(p.phase)
    this.batch.begin()
    if(!input.crowd){
      // The two contacts are on the road. Let the rider, bars and frame
      // roll above them without also rolling the projected footprint.
      this.batch.anchor.makeRotationZ(-this.layer.rotation.z-(input.roll??0))
      this.batch.contact(this.person,p)
      this.batch.anchor.identity()
    }
    if(this.human){
      this.human.pose(p)
      this.cycle?.pose(p)
    }else this.batch.pose(this.person,p,true,this.first)
    this.batch.finish()
    return p
  }
  clear(){
    if(this.model){
      const parts=new Set()
      this.model.traverse(o=>{
        if(o.isInstancedMesh)o.dispose()
        if(o.geometry&&!o.geometry.userData.shared&&!o.userData.shared)parts.add(o.geometry)
      })
      this.cycle?.dispose?.()
      if(this.fades){
        for(const mat of this.fades.values())mat.dispose()
        this.fades=null
      }
      this.human?.dispose()
      for(const g of parts)g.dispose()
      this.model.removeFromParent()
      this.model=this.human=this.rig=this.cycle=null
    }
    this.batch.begin();this.batch.finish()
    this.pose=null;this.layer.rotation.z=0
    this.key=null
  }
  dispose(){
    this.clear()
    this.batch.dispose()
    this.root.removeFromParent()
    this.person=null
  }
}
const Y=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1)
const localSun=new T.Vector3()
const position=new T.Vector3(),turn=new T.Quaternion(),q=new T.Quaternion(),euler=new T.Euler()
function smooth(a,b,v){
  const t=Math.min(1,Math.max(0,(v-a)/(b-a)))
  return t*t*(3-2*t)
}
// Make an exclusion corridor along the short camera boom. It is only a
// rendering mask. A camera switch must never move a bike, citizen or guest.
export function cameraBoom(eye,r,lane,low=false){
  const rider=ridingPosition(r,lane)
  const dx=.5*(rider.x-eye.x),dz=.5*(rider.z-eye.z)
  const gap=dx*dx+dz*dz
  if(gap<.25||gap>18||Math.abs(eye.y-rider.y-(low?.72:1))>1.86)return null
  return {x:eye.x+dx,z:eye.z+dz,y:rider.y,w:.209,dx,dz}
}
export class Traffic{
  constructor(parent){
    this.root=mount(parent,'Korea_Traffic')
    this.batch=new Batch(this.root,true)
    this.near=[];this.frame=0
    this.sphere=new T.Sphere(new T.Vector3(),1.94)
    this.frustum=new T.Frustum()
    this.view=new T.Matrix4()
    this.eye=new T.Vector3();this.localEye=new T.Vector3()
    this.rider=new T.Vector3();this.localRider=new T.Vector3()
    this.inv=new T.Matrix4()
    this.actors=[];this.visible=[]
  }
  cancelBuild(){
    if(!this.loading)return
    this.loading.steps.return()
    this.loading.rig.dispose()
    this.loading=null
  }
  // Reserve one hidden build. Ready actors still use the same six-entry
  // cache. The instanced pose covers a new arrival until the last part is
  // fitted, without changing their position, gait, attention or contacts.
  prepareNear(route,chosen,count,profiles,portraits){
    const {near,visible}=this
    const wanted=new Map(chosen)
    if(wanted.size<count){
      const ahead=visible.filter(o=>o.distance<32&&o.coverage>.05)
      ahead.sort((a,b)=>a.distance-b.distance)
      for(const o of ahead){
        if(wanted.size>=count)break
        const key=o.type+o.actor
        if(!wanted.has(key))wanted.set(key,o)
      }
    }
    const pending=this.loading
    if(pending){
      const o=wanted.get(pending.key)
      if(pending.route!==route||!o||pending.portrait&&!portraits||
          (o.person??persona(o.type,o.actor,profiles?.[o.actor]))!==pending.profile)this.cancelBuild()
    }
    if(!this.loading){
      for(const [key,o] of wanted){
        const profile=o.person??persona(o.type,o.actor,profiles?.[o.actor])
        const saved=near.find(s=>s.key===key)
        // A close arrival can need hundreds of groom sections. Fit a
        // complete compact person first, then replace it with the portrait
        // at the same gait phase. A slow phone still gets a face promptly.
        const fitted=saved?.profile===profile
        const portrait=!!(portraits&&o.portrait&&fitted)
        if(fitted&&(saved.rig.portrait?portraits:!portrait))continue
        const rig=new Actor(this.root)
        rig.root.visible=false
        this.loading={route,rig,profile,key,portrait,steps:rig.build(profile,true,portrait)}
        break
      }
    }
    const job=this.loading
    if(!job)return
    const until=performance.now()+2
    let remaining=6
    do{
      if(job.steps.next().done){
        const {key,rig,profile}=job
        this.loading=null
        let slot=near.find(s=>s.key===key)
        if(!slot&&near.length>=count){
          for(const old of near){
            if(wanted.has(old.key))continue
            if(!slot||old.seen<slot.seen)slot=old
          }
          if(!slot){rig.dispose();return}
        }
        if(!slot){slot={};near.push(slot)}
        if(slot.key!==key){slot.seen=this.frame;slot.uid=null;slot.lastAlpha=0}
        slot.rig?.dispose()
        Object.assign(slot,{key,rig,profile})
        return
      }
    }while(--remaining&&performance.now()<until)
  }
  update(route,state,s0,level,clock,pilot,cast,settings={}){
    const {camera,quality=2}=settings
    this.actors=layout(route,state,s0,level,clock,pilot,cast,settings)
    const {sphere,view,frustum,root,batch,eye,localEye}=this
    let boom=null
    batch.begin()
    batch.shadows=quality>=1
    this.visible.length=0
    for(const slot of this.near)slot.rig.root.visible=false
    if(camera?.isCamera){
      camera.updateWorldMatrix(true,false);root.updateWorldMatrix(true,false)
      view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      frustum.setFromProjectionMatrix(view)
      eye.setFromMatrixPosition(camera.matrixWorld)
      localEye.copy(eye).applyMatrix4(this.inv.copy(root.matrixWorld).invert())
      boom=cameraBoom(localEye,state.r??route.sample(state.s),state.lane??.647,pilot?.role==='low')
    }
    const visible=this.visible
    const dt=clock-this.lastClock
    this.lastClock=clock
    const moving=dt>0&&dt<.19
    const field=population(route,settings.roadside)
    for(const o of this.actors){
      sphere.center.set(o.x,o.y+(o.type==='fan'?1.33:o.type==='low'?.88:1.03),o.z)
      sphere.radius=o.type==='walk'?1.37:o.type==='fan'?1.96:1.74
      o.coverage=(o.presence??1)*(moving?entranceCover(field,o):1)
      o.distance=Math.hypot(o.p-state.s,o.lane-(state.lane??.647))
      if(camera?.isCamera){
        sphere.center.applyMatrix4(root.matrixWorld)
        sphere.radius*=root.matrixWorld.getMaxScaleOnAxis()
        if(!frustum.intersectsSphere(sphere)){o.hidden='frustum';continue}
        o.distance=sphere.center.distanceTo(eye)
        if(boom){
          // Keep the side-on view of the wheels clear. A partial
          // foreground silhouette a metre from the eye covers the rider.
          const cut=settings.side===true
          o.coverage*=smooth(cut?.03:-.32,cut?.26:.13,clearance(boom,o.hull))
          if(o.coverage<.015){o.hidden='boom';continue}
        }
      }
      const far=quality<1?65:quality===1?86:121
      const ahead=o.chosen?126:level===1?73:level===2?96:116
      const behind=o.chosen?35:level===1?24:33
      const edge=Math.min(ahead-(o.p-state.s),behind+(o.p-state.s))
      o.coverage*=smooth(0,11,far-o.distance)*smooth(0,8,edge)
      if(o.coverage<.015){o.hidden='distance';continue}
      visible.push(o)
    }
    // Keep a small LRU of detailed GNM actors. A member walking towards
    // the camera can displace a distant guest. A distance bonus prevents
    // two similarly placed pedestrians trading the same slot every frame.
    const high=quality>=2
    const cap=quality<1||!ready()?0:high?3:1
    const count=!cap?0:high?6:2
    if(this.near.length>count){
      this.near.sort((a,b)=>b.seen-a.seen)
      for(const slot of this.near.splice(count))slot.rig.dispose()
    }
    const candidates=[]
    this.frame++
    if(cap)for(const o of visible){
      const foot=o.type==='walk'||o.type==='fan'
      const range=(o.chosen?19:foot?15.6:13.7)*(high?1:.74)
      if(o.distance>=range||o.coverage<.03)continue
      o.key=o.type+o.actor
      const previous=this.near.find(slot=>slot.key===o.key)
      const active=previous?.seen===this.frame-1&&previous.uid===o.uid&&!previous.retiring
      const band=high?1.87:1.51
      const blend=smooth(-band,band,range-o.distance-1.31)
      // A stopped camera and a returning cut have no preceding picture.
      // Start them on one complete model rather than a partial blend.
      o.alpha=(moving?smooth(.27,.73,blend):Number(blend>.5))*o.coverage
      if(!o.alpha)continue
      o.score=o.distance-(active?2.17:0)-(o.chosen?2.6:0)-(foot?1.29:0)
      candidates.push(o)
    }
    candidates.sort((a,b)=>a.score-b.score)
    // Rebuild at most one incoming rig per running frame. Cached meshes
    // return immediately, including after an orbit or a cut to side view.
    let budget=this.frame===1||!moving?cap:1
    // On switchbacks two branches can enter the same view despite being
    // >30 m apart by station. Reserve each detailed body only once.
    const chosen=new Map()
    for(const o of candidates){
      if(chosen.size===cap)break
      if(chosen.has(o.key))continue
      if(!this.near.some(slot=>slot.key===o.key)){
        if(!budget)continue
        budget--
      }
      chosen.set(o.key,o)
    }
    // Reserve one close portrait on higher quality. Retain the chosen
    // hairstyle while the citizen passes the camera. Admit a new subject
    // only if the normal build budget wasn't already used by another rig.
    if(high&&settings.portraits){
      // At 42 degrees a pedestrian on the far pavement fills the same
      // pixels as a neighbour 2 m closer in chase. Keep the single-slot
      // promotion limit. The lower bound preserves the wide cockpit.
      const projection=camera?.isPerspectiveCamera?camera.projectionMatrix.elements[5]*.485:1
      const enter=Math.min(9.74,7.3*Math.max(1,projection))
      const close=[...chosen.values()].filter(o=>o.distance<enter+2.2&&o.coverage>.55)
      const cached=close.find(o=>this.near.some(item=>item.uid===o.uid&&item.rig.portrait))
      const foreground=cached??close.find(o=>o.distance<enter)
      if(foreground){
        const slot=this.near.find(item=>item.key===foreground.key)
        if(!slot||slot.rig.portrait||budget>0||!moving)foreground.portrait=true
      }
    }
    // A single outgoing actor may finish its fade while the replacement
    // arrives. Never build an additional model for a fade-out.
    if(high&&moving&&cap){
      const leaving=candidates.find(o=>!chosen.has(o.key)&&this.near.some(slot=>
        slot.uid===o.uid&&slot.key===o.key&&slot.seen===this.frame-1&&slot.lastAlpha>.051))
      if(leaving){leaving.retiring=true;chosen.set(leaving.key,leaving)}
    }
    if(settings.staged&&count&&level){
      this.prepareNear(route,chosen,count,settings.profiles,high&&settings.portraits)
      for(const [key,o] of chosen){
        const available=this.near.find(s=>s.key===key)
        const person=o.person??persona(o.type,o.actor,settings.profiles?.[o.actor])
        if(!available||available.profile!==person)chosen.delete(key)
        else if(!available.rig.portrait)o.portrait=false
      }
    }else this.cancelBuild()
    const target=visible.length&&pilot&&!settings.reduced&&['road','city','low'].includes(pilot.role)
    if(target){
      const person=persona(pilot.role,pilot.id,settings.profiles?.[pilot.id])
      riderCentre(this.rider,state.r??route.sample(state.s),state.lane??.647,dimensionsFor(person),person)
    }
    for(const o of visible){
      const {r,x,y,z}=o
      position.set(x,y,z)
      turn.setFromEuler(euler.set(r.pitch,r.yaw,r.bank,'YXZ'))
        .multiply(q.setFromAxisAngle(Y,o.angle))
      const a=o.person??persona(o.type,o.actor,settings.profiles?.[o.actor])
      const input={time:o.elapsed,travel:o.travel,speed:Math.abs(o.v),seed:o.seed,crowd:true}
      if(o.cruise)input.cruise=o.cruise
      if(target&&Math.abs(o.p-state.s)<26){
        input.rider=this.localRider.copy(this.rider).sub(position).applyQuaternion(q.copy(turn).invert())
      }
      let pose
      if(chosen.get(o.key)===o){
        let slot=this.near.find(item=>item.key===o.key)
        if(!slot){
          if(this.near.length<count){
            slot={rig:new Actor(root)}
            this.near.push(slot)
          }else{
            // The reservation set is complete before anything is evicted.
            for(const item of this.near){
              if(chosen.has(item.key))continue
              if(!slot||item.seen<slot.seen)slot=item
            }
          }
          slot.key=o.key
        }
        // Do not strip a close-up rig as it recedes. Reuse the same
        // head until eviction. The LRU is still bounded to six residents.
        const upgraded=o.portrait===true
        if(slot.profile!==a||upgraded&&!slot.rig.portrait||(!high&&!settings.staged&&slot.rig.portrait)){
          slot.rig.adopt(a,true,upgraded)
          slot.profile=a
        }
        const rig=slot.rig
        const before=slot.seen===this.frame-1&&slot.uid===o.uid?(slot.lastAlpha??0):0
        // The simplified hands and clothes have a visibly different
        // silhouette up close. Never dither them over a close portrait.
        const amount=!moving?o.alpha:o.distance<8.2?(o.retiring?0:o.alpha):o.retiring?
          Math.min(o.alpha,Math.max(0,before-dt/.092)):Math.min(o.alpha,before+dt/.105)
        slot.lastAlpha=amount;slot.seen=this.frame;slot.uid=o.uid;slot.retiring=o.retiring
        rig.root.visible=true
        rig.root.position.copy(position);rig.root.quaternion.copy(turn)
        pose=rig.update(input)
        rig.fade(amount)
        o.lod=2
        o.blend=amount
      }
      const mid=o.distance<(quality<1?17:39)
      o.lod??=mid?1:0
      batch.anchor.compose(position,turn,one)
      pose??=solve(a,input)
      // Use one grounding pass across all LODs. A fading compact actor and
      // its skinned replacement must never cast two contact shadows.
      batch.coverage=o.coverage
      // A commuter can be back in direct sun while the camera is still
      // below the bridge. Only attenuate the sun's projected silhouette.
      // Wheel, sole and soft occlusion shadows stay anchored in the shade.
      const shade=settings.sun?settings.shadeAtStation?.(o.p,o.lane,.936)??0:0
      const spill=(1-(r.cover??0))*(1-shade)*(quality<1?1:.158+.842*smooth(29,45,o.distance))
      if(settings.sun)localSun.copy(settings.sun).applyQuaternion(q.copy(turn).invert())
      batch.contact(a,pose,mid,settings.sun?localSun:null,spill)
      batch.coverage=Math.max(0,o.coverage-(o.blend??0))
      if(batch.coverage<.001)continue
      batch.pose(a,pose,mid)
    }
    batch.finish()
    return this.actors
  }
  dispose(){
    this.cancelBuild()
    for(const slot of this.near)slot.rig.dispose()
    this.near.length=0
    this.batch.dispose();this.root.removeFromParent()
    this.actors=[];this.visible=[]
  }
}

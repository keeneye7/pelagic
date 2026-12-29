import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {focusEyes,meterFor} from '../src/portraitLens.js'
import {Group,PerspectiveCamera,Vector3,Vector4} from 'three'
import {unpack,surfaces} from '../src/riderData.js'
import {profile,choices,tones} from '../src/fit.js'
import {gnmFace} from '../src/face.js'
import {apertures} from '../src/orbit.js'
import {timing,portraitLoads} from '../src/portraitMotion.js'
import {Performance,emotions} from '../src/facialMotion.js'
import {shieldPoint} from '../src/shield.js'
import {portraitSurface} from '../src/portraitSurface.js'
import {samplesFor,PortraitDown} from '../src/vellus.js'
import {expressionLines} from '../src/facialLines.js'
import {cartilage} from '../src/auricle.js'
import {shellGeometry} from '../src/helmetShell.js'
import {filaments} from '../src/fibre.js'
import {follicleMap} from '../src/complexion.js'
import {recipe,openRecipe,captureTake,applyTake,take} from '../src/wardrobe.js'

for(const asset of ['heads','surface','expressions','forms']){
  const b=readFileSync(new URL('../public/rider/'+asset+'.bin',import.meta.url))
  Object.assign(surfaces,unpack(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)))
}

test('a fitted lid and all tapered lashes close and reopen on the same side at every fit',()=>{
  const mask=surfaces['face.mask']
  for(const model of choices.model)for(const face of choices.face){
    const p=profile({model,face})
    const parent=new Group(),rig=gnmFace(parent,p)
    const g=rig.face.geometry
    const base=g.attributes.position.array,liner=parent.children.find(o=>o!==rig.face)
    const xyz=liner.geometry.attributes.position.array
    const open=xyz.slice(),normals=liner.geometry.attributes.normal.array,restNormals=normals.slice()
    const {eyes}=apertures(base,mask,g.index.array)
    assert.equal(eyes.length,2)
    for(const eye of eyes){
      assert.equal(eye.loop.length,40)
      assert.ok(eye.hi-eye.lo>.018)
      assert.ok(eye.loop.every(v=>v.x*eye.side>0))
    }
    assert.ok(g.morphTargetsRelative)
    assert.deepEqual(g.morphAttributes.position.map(a=>a.name),emotions)
    assert.equal(rig.stage.value,0)
    const shut=1.147+.374*timing(p)+.076
    rig.express(shut,1.8,17,false,false)
    let maxDrop=0
    for(let i=0;i<xyz.length;i+=3){
      assert.equal(xyz[i],open[i])
      assert.ok(Number.isFinite(xyz[i+1]+xyz[i+2]))
      maxDrop=Math.max(maxDrop,open[i+1]-xyz[i+1])
    }
    assert.ok(maxDrop>.003&&maxDrop<.017)
    assert.equal(rig.face.material.userData.closure.value,1)
    assert.notDeepEqual(normals,restNormals)
    rig.express(0,0,0,false,true)
    assert.deepEqual(xyz,open)
    assert.equal(rig.face.material.userData.closure.value,0)
    assert.deepEqual(normals,restNormals)
    rig.dispose()
  }
})

test('a sprint changes expression before heat, recovery clears the breath before the flush',()=>{
  const animation=new Performance(11),cue=new Vector4(),shape=[]
  function sample(i,load){
    animation.sample(i/60,cue,shape,load,6,false,false)
    for(const x of [...shape,...cue.toArray()])assert.ok(Number.isFinite(x))
    for(const v of shape)assert.ok(v>=0&&v<=1)
  }
  sample(0,0)
  for(let i=1;i<=60;i++)sample(i,2)
  assert.ok(animation.load>.95&&animation.heat<.28)
  assert.ok(shape[1]>.6&&shape[2]>.47)
  for(let i=61;i<=480;i++)sample(i,2)
  assert.ok(cue.w>.87)
  for(let i=481;i<=601;i++)sample(i,0)
  assert.ok(animation.load<.05&&cue.w>.62)
  sample(1,0)
  assert.equal(animation.heat,0)
})

test('facial effort previews are reversible and independent from live rider power',()=>{
  const rig=new Performance(8),cue=new Vector4(),shape=[]
  const held=(label,t=.55,reduced=false)=>{
    const squint=rig.sample(t,cue,shape,portraitLoads[label],0,reduced,true)
    return {squint,cue:cue.toArray(),shape:[...shape]}
  }
  const low=held('rest'),medium=held('tempo'),high=held('sprint')
  assert.ok(high.squint>medium.squint&&medium.squint>low.squint)
  assert.ok(low.shape[2]<medium.shape[2]&&medium.shape[2]<high.shape[2])
  held('tempo',101)
  assert.deepEqual(held('rest'),low)
  assert.deepEqual(held('sprint',1,true),held('sprint',6,true))
  const preview=recipe('Rest',profile(),{scene:'portrait',time:1,expression:'sprint',watts:0})
  const room={state:{watts:142},light(on){this.daylight=on}}
  applyTake(room,openRecipe(preview).pose)
  assert.deepEqual(captureTake(room),preview.pose)
  assert.equal(room.state.watts,0)
  assert.equal(room.expression,'sprint')
  assert.ok(!Object.hasOwn(take({...preview.pose,scene:'road'}),'expression'))
  for(const expression of [1,null,'oops',[]])
    assert.throws(()=>openRecipe({...preview,pose:{...preview.pose,expression}}))
})

test('shared pore, hair, skin fold and ear textures are cached with mip filtering',()=>{
  for(const make of [follicleMap,cartilage,filaments,expressionLines]){
    const tex=make(),{width,height,data}=tex.image
    assert.equal(make(),tex)
    assert.ok(tex.generateMipmaps)
    assert.equal(data.length,width*height*4)
    const signals=new Set()
    for(let i=0;i<data.length;i+=4)signals.add(data[i])
    assert.ok(signals.size>72)
  }
})

test('six helmet vents keep a continuous, symmetric shell on all routes',()=>{
  const a=new Vector3(),b=new Vector3(),c=new Vector3()
  for(const flags of [[],[true],[false,true],[false,true,true]]){
    const geo=shellGeometry(0x63dcff,0x16253a,...flags)
    const {position:p,normal:n}=geo.attributes,idx=geo.index.array
    for(let i=0;i<idx.length;i+=3){
      a.fromBufferAttribute(p,idx[i])
      b.fromBufferAttribute(p,idx[i+1]).sub(a)
      c.fromBufferAttribute(p,idx[i+2]).sub(a)
      assert.ok(b.cross(c).lengthSq()>1e-28,'collapsed triangle '+i/3)
    }
    const width=p.count/69,mid=(p.count-1)/2
    assert.equal(idx.length,68*(width-1)*6)
    assert.ok(n.getY(mid)>.96)
    let wells=0,prev=false
    for(let i=0;i<width;i++){
      const j=mid+i-(width-1)/2,k=2*mid-j
      assert.equal(p.getX(j)+p.getX(k),0)
      assert.equal(p.getY(j),p.getY(k))
      const t=Math.hypot(p.getX(j)/.104,(p.getY(j)-.035+.006*(p.getX(j)/.104)**2)/.107)
      const well=t<.942&&p.getY(j)>.056
      if(well&&!prev)wells++
      prev=well
    }
    assert.equal(wells,flags[2]?0:6)
    geo.dispose()
  }
})

test('portrait focus keeps both fitted eyes sharp through the orbit and fades out behind the rider',()=>{
  const out=new Vector4(),cam=new PerspectiveCamera(19,1.72,.05,24)
  const head={face:new Group(),centres:[new Vector3(-.031,.052,-.087),new Vector3(.031,.052,-.087)]}
  head.face.position.set(.16,1.46,.32)
  head.face.rotation.y=.38
  head.face.updateMatrixWorld()
  for(let i=0;i<72;i++){
    const turn=i*Math.PI/36,angle=turn+head.face.rotation.y
    cam.position.copy(head.face.position).add(new Vector3(-Math.sin(angle),.13,-Math.cos(angle)))
    cam.lookAt(head.face.position)
    cam.updateMatrixWorld()
    focusEyes(out,head,cam,1140)
    assert.equal(out.w,1140)
    for(const eye of head.centres){
      const z=-eye.clone().applyMatrix4(head.face.matrixWorld).applyMatrix4(cam.matrixWorldInverse).z
      assert.ok(Math.abs(out.x-z)<=out.z)
    }
    if(Math.cos(turn)>.65)assert.ok(out.y>0)
    if(Math.cos(turn)<0)assert.equal(out.y,0)
  }
  assert.deepEqual(focusEyes(out,null).toArray(),[0,0,0,0])
})

test('swatch metering stays bounded and retains the neutral exposure at the light end',()=>{
  assert.deepEqual(Object.keys(meterFor),Object.keys(tones))
  assert.ok(Object.values(meterFor).every(v=>v>=0&&v<=1))
  assert.equal(meterFor.lily,0)
  assert.ok(meterFor.ebony>meterFor.cocoa&&meterFor.cocoa>meterFor.umber)
})

test('both curved shields clear the skin across face, cheek and nose endpoints',()=>{
  for(const model of choices.model)for(const face of choices.face){
    const fit=profile({model,face})
    const head=gnmFace(new Group(),fit),p=head.face.geometry.attributes.position
    for(const nose of [-100,100])for(const cheeks of [-100,100]){
      head.reshape({...fit,nose,cheeks})
      for(const snow of [false,true]){
        let min=Infinity
        const width=shieldPoint(1,0,snow)[0]/Math.sin(1.275)
        for(let i=0;i<p.count;i++){
          const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
          if(z>-.03||y<-.035||y>.033)continue
          const u=.5+Math.asin(x/width)/2.55
          if(!(u>=0&&u<=1))continue
          const brow=shieldPoint(u,1,snow)[1],bottom=shieldPoint(u,0,snow)[1]
          const v=(y-bottom)/(brow-bottom)
          if(v<0||v>1)continue
          min=Math.min(min,z-shieldPoint(u,v,snow)[2])
        }
        assert.ok(min>.0035&&min<.025,model+' / '+face+' / '+min)
      }
    }
    head.dispose()
  }
})

test('portrait fibres stay bound to the edited skin and detach before a ride',()=>{
  const fit=profile({model:'female',face:'five'})
  const facial=gnmFace(new Group(),fit),{geometry}=facial.face
  const v=samplesFor(geometry,timing(fit))
  assert.ok(v.instanceCount>3000&&v.instanceCount<30000)
  for(const attr of ['movement0','movement1','movement2','anchorPoint','trait','follicleNormal']){
    assert.equal(v.attributes[attr].count,v.instanceCount)
    assert.ok(v.attributes[attr].array.every(Number.isFinite))
  }
  assert.ok(v.attributes.movement1.array.some(v=>v!==0))
  const hero={facial,profile:fit}
  const lamps=[1,-1].map(x=>({position:new Vector3(x,1,-1),target:new Group()}))
  const groom=new PortraitDown()
  const layer=groom.place(hero,lamps,1440)
  const detail=samplesFor(groom.high.geometry,timing(fit))
  assert.deepEqual(layer.geometry.attributes.anchorPoint.array,detail.attributes.anchorPoint.array)
  detail.dispose()
  assert.equal(layer.children[0],groom.brows)
  assert.ok(groom.brows.geometry.instanceCount>110)
  assert.equal(groom.brows.material.uniforms.load,layer.material.uniforms.load)
  layer.removeFromParent()
  assert.equal(layer.parent,null)
  assert.equal(groom.place(hero,lamps,720),layer)
  assert.equal(layer.material.uniforms.height.value,720)
  layer.removeFromParent()
  hero.profile={...fit,jaw:64}
  facial.reshape(hero.profile)
  const fresh=groom.place(hero,lamps,1600)
  assert.notEqual(fresh.geometry,layer.geometry)
  fresh.removeFromParent()
  groom.dispose();v.dispose();facial.dispose()
})

test('expression compression stays neutral at the protected rim and follows the sparse surface motion',()=>{
  const rig=gnmFace(new Group(),profile({model:'female',face:'five'}))
  const {strainX:x,strainY:y}=rig.face.geometry.attributes
  assert.ok(x.normalized&&y.normalized)
  for(const [channel,label] of emotions.entries()){
    const ids=surfaces[label+'.ids'],field=surfaces[label+'.strain']
    assert.equal(field.length,ids.length*2)
    const active=new Set(ids)
    let peak=-1,low=1
    for(let j=0;j<x.count;j++){
      const a=x.array[3*j+channel],b=y.array[3*j+channel]
      if(!active.has(j)||(surfaces['face.mask'][j]&(16|64|128))){
        assert.equal(a,128)
        assert.equal(b,128)
      }
      peak=Math.max(peak,(a-128)/640,(b-128)/640)
      low=Math.min(low,(a-128)/640,(b-128)/640)
    }
    assert.ok(peak>.03&&low<-.03&&peak<.2&&low>-.2)
    for(let j=0;j<ids.length;j++){
      assert.equal(x.array[3*ids[j]+channel],field[j*2])
      assert.equal(y.array[3*ids[j]+channel],field[j*2+1])
    }
  }
  rig.dispose()
})

test('the curved portrait remaps every landmark and updates blink, iris and expression data without moving the ride mesh',()=>{
  for(const model of choices.model)for(const face of choices.face){
    const p=profile({model,face,nose:68,smile:-77,cheeks:83,jaw:-81})
    const rig=gnmFace(new Group(),p)
    const base=rig.face.geometry
    const original=base.attributes.position.array.slice()
    const view=portraitSurface(base),hi=view.geometry
    const n=base.attributes.position.count
    assert.equal(hi.index.count-base.index.count,(hi.attributes.position.count-n)*6)
    assert.ok(hi.attributes.position.count>n+1000&&hi.attributes.position.count<n*2)
    assert.equal(new Set(view.lookup).size,hi.attributes.position.count)
    assert.deepEqual(base.attributes.position.array,original)
    function compare(a,b){
      assert.equal(a.itemSize,3)
      let delta=0
      for(let i=0;i<n;i++)for(let d=0;d<3;d++)
        delta=Math.max(delta,Math.abs(a.array[3*i+d]-b.array[3*view.lookup[i]+d]))
      assert.equal(delta,0)
      assert.ok(b.array.every(Number.isFinite))
    }
    for(const channel of ['position','normal'])for(const [i,delta] of base.morphAttributes[channel].entries())
      compare(delta,hi.morphAttributes[channel][i])
    rig.reshape({...p,iris:'slateEye'})
    rig.express(1.147+.374*timing(p)+.076,2,19,false,true)
    view.sync()
    for(const key of ['position','color','normal'])compare(base.attributes[key],hi.attributes[key])
    const pos=hi.attributes.position
    assert.equal(pos.updateRanges.length,1)
    assert.ok(pos.updateRanges[0].count<pos.array.length*.48)
    const version=pos.version
    view.sync()
    assert.equal(pos.version,version)
    rig.express(0,0,0,false,true)
    view.sync()
    compare(base.attributes.position,pos)
    assert.equal(rig.face.geometry,base)
    hi.dispose();rig.dispose()
  }
})

test('the two eyebrow arches have separate roots on every face, swept styles add a fine hairline',()=>{
  for(const model of choices.model)for(const face of choices.face){
    const p=profile({model,face,hair:model==='female'?'wave':'swell'})
    const rig=gnmFace(new Group(),p)
    const h=portraitSurface(rig.face.geometry).geometry
    const g=samplesFor(h,timing(p),p)
    const a=g.attributes.anchorPoint,d=g.attributes.trait
    const count=[0,0]
    let roots=0
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),y=a.getY(i)
      if(y>.041){roots++;continue}
      assert.ok(Math.abs(x)>.006&&y>.004&&y<.032)
      assert.ok(d.getX(i)*x>0)
      count[+(x>0)]++
    }
    assert.ok(count.every(n=>n>77&&n<1100),String([model,face,...count]))
    assert.ok(roots>500&&roots<5000)
    assert.equal(g.index.count,24)
    g.dispose();h.dispose();rig.dispose()
  }
})

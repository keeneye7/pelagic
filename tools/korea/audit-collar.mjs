// SPDX-License-Identifier: MIT
// Compare two narrow strips across the actual 121-node ring. This is a
// diagnostic, not a physical skin measurement: neckwear, hair and shadows
// can intersect a projected strip. Never obtain data from a connected device.
import {localPage} from './local-page.mjs'
import {strict as assert} from 'node:assert'
import {writeFile} from 'node:fs/promises'
process.env.PELAGIC_TIER='2'
const ledger={browser:'SwiftShader WebGL 2',pairs:[]}
await localPage(async({resize,open,wait,run,still,clean})=>{
  await resize(1344,797)
  await open('korea=people&lang=ko')
  await wait('lab.korea?.panel?.gallery?.actors.length')
  await run(()=>{
    const p=lab.korea.panel
    p.action('person/-1');p.action('fabric/satin')
    if(!p.gallery.portrait)p.action('portrait')
  })
  for(const [label,id,role,angle] of [
    ['collar-front',-1,'road',.29],['collar-angle',-1,'road',1.278],
    ['collar-side',-1,'road',1.614],['collar-left',-1,'road',-1.231],
    ['collar-low',9,'low',1.216],['collar-walk',8,'walk',1.27],
    ['collar-city',1,'city',1.18],['collar-fan',15,'fan',.875]
  ]){
    const sample=await run(async(id,role,angle)=>{
      const {surfaces}=await import('/src/riderData.js')
      const {g,korea}=lab,p=korea.panel,gal=p.gallery
      gal.show(role,id,id===-1?p.plan.profiles[-1]:{},false,true)
      gal.running=false;gal.time=1.78;gal.angle=angle
      gal.dirty=true;gal.frame(performance.now())
      const gl=g.ren.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
      const pixels=new Uint8Array(w*h*4)
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      const actor=gal.actors[0],{suit,facial:{face}}=actor.rig
      const seam=surfaces[actor.person.fit.model+'.seam'],cam=gal.cam
      const v=cam.position.clone(),other=v.clone(),n=v.clone(),after=v.clone()
      const rows=[]
      const read=(x,y)=>{
        const i=4*(Math.round(x)+Math.round(y)*w)
        return .2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2]
      }
      let maxTurn=0,maxGap=0
      const normals=face.geometry.attributes.normal
      for(let j=0;j<seam.length;j+=2){
        const a=seam[j],b=seam[j+1]
        face.getVertexPosition(a,v).applyMatrix4(face.matrixWorld)
        suit.mesh.getVertexPosition(b,other).applyMatrix4(suit.mesh.matrixWorld)
        maxGap=Math.max(maxGap,v.distanceTo(other))
        n.fromBufferAttribute(normals,a).transformDirection(face.matrixWorld)
        after.fromBufferAttribute(suit.mesh.geometry.attributes.normal,b)
          .transformDirection(suit.collar).transformDirection(suit.mesh.matrixWorld)
        maxTurn=Math.max(maxTurn,n.angleTo(after)*180/Math.PI)
        if(n.dot(other.copy(cam.position).sub(v).normalize())<.38)continue
        // Across the neck, along the wearer's local spine rather than the
        // screen y axis. This also covers the reclined or bent torso.
        other.set(0,1,0).transformDirection(suit.collar).transformDirection(suit.mesh.matrixWorld)
          .multiplyScalar(.003).add(v).project(cam)
        v.project(cam)
        const x=(v.x+1)*w*.5,y=(v.y+1)*h*.5
        const dx=(other.x-v.x)*w*.5,dy=(other.y-v.y)*h*.5
        const len=Math.hypot(dx,dy)
        if(!len||x<5||y<5||x>=w-5||y>=h-5)continue
        const step=n=>read(x+n*dx/len,y+n*dy/len)
        const delta=.5*(step(-1)+step(-2)-step(1)-step(2))
        rows.push(Math.abs(delta))
      }
      rows.sort((a,b)=>a-b)
      const quantile=q=>+rows[Math.floor(q*rows.length)].toFixed(3)
      const rect=g.canvas.getBoundingClientRect()
      return {role,id,angle,maxTurnDeg:+maxTurn.toFixed(6),maxGapMicrons:+(maxGap*1e6).toFixed(4),
        count:rows.length,medianDifference:quantile(.5),p90Difference:quantile(.90),
        shader:lab.shaderError,rect:{x:rect.x,y:rect.y,width:rect.width,height:rect.height,scale:1}}
    },id,role,angle)
    clean()
    assert.equal(sample.shader,'')
    assert.ok(sample.count>8&&sample.maxGapMicrons<1)
    await still(label,sample.rect)
    delete sample.rect
    console.log(label,sample.maxTurnDeg,sample.medianDifference,sample.p90Difference)
    ledger.pairs.push({label,...sample})
  }
})
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(ledger,null,2)+'\n')

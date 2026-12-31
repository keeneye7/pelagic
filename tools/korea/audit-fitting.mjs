// SPDX-License-Identifier: MIT
// Exercise real public-facing catalogue controls. The other strap check
// uses a tight instrumented lens so its edge traces remain reproducible.
import {strict as a} from 'node:assert'
import {writeFile} from 'node:fs/promises'
import {displays} from './displays.mjs'
import {localPage,softwareTitle} from './local-page.mjs'
import {riverWear} from '../../src/korea/people/identity.js'
const report={software:softwareTitle,models:[]}
await localPage(async({run,open,resize,still,wait,clean,requireBackend,messages})=>{
  for(const [id,who,lang] of [[8,'club-09','ko'],[-1,'yuna','en']]){
    const query='korea=people&person='+who+'&bike=city&look=commuter&lang='+lang
    await resize(1344,797)
    await open(query)
    await wait('lab.korea?.panel?.gallery?.actors[0]?.rig')
    await requireBackend()
    const model=await run(()=>{
      const p=lab.korea.panel,g=p.gallery
      if(g.running)document.querySelector('[data-kr="animation"]').click()
      const {id,role,gear,options}=g.actors[0].person
      const {accessory,jersey,shorts,inseam,clothes}=options
      return {id,role,view:g.fitting,running:g.running,profile:{accessory,jersey,shorts,inseam,clothes},
        gear:gear.accessory,text:document.querySelector('[data-kr="fitting"]').title,
        actual:document.querySelector('[data-pick="edit/clothes"]').value,
        sensor:lab.trainer.connected,angle:g.angle,language:document.documentElement.lang}
    })
    a.equal(model.id,id)
    a.equal(model.role,'city')
    a.equal(model.angle,3.42)
    a.equal(model.sensor,false)
    a.equal(model.language,lang)
    a.equal(model.gear,'sling')
    a.equal(model.text,lang==='ko'?'의상 확대':'Inspect clothing')
    a.equal(model.actual,'windbreaker')
    a.equal(model.view,true)
    a.equal(model.running,false)
    a.deepEqual(model.profile,riverWear)
    const records=[]
    for(const [width,height] of displays){
      await resize(width,height)
      const row=await run(()=>{
        const p=lab.korea.panel,g=p.gallery,actor=g.actors[0]
        g.dirty=true;g.frame(performance.now())
        const box=lab.g.canvas.getBoundingClientRect()
        const {left,top,width:w,height:h}=box
        const samples=[.055,.312,.493].map(y=>{
          const point=actor.rig.torso.localToWorld(g.cam.position.clone().set(0,y,0)).project(g.cam)
          return [left+.5*w*(point.x+1),top+.5*h*(1-point.y)]
        })
        const b=[...document.querySelectorAll('.kr-tools :is(button,a)')].map(el=>{
          const {left,right,top,width,height}=el.getBoundingClientRect()
          return {left,right,top,width,height,inside:el.clientWidth+1>=el.scrollWidth}
        })
        const a=document.querySelector('.kr-portraits').getBoundingClientRect()
        const el=document.querySelector('.kr-head[aria-pressed=true]')
        const q=el.getBoundingClientRect()
        const inset=Math.min(a.right-q.right,q.left-a.left,q.top-a.top,a.bottom-q.bottom)
        const action=document.querySelector('[data-kr=go]').textContent.trim()
        return {samples,b,inset,action,viewport:{left,right:box.right,top,bottom:box.bottom},shader:lab.shaderError}
      })
      a.equal(row.shader,'')
      a.ok(row.inset>=-1,JSON.stringify({width,height,inset:row.inset}))
      a.equal(row.action,lang==='ko'?'준으로 주행':'Ride as Yuna')
      const {left,right,top}=row.viewport
      a.equal(row.b.length,id===8?6:5)
      for(const [i,b] of row.b.entries()){
        a.ok(b.left>=(i?row.b[i-1].right:left)-1&&b.right<=right+1&&b.width>=24&&b.height>=24&&b.inside,
          JSON.stringify({width,height,b,i,row}))
      }
      const lower=Math.min(...row.b.map(x=>x.top))
      for(const [x,y] of row.samples)a.ok(x>=left&&x<=right&&y>=top&&y<lower,JSON.stringify({width,height,row}))
      records.push({width,height,action:row.action,inset:Math.round(row.inset),buttons:row.b.length,margin:Math.round(lower-row.samples[0][1])})
      if([320,390,568,744,1280].includes(width))await still('fitting-'+lang+'-'+width)
    }
    await resize(1120,720)
    const views=await run(()=>{
      const p=lab.korea.panel,g=p.gallery,seen=[]
      for(const event of ['orbit','portrait','fitting','compare','fitting','fitting']){
        document.querySelector('[data-kr="'+event+'"]').click()
        seen.push([g.actors.length,g.fitting,g.portrait,g.angle,g.actors[0].person.gear.accessory])
      }
      return seen
    })
    a.deepEqual(views.map(row=>row.slice(0,3)),[
      [1,true,false],[1,false,true],[1,true,false],[3,false,false],[1,true,false],[1,false,false]
    ])
    a.ok(views[0][3]>model.angle)
    a.deepEqual(views.map(row=>row[4]),['sling','none','sling','sling','sling','sling'])
    clean()
    report.models.push({query,model,records,views})
    console.log(who,records.length,'clothing close-ups')
  }
  report.warnings=[...new Set(messages)].slice(0,10)
})
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(report,null,2)+'\n')

// Rider studio chapter. Each panel is an independent render of the same
// 3D assets used on the route. There is no video, photo or remote media.
import {shot} from '../../src/takes.js'
import {catalog,mergeLook} from '../../src/wardrobe.js'
const [mina,iris,jin,nora]=catalog()
const studio=(view,seconds,people)=>({...shot('coast',24,0,seconds,0,0,0,false),
  view,looks:people.map(person=>person.fit||person)})
const ride=(title,credit,take,person)=>({...take,title,credit,looks:[person.fit]})
const hair=mergeLook(mina.fit,iris.fit,'hair')
const outfit=mergeLook(hair,iris.fit,'outfit')
const shoes=mergeLook(outfit,iris.fit,'shoe')
export const riderFilm=[
  studio('portrait',4,[mina]),
  studio('faces',5,[mina,iris,jin,nora]),
  studio('wardrobe',6,[mina,iris,{...nora.fit,outfit:'raceKit',jersey:'midnight',shorts:'graphite'}]),
  studio('swap',5,[mina,hair,outfit,shoes]),
  studio('warm',5,[shoes]),
  studio('compare',4,[{...iris.fit,jersey:'lagoon',height:175,outfit:'raceKit'},
    {...jin.fit,jersey:'lagoon',height:175,bike:'aero',paint:'orchid'}]),
  studio('pedal',5,[mina]),
  ride('Tokyo    /    Sumida','MLIT Japan · Project PLATEAU',shot('tokyo',2430,0,5,12,181,1.32,false),mina),
  ride('Seoul    /    Banpo','© OpenStreetMap contributors via Overture',shot('seoul',1361,2,5,12,205,3.7,false),nora),
  ride('Verbier    /    Powder','Terrain · swisstopo',shot('powder',7178,0,5,16,142,1.43,false),jin),
  ride('Open ocean','',shot('surf',748,2,6,15,178,1.7,false),iris),
  studio('outro',5,[iris])
]

export async function projection(lab,clip,w,h){
  const {room,g}=lab
  const paper=document.createElement('canvas')
  paper.width=w;paper.height=h
  const ctx=paper.getContext('2d',{alpha:false})
  const sx=w/1920
  const ink='#112f3b',cream='#fcfbf2',orange='#fa5f31'
  const p=clip.looks
  const swapping=clip.view==='swap'
  const pw=swapping?Math.round(.565*w):Math.round(w/p.length)
  await Promise.all([document.fonts.load('italic 800 96px "Barlow Condensed"'),document.fonts.load('700 32px Space')])
  const text=(str,x,y,size,wide=false,color=ink,align='left',tracking=0)=>{
    ctx.fillStyle=color
    ctx.textAlign=align
    ctx.font=wide?'italic 800 '+size+'px "Barlow Condensed"':'700 '+size+'px Space'
    ctx.letterSpacing=tracking+'px'
    ctx.fillText(str,x,y)
  }
  const line=(x,y,width,height,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,width,height)}
  const smooth=t=>t*t*(3-2*t)
  const move=(a,b,f)=>a+(b-a)*(.29*f+.71*smooth(f))
  let people=[]
  const scene=clip.view
  let samples
  if(swapping){
    const {partStrip}=await import('/src/characterCard.js')
    const {catalog}=await import('/src/wardrobe.js')
    const actor=catalog()[1]
    g.hero.configure(actor.fit)
    samples=partStrip(room,actor.pose,320)
  }
  if(scene){
    if(!room)throw Error('Expected the rider studio')
    people=p.map((profile,i)=>{
      const person=i?new g.hero.constructor(g.scene,false,g.light):g.hero
      person.configure(profile)
      person.root.removeFromParent()
      return person
    })
    room.g=Object.create(g)
    room.camera.aspect=pw/h
    room.camera.clearViewOffset()
    if(scene==='faces')room.camera.setViewOffset(pw,h,pw*.182,h*.166,pw*.636,h*.636)
    room.light(scene==='outro'||scene==='warm'||scene==='compare')
    if(scene==='portrait'||scene==='outro')room.camera.setViewOffset(w,h,-w*.166,0,w,h)
    room.camera.updateProjectionMatrix()
    g.ren.setSize(pw,h,false)
    room.target.setSize(pw,h)
    room.clearance=1.315
    Object.assign(room,{moving:false,bikeOnly:false,detail:false,zoom:0,kind:'road'})
  }
  function image(t,index){
    const f=t/clip.seconds
    const actor=people[index]
    room.g.hero=actor;room.scene.add(actor.root)
    const portrait=scene==='portrait'||scene==='outro'||scene==='faces'
    const standing=scene==='wardrobe'||scene==='warm'||swapping
    let pitch=.06,yaw=0
    if(scene==='portrait')yaw=move(2.08,3.18,f)
    if(scene==='outro')yaw=move(2.99,2.46,f)
    if(scene==='faces')yaw=move(3.35,2.36,f)+.103*index
    if(scene==='wardrobe')yaw=move(3.13,.04,f)
    if(swapping)yaw=move(2.89,2.36,f)
    if(scene==='warm'){yaw=move(2.36,1.168,f);pitch=.109}
    if(scene==='compare'){yaw=move(.06,.83,f);pitch=.208}
    if(scene==='pedal'){yaw=move(1.7,-.12,f);pitch=.175+.058*Math.sin(Math.PI*f)}
    const pose=swapping&&f>=.8
    const time=scene==='warm'?1.125+f*3.125:pose?1.125*smooth((f-.8)*5):.342+t
    if(scene==='warm')room.clearance=1.152
    Object.assign(room,{angle:yaw,goal:yaw,pitch,standing,portrait,exercise:scene==='warm'||pose,time,dirty:true})
    room.frame(0)
    ctx.drawImage(g.canvas,swapping?w-pw:index*pw,0,pw,h)
    actor.root.removeFromParent()
  }
  return seconds=>{
    ctx.setTransform(1,0,0,1,0,0)
    const progress=seconds/clip.seconds
    const step=Math.min(4,Math.floor(progress*5))
    if(swapping)image(seconds,Math.min(3,step))
    else if(scene)for(let i=0;i<p.length;i++)image(seconds,i)
    else ctx.drawImage(g.canvas,0,0,w,h)
    ctx.setTransform(sx,0,0,sx,0,0)
    const title=scene==='portrait',end=scene==='outro'
    if(swapping){
      const left=(w-pw)/sx
      line(0,0,left,1080,ink)
      text('PELAGIC   /   LIBRARY',84,104,28,false,'#82efdb','left',4)
      text('Mina  ×  Iris',80,226,93,true,cream)
      text('Keep the face and fit',83,285,32,false,cream)
      const tags=['Ponytail','Two-piece','Ink lace','Warm-up']
      for(let i=0;i<4;i++){
        const x=84+i%2*348,y=351+Math.floor(i/2)*317
        const active=step>i
        line(x,y,316,286,active?'#83f1de':'#294655')
        line(x+4,y+4,308,219,'#f0ede7')
        ctx.drawImage(samples,i*320,0,320,320,x+47,y+4,220,220)
        text(tags[i],x+20,y+266,28,false,active?ink:cream)
        text(active?'ON':'—',x+294,y+265,23,false,active?ink:cream,'right')
      }
      line(84,1018,665*progress,5,orange)
      return paper
    }
    if(title||end){
      line(117,218,63,9,orange)
      text(title?'PELAGIC   /   CYCLING':'PRIVATE PREVIEW   /   WEBGL',117,286,32,false,ink,'left',3)
      if(title){
        text('RIDER',108,531,236,true)
        text('STUDIO',108,727,236,true)
        text('Portraits, gear and motion',117,819,39)
      }else{
        text('PELAGIC',104,585,216,true)
        text('Rider library',117,691,62)
        text('1.1.0    /    PREVIEW 03',117,771,30,false,ink,'left',2)
      }
    }else if(scene){
      if(['wardrobe','faces','pedal'].includes(scene)){
        const tint=ctx.createLinearGradient(0,866,0,1080)
        tint.addColorStop(0,'rgba(8,25,34,0)')
        tint.addColorStop(1,'rgba(8,25,34,.52)')
        line(0,866,1920,214,tint)
      }
      text('PELAGIC',61,79,49,true)
      if(scene==='faces'){
        const names=['Mina','Iris','Jin','Nora']
        for(let i=0;i<p.length;i++){
          const cell=1920/p.length
          if(i)line(cell*i-1,0,2,1080,'#ffffff87')
          text(names[i],(i+.5)*cell,1010,47,true,cream,'center')
        }
      }else if(scene==='warm'){
        text('SAVED POSE',64,901,25,false,ink,'left',3)
        text('Warm-up',62,995,79,true,ink)
      }else if(scene==='wardrobe'||scene==='compare'){
        const labels=scene==='wardrobe'?['Mist    /    Training','Iris    /    Two-piece','Midnight    /    Race']:['Female    /    175 cm','Male    /    175 cm']
        for(let i=0;i<p.length;i++){
          const cell=1920/p.length
          if(i)line(cell*i-1,0,2,1080,'#ffffff87')
          if(scene==='compare')text(labels[i],(i+1)*cell-54,78,30,false,ink,'right')
          else text(labels[i],(i+.5)*cell,1020,32,false,cream,'center')
        }
      }else{
        text('Aero    /    Pearl',64,1014,36,false,cream)
      }
    }else{
      const shade=ctx.createLinearGradient(0,853,0,1080)
      shade.addColorStop(0,'rgba(5,16,26,0)')
      shade.addColorStop(1,'rgba(5,16,26,.67)')
      ctx.fillStyle=shade;ctx.fillRect(0,853,1920,227)
      text(clip.title,63,1013,47,false,cream)
      if(clip.credit)text(clip.credit,1858,1040,23,false,cream,'right')
    }
    return paper
  }
}

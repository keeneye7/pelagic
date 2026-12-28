// Identical profile, camera, light and crank. A single field differs.
export async function compareHair(lab){
  const {capture}=await import('/src/characterCard.js')
  const {catalog}=await import('/src/wardrobe.js')
  const {room,g}=lab
  const rider=catalog().find(r=>r.name==='Yuna')
  const paper=document.createElement('canvas')
  paper.width=2400;paper.height=2072
  const ctx=paper.getContext('2d',{alpha:false})
  const ink='#112f3b'
  ctx.fillStyle='#f8f7f2';ctx.fillRect(0,0,paper.width,paper.height)
  await Promise.all([document.fonts.load('italic 800 88px "Barlow Condensed"'),document.fonts.load('700 32px Space')])
  function label(str,x,y,size,align='left',wide=false){
    ctx.font=wide?'italic 800 '+size+'px "Barlow Condensed"':'700 '+size+'px Space'
    ctx.textAlign=align;ctx.fillStyle=ink;ctx.fillText(str,x,y)
  }
  label('PELAGIC',54,97,84,'left',true)
  label('YUNA    /    HARDTOP',1198,88,42,'center')
  label('RIDER STUDIO     05',2346,86,29,'right')
  ctx.imageSmoothingQuality='high'
  const previous=g.hero.profile
  try{
    for(const [i,hair] of ['wave','cascade'].entries()){
      const y=145+i*946
      g.hero.configure({...rider.fit,hair})
      room.dirty=true;room.frame(0)
      capture(room,photo=>{
        room.light(true)
        const x=54
        ctx.drawImage(photo('head',3.48,704,852,'grey',1.5),x,y)
        ctx.drawImage(photo('body',.215,403,852,'grey',1.5),x+710,y)
        ctx.drawImage(photo('cycling',0,1173,852,'grey',1.5,
          {scene:'road',angle:.934,pitch:.177,watts:242,time:.49,daylight:true}),x+1119,y)
      })
      label(i?'02     Sport tie':'01     Loose waves',54,y+905,37)
      label('168 cm     /     242 W',2346,y+905,28,'right')
    }
  }finally{
    g.hero.configure(previous)
    room.dirty=true;room.frame(0)
  }
  return paper
}

// Development only. In a fresh unpaired Vite tab on the requested route,
// await (await import('/tools/repeat-lighting.mjs')).repeatLighting()
// Reload the tab afterwards to discard the staged camera and course time.
import {prepareStudy,compareStudy,measureStudy,waterProbe,reflectionSweep} from './lighting-study.mjs'
import {survey,routeCoverage} from './fall-study.mjs'

const cuts={
  winter:{pov:1,s:4660,t:2.4,speed:16,watts:153,light:0},
  surf:{pov:0,s:765,t:1.75,speed:15,watts:153,light:0}
}

function falls(lab){
  const width=1600,height=900
  const scenes={falls:{inspection:true,s:1650,t:3.28},riverside:{inspection:false,s:7400,t:2.4}}
  const stats=[]
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=height
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  const study=survey(lab,width,height)
  try{
    for(const [name,scene] of Object.entries(scenes)){
      let pose,reference
      for(const stage of ['base','surface','restore']){
        const camera=study.shot(stage==='surface',scene)
        pose??=camera
        if(camera!==pose)throw Error('Changed camera at '+name)
        ctx.drawImage(lab.g.canvas,0,0)
        const channels=ctx.getImageData(0,0,width,height).data
        reference??=channels
        let sum=0,count=0
        for(let i=0;i<channels.length;i+=4){
          const delta=Math.abs(channels[i]-reference[i])+Math.abs(channels[i+1]-reference[i+1])+
            Math.abs(channels[i+2]-reference[i+2])
          sum+=delta
          if(delta>=12)count++
        }
        stats.push([name,stage,count,sum/(width*height*3)])
      }
    }
    return {scenes,stats,width,height}
  }finally{study.dispose()}
}

export async function repeatLighting({lightweight=false,timers=true}={}){
  const lab=window.lab
  if(!lab||lab.screen!=='home'||lab.trainer.connected||lab.trainer.device||lab.room)
    throw Error('Start a fresh, unpaired Pelagic development tab on the home screen')
  const route=lab.ride.mode
  if(route==='seoul')return {reflections:reflectionSweep(lab)}
  if(route==='yosemite')return {falls:falls(lab),coverage:routeCoverage(lab)}
  if(!Object.hasOwn(cuts,route))throw Error('Choose surf, winter, seoul or yosemite')
  const clip=cuts[route]
  const [w,h]=lightweight?[794,521]:[1280,720]
  const study=prepareStudy(lab,w,h,lightweight)
  try{
    const compare=compareStudy(lab,study,clip)
    const cost=timers?await measureStudy(lab,study,clip):null
    const report={compare,cost}
    if(route==='surf')report.motion={
      baseline:waterProbe(lab,study,undefined,'base'),metrics:waterProbe(lab,study)
    }
    return report
  }finally{study.dispose()}
}

// Compare the two ways to supply foam samples in the high-quality shader.
// No grading. "surface" is the image reference for this comparison.
export async function compareFoam(){
  const lab=window.lab
  if(lab?.ride.mode!=='surf')throw Error('Open the surf course')
  const study=prepareStudy(lab)
  try{
    const day=cuts.surf,dusk={...day,s:698,t:1.29,light:1,watts:178}
    const order=['surface','base','reuse']
    return {
      reference:'surface',
      day:compareStudy(lab,study,day,order),
      dusk:compareStudy(lab,study,dusk,order),
      cost:await measureStudy(lab,study,day,{order,rounds:6,frames:12}),
      motion:waterProbe(lab,study,undefined,'reuse')
    }
  }finally{study.dispose()}
}

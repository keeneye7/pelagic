// SPDX-License-Identifier: MIT
// Same game, same Yuna, same projected road. A timestamp is a nearby
// comparison frame, not GPS embedded in a recording. Only original
// game pixels are written. No sampling of actual hardware.
import {strict as a} from 'node:assert'
import {mkdir,writeFile} from 'node:fs/promises'
import {parseArgs} from 'node:util'
import {resolve,join} from 'node:path'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {localPage,softwareTitle,testGPU} from './local-page.mjs'
import {init,loadPage,draw,collectGLSL,shaderList} from '../gpu/cases.mjs'
import {getApproach} from '../../src/korea/approach.js'

const {values:v}=parseArgs({options:{
  out:{type:'string'},through:{type:'boolean'},detail:{type:'string'},width:{type:'string'},
  sky:{type:'string'},landmarks:{type:'boolean'},shaders:{type:'string'},only:{type:'string'},crowd:{type:'string'},quality:{type:'string'}
}})
const route=v.through?'kr-cross-03':'kr-river-01'
const station=getApproach(route,'seongsu').station
const renderer=testGPU?'webgpu':'webgl2'
const quality=Number(v.quality??2)
const width=Number(v.width??960),height=Math.round(width*9/16),seed=7219321
const settings={width,height,quality,seed,detail:v.detail??'native',draws:2}
const samples=[
  ['forest',-139,3983],['inlet',-99,3990],['willow',-72,3995],
  ['west',-56,3997.5],['lift',-47,3999],['plate',-31,4001],['limit',-26,4002],['shadow',-15,4003.5],['pier',-8,4005],
  ['workout',0,4006],['crosswalk',11,4008],['out',21,4009],['bank',37,4011],
  ['posts',50,4013],['ramp',65,4015],['fork',79,4017],['turn',99,4020],
  ['rail',148,4027],['slow',281,4049],
  // Alternate brackets by identifiable landmarks, not a claim of a
  // frame-accurate trace. In several places the feature alignment is
  // stronger than the constant-speed first estimate.
  ['solar',-41.7,4002],['asphalt',-19.8,4004],['crest',26.1,4011],
  ['approach',47.6,4013],['channel',54.4,4015],['split',90.1,4020],['distant',290,4051],
  ['chase',-56,0,0],['rear',9,0,0],['escape',32,0,0],
  ['under',0,0,1],['side',39.4,0,1],['water',178,0,1],
  ['entry',-56,0,3],['face',0,0,3],['sun',37,0,3],['overview',83,0,2]
]
// An independent time-to-station hypothesis. Only two anchors are used:
// a crossing immediately in front (18.14 m paint, rider about 4 m short)
// and the oblique ramp crossing (OSM way 967697614). The difference in
// times sets one constant speed. No local adjustment or image matching.
const anchors=[[4009,14],[4049,316.5]]
const survey=[
  [3983,'forest'],[3990,'inlet'],[3995,'willow'],[3999,'lift'],[4001,'plate'],
  [4002,'limit'],[4003.5,'shadow'],[4004,'repair'],[4005,'pier'],[4006,'workout'],
  [4007,'arrows'],[4008,'crosswalk'],[4009,'out'],[4011,'bank'],[4013,'posts'],
  [4015,'ramp'],[4017,'fork'],[4020,'turn'],[4027,'rail'],[4049,'slow'],[4051,'shaft']
].map(([t,key])=>{
  const [[a,x],[b,y]]=anchors
  return [key,x+(y-x)/(b-a)*(t-a),t]
})
const suite=v.landmarks?survey:samples
const select=v.only?.split(',')
const list=select?select.map(id=>suite.find(r=>r[0]===id)):suite
a.ok(v.out&&list.every(Boolean)&&list.length&&[0,1,2,3].includes(quality))
const out=resolve(v.out)
await mkdir(out,{recursive:true})
function mean(image,x,y,w,h){
  const ctx=createCanvas(image.width,image.height).getContext('2d')
  ctx.drawImage(image,0,0)
  const rgba=ctx.getImageData(x*width,y*height,w*width,h*height).data
  const sum=[0,0,0]
  let black=0,white=0
  for(let i=0;i<rgba.length;i+=4){
    for(let k=0;k<3;k++)sum[k]+=rgba[i+k]
    const y=rgba[i]*.2126+rgba[i+1]*.7152+rgba[i+2]*.0722
    if(y<8)black++
    if(y>247)white++
  }
  const m=x=>+(4*x/rgba.length).toFixed(5)
  const rgb=sum.map(m)
  return {rgb,luma:+(.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]).toFixed(3),black:m(black),white:m(white)}
}
const report={software:softwareTitle,settings,route,station,rows:[]}
if(v.landmarks)report.anchors=anchors
if(v.shaders)a.ok(!testGPU&&v.shaders.endsWith('.json'),'Shader corpus requires a WebGL 2 run')
await localPage(async page=>{
  await page.resize(width,height)
  await page.call('Page.addScriptToEvaluateOnNewDocument',{source:
    '('+init.toString()+')('+JSON.stringify(page.base)+','+JSON.stringify(settings)+')'})
  if(v.shaders)await page.call('Page.addScriptToEvaluateOnNewDocument',{source:
    '('+collectGLSL.toString()+')('+JSON.stringify(page.base)+')'})
  report.info=await loadPage(page,renderer,settings)
  for(const [id,d,seconds,view=4] of list){
    const t=+Math.max(0,(58+d)/6.5).toFixed(6)
    const spec={id,route,s:station+d,view,t,watts:180,rpm:84,speed:6.5,sky:Number(v.sky??0),seed:7,
      density:Number(v.crowd??2),pilot:{id:-1,role:'road'},cast:null,moving:false}
    const row=await page.run(draw,spec,settings)
    a.deepEqual(row.pixels,[width,height])
    a.equal(row.view,view)
    await page.still(id)
    page.clean()
    const file=await loadImage(join(out,id+'.png'))
    const frame=mean(file,0,0,1,1)
    a.ok(frame.black<.45&&frame.white<.35)
    const walk=await page.run((s,id)=>{
      const {g}=lab
      const item=[...g.korea.stages.entries()].find(([key])=>key.mode===id)
      const r=item[0].sample(s,true)
      return {shade:item[1].district.shade(s),foot:r.walkHeight,scene:g.ren.info.render.triangles}
    },spec.s,route)
    const road=view===4?mean(file,.32,.522,.36,.131):null
    console.log(id,d,view,road?.luma,frame.luma,walk.shade.toFixed(2))
    report.rows.push({id,d,seconds,view,walk,frame,road,state:row})
  }
  if(testGPU)report.cache=await page.run(()=>lab.g.gpu.compile.stats)
  if(v.shaders){
    const programs=[]
    await shaderList(page,new Map(),programs,new Map())
    await writeFile(v.shaders,JSON.stringify({programs}),{flag:'wx'})
    console.log('Distinct GLSL programs',programs.length)
  }
  report.warnings=[...new Set(page.messages)].slice(0,10)
},{screens:out})
await writeFile(join(out,'passage.json'),JSON.stringify(report,null,2)+'\n')

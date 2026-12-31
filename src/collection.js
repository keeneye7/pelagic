import {zipSync,unzipSync,strToU8} from 'three/addons/libs/fflate.module.js'
import {haircut,helmetStyle,kits,shortDyes,cssColor,hem} from './fit.js'
import {openRecipe,recordId,take} from './wardrobe.js'
import {studioRig} from './openStudio/look.js'

// A two-person Open Studio comparison exports one selected actor. Read
// only the fit and Yuna pattern, never the prompt or the scene timeline.
function selectedRider(raw){
  const {actors,selected}=raw.scene??{}
  if(![1,2].includes(raw.version)||!Array.isArray(actors)||![1,2].includes(actors.length)||
    !Number.isInteger(selected)||selected<0||selected>=actors.length)throw Error('Invalid scene')
  const {name,fit,shape,fabric,id}=actors[selected]??{}
  const card=openRecipe({format:'pelagic-rider',version:1,name,fit,pose:take({scene:'stand'})})
  if(id!==4||!studioRig(card.fit)||card.fit.outfit!=='contour')return card
  if(typeof shape?.enabled!=='boolean')throw Error('Missing studio shape')
  const {enabled,fullness,support,round=false,dynamic=true}=shape
  return openRecipe({...card,fit:{...card.fit,studioFabric:fabric?.mode??'fitted',
    studioFullness:enabled?fullness:0,studioSupport:support,studioRound:round,studioDynamic:dynamic}})
}

// Only read our own small, uncompressed settings entry. Never extract a
// directory or open images, links or scripts from a file chosen by a user.
export async function readSettings(file){
  const suffix=file.name.toLowerCase()
  const zip=suffix.endsWith('.zip')
  if(!file.size||file.size>(zip?64*1024*1024:32768))throw Error('Invalid size')
  let bytes=new Uint8Array(await file.arrayBuffer())
  if(zip){
    let seen=0
    const archive=unzipSync(bytes,{filter:entry=>{
      if(entry.name!=='pelagic.json')return false
      if(++seen!==1||entry.compression!==0||entry.size!==entry.originalSize||entry.size>32768)
        throw Error('Invalid rider entry')
      return true
    }})
    bytes=archive['pelagic.json']
    if(!bytes||!bytes.length||bytes.length>32768)throw Error('Missing rider settings')
  }
  const raw=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))
  return !zip&&raw?.format==='open-studio'?selectedRider(raw):openRecipe(raw)
}

// A self-contained, one-rider export following Character Lab's documented
// v3/v1 file layouts. Names are metadata only. Paths use fresh local IDs.
const styles={
  swell:['Layered wave','short'],wave:['Long waves','waist length'],cascade:['Sport ponytail','long'],crop:['Textured crop','short'],tail:['High ponytail','long'],braid:['High braid','long'],
  knot:['Low chignon','tied back'],bob:['Bob','chin length'],long:['Loose hair','long'],
  half:['Half ponytail','long'],twins:['Twin tails','long'],sideTail:['Side ponytail','long']
}
const shoes={
  dial:['Pearl dial','off-white','two cable dials','crossed tension wires'],
  lace:['Ink lace','blue-black','pale crisscross laces','blue-grey piping'],
  strap:['Clay strap','clay brown','two dark straps','brass-colored fasteners']
}
const look={
  raceKit:['Road set','short-sleeved zip jersey','bib shorts','stretch jersey','flat seams'],
  tank:['Training set','scoop-neck tank top','training shorts','heather knit','double coverstitch'],
  contour:['V-Core + Contour','V-neck athletic support top','high-waisted Contour cycling shorts','compression jersey','curved yoke, double stitching and reflective tabs'],
  hardtop:['Hardtop','high-support athletic crop top','high-waisted fitted cycling shorts','technical rib knit','crossed straps and bonded hem'],
  noir:['City dress','ribbed camisole','cycling shorts and wrap skirt','compact rib knit','satin binding'],
  duo:['Racerback set','racerback sports crop top','cycling shorts','stretch knit','contrast piping']
}
function describe(nameEn,fields){
  const prompt=Object.entries(fields).filter(([key])=>key!=='selfie').flatMap(([,v])=>v).join(', ')
  return {name:nameEn,nameEn,desc:prompt,prompt,tags:[nameEn],fields}
}
function gesture(pose){
  const scene=pose?.scene||'stand'
  const angle=Math.acos(Math.cos(pose?.angle??Math.PI))
  const camera=angle<.33?'rear view':angle>2.81?'front view':angle<1.3?'rear three-quarter view':angle>1.85?'front three-quarter view':'side view'
  let text='weight slightly to one side, hands down, one foot forward',name='Relaxed stance'
  if(scene==='warm'){
    name='Warm-up'
    const fraction=.5-.5*Math.cos(2*Math.PI*pose.time/4.25)
    text=fraction<.14?'standing upright at rest':fraction<.7?'partial squat with arms reaching forward':'squat with hips back, both arms extended'
  }else if(['road','powder','trail'].includes(scene)){
    name='Cycling'
    text='bent forward, hands at handlebar height, legs in a pedal stroke'
  }
  return describe(name,{pose:text,camera,framing:'full length',mood:'focused',selfie:'No'})
}
export function parts(fit,take){
  const style=haircut(fit)
  const [cut,length]=styles[style],riding=helmetStyle(fit)
  const styling=riding===style?cut:cut+', '+styles[riding][0].toLowerCase()+' under the helmet'
  const bangs=style==='crop'?'brushed up':{part:'parted',swept:'side swept',slick:'swept back'}[fit.fringe]
  const tint={espresso:'espresso brown',ink:'black',umber:'chestnut',copper:'copper',gold:'blond',silver:'silver'}[fit.tint]
  const [set,top,bottom,fabric,trim]=look[fit.outfit]
  const lengthNote=hem(fit)<-.29?'lower thigh':hem(fit)<-.23?'mid thigh':'upper thigh'
  const palette=kits[fit.jersey].slice(0,['tank','noir'].includes(fit.outfit)?1:3).map(cssColor)
  if(fit.shorts!=='matching')palette.push(cssColor(shortDyes[fit.shorts]))
  const [closure,color,...details]=shoes[fit.footwear]
  const pose=gesture(take)
  return {
    hair:describe(cut,{length,bangs,texture:['wave','cascade','swell'].includes(style)?'loose waves':'smooth strands',color:tint,styling}),
    outfit:describe(set,{silhouette:'fitted athletic two-piece',pieces:[top,bottom],layers:fit.outfit==='noir'?['cycling liner','wrap skirt']:['single layer'],
      fabrics:[fabric],details:[trim,lengthNote+' hem',...fit.jewel==='plain'?[]:[fit.jewel==='drop'?'silver drop earrings':'gold drop earrings']],palette}),
    shoe:describe(closure,{style:'road cycling shoes',toe:'rounded',heel:'low',material:'smooth synthetic upper',
      color,details:[...details,'perforated toe','dark cleated sole']}),
    pose
  }
}
const json=data=>strToU8(JSON.stringify(data,null,2)+'\n')
const dimensions=canvas=>({width:canvas.width,height:canvas.height})
const signature=[137,80,78,71,13,10,26,10]
export function png(canvas){
  const url=canvas.toDataURL('image/png')
  if(!url.startsWith('data:image/png;base64,'))throw Error('Image unavailable')
  const b64=url.slice(22)
  const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(b64):Uint8Array.from(atob(b64),c=>c.charCodeAt(0))
  if(bytes.length>20*1024*1024||signature.some((b,i)=>b!==bytes[i]))throw Error('Invalid PNG')
  return bytes
}
export function collect(raw,template,card,views,assets,still,bikes){
  const rider=openRecipe(raw),{fit,name}=rider
  if(!['studio','lineup'].includes(template))throw Error('Unknown layout')
  const now=new Date().toISOString(),when={createdAt:now,updatedAt:now}
  const id=recordId('char'),referenceImageIds=[],assetIds=[],assetLabels=[]
  const files={'pelagic.json':json(rider)},types={},sources=[]
  const addImage=canvas=>{
    const key=recordId('img')
    const bytes=png(canvas)
    files['images/'+key+'.png']=bytes
    return {key,bytes}
  }
  for(const tag of ['front','side','back']){
    const {key,bytes}=addImage(views[tag])
    referenceImageIds.push(key)
    const source='_sources/ref_'+key+'.png'
    sources.push(source)
    files['library/'+source]=bytes
  }
  const character={
    schemaVersion:3,id,profile:{name,gender:fit.model,age:'Adult',region:'',height:fit.height+' cm',
      occupation:'',hobbies:'Cycling',personality:''},
    notes:'Original adult Pelagic rider. The three references show the same fitted 3D model.',
    referenceImageId:referenceImageIds[0],referenceImageIds,referenceSource:'generated',
    referencePrompt:'Pelagic studio full-length neutral stance, front, side and rear.',
    card:{imageId:addImage(card).key,template,prompt:'Pelagic multi-angle '+template+' sheet in the selected cycling kit.',
      ...dimensions(card),createdAt:now},...when
  }
  const reference='_sources/ref_'+recordId('pose')+'.png'
  const view=png(still)
  files['library/'+reference]=views.pose?png(views.pose):view
  for(const [type,data] of Object.entries(parts(fit,rider.pose))){
    const key=recordId(type),image=type+'/images/'+key+'.png'
    const source=type==='pose'?{image:reference,images:[reference],url:''}:{image:sources[0],images:sources,url:''}
    const item={schemaVersion:1,id:key,type,...data,image,thumb:'',...dimensions(assets[type]),source,...when}
    files['library/'+image]=png(assets[type])
    const index=type+'/index.json'
    types[type]={index,count:1}
    files['library/'+index]=json({schemaVersion:1,type,updatedAt:now,items:[item]})
    assetIds.push(key)
    assetLabels.push(data.nameEn)
  }
  const render={id:recordId('render'),imageId:addImage(views.render).key,
    prompt:'Full-length three-quarter view in the Pelagic studio.',
    characterId:id,characterName:name,sourceType:'character',referenceImageId:character.card.imageId,
    assetIds,assetLabels,notes:'The Pelagic recipe retains the live preview pose and both bicycle models.',
    ...dimensions(views.render),createdAt:now}
  files['library.json']=json({schemaVersion:3,characters:[character],renders:[render],updatedAt:now})
  files['library/index.json']=json({schemaVersion:1,updatedAt:now,types})
  files['pelagic-view.png']=view
  // Keep the four indexed character assets compatible with existing
  // readers. Standalone frame renders live alongside the recipe.
  if(bikes){
    files['bikes/road.png']=png(bikes.road)
    files['bikes/mtb.png']=png(bikes.mtb)
  }
  // PNG already has its own DEFLATE stream. Storing avoids a second
  // compression pass on the UI thread and preserves the original bytes.
  return zipSync(files,{level:0})
}

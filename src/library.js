import {download} from './download.js'
import {asset} from './assets.js'
import {icon} from './ui.js'
import {applyTake,captureTake,catalog,forgetCard,mergeLook,readShelf,recipe,shortName,storeCard} from './wardrobe.js'
import {actionView,assetViews,frameViews,makeSheet,makeThumb,partStrip,riderViews} from './characterCard.js'
import {collect,png,readSettings} from './collection.js'

const en={
  browse:'Rider cards',use:'Use rider',from:'Take one item',parts:{hair:'Hair',outfit:'Kit',shoe:'Shoes',pose:'Pose',bike:'Bike'},
  keep:'Keep card',name:'Current rider',remove:'Remove',confirm:'Remove card?',lost:'This browser could not store the card. Save a file instead.',
  kept:'Card kept in this browser.',removed:'Card removed.',loaded:'Settings loaded. Save to ride with them.',
  proportions:'Body tuning',features:'Face tuning',
  hint:'Borrow one set of adjustments and keep the rest of your rider.',input:'Rider name',enter:'Choose a name for this rider.',
  transfer:'Applied',sheet:'Character sheet',desc:'Compare angles and export individual items',
  json:'Save settings',load:'Open settings',error:'Choose Open Studio JSON or a Pelagic rider JSON or ZIP file.',bad:'Could not render this view. Try opening it again.',
  close:'Close',studio:'Studio',lineup:'Lineup',pieces:'Items',bikes:'Bikes',view:'Scene',png:'Save PNG',zip:'Export ZIP',
  contents:'ZIP includes the sheet, three reference views, four items, both bikes, a scene and the rider settings.',
  defaultName:'Rider',device:'Only in this browser',mine:'Saved',preset:'Starter',ready:'Preparing the file…'
}
const ko={
  browse:'라이더 카드',use:'라이더 적용',from:'하나만 가져오기',parts:{hair:'헤어',outfit:'의상',shoe:'슈즈',pose:'포즈',bike:'자전거'},
  keep:'카드 보관',name:'지금 모습',remove:'삭제',confirm:'카드를 지울까요?',lost:'카드를 보관할 수 없어요. 설정을 파일로 저장해 주세요.',
  kept:'이 브라우저에 카드를 보관했어요.',removed:'카드를 삭제했어요.',loaded:'설정을 불러왔어요. 저장하면 이 모습으로 달립니다.',
  proportions:'체형 조절값',features:'얼굴 조절값',
  hint:'선택한 항목만 가져오고 다른 설정은 유지합니다.',input:'라이더 이름',enter:'라이더 이름을 입력해 주세요.',
  transfer:'적용 완료',sheet:'캐릭터 시트',desc:'여러 각도로 보고 아이템별 이미지 저장',
  json:'설정 저장',load:'설정 열기',error:'Open Studio JSON 또는 Pelagic 라이더 JSON·ZIP 파일을 선택해 주세요.',bad:'이미지를 만들지 못했어요. 다시 열어 주세요.',
  close:'닫기',studio:'스튜디오',lineup:'라인업',pieces:'아이템',bikes:'자전거',view:'장면',png:'PNG 저장',zip:'ZIP 내보내기',
  contents:'ZIP에 시트, 기준 사진 3장, 아이템 4종, 로드와 MTB, 현재 장면과 라이더 설정이 들어갑니다.',
  defaultName:'라이더',device:'이 브라우저에만 보관',mine:'보관함',preset:'기본',ready:'파일 만드는 중…'
}
function markup(t){
  return `<div class="studio-field">
      <div>${t.browse}<div class="shelf-pager">
        <small data-page></small>
        <button data-lib="prev" aria-label="−">${icon('prev')}</button><button data-lib="next" aria-label="+">${icon('next')}</button>
      </div></div>
      <div class="rider-cards"></div>
      <div class="shelf-source"><span><b dir="auto"></b><small></small></span>
        <button data-lib="delete" hidden>${icon('trash')}<span>${t.remove}</span></button>
        <button data-source="full">${t.use} ${icon('right')}</button>
      </div>
    </div>
    <div class="studio-field">
      <div>${t.from}</div>
      <div class="shelf-parts">${Object.entries(t.parts).map(([key,label],i)=>`<button data-source="${key}"><i style="background-position:${25*i}% 0"></i>${label}</button>`).join('')}</div>
      <div class="shelf-shapes"><button data-source="proportions">${t.proportions}</button><button data-source="features">${t.features}</button></div>
      <p role="status" class="shelf-status">${t.hint}</p>
    </div>
    <div class="shelf-save studio-field">
      <div><label for="shelf-name">${t.name}</label><small>${t.device}</small></div>
      <div class="shelf-name">
        <input type="text" id="shelf-name" dir="auto" maxlength="32" autocomplete="off" aria-label="${t.input}" placeholder="${t.input}">
        <button data-lib="keep">${icon('pin')}${t.keep}</button>
      </div>
    </div>
    <button data-lib="sheet">${icon('sheet')}<span>${t.sheet}<small>${t.desc}</small></span>${icon('right')}</button>
    <div class="shelf-files">
      <button data-lib="json">${icon('saveFile')}${t.json}</button>
      <button data-lib="load">${icon('openFile')}${t.load}</button>
      <input type="file" hidden accept="application/json,.json,application/zip,.zip">
    </div>
    <dialog class="proof" aria-labelledby="proof-title">
      <div class="proof-nav">
        <b id="proof-title" dir="auto"></b>
        <div class="segments">${['studio','lineup','pieces','bikes','view'].map(v=>`<button data-sheet="${v}">${t[v]}</button>`).join('')}</div>
        <button data-lib="close" aria-label="${t.close}" autofocus>${icon('close')}</button>
      </div>
      <div class="proof-stage"></div>
      <div class="proof-foot">
        <small role="status">${t.contents}</small>
        <button data-lib="png">${icon('saveFile')}${t.png}</button>
        <button data-lib="zip">${t.zip}</button>
      </div>
    </dialog>`
}

// The selected source and the draft on the turntable are independent.
// Browsing a card never overwrites the rider or the saved ride profile.
export function mountLibrary(root,room,korean,labels,getDraft,apply){
  const t=korean?ko:en,starters=catalog(korean)
  root.innerHTML=markup(t)
  const get=q=>root.querySelector(q)
  const action=id=>get('[data-lib="'+id+'"]')
  const cards=get('.rider-cards'),name=get('#shelf-name'),status=get('.shelf-status')
  const file=get('input[type=file]'),dialog=get('dialog'),stage=get('.proof-stage')
  const warning=get('.proof-foot small')
  const perPage=starters.length
  let source=starters[0],entries=[],page=0,confirm=null,initialized=false
  let current=null,cache={},layout='studio',tab='studio',building=false
  const report=(text,warn=false)=>{
    status.classList.toggle('warning',warn)
    status.textContent=text
  }
  const draft=()=>recipe(name.value||name.placeholder,getDraft(),captureTake(room))
  function cancelDelete(){
    confirm=null
    action('delete').querySelector('span').textContent=t.remove
  }
  function select(item){
    cancelDelete()
    source=item
    get('.shelf-source b').textContent=item.name
    get('.shelf-source small').textContent=labels[item.fit.model]+' · '+item.fit.height+' cm · '+labels[item.fit.outfit]
    action('delete').hidden=!!item.sample
    const strip=item.sample?asset(item.strip):item.strip
    get('.shelf-parts').classList.toggle('tiles',!!strip)
    for(const panel of root.querySelectorAll('.shelf-parts i'))panel.style.backgroundImage=strip?'url("'+strip+'")':''
    for(const button of cards.children)button.setAttribute('aria-pressed',String(button.dataset.card===item.id))
  }
  function display(index){
    const pages=Math.ceil(entries.length/perPage)
    page=Math.max(0,Math.min(index,pages-1))
    get('[data-page]').textContent=(page+1)+' / '+pages
    get('.shelf-pager').hidden=pages===1
    action('prev').disabled=page===0
    action('next').disabled=page===pages-1
    cards.replaceChildren()
    for(const entry of entries.slice(page*perPage,page*perPage+perPage)){
      const b=document.createElement('button'),label=document.createElement('span')
      b.dataset.card=entry.id
      b.title=(entry.sample?t.preset:t.mine)+' · '+entry.name
      if(entry.thumb){
        const img=document.createElement('img')
        img.src=entry.sample?asset(entry.thumb):entry.thumb
        img.alt='';img.draggable=false
        b.append(img)
      }else b.innerHTML=icon('portrait')
      label.dir='auto';label.textContent=entry.name
      b.append(label);cards.append(b)
    }
    select(entries[page*perPage])
  }
  function refresh(id){
    const local=readShelf()
    entries=[...starters,...(local||[])]
    const i=Math.max(0,entries.findIndex(p=>p.id===id))
    display(Math.floor(i/perPage));select(entries[i])
    if(!local)report(t.lost,true)
    if(!initialized){
      const current=getDraft()
      const sample=starters.find(p=>['model','outfit','face','hair','jersey'].every(key=>p.fit[key]===current[key]))
      const title=sample?.name||t.defaultName+' '+String(1+(local?.length||0)).padStart(2,'0')
      name.value=title
      if(sample)select(sample)
      initialized=true
    }
  }
  function adopt(item,part){
    const fit=mergeLook(getDraft(),item.fit,part)
    if(part==='full'||part==='pose')applyTake(room,item.pose,!item.sample||part==='pose')
    if(part==='full')name.value=item.name
    apply(fit)
    report((part==='full'?item.name:t.parts[part]??t[part])+' · '+t.transfer)
  }
  function keep(){
    if(!shortName(name.value)){report(t.enter,true);name.focus();return}
    try{
      const data=draft()
      const image=makeThumb(room).toDataURL('image/webp',.88)
      const strip=partStrip(room,data.pose,116).toDataURL('image/webp',.89)
      const [entry]=storeCard(data,image,strip)
      refresh(entry.id)
      report(t.kept)
    }catch{report(t.lost,true)}
  }
  function remove(){
    if(source.sample)return
    if(confirm!==source.id){
      confirm=source.id
      action('delete').querySelector('span').textContent=t.confirm
      return
    }
    try{
      forgetCard(source.id)
      refresh()
      report(t.removed)
    }catch{report(t.lost,true)}
  }
  function sheet(key){
    if(!cache[key]){
      if(key==='view')cache.view=actionView(room,current.pose)
      else if(key==='bikes')cache.bikes=frameViews(room)
      else if(key==='pieces')cache.pieces=assetViews(room,current.pose)
      else cache[key]=makeSheet(room,key)
    }
    return cache[key]
  }
  function show(key){
    const images=sheet(key)
    if(key==='studio'||key==='lineup')layout=key
    tab=key
    for(const b of dialog.querySelectorAll('[data-sheet]'))b.setAttribute('aria-pressed',String(b.dataset.sheet===key))
    const items=key==='pieces'||key==='bikes'
    stage.classList.toggle('pieces',items)
    stage.classList.toggle('bikes',key==='bikes')
    stage.replaceChildren()
    if(items){
      for(const [k,image] of Object.entries(images)){
        const b=document.createElement('button'),label=document.createElement('span')
        b.dataset.piece=k
        b.append(image,label)
        const text=key==='bikes'?labels[k]+' · '+labels[k==='road'?current.fit.bike:current.fit.mtb]:t.parts[k]
        label.textContent=text+' ↓'
        b.title=text+' · '+t.png
        stage.append(b)
      }
    }else{
      images.setAttribute('aria-label',t[key]+' · '+current.name)
      stage.append(images)
    }
    action('png').hidden=items
    warning.textContent=t.contents
  }
  function close(){
    room.suspended=false
    stage.replaceChildren()
    cache={};current=null
    room.dirty=true
  }
  function open(){
    current=draft()
    get('#proof-title').textContent=current.name
    room.suspended=true
    try{
      dialog.showModal()
      show(layout)
    }catch(e){
      dialog.close();close()
      throw e
    }
  }
  async function archive(){
    building=true
    warning.textContent=t.ready
    const snapshot=current
    action('zip').disabled=true
    try{
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
      if(!dialog.open||snapshot!==current||!root.isConnected)return
      const data=collect(current,layout,sheet(layout),riderViews(room,current.pose),sheet('pieces'),sheet('view'),sheet('bikes'))
      download(data,'application/zip','Pelagic-character-lab.zip')
      warning.textContent=t.contents
    }catch{warning.textContent=t.bad}
    finally{building=false;action('zip').disabled=false}
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(!b)return
    e.stopPropagation()
    const {lib,source:key,card,sheet:panel,piece}=b.dataset
    if(lib!=='delete')cancelDelete()
    if(building&&lib!=='close')return
    try{
      if(card){select(entries.find(p=>p.id===card));report(t.hint);return}
      if(key){adopt(source,key);return}
      if(panel)return show(panel)
      if(piece)return download(png(sheet(tab)[piece]),'image/png','Pelagic-'+piece+'.png')
      switch(lib){
        case 'prev':display(page-1);break
        case 'next':display(page+1);break
        case 'keep':keep();break
        case 'delete':remove();break
        case 'sheet':open();break
        case 'close':dialog.close();close();break
        case 'png':download(png(sheet(tab)),'image/png','Pelagic-'+tab+'.png');break
        case 'zip':archive();break
        case 'json':download(JSON.stringify(draft(),null,2)+'\n','application/json','pelagic.json');break
        case 'load':file.click();break
      }
    }catch{
      if(dialog.open)warning.textContent=t.bad
      else report(t.bad,true)
    }
  })
  file.addEventListener('change',async()=>{
    const data=file.files[0]
    if(!data)return
    file.value=''
    try{
      const parsed=await readSettings(data)
      if(!root.isConnected)return
      adopt(parsed,'full')
      report(t.loaded)
    }catch{report(t.error,true)}
  })
  name.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&!e.isComposing&&!e.repeat){e.preventDefault();keep()}
  })
  // Safari and background tabs may deliver the close event after the next sheet opens.
  dialog.addEventListener('close',()=>{if(!dialog.open&&current)close()})
  return {open:()=>refresh(source.id),dispose(){if(dialog.open)dialog.close();close()}}
}

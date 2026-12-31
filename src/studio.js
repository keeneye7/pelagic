import './studio.css'
import {asset} from './assets.js'
import {profile,defaults,choices,styling,tones,tints,kits,paints,shortDyes,cssColor,haircut,canTie,minHeight,maxHeight,saveRider} from './fit.js'
import {previewRpm,rhythmPresets} from './pedalMotion.js'
import {expressions} from './portraitMotion.js'
import {rigs} from './suspension.js'
import {Showroom,angles} from './showroom.js'
import {icon} from './ui.js'
import {mountFormEditor} from './formEditor.js'
import {mountLibrary} from './library.js'
import {studioLook} from './wardrobe.js'

const en={
  library:'Library',
  facialEffort:'Effort preview',rest:'Rest',maxEffort:'Sprint',
  rhythm:'Pedal preview',coast:'Coast',tempo:'Tempo',grind:'Big gear',cadence:'Cadence',autoRpm:'Auto',
  followPower:'Match cadence to preview power',
  contour:'V-Core + Contour',contourLook:'V-Core',contourNote:'V-neck support top and contoured cycling shorts',
  hardtop:'Hardtop',hardtopLook:'Tempo',hardtopNote:'Cross-back support top and high-waisted cycling shorts',
  jewel:'Jewelry',plain:'None',drop:'Silver',golden:'Gold',visor:'Cycling glasses',autoLens:'Auto',clearView:'Off',shade:'Shield',sculpt:'Sculpt',
  five:'05',six:'06',swell:'Ripple',eclipse:'Eclipse',tide:'Tide',coral:'Coral',wave:'Waves',cascade:'Sport tie',espresso:'Espresso',lily:'Lily',onyx:'Onyx',onyxLook:'Onyx',noir:'City dress',noirNote:'Fine rib knit with cycling shorts underneath',
  footwear:'Shoes',dial:'Pearl dial',lace:'Ink lace',strap:'Clay strap',warm:'Warm-up',phase:'Movement',phasePedal:'Crank angle',demoPower:'Preview power',daylight:'Daylight',softLight:'Soft light',lighting:'Light',
  four:'04',mist:'Mist',rose:'Rose',tank:'Training set',tankNote:'Fitted tank and stretch-knit shorts',
  looks:'Hair, face & kit',midnightLook:'Midnight',irisLook:'Iris',mistLook:'Mist',
  shorts:'Shorts color',matching:'Matched',graphite:'Graphite',merlot:'Wine',marine:'Marine',pine:'Pine',violet:'Violet',stone:'Stone',
  inseam:'Shorts length',autoLength:'Auto',shortCut:'Short',midCut:'Mid',bibCut:'Long',
  snowWear:'On snow',warmShell:'Thermal shell',sameKit:'Keep my kit',
  weather:'Your race jersey adds a jacket and riding pants on trails.',
  clothes:'Kit',outfit:'Outfit',raceKit:'Race jersey',duo:'Two-piece',
  raceKitNote:'Sleeved jersey and bib shorts',duoNote:'Racerback crop top and short cycling shorts',
  stand:'Full body',ride:'On bike',look:'View',still:'Hold pose',animate:'Animate',
  fringe:'Fringe',part:'Parted',swept:'Side-swept',slick:'Swept back',
  title:'Rider studio',only:'Bike only',both:'Show rider',face:'Face',one:'01',two:'02',three:'03',portrait:'Portrait',rider:'Rider',bike:'Bike',model:'Model',height:'Height',build:'Physique',
  helmetHair:'Under helmet',sameHair:'Same',tie:'Ponytail',plait:'Braid',bun:'Low bun',
  skin:'Skin tone',hair:'Hairstyle',tint:'Hair color',jersey:'Top color',paint:'Frame finish',
  male:'Male',female:'Female',climb:'Climber',race:'All-rounder',sprint:'Sprinter',
  signature:'Auto',crop:'Short',tail:'Ponytail',braid:'Braid',knot:'Low bun',bob:'Bob',long:'Long',half:'Half-up',twins:'Twins',sideTail:'Side tail',
  ink:'Black',umber:'Chestnut',copper:'Copper',gold:'Blond',silver:'Silver',
  porcelain:'Porcelain',sand:'Sand',honey:'Honey',cocoa:'Cocoa',ebony:'Ebony',
  lagoon:'Lagoon',ember:'Ember',glacier:'Glacier',azalea:'Azalea',iris:'Iris',solar:'Solar',midnight:'Midnight',
  flare:'Flare',reef:'Reef',pearl:'Pearl',titanium:'Titanium',cobalt:'Cobalt',orchid:'Orchid',carbon:'Carbon',
  aero:'Aero',summit:'Summit',gravel:'Gravel',arch:'Twin arch',
  pavement:'Bike for paved roads',roadPaved:'Road',mtbPaved:'MTB',
  mtb:'MTB',hardtail:'XC hardtail',linkage:'Air trail',coil:'Coil enduro',
  archNote:'Open upper spars and five-blade wheels',
  hardtailNote:'Rigid rear triangle, light fork and tan tires',
  linkageNote:'Low pivot with a horizontal air shock',
  coilNote:'Long fork, coil shock and deep tread',
  strokeTest:'Test suspension',forkStroke:'Fork',rearStroke:'Rear',stays:'Rigid',limit:'Full',unload:'Extend',
  frameView:'Inspect',wheelset:'Bike',withRider:'Rider',chainset:'Drive',forkView:'Fork',
  aeroNote:'Sculpted tubes and deep carbon rims',summitNote:'Slim frame and shallow climbing wheels',
  gravelNote:'Wide tires, tan sidewalls and a frame bag',bikeModel:'Bike model',
  preview:'Preview equipment',road:'Road',trail:'Trail',powder:'Snow',back:'Rear',diagonal:'¾',side:'Side',front:'Front',
  angle:'View',orbit:'Drag to rotate',detail:'Look closer',full:'Full view',play:'Pedal',pause:'Hold pose',
  reset:'Reset',cancel:'Cancel',apply:'Save',session:'Use for this session',failed:'This browser blocked local saving. You can still use this look until you reload.',
  note:'Save one of each in the same finish. Trails and transforming routes use the MTB. Snow passes use road bikes.',
  private:'Saved in this browser. Appearance only.'
}
const ko={
  library:'보관함',
  facialEffort:'강도별 표정',rest:'휴식',maxEffort:'전력 질주',
  rhythm:'페달링 미리보기',coast:'관성 주행',tempo:'템포',grind:'고기어',cadence:'케이던스',autoRpm:'자동',
  followPower:'미리보기 파워에 맞춰 케이던스 설정',
  contour:'V-Core + Contour',contourLook:'V-Core',contourNote:'브이넥 지지형 탑과 입체 절개 사이클 쇼츠',
  hardtop:'하드탑',hardtopLook:'템포',hardtopNote:'크로스백 스포츠 탑과 하이웨이스트 쇼츠',
  jewel:'주얼리',plain:'없음',drop:'실버',golden:'골드',visor:'라이딩 고글',autoLens:'자동',clearView:'벗기',shade:'착용',sculpt:'곡선형',
  footwear:'슈즈',dial:'펄 다이얼',lace:'잉크 레이스',strap:'클레이 스트랩',warm:'워밍업',phase:'동작 위치',phasePedal:'페달 각도',demoPower:'미리보기 파워',daylight:'자연광',softLight:'소프트 조명',lighting:'조명',
  five:'05',six:'06',swell:'리플',eclipse:'이클립스',tide:'타이드',coral:'코랄',wave:'웨이브',cascade:'웨이브 묶음',espresso:'에스프레소',lily:'릴리',onyx:'오닉스',onyxLook:'오닉스',noir:'시티 드레스',noirNote:'잔골지 니트와 이너 사이클 쇼츠',
  four:'04',mist:'미스트',rose:'로즈',tank:'트레이닝 세트',tankNote:'슬림핏 탱크톱과 니트 쇼츠',
  looks:'헤어 · 얼굴 · 의상 세트',midnightLook:'미드나이트',irisLook:'아이리스',mistLook:'미스트',
  shorts:'쇼츠 색상',matching:'세트',graphite:'흑연',merlot:'와인',marine:'마린',pine:'솔잎',violet:'바이올렛',stone:'스톤',
  inseam:'쇼츠 길이',autoLength:'자동',shortCut:'숏',midCut:'미드',bibCut:'롱',
  snowWear:'눈길 의상',warmShell:'방한복',sameKit:'내 의상 유지',
  weather:'트레일에서는 레이스 저지 위에 재킷과 긴 바지를 입습니다.',
  clothes:'의상',outfit:'스타일',raceKit:'레이스 저지',duo:'투피스',
  raceKitNote:'반팔 저지와 빕 쇼츠',duoNote:'레이서백 크롭톱과 짧은 사이클 쇼츠',
  stand:'전신',ride:'라이딩',look:'보기',still:'자세 고정',animate:'움직임 켜기',
  fringe:'앞머리',part:'기본 가르마',swept:'사이드 뱅',slick:'올백',
  title:'라이더 스튜디오',only:'자전거만 보기',both:'라이더와 보기',face:'얼굴',one:'01',two:'02',three:'03',portrait:'얼굴 보기',rider:'라이더',bike:'자전거',model:'모델',height:'키',build:'체형',
  helmetHair:'헬멧 착용 시',sameHair:'그대로',tie:'묶음',plait:'브레이드',bun:'로우 번',
  skin:'피부 톤',hair:'헤어스타일',tint:'머리 색',jersey:'상의 색상',paint:'프레임 색상',
  male:'남성',female:'여성',climb:'클라이머',race:'올라운더',sprint:'스프린터',
  signature:'자동',crop:'숏컷',tail:'포니테일',braid:'브레이드',knot:'로우 번',bob:'단발',long:'긴 생머리',half:'하프 업',twins:'트윈테일',sideTail:'사이드',
  ink:'블랙',umber:'밤색',copper:'구리빛',gold:'금발',silver:'실버',
  porcelain:'포슬린',sand:'샌드',honey:'허니',cocoa:'코코아',ebony:'에보니',
  lagoon:'라군',ember:'엠버',glacier:'빙하',azalea:'진달래',iris:'아이리스',solar:'태양',midnight:'미드나이트',
  flare:'플레어',reef:'산호초',pearl:'펄 화이트',titanium:'티타늄',cobalt:'코발트',orchid:'오키드',carbon:'카본',
  aero:'에어로',summit:'경량 로드',gravel:'그래블',arch:'트윈 아치',
  pavement:'포장도로에서 탈 자전거',roadPaved:'로드',mtbPaved:'MTB',
  mtb:'MTB',hardtail:'XC 하드테일',linkage:'에어 트레일',coil:'코일 엔듀로',
  archNote:'갈라진 아치형 프레임과 5스포크 휠',
  hardtailNote:'고정식 뒷삼각과 경량 포크, 황갈색 타이어',
  linkageNote:'낮은 피벗과 가로로 놓인 에어 쇼크',
  coilNote:'긴 포크와 코일 쇼크, 깊은 트레드',
  strokeTest:'서스펜션 테스트',forkStroke:'포크',rearStroke:'후륜',stays:'고정',limit:'최대 압축',unload:'펼치기',
  frameView:'자세히 보기',wheelset:'자전거',withRider:'라이더',chainset:'구동계',forkView:'포크',
  aeroNote:'유선형 프레임과 깊은 카본 림',summitNote:'가느다란 프레임과 낮은 등판용 림',
  gravelNote:'넓은 타이어와 황갈색 옆면, 프레임 가방',bikeModel:'자전거 모델',
  preview:'장비 미리보기',road:'로드',trail:'트레일',powder:'설산',back:'후면',diagonal:'사선',side:'측면',front:'정면',
  angle:'시점',orbit:'드래그로 회전',detail:'가까이 보기',full:'전체 보기',play:'페달 돌리기',pause:'자세 고정',
  reset:'초기화',cancel:'취소',apply:'저장',session:'이번에만 적용',failed:'브라우저에서 저장을 차단했습니다. 새로고침 전까지 이 모습으로 탈 수 있습니다.',
  note:'로드와 MTB에 같은 색을 적용합니다. 트레일과 변신 코스는 MTB, 눈 덮인 고갯길은 로드로 달립니다.',
  private:'외형 설정은 이 브라우저에만 저장됩니다.'
}

const colors={skin:tones,tint:tints,jersey:kits,shorts:shortDyes,paint:paints}
function swatch(key,value){
  if(value==='matching')return 'linear-gradient(128deg,var(--panel-ink) 44%,var(--edge) 46% 50%,#172735 53%)'
  const raw=colors[key][value]
  if(!Array.isArray(raw))return cssColor(raw)
  const [base,panel,accent]=raw.map(cssColor)
  return key==='jersey'?`linear-gradient(124deg,${panel} 28%,${base} 29% 72%,${accent} 73%)`:
    `linear-gradient(145deg,${panel},${base} 49%,${base} 80%,${accent})`
}
function bikeIcon(key){
  return `<img class="frame-card" src="${asset('rider/frame-'+key+'.webp')}" width="288" height="174" alt="" decoding="async">`
}
function outfitIcon(value){
  if(value==='contour')return `<svg aria-hidden="true" viewBox="0 0 70 66" fill="none" stroke-linejoin="round">
    <path d="M24 4h5l6 13 6-13h5q0 10 6 13l-3 13H21l-3-13q6-3 6-13ZM21 35h28l5 23H36l-1-11-1 11H16Z" fill="var(--ink)" stroke="#c3e0e685"/>
    <path d="M26 5l9 16 9-16M21 26h28M20 39q15 8 30 0M17 54h6m24 0h6" stroke="var(--edge)" stroke-width="1.3"/>
  </svg>`
  if(value==='hardtop')return `<svg aria-hidden="true" viewBox="0 0 70 66" fill="none" stroke-linejoin="round">
    <path d="M21 20 24 6H28L42 20M49 20 46 6H42L28 20" stroke="var(--edge)" stroke-width="3.3"/>
    <path d="M20 16Q35 23 50 16L49 28H21Z M21 34H49L54 59H37L35 51 33 59H16Z" fill="var(--ink)" stroke="#c3e0e685"/>
    <path d="M21 25H49M20 39Q35 42 50 39M18 55H24M46 55H52" stroke="var(--edge)" stroke-width="1.2"/>
  </svg>`
  if(value==='noir')return `<svg aria-hidden="true" viewBox="0 0 70 66" fill="none" stroke-linejoin="round">
    <path d="M24 15 25 4H27L28 15M43 15 44 4H46L47 15" stroke="var(--edge)" stroke-width="1.9"/>
    <path d="M24 13Q35 19 47 13L49 22 45 30Q53 43 53 55 37 59 17 55Q17 44 25 30L22 22Z" fill="var(--ink)" stroke="#c3e0e685"/>
    <path d="M20 54Q49 54 46 42M25 32Q37 35 45 32" stroke="var(--edge)" stroke-width="1.1"/>
  </svg>`
  if(value==='tank')return `<svg aria-hidden="true" viewBox="0 0 70 66" fill="none" stroke-linejoin="round">
    <path d="M28 5c0 16 14 16 14 0l5 2q-1 11 4 15l-2 6 2 10H19l2-10-2-6q5-4 4-15Z" fill="var(--ink)" stroke="#c3e0e685"/>
    <path d="M20 41h30l3 14H38l-3-6-3 6H17Z" fill="var(--ink)" stroke="#c3e0e685"/>
    <path d="M21 35h28m-29 17h11m8 0h11" stroke="var(--panel-ink)" stroke-width="1.8"/>
  </svg>`
  const short=value==='duo'
  return `<svg aria-hidden="true" viewBox="0 0 70 66" fill="none" stroke-linejoin="round">
    <path d="${short?'M27 5c2 13 14 13 16 0l5 2q-1 11 4 13l-2 10H20l-2-10q5-2 4-13Z':
      'M28 3q7 7 14 0l14 5 5 12-10 4-2-4v15H21V20l-2 4-10-4 5-12Z'}" fill="var(--ink)" stroke="#c3e0e685" />
    <path d="${short?'M21 27h28':'M35 7v27M10 18l10 4m40-4-10 4'}" stroke="var(--edge)" stroke-width="2"/>
    <path d="${short?'M21 38h28l4 16H38l-3-7-3 7H17Z':'M21 35h28l4 27H38l-3-16-3 16H17Z'}" fill="var(--panel-ink)" stroke="#c3e0e685"/>
    <path d="${short?'M20 51h12m6 0h12':'M19 59h13m6 0h13'}" stroke="var(--edge)" stroke-width="2"/>
  </svg>`
}
function option(t,key,value){
  let label=t[value],style='',attr=''
  if(colors[key]){
    label=icon('check');style=' style="--swatch:'+swatch(key,value)+'"'
    attr=` title="${t[value]}" aria-label="${t[value]}"`
  }else if(key==='bike'||key==='mtb')label=`${bikeIcon(value)}<span>${label}<small>${t[value+'Note']}</small></span>${icon('check')}`
  else if(key==='outfit')label=`${outfitIcon(value)}<span>${label}<small>${t[value+'Note']}</small></span>${icon('check')}`
  else if(key==='model')label=icon(value)+label
  return `<button type="button" data-part="${key}" data-choice="${value}"${style}${attr}>${label}</button>`
}
function field(t,key){
  const label=key==='bike'?t.bikeModel:t[key]
  const tag=colors[key]||key==='hair'?`<small data-color="${key}"></small>`:''
  return `<div class="studio-field" role="group" aria-label="${label}"><div>${label}${tag}</div>
    <div class="${colors[key]?'chips':key==='bike'||key==='mtb'||key==='outfit'?'rigs':'segments'} ${key}-picker">${choices[key].map(v=>option(t,key,v)).join('')}</div>
  </div>`
}

function template(t){
  return `<section class="studio" role="dialog" aria-modal="true" aria-labelledby="studio-title">
    <div class="showroom">
      <div class="studio-brand"><b>PELAGIC</b><span id="studio-title">${t.title}</span></div>
      <div class="studio-views">
      <button class="studio-light" data-ctrl="light" aria-label="${t.daylight}">${icon('sun')}</button>
      <label class="terrain-select">${icon('journey')}<select aria-label="${t.preview}">
        ${['stand','warm','portrait','road','trail','powder'].map(k=>`<option value="${k}">${t[k]}</option>`).join('')}
      </select>${icon('caret')}</label></div>
      <div class="studio-camera">
        <small>${icon('orbit')}${t.orbit}</small>
        <div role="group" aria-label="${t.angle}">
          ${Object.keys(angles).map(k=>`<button data-angle="${k}">${t[k]}</button>`).join('')}
        </div>
        <button data-ctrl="portrait"></button>
        <button data-ctrl="zoom"></button>
        <button data-ctrl="pedal"></button>
      </div>
    </div>
    <div class="studio-console">
      <header>
        <button data-pane="rider" aria-controls="studio-rider">${icon('portrait')}${t.rider}</button>
        <button data-pane="clothes" aria-controls="studio-clothes">${icon('jersey')}${t.clothes}</button>
        <button data-pane="bike" aria-controls="studio-bike">${icon('bike')}${t.bike}</button>
        <button data-pane="library" aria-controls="studio-library">${icon('library')}${t.library}</button>
        <button data-ctrl="reset" title="${t.reset}" aria-label="${t.reset}">${icon('undo')}<span>${t.reset}</span></button>
      </header>
      <div class="studio-scroll">
        <div id="studio-rider">
          <div class="studio-field">
            <div>${t===ko?'유나':'Yuna'} · Open Studio 3
              <a class="yuna-lab" href="/__pelagic-local/yuna.html" target="_blank" rel="noopener" hidden>${t===ko?'동작 분석':'Motion lab'} ↗</a>
            </div>
            <div class="segments" role="group" aria-label="Yuna · Open Studio 3">
              <button type="button" data-yuna="marl">${t===ko?'멜란지':'Marl'}</button>
              <button type="button" data-yuna="satin">${t===ko?'새틴':'Satin'}</button>
              <button type="button" data-yuna="drape">${t===ko?'니트':'Knit'}</button>
            </div>
          </div>
          <div class="identity">${field(t,'model')}${field(t,'face')}</div>
          <div class="studio-field expressions">
            <div>${t.facialEffort}</div>
            <div class="segments" role="group" aria-label="${t.facialEffort}">
              ${expressions.map(key=>`<button data-expression="${key}">${t[key==='sprint'?'maxEffort':key]}</button>`).join('')}
            </div>
          </div>
          <div class="studio-field">
            <div><label for="studio-height">${t.height}</label><output for="studio-height"></output></div>
            <div class="height-picker"><button data-ctrl="shorter" aria-label="−1 cm">${icon('minus')}</button>
              <input id="studio-height" type="range" min="${minHeight}" max="${maxHeight}" step="1">
              <button data-ctrl="taller" aria-label="+1 cm">${icon('plus')}</button></div>
          </div>
          ${field(t,'build')}
          <button data-form-open aria-controls="studio-form"></button>
          ${['skin','hair','helmetHair','fringe','tint','jewel','visor'].map(k=>field(t,k)).join('')}
          <div class="studio-field"><div>${t.looks}</div>
            <div class="looks">${choices.outfit.map(k=>{
              const theme=styling('female',k).jersey
              return `<button data-look="${k}" style="--swatch:${swatch('jersey',theme)}">${t[k+'Look']||t[theme+'Look']}</button>`
            }).join('')}</div>
          </div>
        </div>
        <div id="studio-form" hidden></div>
        <div id="studio-clothes" hidden>
          <div class="studio-field"><div>${t.look}</div>
            <div class="segments"><button data-ctrl="stand">${icon('portrait')}${t.stand}</button>
              <button data-ctrl="warm">${t.warm}</button>
              <button data-ctrl="ride">${icon('bike')}${t.ride}</button></div>
          </div>
          <div class="studio-field studio-rhythm" hidden>
            <div>${t.rhythm}
              <button data-ctrl="autoRpm" aria-label="${t.followPower}" title="${t.followPower}">${t.autoRpm} RPM</button>
            </div>
            <div class="segments" role="group" aria-label="${t.rhythm}">
              ${Object.keys(rhythmPresets).map(key=>`<button data-rhythm="${key}">${t[key==='sprint'?'maxEffort':key]}</button>`).join('')}
            </div>
            <label class="pose-slider" data-power>
              <span>${t.demoPower}</span><input type="range" min="0" max="500" step="1" value="149">
              <span data-num></span>
            </label>
            <label class="pose-slider" data-cadence>
              <span>${t.cadence}</span><input type="range" min="0" max="150" step="1" value="79">
              <span data-num></span>
            </label>
          </div>
          ${field(t,'outfit')}${field(t,'jersey')}${field(t,'shorts')}${field(t,'inseam')}${field(t,'footwear')}${field(t,'snowWear')}
          <p class="kit-note" hidden>${t.weather}</p>
        </div>
        <div id="studio-bike" hidden>
          <div class="segments families" role="group" aria-label="${t.bikeModel}">
            ${['road','mtb'].map(k=>`<button data-family="${k}"><span>${t[k]}</span><small></small></button>`).join('')}
          </div>
          <div class="segments frame-views" role="group" aria-label="${t.frameView}">
            ${['withRider','wheelset','chainset','forkView'].map(k=>`<button data-frame-view="${k}">${t[k]}</button>`).join('')}
          </div>
          <div class="travel-test" hidden>
            <button type="button" data-ctrl="travel" aria-expanded="false" aria-controls="travel-controls">
              ${icon('tuning')}${t.strokeTest}<small></small>${icon('right')}
            </button>
            <div id="travel-controls" hidden>
              ${['fork','rear'].map(k=>`<label><span>${t[k+'Stroke']}</span>
                <input aria-label="${t[k+'Stroke']}" type="range" data-travel="${k}" min="0" step="1" value="0">
                <output></output></label>`).join('')}
              <div><button data-ctrl="unload">${t.unload}</button><button data-ctrl="limit">${t.limit}</button></div>
            </div>
          </div>
          ${field(t,'bike')}${field(t,'mtb')}${field(t,'pavement')}${field(t,'paint')}
          <p>${t.note}</p>
        </div>
        <div id="studio-library" hidden></div>
      </div>
      <footer>
        <label class="pose-slider" data-time hidden>
          <span></span><input type="range" min="0" max="360" step="1" value="0">
          <span data-num></span>
        </label>
        <small role="status">${t.private}</small>
        <div><button data-ctrl="cancel">${t.cancel}</button><button data-ctrl="save" class="primary">${t.apply}${icon('check')}</button></div>
      </footer>
    </div>
  </section>`
}

// A draft is transactional. A failed storage write is never reported as a
// save, and Cancel always restores the model that entered the showroom.
export function openStudio(parent,g,korean,reduced,finish,preview=null){
  const t=korean?ko:en,original=profile(g.hero.profile)
  let draft=profile(original),pane='rider',blocked=false,drag=null
  parent.innerHTML=template(t)
  document.body.classList.add('studio-open')
  const root=parent.querySelector('.studio')
  const get=q=>root.querySelector(q),all=q=>root.querySelectorAll(q)
  if(import.meta.env?.DEV){
    const lab=get('.yuna-lab')
    fetch(lab.href,{method:'HEAD'}).then(r=>{if(r.ok)lab.hidden=false}).catch(()=>{})
  }
  const stage=get('.showroom'),room=new Showroom(g,stage,reduced)
  const height=get('#studio-height'),terrain=get('select')
  const scrub=get('[data-time] input'),power=get('[data-power] input')
  const rpm=get('[data-cadence] input')
  const forms=mountFormEditor(root,room,korean,()=>draft,changes=>{
    draft=profile({...draft,...changes})
    g.hero.configure(draft)
  },update)
  const library=mountLibrary(get('#studio-library'),room,korean,t,()=>draft,fit=>{
    draft=fit
    g.hero.configure(draft)
    update()
  })
  const ctrl=id=>get('[data-ctrl="'+id+'"]')
  const set=(b,on)=>b.setAttribute('aria-pressed',String(on))
  function button(key,label,glyph){
    const b=ctrl(key)
    if(b.title===label)return
    b.setAttribute('aria-label',label);b.title=label;b.innerHTML=icon(glyph)
  }
  function showTravel(){
    const available=pane==='bike'&&room.kind==='trail'
    get('.travel-test').hidden=!available
    if(!available)room.travel=null
    const open=!!room.travel,rig=rigs[draft.mtb]
    ctrl('travel').setAttribute('aria-expanded',String(open))
    get('#travel-controls').hidden=!open
    const mm=key=>Math.round(1000*rig[key])
    ctrl('travel').querySelector('small').textContent=mm('fork')+(rig.rear?' / '+mm('rear'):'')+' mm'
    if(!open)return
    for(const slider of all('[data-travel]')){
      const key=slider.dataset.travel,max=mm(key)
      const value=room.travel[key]=Math.min(room.travel[key],max)
      slider.disabled=!max;slider.max=max||1;slider.value=value
      const label=max?value+' mm':t.stays
      slider.setAttribute('aria-valuetext',label)
      slider.nextElementSibling.textContent=label
    }
    room.dirty=true
  }
  for(const slider of all('[data-travel]'))slider.addEventListener('input',()=>{
    if(room.travel){room.travel[slider.dataset.travel]=slider.valueAsNumber;showTravel()}
  })
  function showDrive(){
    const watts=room.state.watts
    const cadence=Math.round(previewRpm(watts,room.cadence))
    power.value=watts;rpm.value=cadence
    get('[data-power] [data-num]').textContent=watts+' W'
    get('[data-cadence] [data-num]').textContent=cadence+' rpm'
    power.setAttribute('aria-valuetext',watts+' W')
    rpm.setAttribute('aria-valuetext',cadence+' rpm')
    set(ctrl('autoRpm'),room.cadence===null)
    for(const b of all('[data-rhythm]')){
      const preset=rhythmPresets[b.dataset.rhythm]
      set(b,watts===preset.watts&&room.cadence===preset.cadence)
    }
  }
  function update(){
    room.dirty=true
    root.style.setProperty('--finish',cssColor(paints[draft.paint][0]))
    get('.kit-note').hidden=room.portrait||room.standing||room.kind!=='trail'||draft.outfit!=='raceKit'
    for(const [i,name] of ['--ink','--panel-ink','--edge'].entries())
      root.style.setProperty(name,cssColor(kits[draft.jersey][i]))
    for(const b of all('[data-part]'))set(b,draft[b.dataset.part]===b.dataset.choice)
    for(const b of all('[data-yuna]'))set(b,draft.studioFabric===b.dataset.yuna)
    for(const b of all('[data-pane]'))set(b,b.dataset.pane===pane)
    forms.refresh()
    get('#studio-rider').hidden=pane!=='rider'||forms.active
    get('#studio-library').hidden=pane!=='library'
    get('#studio-bike').hidden=pane!=='bike'
    get('.studio-brand').hidden=room.bikeOnly&&room.detail
    showTravel()
    const road=room.kind==='road'
    get('.bike-picker').parentElement.hidden=!road
    get('.mtb-picker').parentElement.hidden=road
    for(const button of all('[data-family]')){
      const drop=button.dataset.family==='road'
      set(button,drop===road)
      button.querySelector('small').textContent=t[drop?draft.bike:draft.mtb]
    }
    const view=!room.bikeOnly?'withRider':room.detail?room.frameView||'chainset':'wheelset'
    for(const button of all('[data-frame-view]'))set(button,button.dataset.frameView===view)
    get('#studio-clothes').hidden=pane!=='clothes'
    for(const b of all('[data-expression]'))set(b,room.portrait&&room.expression===b.dataset.expression)
    set(ctrl('stand'),room.standing&&!room.portrait&&!room.exercise)
    set(ctrl('warm'),room.exercise&&room.standing&&!room.portrait)
    set(ctrl('ride'),!room.standing&&!room.portrait)
    for(const o of terrain.options)if(['stand','warm','portrait'].includes(o.value))o.hidden=o.disabled=pane==='bike'
    for(const label of all('[data-color]')){
      const key=label.dataset.color
      label.textContent=t[key==='hair'?haircut(draft):draft[key]]
    }
    get('.helmetHair-picker').parentElement.hidden=!canTie(draft)
    get('.fringe-picker').parentElement.hidden=haircut(draft)==='crop'
    height.value=draft.height
    height.setAttribute('aria-valuetext',draft.height+' cm')
    get('output').textContent=draft.height+' cm'
    ctrl('shorter').disabled=draft.height===minHeight
    ctrl('taller').disabled=draft.height===maxHeight
    for(const b of all('[data-angle]'))set(b,Math.abs(angles[b.dataset.angle]-room.goal)<.0001)
    const still=room.standing||room.portrait
    set(ctrl('light'),room.daylight)
    ctrl('light').title=t.lighting+' · '+(room.daylight?t.daylight:t.softLight)
    button('pedal',room.moving?still?t.still:t.pause:still?t.animate:t.play,room.moving?'pause':'play')
    if(pane==='bike')button('portrait',room.bikeOnly?t.both:t.only,'bike')
    else button('portrait',room.portrait?t.full:t.portrait,'portrait')
    button('zoom',room.detail&&!room.portrait?t.full:t.detail,room.detail&&!room.portrait?'shrink':'zoom')
    set(ctrl('zoom'),room.detail&&!room.portrait);set(ctrl('portrait'),room.portrait||room.bikeOnly)
    terrain.value=room.portrait?'portrait':room.standing?(room.exercise?'warm':'stand'):room.kind
    get('[data-time]').hidden=room.moving||room.portrait||(room.standing&&!room.exercise)
    get('.studio-rhythm').hidden=still
    showDrive()
    if(!get('[data-time]').hidden){
      get('[data-time] span').textContent=room.exercise?t.phase:t.phasePedal
      scrub.value=Math.round(room.fraction*360)
      cursor()
    }
    stage.setAttribute('aria-label',t[draft.model]+' · '+draft.height+' cm · '+t[road?draft.bike:draft.mtb]+' · '+t[room.kind])
  }
  function change(key,value){
    draft=profile({...draft,[key]:value})
    g.hero.configure(draft)
    if(['face','fringe','jewel'].includes(key))portrait(true)
    if(key==='pavement'){
      room.kind=value==='mtbPaved'?'trail':'road'
      room.pitch=.095
    }
    if(key==='snowWear'){pose(false);room.kind='powder';room.goal=Math.PI*.68}
    if(key==='helmetHair'){
      if(room.portrait||room.standing)pose(false)
      room.detail=true;room.goal=.56;room.pitch=.16
    }
    if(key==='hair'&&draft.helmetHair!=='sameHair'&&!room.standing&&!room.portrait){
      pose(true)
      room.goal=.56
    }
    if(key==='visor'){pose(false);room.kind='road';room.detail=true;room.goal=Math.PI*1.085}
    if(room.portrait&&(key==='build'||key==='height'))pose(true)
    update()
  }
  function pose(stand,exercise=false){
    room.exercise=exercise
    if(exercise)room.time=room.moving?.51:1.47
    room.standing=stand;room.portrait=room.bikeOnly=room.detail=false
    room.goal=stand?Math.PI*.875:angles.diagonal
    room.pitch=stand?.053:.173
  }
  function portrait(on){
    room.portrait=on;room.bikeOnly=false
    room.detail=false
    room.goal=on||room.standing?Math.PI*.88:angles.diagonal
    room.pitch=on?.018:room.standing?.053:.173
  }
  function close(save){
    if(save&&!blocked&&!saveRider(draft)){
      blocked=true;get('footer small').classList.add('warning');get('footer small').textContent=t.failed
      ctrl('save').textContent=t.session
      return
    }
    forms.leave()
    if(!save)g.hero.configure(original)
    finish()
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(!b)return
    const {part,choice,ctrl,angle,pane:next}=b.dataset
    if(part){change(part,choice);return}
    if(b.dataset.yuna){
      draft=studioLook(draft,b.dataset.yuna)
      g.hero.configure(draft)
      pose(true)
      room.light(true)
    }
    if(b.dataset.expression){
      if(!room.portrait)portrait(true)
      room.expression=b.dataset.expression
    }
    if(b.dataset.family){
      room.kind=b.dataset.family==='mtb'?'trail':'road'
      room.pitch=.095
    }
    if(b.dataset.frameView){
      const view=room.frameView=b.dataset.frameView
      room.bikeOnly=view!=='withRider'
      room.detail=view==='chainset'||view==='forkView'
      room.goal=room.detail?Math.PI*(view==='forkView'?1.35:.465):angles.side
      room.pitch=room.detail?.084:.115
    }
    if(b.dataset.rhythm){
      const preset=rhythmPresets[b.dataset.rhythm]
      room.effort(preset.watts,preset.cadence)
    }
    if(b.dataset.look){
      draft=profile({...draft,...styling(draft.model,b.dataset.look)})
      g.hero.configure(draft)
      pose(true)
    }
    if(next){
      forms.leave()
      pane=next;get('.studio-scroll').scrollTop=0
      if(pane==='library')library.open()
      if(pane==='bike'){
        pose(false);room.goal=angles.side
      }else if(pane==='clothes'){pose(true)}else if(room.bikeOnly){pose(false)}
    }
    if(angle){
      room.goal=angles[angle];room.pitch=room.portrait?.023:room.standing?.053:.173
    }
    switch(ctrl){
      case 'travel':room.travel=room.travel?null:{fork:0,rear:0};break
      case 'limit':
      case 'unload':
        if(room.travel)for(const key of ['fork','rear'])
          room.travel[key]=ctrl==='limit'?Math.round(rigs[draft.mtb][key]*1000):0
        break
      case 'autoRpm':room.effort(room.state.watts,room.cadence===null?rpm.valueAsNumber:null);break
      case 'light':room.light(!room.daylight);break
      case 'stand':pose(true);break
      case 'ride':pose(false);break
      case 'warm':pose(true,true);break
      case 'save':return close(true)
      case 'cancel':return close(false)
      case 'taller':return change('height',draft.height+1)
      case 'shorter':return change('height',draft.height-1)
      case 'reset':forms.leave();draft=profile(defaults);g.hero.configure(draft);break
      case 'pedal':room.moving=!room.moving;break
      case 'portrait':
        if(pane==='bike'){room.bikeOnly=!room.bikeOnly;room.detail=false;room.frameView='chainset'}
        else portrait(!room.portrait)
        break
      case 'zoom':room.portrait=false;room.detail=!room.detail;if(room.bikeOnly)room.frameView='chainset';break
    }
    update()
  })
  function cursor(){
    const value=room.exercise?Math.round(scrub.valueAsNumber/3.6)+'%':scrub.value+'°'
    get('[data-time] [data-num]').textContent=value
    scrub.setAttribute('aria-valuetext',value)
  }
  scrub.addEventListener('input',()=>{room.scrub(scrub.valueAsNumber/360);cursor()})
  power.addEventListener('input',()=>{
    room.effort(power.valueAsNumber)
    showDrive()
  })
  rpm.addEventListener('input',()=>{
    room.effort(room.state.watts,rpm.valueAsNumber)
    showDrive()
  })
  height.addEventListener('input',()=>change('height',height.valueAsNumber))
  terrain.addEventListener('change',()=>{
    if(terrain.value==='portrait')portrait(true)
    else if(terrain.value==='stand'||terrain.value==='warm')pose(true,terrain.value==='warm')
    else{
      if(room.portrait||room.standing)pose(false)
      room.kind=terrain.value
    }
    update()
  })
  stage.addEventListener('pointerdown',e=>{
    if(e.target.closest('button,label,select')||e.button!==0||!e.isPrimary)return
    stage.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  })
  stage.addEventListener('pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    room.rotate((drag.x-e.clientX)*.009,(e.clientY-drag.y)*.0055)
    drag.x=e.clientX;drag.y=e.clientY
    for(const b of all('[data-angle]'))set(b,false)
  })
  stage.addEventListener('lostpointercapture',()=>{drag=null})
  if(preview){
    draft=profile({...original,...preview});g.hero.configure(draft)
    if(expressions.includes(preview.expression))room.expression=preview.expression
    pose(true)
    if(preview.pose==='bike'){
      pane='bike';pose(false);room.bikeOnly=true
      room.kind=preview.mountainView?'trail':'road'
      if(preview.mountainView&&preview.travelTest)room.travel={fork:0,rear:0}
      room.angle=room.goal=angles.side;room.pitch=.102
    }
    else if(preview.pose==='shape')forms.start(true)
    else if(preview.pose==='library'){pane='library';library.open()}
    else if(preview.pose==='ride'){
      pane='clothes';pose(false);room.goal=angles.side
      if(preview.focusHelmet&&canTie(draft)){
        pane='rider';room.goal=.56;room.detail=true;room.zoom=1
      }
    }
    else if(preview.pose==='motion'){pane='clothes';pose(true,true)}
    else if(preview.pose==='kit')pane='clothes'
    else if(preview.pose!=='fit')portrait(true)
    room.angle=room.goal
  }
  if(!preview){pose(true);room.angle=room.goal}
  update();room.frame()
  get('[data-pane="'+pane+'"]').focus({preventScroll:true})
  return {
    room,cancel:()=>close(false),
    dispose(){
      document.body.classList.remove('studio-open')
      forms.dispose();library.dispose();room.dispose()
    }
  }
}

export const studioLabels=korean=>korean?ko:en

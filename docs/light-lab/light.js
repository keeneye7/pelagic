const labels={
  note:['Rendering study · 01','렌더링 연구 01'],
  title:['Light on moving water and snow','파도와 설산의 빛'],
  subtitle:['Drag across each game frame to compare the same moment.','경계선을 좌우로 움직여 같은 순간의 게임 화면을 비교하세요.'],
  current:['Original','원본'],proposed:['Study','시안'],split:['Split','나란히'],wide:['Enlarge','확대'],back:['Return','돌아가기'],
  separate:['Separate','독립 기포'],reuse:['Reuse','재사용'],
  reuseInfo:['Compare two foam patterns with color grading off. Separate gives bubbles and foam their own moving coordinates. Reuse borrows the waves already drawn under them.','색보정을 끄고 기포를 만드는 두 방식을 비교합니다. 독립 기포는 별도 좌표에서 움직입니다. 재사용은 기존 물결 무늬에서 기포와 포말을 만듭니다.'],
  reuseNote:['Three 720p trials saved 0.99–1.45 ms at the median with reuse. The slowest frames did not always improve. Look at the spacing of the white patches.','720p에서 세 번 측정하니 재사용 방식의 중앙값이 0.99~1.45ms 낮았습니다. 느린 프레임은 매번 개선되지는 않았습니다. 흰 포말 사이의 간격을 비교해 보세요.'],
  repeat:['Three further trials of both effects raised the median by 0.87–1.23 ms on 1280 × 720 surf. Even the original exceeded 16.67 ms. Try Reuse in Surf to compare two foam methods without grading.','1280 × 720 파도에서 세 차례 더 측정한 결과, 두 효과를 함께 적용하면 중앙값이 0.87~1.23ms 늘었습니다. 원본도 16.67ms를 넘었습니다. 파도에서 재사용을 선택하면 색보정 없이 두 기포 방식을 비교할 수 있습니다.'],
  priority:['Where the rider will see it','주행 중 가장 잘 보이는 변화'],
  decision:['Start with the ice sheen and the foam that breaks away from the wave. Reserve waterfall detail for scenic shots. We saw a change at 26 of 102 sampled points in Yosemite’s first-person view.','겨울 바퀴 자국의 반사와 파도에서 떨어져 나오는 포말을 먼저 권합니다. 폭포 효과는 요세미티 1인칭 시점 102곳 중 26곳에서만 보여 관람용 카메라에 더 어울립니다.'],
  ravine:['What transfers from Ravine','Ravine에서 가져올 아이디어'],
  transfer:['Ravine separates falling water, submerged air and suspended spray. We tested that separation with moving layers. On Seoul’s bridge at 54 km/h, all 60 successive views exceeded its reflection reuse distance.','Ravine은 낙수와 수중 기포, 떠다니는 물안개를 따로 처리합니다. 그 차이를 서로 다른 속도로 움직이는 층으로 표현했습니다. 서울 다리에서 시속 54km로 달릴 때는 60번 모두 반사를 재사용할 수 있는 이동 거리 기준을 넘었습니다.'],
  cost:['GPU time per render','한 장을 그리는 데 걸린 GPU 시간'],
  method:['Milliseconds, lower is faster. P95 covers 95% of the draws. We timed 96 draws per setting in a Mac browser. The study columns include the surface treatment and color grade together.','Mac 브라우저에서 설정마다 96회씩 측정했습니다. 단위는 ms이며 낮을수록 빠릅니다. P95는 측정값의 95%가 그 이하인 시간입니다. 표의 시안은 표면과 색보정을 함께 적용했습니다.'],
  limits:['Fixed camera, WebGL 2 timers, no display synchronization. The smaller frame uses the Endurance shaders. These results do not measure iPad heat, MetalFX or displayed fps. Small differences can be noise.','카메라를 고정한 WebGL 2 GPU 타이머 결과입니다. 작은 화면은 장거리 설정으로 렌더링했습니다. iPad 발열과 MetalFX, 화면 표시 속도는 측정 범위 밖입니다. 작은 차이는 측정 편차일 수 있습니다.'],
  terms:['12 terms from the rally film','설원 랠리 영상의 열두 용어'],
  caveat:['Times identify on-screen labels. Models, lighting and speed also change in the film. The notes describe Pelagic and the proposals we tested.','시각은 영상에 영문 제목이 보인 지점입니다. 영상에서는 모델과 조명, 속도도 함께 달라집니다. 아래 설명은 Pelagic의 구현 상태와 이번 실험을 구분합니다.'],
  sources:['References','원문'],credits:['All comparison frames were rendered locally in Pelagic. Alpine terrain derived from © swisstopo. Yosemite terrain and vegetation data include USGS, USDA and NPS sources.','비교 화면은 모두 Pelagic에서 직접 렌더링했습니다. 알프스 지형은 © swisstopo 자료에서 파생됐으며 요세미티에는 USGS, USDA, NPS 자료를 사용했습니다.'],
  slide:['Study visible','시안 표시 비율'],scene:['Scene','장면'],angle:['View','시점'],effect:['Effect','변경 항목'],
  sceneHint:['Use the arrow keys on the divider for fine control.','경계선을 선택한 뒤 방향키로 미세 조정할 수 있습니다.'],
  timeHint:['Press a time to compare the captured water states.','시간을 누르면 물의 움직임을 단계별로 볼 수 있습니다.']
}
const terms=[
 ['08.0','Procedural noise','절차적 노이즈','길을 따라 움직이는 좌표에 눈 결정과 바람 무늬를 더했습니다.','We added wind-blown grain in coordinates that follow the road.'],
 ['10.9','Normal maps','노멀 맵','바퀴 자국의 높이 차로 빛이 닿는 각도를 바꿨습니다. 바퀴가 닿는 높이는 같습니다.','We changed the slope used for lighting without changing tire contact.'],
 ['13.7','Roughness map','거칠기 맵','눌린 얼음은 좁고 밝게 반사하고 새 눈은 넓게 빛을 퍼뜨리도록 했습니다.','Compressed tracks give a sharper reflection than loose snow.'],
 ['16.4','Ambient occlusion','주변광 차폐','기존 접촉 그림자와 간접광을 유지했습니다. 틈에 겹쳐 칠하면 검은 테두리가 생길 수 있습니다.','We kept existing contact shading and indirect light to avoid double-dark edges.'],
 ['20.7','HDRI sky','고명암 하늘 환경맵','현재는 절차적 하늘과 광원 프로브를 씁니다. HDRI는 같은 태양 방향에서 색을 대조할 기준으로 권합니다.','Pelagic uses a procedural sky and light probe. A matching HDRI would help calibrate color.'],
 ['23.2','Soft shadows','부드러운 그림자','나무 그림자가 멀어질 때 번지는 폭을 조절하는 방안을 권합니다.','Tune the filter width for distant tree shadows, a follow-up experiment.'],
 ['27.0','Planar reflection','평면 반사','도시 강은 이미 반사 카메라를 씁니다. 서울에서 이동 거리만으로 재사용할 수 있는 범위를 확인했습니다.','City rivers already use a mirror camera. We tested a displacement limit in Seoul.'],
 ['28.8','Subsurface scattering','표면 아래 산란','눈 턱과 포말 안쪽 빛을 재질에서 근사했습니다. 광선의 내부 경로 계산은 생략했습니다.','We approximated transmitted light in snow and bubbles with local shading.'],
 ['31.3','Particles','입자','요세미티에서 물줄기와 낙하 후 퍼지는 안개 입자의 수명을 분리했습니다.','We separated falling ribbons from mist particles that expand at impact.'],
 ['33.8','Volumetric light','체적광','기존 공기와 구름의 빛 산란을 유지했습니다. 물안개는 국소 입자로 실험했습니다.','We kept existing aerial and cloud light. The waterfall mist uses local particles.'],
 ['38.5','Motion blur','모션 블러','기존 카메라 속도 기반 흐림을 유지했습니다. 손과 핸들의 읽기 쉬운 부분을 보호합니다.','Existing camera flow keeps the handlebars and the rider legible.'],
 ['40.8','Color grade','색보정','밝은 눈에 따뜻한 색을 더하고 그늘은 차갑게 조절했습니다. 색만 선택해 차이를 볼 수 있습니다.','Warm highlights and cool shadows can be viewed independently of material changes.']
]
const scenes=[
 {label:['Surf','파도'],options:['surf','sunset']},
 {label:['Winter','설산'],options:['winter','ridge']},
 {label:['Falls','폭포'],options:['falls','riverside']},
 {label:['At rest','정지 실험'],options:['clock']}
]
const notes={
  surf:[['Day','낮'],['Inside the curl','파도가 말리는 순간'],'765 m · 54 km/h · 153 W',
    ['Tiny bubbles drift below the surface. A faster sheet tears at the lip and the foil wake. Watch the blue between the two.','기포는 수면 아래를 천천히 흐르고, 얇은 포말은 파도 끝과 보드 뒤에서 갈라집니다. 그 사이로 비치는 푸른 물을 보세요.'],
    ['The first trial covered the whole wave in foam. Here the center stays translucent.','첫 시안에서는 거품이 파도 전체를 덮었습니다. 이번에는 중앙의 투명한 부분을 살렸습니다.']],
  sunset:[['Sunset','노을'],['Under the lip','파도 안쪽의 노을'],'698 m · 54 km/h · 178 W',
    ['Follow the gold reflection into the wave. The bubble tint changes with the low sun.','파도 안으로 이어지는 금빛을 따라가 보세요. 낮은 태양에 맞춰 기포가 반사하는 색도 달라집니다.'],
    ['Compare the surface alone first. Color grading also changes the clouds and sky.','먼저 표면만 비교해 보세요. 색보정을 켜면 구름과 하늘도 바뀝니다.']],
  winter:[['Cockpit','1인칭'],['Tracks in the snow','숲길에 남은 바퀴 자국'],'4,660 m · 57.6 km/h · 153 W',
    ['Look beside the handlebars. Loose grains scatter light and the worn tracks show a cool sky reflection.','핸들 옆을 보세요. 푹신한 눈은 빛을 흩어 놓고 단단하게 눌린 자국은 차가운 하늘빛을 반사합니다.'],
    ['The road slope, camera and exposure time match across all four frames.','원본과 세 가지 시안은 경사와 카메라, 촬영 시점을 고정했습니다.']],
  ridge:[['Chase','후방'],['A sunlit bend','햇빛이 드는 고갯길'],'690 m · 57.6 km/h · 153 W',
    ['The same treatment on a sunlit bend. San Kim and the moving wheel shadow give a sense of scale.','햇빛이 드는 굽은 길에 같은 효과를 적용했습니다. 김산과 바퀴 그림자를 기준으로 눈 자국이 얼마나 또렷한지 보세요.'],
    ['Extra snow shading stays close to the ground. It does not alter the trainer or the course.','눈 표현은 시각 효과에만 적용했습니다. 코스와 트레이너 저항은 그대로입니다.']],
  falls:[['Inspection','확대 관찰'],['Free fall','절벽을 타고 내리는 물'],'Yosemite · 1,650 m · 0 km/h',
    ['This dedicated camera is closer to the cliff than a rider can get. Six translucent layers fan out as the water falls. Mist has its own lifetime.','폭포를 보려고 도로 밖으로 옮긴 관찰 카메라입니다. 여섯 겹의 물이 떨어지면서 벌어지고 바닥의 안개는 따로 퍼집니다.'],
    ['4.13% of pixels changed here. Select Road to see the normal riding view.','이 구도에서 픽셀 4.13%가 달라졌습니다. 주행을 선택하면 도로에서 보이는 크기를 확인할 수 있습니다.']],
  riverside:[['Road','주행'],['What the rider sees','도로에서 보는 폭포'],'Yosemite · 7,400 m · 57.6 km/h',
    ['The waterfall is near the left edge. The game camera stays in its normal first-person position.','화면 왼쪽 끝의 절벽을 보세요. 실제 게임의 1인칭 시점을 그대로 사용했습니다.'],
    ['Only 0.21% changed here. Both percentages use a mean RGB difference of at least 4 out of 255.','이 구도에서는 0.21%만 달라졌습니다. 두 비율 모두 RGB 채널별 절대 차이의 평균이 255단계 중 4 이상인 픽셀을 셌습니다.']],
  clock:[['0 W','0 W'],['Stop pedaling','페달을 멈춘 뒤'],'765 m · 0 km/h · 0 W',
    ['Only the water clock advances. Camera, rider, sky and station stay fixed. The three frames are actual captures of the surface study.','카메라와 라이더, 하늘, 위치를 고정하고 물의 시간만 진행했습니다. 표면 시안에서 직접 뽑은 세 장입니다.'],
    ['Water already moved in the original. Both versions returned to identical pixels when we reset the clock.','원본에서도 파도가 움직였습니다. 두 버전 모두 시간을 되돌렸을 때 처음과 픽셀이 일치했습니다.']]
}

const by=id=>document.getElementById(id)
let ko=document.documentElement.lang==='ko'||new URLSearchParams(location.search).get('lang')==='ko'
let scene=0,angle=0,variant=3,phase=0,wide=false
const L=pair=>pair[Number(ko)],T=key=>L(labels[key])
const words=[['Original','원본'],['Surface','표면만'],['Grade','색만'],['Both','함께'],['Reuse','재사용']]
const files=['0-base','1-surface','2-grade','3-both','4-reuse']
function group(id,items,selected,action){
  const host=by(id)
  host.replaceChildren()
  for(const [i,label] of items.entries()){
    const b=document.createElement('button')
    b.textContent=label
    b.setAttribute('aria-pressed',String(i===selected))
    b.onclick=()=>{
      const focus=b.matches(':focus-visible')
      action(i)
      if(focus)host.children[i]?.focus({preventScroll:true})
    }
    host.append(b)
  }
}
function cut(value){
  by('slider').value=value
  by('slider').setAttribute('aria-valuetext',by('compare').querySelector('.left').textContent+' '+value+'%')
  by('compare').style.setProperty('--cut',value+'%')
  by('compare').classList.toggle('edge',value===0||value===100)
  by('compare').querySelector('.left').hidden=value<15
  by('compare').querySelector('.right').hidden=value>85
  for(const b of document.querySelectorAll('[data-pos]'))b.setAttribute('aria-pressed',String(+b.dataset.pos===value))
}
function view(){
  const {options}=scenes[scene],key=options[angle],fixed=key==='clock',fall=scene===2
  const [,name,station,description,finding]=notes[key]
  group('scenes',scenes.map(s=>L(s.label)),scene,i=>{scene=i;angle=phase=0;variant=3;cut(63);view()})
  group('angles',options.map(k=>L(notes[k][0])),angle,i=>{angle=i;view()})
  by('angles').hidden=options.length<2
  by('number').textContent='0'+(scene+1)+' / 04   ·   '+['Surf','Col du Grand-Saint-Bernard','Yosemite','Water clock'][scene]
  by('sceneName').textContent=L(name)
  const reuse=scene===0&&variant===4
  const left=T(reuse?'reuse':'proposed'),right=T(reuse?'separate':'current')
  for(const el of document.querySelectorAll('[data-i="proposed"]'))el.textContent=left
  for(const el of document.querySelectorAll('[data-i="current"]'))el.textContent=right
  by('description').textContent=reuse?T('reuseInfo'):L(description)
  by('finding').textContent=reuse?T('reuseNote'):L(finding)
  by('shot').textContent=station
  by('hint').textContent=T(fixed?'timeHint':'sceneHint')
  by('compare').classList.toggle('single',fixed)
  by('split').hidden=fixed
  const repo=window.pelagicFrames||{}
  const file=n=>repo[n]||'frames/'+n+'.webp'
  const at=['0.0 s','+0.5 s','+1.0 s']
  if(fixed){
    by('original').src=file('wave-time-1280-'+phase)
    by('phase').textContent=at[phase]
    group('variants',at,phase,i=>{phase=i;view()})
  }else{
    const v=fall?1:variant
    by('original').src=file(key+(reuse?'-1-surface':'-0-base'))
    by('candidate').src=file(key+'-'+files[v])
    group('variants',words.slice(1,scene===0?5:4).map(L),v-1,i=>{variant=i+1;if(!+by('slider').value)cut(63);view()})
  }
  by('variants').hidden=fall
  by('original').alt=L(name)+' · '+(fixed?at[phase]:right)
  by('candidate').alt=L(name)+' · '+left
  by('expand').textContent=T(wide?'back':'wide')
  cut(+by('slider').value)
}
function display(){
  document.documentElement.lang=ko?'ko':'en'
  document.title='Pelagic · '+T('title')
  by('locale').textContent=ko?'English':'한국어'
  for(const el of document.querySelectorAll('[data-i]'))el.textContent=T(el.dataset.i)
  for(const [id,key] of [['slider','slide'],['angles','angle'],['scenes','scene'],['variants','effect']])
    by(id).setAttribute('aria-label',T(key))
  by('gpuHead').innerHTML='<tr>'+(ko?['장면과 크기','원본 중앙값','시안 중앙값','원본 P95','시안 P95']:
    ['Scene and size','Original P50','Study P50','Original P95','Study P95']).map(c=>'<th>'+c+'</th>').join('')+'</tr>'
  const data=[[0,'1280 × 720',28.293,29.29575,33.427374,33.732499],[1,'1280 × 720',8.610624,8.583541,12.123875,12.094624],
    [0,'794 × 521',4.091083,4.05425,7.493125,8.383125],[1,'794 × 521',4.843999,4.726125,8.040291,8.970749]]
  by('gpu').innerHTML=data.map(([i,size,...nums])=>'<tr><td>'+L(scenes[i].label)+' · '+size+'</td>'+nums.map(n=>'<td>'+n.toFixed(2)+'</td>').join('')+'</tr>').join('')
  by('techniques').innerHTML=terms.map(([time,name,local,kr,en])=>'<li><time>00:'+time+'</time><strong>'+name+(ko?' · '+local:'')+'</strong><p>'+(ko?kr:en)+'</p></li>').join('')
  view()
}
function enlarge(on){
  wide=on
  document.body.classList.toggle('expanded',on)
  by('expand').textContent=T(on?'back':'wide')
  document.querySelector('.desk').scrollIntoView({block:on?'start':'center'})
}
by('locale').onclick=()=>{ko=!ko;display()}
by('expand').onclick=()=>enlarge(!wide)
by('slider').oninput=e=>cut(+e.target.value)
for(const b of document.querySelectorAll('[data-pos]'))b.onclick=()=>cut(+b.dataset.pos)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&wide)enlarge(false)})
display()

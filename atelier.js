// Offline contact sheets and deep links only. The launcher never asks for
// Bluetooth, mutates the saved rider, joins a room or contacts a service.
;(()=>{
  const $=selector=>document.querySelector(selector)
  const all=selector=>Array.from(document.querySelectorAll(selector))
  const game=$('#play').getAttribute('href')
  const state=new URLSearchParams(location.search)
  let ko=state.get('lang')==='ko',rider=state.get('rider')==='san'?'san':'yuna'
  const looks=['rest','tempo','sprint','compare']
  let look=looks.includes(state.get('expression'))?state.get('expression'):'rest'
  const txt=(en,kr)=>ko?kr:en
  const href=fields=>game+'?'+new URLSearchParams({...fields,lang:ko?'ko':'en'})
  const name=key=>key==='san'?txt('San Kim','김산'):txt('Yuna','유나')
  const frames=[
    ['aero','pearl','Aero','에어로','Aero tubes · Deep rims','유선형 튜브 · 깊은 림'],
    ['summit','reef','Summit','경량 로드','Slim tubes · Shallow rims','가는 튜브 · 낮은 림'],
    ['gravel','titanium','Gravel','그래블','Wide tires · Frame bag','넓은 타이어 · 프레임 가방'],
    ['arch','cobalt','Twin arch','트윈 아치','Split frame · Five blades','분리된 아치 · 5스포크 휠'],
    ['hardtail','titanium','XC hardtail','XC 하드테일','Rigid rear triangle','고정식 뒷삼각','101 / 0 mm'],
    ['linkage','reef','Air trail','에어 트레일','Horizontal air shock','수평 에어 쇼크','128 / 102 mm'],
    ['coil','flare','Coil enduro','코일 엔듀로','Coil shock · Deep tread','코일 쇼크 · 깊은 트레드','158 / 133 mm']
  ]
  let bike=frames.findIndex(([id])=>state.get('bike')===id||state.get('mtb')===id)
  if(bike<0)bike=3
  const intro=all('[data-lang]').map(el=>[el,el.textContent])
  const pick=(field,value)=>all('[data-'+field+']').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset[field]===value)))
  function update(){
    const compare=look==='compare',yuna=rider==='yuna'
    pick('rider',rider)
    pick('look',look)
    $('#name').textContent=name(rider)
    $('#face').hidden=compare
    $('#wipe').hidden=!compare
    $('#face').setAttribute('aria-label',name(rider)+' · '+$('button[data-look="'+look+'"]').textContent)
    $('#face').style.backgroundPosition=(looks.indexOf(look)*50)+'% '+(yuna?100:0)+'%'
    $('.before').style.backgroundPosition=(yuna?200/3:0)+'% 0'
    $('.current').style.backgroundPosition=(yuna?100:100/3)+'% 0'
    $('#drag').setAttribute('aria-label',txt('Previous version on the left, Atelier on the right','왼쪽은 이전 버전, 오른쪽은 아틀리에'))
    $('#hint').textContent=compare?txt('Drag the divider to compare the two builds. The studio lighting and lens also changed.','경계선을 움직여 두 버전을 비교하세요. 조명과 카메라 렌즈도 함께 바뀌었습니다.'):
      txt('Captured in the game. Open the 3D studio to turn the rider and adjust the fit.','게임 안에서 촬영한 모습입니다. 3D 화면에서 돌려 보고 체형을 조절하세요.')
    const [key,paint,en,kr,detail,desc,travel]=frames[bike]
    const mtb=bike>=4
    const chosen={[mtb?'mtb':'bike']:key,paint}
    const studio={rider,...chosen}
    $('#edit').href=href({studio:'portrait',...studio,expression:compare?'rest':look})
    $('#pair').href=href({route:mtb?'coast':'tokyo',demo:rider,team:'pair',as:rider,kit:'tide',order:'follow',view:'chase',...chosen,...(mtb?{pavement:'mtbPaved'}:{})})
    $('#inspect').href=href({studio:'bike',...studio})
    $('#bench').hidden=!mtb
    $('#bench').href=href({studio:'bike',...studio,travel:'test'})
    $('#ride').href=href({route:mtb?'trail':'tokyo',demo:rider,...chosen,view:'drive'})
    $('#ride').textContent=txt('Ride as '+name(rider),name(rider)+(yuna?'로':'으로')+' 시승')+' →'
    $('#asset').style.backgroundPosition=((bike%2)*100)+'% '+(Math.floor(bike/2)*528/1648*100)+'%'
    $('#asset').setAttribute('aria-label',txt(en,kr)+' · '+txt(detail,desc))
    $('#bike').textContent=txt(en,kr)
    $('#spec').textContent=txt(detail,desc)
    $('#size').textContent=mtb?txt('Front / rear travel','전륜 / 후륜 트래블')+'   '+travel:txt('Road · Tokyo test ride','로드 · 도쿄 시승')
    pick('bike',key)
  }
  for(const [i,[id]] of frames.entries()){
    const button=document.createElement('button')
    button.dataset.bike=id
    button.addEventListener('click',()=>{bike=i;update()})
    $('#rack').append(button)
  }
  for(const b of all('[data-rider]'))b.addEventListener('click',()=>{rider=b.dataset.rider;update()})
  for(const b of all('[data-look]'))b.addEventListener('click',()=>{look=b.dataset.look;update()})
  $('#drag').addEventListener('input',e=>$('#wipe').style.setProperty('--split',e.target.value+'%'))
  function localize(){
    document.documentElement.lang=ko?'ko':'en'
    $('#lang').textContent=ko?'English':'한국어'
    $('#lang').lang=ko?'en':'ko'
    $('#play').href=href({})
    for(const [el,en] of intro)el.textContent=txt(en,el.dataset.lang)
    for(const [id,,en,kr] of frames)$('[data-bike="'+id+'"]').textContent=txt(en,kr)
    const routes=[
      ['tokyo','Tokyo','도쿄','san',3],
      ['trail','Mountain trail','산악 트레일','yuna',6],
      ['coast','Coast','해안','san',5,{pavement:'mtbPaved',visor:'shade'}],
      ['powder','Powder','파우더 설산','yuna',6,{paint:'cobalt'}]
    ]
    $('#cards').replaceChildren()
    for(const [i,[route,en,kr,person,frame,extras]] of routes.entries()){
      const [model,paint,bikename,korean]=frames[frame]
      const link=document.createElement('a'),image=document.createElement('i')
      const title=document.createElement('b'),caption=document.createElement('span')
      const arrow=document.createElement('strong')
      link.href=href({route,demo:person,[frame>=4?'mtb':'bike']:model,paint,...extras,view:'drive'})
      image.style.backgroundPosition=(i%2)*100+'% '+(i>1?100:0)+'%'
      title.textContent=txt(en,kr)
      caption.textContent=name(person)+' · '+txt(bikename,korean)
      arrow.textContent='↗'
      link.append(image,title,caption,arrow)
      $('#cards').append(link)
    }
    update()
  }
  $('#lang').addEventListener('click',()=>{ko=!ko;localize()})
  localize()
})()

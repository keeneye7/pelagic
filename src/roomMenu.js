import {asset} from './assets.js'
import {classChoice,classBoard} from './lessonMenu.js'
import {cssColor,kits} from './fit.js'
import {pilots,kitsForTwo,tracks,validCode} from './roomWire.js'
import {riderName} from './groupMenu.js'
import {starterByName} from './wardrobe.js'

const esc=s=>String(s).replace(/[&<>"']/g,a=>'&#'+a.charCodeAt(0)+';')
const messages={
  instructor:['The operator did not recognise that key. Check the host or leave the key blank.','등록된 키가 아닙니다. 호스트를 확인하거나 키를 비워 두세요.'],
  seat:['The instructor seat expired. Reconnect as a rider.','강사 자리 유지 시간이 끝났습니다. 참가자로 다시 연결하세요.'],
  host:['Enter your trusted HTTPS room address or paste the complete invitation.','신뢰하는 HTTPS 방 주소 또는 전체 초대 링크를 입력하세요.'],
  invalid:['Check this room link or code.','초대 링크나 코드를 확인해 주세요.'],
  missing:['The room has closed or the code is incorrect.','이미 닫힌 방이거나 코드가 올바르지 않습니다.'],
  busy:['The server is busy. Try again in a moment.','서버가 혼잡합니다. 잠시 후 다시 시도해 주세요.'],
  rate:['Updates arrived too quickly. Please reconnect.','전송이 너무 빨라 연결이 끊겼습니다. 다시 연결해 주세요.'],
  full:['All six places are taken.','6명이 모두 참가한 방입니다.'],
  offline:['Could not reach the room. Check your network and room server.','방에 연결할 수 없습니다. 네트워크와 방 서버를 확인해 주세요.'],
  trainer:['Wait for fresh trainer power or connect again before starting.','새 출력 데이터가 들어오면 출발하세요. 필요하면 트레이너를 다시 연결하세요.'],
  position:['No active rider to meet yet. You can resume from here.','현재 합류할 사람이 없습니다. 여기서 이어 달릴 수 있어요.'],
  course:['This route could not load. Try again.','코스를 불러오지 못했습니다. 다시 시도해 주세요.'],
  copied:['Invitation copied','초대 링크를 복사했습니다.'],
  select:['Select and copy the invitation below.','아래에서 초대 링크를 선택해 복사해 주세요.']
}
export function onlineSheet(client,setup,ko,courseNames,current,paused,trainer){
  const l=(a,b)=>ko?b:a
  const {rider,code,kit,loading,notice}=setup
  const {data,peers,state,error,origin,link,connected}=client
  const name=id=>riderName(id,ko)
  const course=data?.course||current,courseName=courseNames[tracks.indexOf(course)]
  const chosen=data?.rider||rider
  const scheme=data?.kit||kit
  const message=messages[notice||error]?.[+ko]??''
  const wait=state==='connecting'||loading
  const info=wait?l('Connecting…','연결 중…'):message
  const status=`<small role="status" id="room-note" class="room-note ${message&&!notice?'problem':''}">${info}</small>`
  const meta=`<div class="room-meta"><i></i>${l('Private room','비공개 방')} <b>${courseName}</b></div>`
  const local=origin.startsWith('http:')
  const privacy=`<small class="team-note">${l('Anyone with the link can join. Riders share preset and motion. Classes also show host labels, cues and reply counts. Trainer controls stay local.',
    '링크가 있으면 누구나 참가합니다. 캐릭터와 움직임을 공유하고 수업에서는 강사·단체명과 안내, 응답 수가 표시됩니다. 장비 제어는 공유하지 않습니다.')}</small>`
  const social=data?data.together:setup.together
  const flow=social?l('Group pace','페이스 맞춤'):l('Free pace','자유 주행')
  const explanation=social?l('While pedaling, your virtual speed adjusts to help you stay close. Drafting is off.',
    '페달을 밟는 동안 게임 속 속도를 조절해 간격을 좁힙니다. 드래프팅은 꺼집니다.'):
    l('Ride at your own pace. Follow another rider closely to draft.',
      '각자 속도로 달립니다. 앞사람을 가까이 따라가면 드래프팅이 적용됩니다.')
  const scope=local?`<small class="room-local">${l('Local server · This link works on this computer only. Use a private HTTPS host to invite other devices.',
    '로컬 서버 · 이 컴퓨터에서만 링크가 열립니다. 다른 기기를 초대하려면 비공개 HTTPS 호스트를 사용하세요.')}</small>`:''
  if(!origin&&!setup.native)return `<div class="team-body">
    <div class="team-photo"><img src="${asset('rider/pack-'+scheme+'.webp')}" alt=""></div>
    <div class="team-config">${meta}<p>${setup.staticSite?l(
      'This web edition runs solo, pair and group rides. For a live class or a private room, open an invitation from a room host.',
      '이 웹 버전에서는 혼자, 파트너, 가상 그룹으로 달릴 수 있어요. 실시간 수업과 비공개 방은 운영자가 보낸 초대 링크에서 시작하세요.'):l('Open the invitation in your browser to join a private room. To host on this computer, start Play Pelagic.command from the group package.',
    '비공개 방에 들어가려면 브라우저에서 초대 링크를 여세요. 직접 방을 만들려면 Mac의 그룹 패키지에서 Play Pelagic.command를 실행하세요.')}</p>
    ${setup.staticSite?'<a href="https://github.com/keeneye7/pelagic/blob/main/docs/PACELINE'+(ko?'.ko.md#수업-열기':'.md#lead-a-class')+'" target="_blank" rel="noopener noreferrer">'+l('Host a class','수업 여는 방법')+' ↗</a>':privacy}
    <button class="secondary" data-action="team-kind-group">${l('Ride with virtual riders','가상 그룹과 달리기')}</button></div></div>`
  const roster=pilots.map(id=>{
    const member=peers.find(p=>p[0]===id)
    const live=member?.[1]==='riding',me=chosen===id
    const subtitle=!member?l('Open','빈자리'):live?l('Riding','주행 중'):
      member[1]==='paused'?l('Paused','정차'):l('Ready','대기')
    return `<button data-action="live-rider-${id}" aria-pressed="${me}" ${data||wait?'disabled':''}
      class="${data&&!member?'empty':''}">
      <img src="${asset(starterByName(id).thumb)}" alt="">
      <span>${name(id)}${me?' · '+l('You','나'):''}</span>
      ${data?'<small'+(live?' class="live-dot"':'')+'>'+subtitle+'</small>':''}</button>`
  }).join('')
  const overview=`<div class="team-overview">${meta}
    <div class="room-list">${roster}</div>
    ${data?classBoard():''}
    <p>${data?l('Everyone wears '+name(scheme)+'. You can meet an active rider when you start or regroup from Pause.',
      name(scheme)+' 룩으로 함께 달립니다. 출발할 때나 일시정지 후 주행 중인 동료에게 합류할 수 있습니다.'):
      l('Choose a rider. If that place is taken, you’ll get another available rider. The room sets the route and kit.',
        '라이더를 고르세요. 이미 선택된 경우 빈자리로 배정됩니다. 코스와 커플 룩은 방 설정을 따릅니다.')}</p>
    ${data?'<p><b>'+flow+'</b> · '+explanation+'</p>':''}${scope}</div>`
  const copy=`<div class="room-invite"><label for="room-share">${l('Invitation','초대 링크')}</label>
    <div><input id="room-share" type="text" spellcheck="false" readonly value="${esc(link)}">
    <button data-action="live-copy">${l('Copy link','링크 복사')}</button></div></div>`
  const end=`<button data-action="live-leave" class="team-apply">${paused?l('Leave and ride solo','방을 나가 혼자 달리기'):l('Leave room','방 나가기')}</button>`
  const retry=`<button class="primary" data-action="live-retry" ${wait?'disabled':''}>${l('Reconnect','다시 연결')}</button>`
  const active=peers.filter(([id,s])=>id!==chosen&&s==='riding').length
  const start=`<button data-action="live-start" ${wait?'disabled':''} class="primary">${loading?l('Loading…','불러오는 중…'):
    trainer?l('Start with trainer','트레이너로 출발'):active?l('Start with group','일행과 출발'):l('Start riding','라이딩 시작')} →</button>`
  const device=`<button class="secondary" data-action="live-device" ${wait?'disabled':''}>${trainer?l('Trainer settings','트레이너 설정'):l('Connect trainer','트레이너 연결')}</button>`
  const pause=`<button class="primary" data-action="resume">${l('Resume here','여기서 재개')}</button>
    <button class="secondary" data-action="live-meet" ${!active?'disabled':''}>${l('Regroup at a rider','일행 위치로 이동')}</button>
    <small>${l('Regrouping moves your starting point. It adds no distance, time or effort.','합류할 때 위치만 바뀝니다. 거리와 시간, 운동량은 늘어나지 않습니다.')}</small>`
  if(data)return `<div class="team-body room-body">${overview}<div class="team-config">
    <div class="room-heading live-count">${connected?l('Riders','참가자')+' <b>'+peers.length+' / 6</b>':l('Disconnected','연결 끊김')}</div>
    ${connected?copy:''}${status}${privacy}
    ${connected?(paused?pause:start+device):retry}${end}
    ${!paused?'<small class="team-note">'+l('Closing this lobby leaves the room.','출발 전에 이 창을 닫으면 방에서 나갑니다.')+'</small>':''}
  </div></div>`
  const colors=kitsForTwo.map(k=>`<button data-action="live-kit-${k}" aria-pressed="${scheme===k}" ${wait?'disabled':''}>
    <i style="--ink:${cssColor(kits[k][0])};--line:${cssColor(kits[k][2])}"></i>${name(k)}</button>`).join('')
  const server=setup.native?`<div class="room-invite"><label for="room-host">${l('Private HTTPS host','비공개 HTTPS 호스트')}</label>
      <input id="room-host" type="text" inputmode="url" autocapitalize="none" spellcheck="false" autocorrect="off"
        autocomplete="off" maxlength="320" placeholder="https://…" value="${esc(setup.host)}" ${wait?'disabled':''}>
      <small>${l('Use a server you trust. Pasting a full invitation fills this in for you.','신뢰하는 서버만 사용하세요. 전체 초대 링크를 붙이면 자동으로 입력됩니다.')}</small></div>`:''
  const invited=validCode(code)
  const create=`<div class="room-new">
      ${classChoice(setup,ko,wait)}
      <fieldset class="room-pacing"><legend>${l('Room pace','그룹 페이스')}</legend>
        <div class="team-choices">
          <button data-action="live-pace-social" aria-pressed="${social}" ${wait?'disabled':''}>${l('Group pace','페이스 맞춤')}</button>
          <button data-action="live-pace-free" aria-pressed="${!social}" ${wait?'disabled':''}>${l('Free pace','자유 주행')}</button>
        </div><small>${explanation}</small></fieldset>
      <fieldset><legend>${l('Room kit','방 커플 룩')}</legend><div class="team-choices">${colors}</div></fieldset>
      <button data-action="live-create" ${wait?'disabled':''} class="${invited?'secondary':'primary'}">${setup.teach?l('Create class','수업 만들기'):l('Create room','방 만들기')}</button>
    </div>`
  const join=`<div class="room-invite"><label for="room-code">${l('Invitation link or room code','초대 링크 또는 방 코드')}</label>
    <input id="room-code" type="text" autocorrect="off" autocomplete="off" autocapitalize="none" spellcheck="false"
      maxlength="512" value="${esc(code)}" ${wait?'disabled':''} placeholder="${l('Paste invitation','초대 링크 붙여넣기')}">
    <button data-action="live-join" class="${invited?'primary':'secondary'}" ${wait?'disabled':''}>${l('Join room','방 참가')}</button></div>`
  return `<div class="team-body room-body">${overview}<div class="team-config">
    ${status}${server}${invited?join+create:create+join}${privacy}
  </div></div>`
}

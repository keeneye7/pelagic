// SPDX-License-Identifier: MIT
import {Trainer} from './trainer.js'
const $=id=>document.getElementById(id)
let ko=false,link,status='idle',sent=-Infinity,timer
const trainer=new Trainer(changed,undefined,undefined,{readOnly:true,onSample:publish})
const words={
  idle:['Ready to pair.', '연결할 수 있습니다.'],
  unsupported:['Use a browser with Web Bluetooth, such as Chrome.', 'Chrome 등 웹 블루투스 지원 브라우저에서 열어 주세요.'],
  scanning:['Choose a power meter or a smart trainer.', '파워미터나 스마트 트레이너를 선택하세요.'],
  connecting:['Connecting…','연결하는 중…'],
  waiting:['Waiting for the first reading…','첫 측정값을 기다리는 중…'],
  ready:['Sending power to the local bridge.', '이 기기의 앱으로 출력을 보내고 있습니다.'],
  stale:['Signal interrupted. Coasting until power returns.', '신호가 끊겨 출력 없이 달립니다.'],
  lost:['Device disconnected. Pair again to continue.', '기기 연결이 끊겼습니다. 다시 연결하세요.'],
  error:['Could not connect. Check Bluetooth and try again.', '연결하지 못했습니다. 블루투스를 확인해 주세요.'],
  bridge:['Bridge unavailable. Check the local server and close other meter tabs.', '연결 서버를 확인하고 다른 파워미터 탭을 닫아 주세요.']
}
function show(next){
  if(next===status)return
  status=next;render()
}
function render(){
  document.documentElement.lang=ko?'ko':'en'
  $('language').lang=ko?'en':'ko'
  $('language').textContent=ko?'English':'한국어'
  $('title').textContent=ko?'파워미터':'Power meter'
  $('instructions').textContent=ko?'트레이너를 연결하고 Mac용 Pelagic Tokyo에서 M을 누르세요. 주행 중에는 이 창을 열어 두세요.':
    'Pair here and press M in Pelagic Tokyo on your Mac. Keep this tab open while you ride.'
  $('pair').disabled=!trainer.bt
  $('pair').textContent=link?(ko?'연결 해제':'Disconnect'):(ko?'기기 연결':'Pair device')
  $('status').textContent=words[status][Number(ko)]
  $('notice').textContent=ko?'블루투스 기기에서 출력과 케이던스만 읽습니다. 이 Mac에서만 전달되며 트레이너의 저항은 조절하지 않습니다.':
    'Power and cadence stay on this Mac. The connection is read-only. Your trainer controls its own resistance.'
}
function publish(){
  if(!link||link.readyState!==WebSocket.OPEN||!trainer.connected)return
  const now=performance.now()
  const {age,watts,cadence,valid}=trainer.read(now)
  if(!valid||age>=1500){
    if(status==='ready'){
      link.send('null')
      $('watts').textContent=$('rpm').textContent='–'
      show('stale')
    }
    return
  }
  // Resending an old sample would restart the player's freshness timer.
  if(now-age-sent<60)return
  sent=now-age
  $('watts').textContent=String(watts)
  $('rpm').textContent=cadence==null?'–':String(Math.round(cadence))
  show('ready')
  link.send(JSON.stringify({watts,cadence}))
}
function stop(message='idle'){
  clearInterval(timer)
  const previous=link
  link=null;sent=-Infinity
  previous?.close()
  if(trainer.state!=='idle')trainer.disconnect()
  $('watts').textContent=$('rpm').textContent='–'
  status=message
  render()
}
function changed({state}){
  if(!link)return
  if(['error','lost','idle'].includes(state))return stop(state)
  show(state==='ready'?'waiting':state)
  publish()
}
$('language').onclick=()=>{ko=!ko;render()}
$('pair').onclick=()=>{
  if(link)return stop()
  try{
    const ws=link=new WebSocket('ws://'+location.host+'/meter')
    ws.onclose=()=>{if(ws===link)stop('bridge')}
    ws.onopen=publish
    timer=setInterval(publish,175)
    // Invoke requestDevice synchronously in the button's activation.
    trainer.connect()
  }catch{stop('bridge')}
}
window.addEventListener('pagehide',()=>stop())
if(!trainer.bt)status='unsupported'
render()

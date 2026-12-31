// SPDX-License-Identifier: MIT
// Link to the broadcaster's own player only. These are Seoul tuning marks,
// not streaming URLs. Never preload, proxy or embed a programme.
const kbs=ch=>'https://onair.kbs.co.kr/index.html?ch_code='+ch+'&ch_type=radioList&sname=onair&stype=live'
const mbc=ch=>'https://miniwebapp.imbc.com/index?channel='+ch
const sbs=ch=>'https://www.sbs.co.kr/live/'+ch
export const stations=[
  ['89.1','KBS Cool FM','KBS Cool FM',kbs(25)],
  ['91.9','MBC FM4U','MBC FM4U',mbc('mfm')],
  ['93.1','KBS 클래식FM','KBS Classic FM',kbs(24)],
  ['95.9','MBC 표준FM','MBC Standard FM',mbc('sfm')],
  ['97.3','KBS 1라디오','KBS Radio 1',kbs(21)],
  ['103.5','SBS 러브FM','SBS Love FM',sbs('S08')],
  ['104.9','KBS 3라디오','KBS Radio 3',kbs(23)],
  ['106.1','KBS 해피FM','KBS Happy FM',kbs(22)],
  ['107.7','SBS 파워FM','SBS Power FM',sbs('S07')]
].map(([mhz,ko,en,url])=>({mhz,ko,en,url}))

const memory='pelagic.radio.seoul'
export function fmStation(mhz){
  return stations.find(s=>s.mhz===mhz)??stations[0]
}
export function fmName(ko){
  return ko?'한국 FM 라디오':'Korean FM radio'
}

export function openRadio(ko,sound,setSound){
  if(document.querySelector('.fm-dial'))return
  const tx=(k,e)=>ko?k:e
  const dial=document.createElement('dialog')
  dial.className='fm-dial'
  dial.setAttribute('aria-labelledby','fm-title')
  const station=s=>ko?s.ko:s.en
  dial.innerHTML=`<header>
    <div><small>SEOUL · MHz</small><h2 id="fm-title">${fmName(ko)}</h2></div>
    <button type="button" class="fm-exit" aria-label="${tx('라디오 닫기','Close radio')}">×</button>
  </header>
  <div class="fm-stations" role="group" aria-label="${tx('서울·수도권 주파수','Seoul area frequencies')}">
    ${stations.map(s=>`<button type="button" data-mhz="${s.mhz}"><b>${s.mhz}</b>${station(s)}</button>`).join('')}
  </div>
  <label><input type="checkbox" ${sound?'':'checked'}>${tx('게임 소리 끄기','Mute game sounds')}</label>
  <p>${tx('공식 플레이어에서 재생한 뒤 Pelagic으로 돌아오세요. 백그라운드 재생은 방송사와 기기에 따라 달라요.','Start playback in the official player and return to Pelagic. Background play depends on your device and station.')}</p>
  <a target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"></a>`
  const link=dial.querySelector('a')
  const choose=mhz=>{
    const s=fmStation(mhz)
    for(const b of dial.querySelectorAll('[data-mhz]'))b.setAttribute('aria-pressed',String(s.mhz===b.dataset.mhz))
    link.href=s.url
    link.textContent=station(s)+tx(' 공식 플레이어 열기 ↗',' · Official player ↗')
  }
  let last
  try{last=localStorage.getItem(memory)}catch{}
  choose(last)
  dial.addEventListener('keydown',event=>event.stopPropagation())
  dial.addEventListener('click',event=>{
    if(event.target===dial.querySelector('.fm-exit'))dial.close()
    const button=event.target.closest('[data-mhz]')
    if(!button)return
    choose(button.dataset.mhz)
    try{localStorage.setItem(memory,button.dataset.mhz)}catch{}
  })
  dial.querySelector('input').onchange=e=>setSound(!e.target.checked)
  dial.addEventListener('close',()=>dial.remove(),{once:true})
  document.body.append(dial)
  dial.showModal()
}

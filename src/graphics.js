// SPDX-License-Identifier: MIT
// Select a renderer once at boot. A failed adapter never changes the ride,
// its clock, saved rider or trainer. Recovery does not retry the same device.
export const supportsHDR=renderer=>renderer.extensions.has('EXT_color_buffer_float')||
  renderer.extensions.has('EXT_color_buffer_half_float')
export const detailModes=['auto','native','enhanced']
export function selection({renderer,secure,api,pad}){
  if(pad)return 'native'
  if(!secure||!api||['webgl','webgl2','threert'].includes(renderer))return 'webgl2'
  return 'webgpu'
}
export function detailChoice(value){
  return Number.isInteger(value)&&value>=0&&value<detailModes.length?value:0
}
export function swapSurface(previous){
  // A canvas cannot change context kind after the first successful request.
  // Retain its place, intrinsic size, style, id and accessible name.
  const next=previous.cloneNode(false)
  next.dataset.renderer='webgl2'
  previous.replaceWith(next)
  return next
}

// The home screen can expose a preference before a device exists. Only
// the running engine knows whether there is room for extra samples.
export const detailLabels=kr=>kr?['자동','기본','정밀']:['Auto','Native','Fine']
export function detailHint(d,kr){
  const pick=(ko,en)=>kr?ko:en
  if(!d?.width||!d.height)return pick('화면 크기와 화질에 따라 적용됩니다.','Depends on the display and quality setting.')
  const size=d.width+' × '+d.height
  if(d.high)return Math.round(d.width*1.25)+' × '+Math.round(d.height*1.25)+' → '+size
  if(d.mode==='native')return size+' · '+pick('기본 해상도','Native resolution')
  if(d.level<2)return size+' · '+pick('정밀 모드는 높음 이상에서 사용할 수 있어요.','Fine needs High or Native quality.')
  if(!d.eligible)return size+' · '+pick('정밀 모드를 쓰려면 창을 줄여 보세요.','Use a smaller window for Fine.')
  return size+' · '+pick('프레임에 여유가 생기면 더 선명해집니다.','Extra detail when frame time allows.')
}

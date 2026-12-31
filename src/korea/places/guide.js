// SPDX-License-Identifier: MIT
import {clamp} from '../../route.js'

// View height, characteristic size and notes from the Korea study.
export const guide={
 station:[21,122,'붉은 벽돌과 녹청색 돔을 올린 옛 서울역에서 도성길이 시작됩니다.'],
 sung:[15,56,'성벽과 홍예문 위로 두 층의 기와지붕이 포개집니다.'],
 daehan:[9,32,'서울광장 건너 덕수궁의 정문입니다. 처마와 돌담을 찾아보세요.'],
 plaza:[3,98,'시청 앞 타원형 잔디밭입니다. 도성길이 광장을 두 번 스쳐 갑니다.'],
 cityhall:[36,138,'유리 파사드와 앞으로 휘어진 처마가 보입니다.'],
 king:[6,19,'광장 한가운데의 금빛 좌상과 책을 표현했습니다.'],
 gwang:[17,64,'세 개의 홍예와 두 층 누각이 겹칩니다. 그 뒤로 흥례문과 근정전이 이어집니다.'],
 heung:[12,55,'광화문 안쪽의 두 번째 문입니다. 경복궁의 중심축을 따라 배치했습니다.'],
 palace:[19,75,'두 단의 월대 위로 겹처마가 펼쳐집니다.'],
 bell:[10,36,'종로를 지키는 누각입니다. 기둥 사이로 매달린 범종이 보입니다.'],
 east:[13,48,'한양도성 동쪽의 문입니다. 반달 모양의 옹성이 문 밖을 감쌉니다.'],
 ddp:[13,229,'은빛 곡면이 겹쳐진 동대문디자인플라자입니다.'],
 changu:[8,29,'북악산로 입구의 작은 성문입니다.'],
 oct:[9,31,'고갯길 옆 팔각정 쉼터를 여덟 개의 기둥과 지붕으로 표현했습니다.'],
 pavilion:[5,21,'남산 정상의 팔각정입니다. 가까이 N서울타워가 서 있습니다.'],
 tower:[105,330,'남산 위의 원통형 전망대와 붉고 흰 안테나를 따라 올려다보세요.'],
 theatre:[14,93,'남산 자락에 자리한 공연장입니다. 앞면에 줄지은 기둥을 표현했습니다.'],
 assembly:[31,206,'여의도 끝에 서 있는 녹색 돔과 기둥을 찾아보세요.'],
 mall:[31,184,'붉은 측면 구조물로 지붕을 받치는 여의도 건물입니다.'],
 gold:[106,299,'유리 외벽이 금빛으로 반짝이는 여의도 고층 건물입니다.'],
 lotte:[234,613,'잠실의 하늘로 갈수록 가늘어지는 곡면과 갈라지는 꼭대기를 살렸습니다.'],
 stadium:[21,333,'잠실운동장 안쪽의 타원형 관람석과 트랙입니다.'],
 banpo:[12,212,'상하 두 층으로 이어지는 반포대교와 잠수교를 형상화했습니다.'],
 olympic:[42,240,'네 기둥과 케이블을 중심으로 한강을 가로지르는 다리입니다.'],
 truss:[16,182,'유리 승강기 옆 푸른 명판을 지나면 붉은 진입로 두 갈래가 강변을 따라 휘어집니다.'],
 rail:[19,183,'전철 선로와 도로가 함께 강을 건넙니다.'],
 // The deck is centred on y=16.2. A lower target intersects its own approach.
 bridge:[16.2,178,'한강을 잇는 교각과 상판의 반복을 살렸습니다.']
}
export const bridgeType=t=>['truss','rail','bridge','olympic','banpo'].includes(t)

// Shorter camera-to-rider distances maintain a legible foreground, while
// moving the starting station back lets the wider buildings clear the HUD.
// No camera offset is ever written into a station or trainer sample.
export function framePlace(route,lm,{aspect=1.6,fov=51,lane=.647}={}){
  const [centre,size]=guide[lm.type]
  const bridge=bridgeType(lm.type)
  const height=({king:10.2,tower:237,lotte:555,gold:250,station:37,olympic:111})[lm.type]??centre*1.6
  const high=height>150
  const wide=bridge?Math.min(size,170):high?size*.32:size
  const width=Math.max(.45,aspect)
  const angle=clamp(fov,28,82)*Math.PI/360
  const tangent=Math.tan(angle)
  // Choose the same physical station in portrait and landscape. A rider
  // steering during the introductory shot must not trigger a second seek.
  const want=Math.max(17,Math.max(wide*.51,height*.69)/(tangent*1.37))
  const depth=bridge?Math.max(82,Math.min(233,want)):Math.min(high?288:127,want)
  // The twin ramps merge on the near side at Hannam. The opposite
  // bank-facing turn clears both branches of this particular interchange.
  const entry=lm.name==='한남대교'?lm.s+86:lm.s
  let best=null
  for(let i=0;i<=18;i++){
    const s=clamp(entry-5-Math.min(245,depth*1.3)*i/18,0,Math.max(0,route.length-.2))
    const q=route.sample(s,true,true)
    const x=q.x+.647*q.dn,z=q.z+.647*q.dx
    const u=lm.xy[0]-x,v=-lm.xy[1]-z
    const d=Math.max(Math.hypot(u,v),.01)
    const facing=(u*q.dx-v*q.dn)/d
    const side=Math.abs(u*Math.cos(lm.angle)-v*Math.sin(lm.angle))/d
    // On the centreline of a bridge the pier or a lower deck can hide
    // most of the span. Prefer a bank view with room beneath the skyline.
    const clearance=Math.abs(u*Math.sin(lm.angle)+v*Math.cos(lm.angle))
    const perpendicular=bridge?1.41*Math.max(0,1-clearance/132):side*.22
    const score=Math.abs(1-d/depth)+Math.max(0,.5-facing)*.49+perpendicular
    if(!best||score<best.score)best={s,q,x,z,d,dx:u/d,dz:v/d,score}
  }
  const {s,q}=best
  const x=q.x+lane*q.dn,z=q.z+lane*q.dx
  const u=lm.xy[0]-x,v=-lm.xy[1]-z
  const d=Math.max(Math.hypot(u,v),.01),dx=u/d,dz=v/d
  const inside=['heung','palace'].includes(lm.type)
  const reveal=inside?Math.min(69,d*.33):0
  const back=inside?47:lm.type==='pavilion'?28:bridge?12.1:clamp(5.1+height*.027,5.3,13)
  const loft=inside?reveal:lm.type==='pavilion'?23:lm.type==='rail'?6.38:bridge?4.95:high?3.1:2.27
  const shoulder=inside?3:back*.148*clamp(width,.4,1.36)
  const eye=[x-back*dx-shoulder*dz,q.y+loft,z-back*dz+shoulder*dx]
  // A distant landmark fits a narrower lens. The bottom of the view still
  // includes the rider on level ground. The two inner halls use a high view.
  const top=Math.atan2(lm.base+height-eye[1],d+back)
  const foot=Math.atan2(q.y+.16-eye[1],back)
  const pitch=(top+foot)*.5
  const target=[lm.xy[0],eye[1]+(d+back)*Math.tan(pitch),-lm.xy[1]]
  return {s,eye,target,fov:clamp(1.23*(top-foot)*180/Math.PI,Math.min(47,fov),78)}
}

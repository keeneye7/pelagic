// SPDX-License-Identifier: MIT
import {clamp,mix} from '../route.js'
import {chooser,courseName,stageTitle,km,percent} from './locale.js'

// WGS84 overview with local east/west scale. The actual ride uses the
// azimuthal equidistant chart of each stage, never pixels on this map.
export function project(bounds,width,height){
  const c=Math.cos((bounds[1]+bounds[3])*Math.PI/360)
  const k=Math.min(width*.88/Math.max(.001,c*(bounds[2]-bounds[0])),height*.83/Math.max(.001,bounds[3]-bounds[1]))
  const lon=.5*(bounds[0]+bounds[2]),lat=.5*(bounds[1]+bounds[3])
  const xy=([u,v])=>[(.5*width+c*(u-lon)*k).toFixed(1),(.5*height+(lat-v)*k).toFixed(1)]
  return {xy,k}
}
function path(points,xy,source=false){
  let last=null,d=''
  for(const row of points){
    const p=xy(source?[row[1],row[2]]:row).join(',')
    if(p!==last)d+=(last?'L':'M')+p
    last=p
  }
  return d
}
export function inProfile(stage,s){
  const line=stage.preview
  let i=1
  while(i<line.length-1&&line[i][0]<s)i++
  const a=line[i-1],b=line[i]
  const f=clamp((s-a[0])/Math.max(.001,b[0]-a[0]))
  return a.map((v,j)=>mix(v,b[j],f))
}
const cityMarks=[
  [126.9784,37.5667,'Seoul','서울',7,-7],[129.074,35.18,'Busan','부산',9,2],
  [126.5312,33.5,'Jeju','제주',0,-13],[127.385,36.35,'Daejeon','대전',-4,17],
  [128.875,37.75,'Gangneung','강릉',10,1],[126.85,35.16,'Gwangju','광주',2,-10]
]
function limits(stage){
  const lon=stage.preview.map(p=>p[1]),lat=stage.preview.map(p=>p[2])
  return [Math.min(...lon),Math.min(...lat),Math.max(...lon),Math.max(...lat)]
}
function overlap([a,b,c,d],[x,y,u,v]){
  return u>=a&&v>=b&&x<=c&&y<=d
}
export function roadMap(index,stage,national,w,h,ko){
  const t=chooser(ko),bounds=national?[124.6,33.14,130.3,38.71]:limits(stage)
  const {xy,k}=project(bounds,w,h)
  const grid=[]
  const area=national?[123,32,132,40]:bounds.map((v,i)=>v+(i<2?-1:1)*Math.max(w,h)*1.6/k)
  const spread=Math.min(w,h)/k/4
  const step=Math.pow(10,Math.floor(Math.log10(spread)))*(spread/Math.pow(10,Math.floor(Math.log10(spread)))>=5?5:1)
  for(let u=Math.ceil(area[0]/step)*step;u<=area[2];u+=step)grid.push('M'+xy([u,area[1]])+'V0')
  for(let v=Math.ceil(area[1]/step)*step;v<=area[3];v+=step)grid.push('M'+xy([area[0],v])+'H'+w)
  const water=index.han.map(r=>path(r,xy)+'Z').join('')
  const land=index.coast.map(r=>path(r,xy)+'Z').join('')
  const roads=[],lit=[],points=[]
  for(const group of index.groups.values()){
    for(const leg of group.stages){
      if(!national&&!overlap(area,limits(leg)))continue
      const active=stage.id===leg.id,same=stage.group===group.id
      const name=courseName(group,ko)+' · '+stageTitle(leg,ko)
      const d=path(leg.preview,xy,true)
      const svg=`<path d="${d}" class="kr-route ${active?'current':same?'related':''}"/>
        <path d="${d}" class="kr-hit" data-kr="stage/${leg.id}"><title>${name}</title></path>`
      if(active)lit.push(svg)
      else if(same)lit.unshift(svg)
      else roads.push(svg)
    }
  }
  if(national){
    // Never overprint city names on the scale, map switches or source
    // credits. Prefer the two endpoints of the crossing on low displays.
    const small=h<226
    const used=[[0,0,w<500?112:148,44],[9,h-25,w*.23+22,h],
      [w-(small?184:274),h-24,w,h],[w-37,0,w,42]]
    const size=small?10.6:12
    for(const [u,v,en,kr,dx,dy] of cityMarks){
      const [sx,sy]=xy([u,v]).map(Number)
      const caption=t(en,kr),width=caption.length*size*(ko?1.04:.633)
      const west=['Daejeon','Jeju','Gwangju'].includes(en)
      const choices=[[dx,dy],...[west?-1:1,west?1:-1].flatMap(side=>
        [3,-7,13].map(offset=>[side*10-(side<0?width:0),offset]))]
      for(const [gx,gy] of choices){
        const x=sx+gx,y=sy+gy
        if(x<5||x+width>w-5||y<size+3||y>h-5||
          used.some(([l,t,r,b])=>x<r+3&&x+width>l-3&&y-size<b+1&&y+3>t-1))continue
        points.push(`<text x="${x}" y="${y}" font-size="${size}">${caption}</text>`)
        used.push([x,y-size,x+width,y+3])
        break
      }
    }
  }else{
    for(const lm of index.landmarks){
      if(!overlap(area,[...lm.gps,...lm.gps]))continue
      const [x,y]=xy(lm.gps)
      points.push(`<rect x="${x-2}" y="${y-2}" width="4" height="4" fill="var(--detail)"/>`)
    }
  }
  const scaleKm=[.1,.2,.5,1,2,5,10,20,50,100,200].filter(m=>m*k/111.19<w*.21).at(-1)??.1
  const end=xy(stage.preview.at(-1).slice(1))
  const svg=`<svg width="100%" height="100%" viewBox="0 0 ${w} ${h}" role="img" aria-label="${t('Course map','코스 지도')}">
    <path d="${land}" fill="#24444a" stroke="#547276" stroke-width="1"/>
    <path d="${water}" fill="#0d252d"/>
    <path d="${grid.join('')}" fill="none" stroke="#b3effb14"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">${roads.join('')}${lit.join('')}</g>
    <g class="kr-map-label">${points.join('')}</g>
    <g transform="translate(${end})" pointer-events="none"><circle r="5" stroke="#12252c" stroke-width="2" fill="white"/></g>
    <g class="kr-map-marker" pointer-events="none"><circle r="10" fill="#ff805251"/><circle r="5.5" fill="#ff8052" stroke="white" stroke-width="1.6"/></g>
    <g transform="translate(15 ${h-12})" class="kr-map-label">
      <path d="M0 -4V0H${(scaleKm*k/111.19).toFixed(1)}v-4" fill="none" stroke="currentColor"/>
      <text y="-7">${scaleKm<1?scaleKm*1000+' m':scaleKm+' km'}</text>
    </g><path d="M${w-19},13l5,15l-5,-4l-5,4z" fill="currentColor"/>
  </svg>`
  return {svg,xy}
}
export function elevation(stage,ko){
  const t=chooser(ko),line=stage.preview
  const lo=Math.min(stage.gameMin,...line.map(p=>p[3]))
  const top=Math.max(stage.gameMax,...line.map(p=>p[3]))
  const mag=Math.max(Math.abs(stage.minGrade),stage.maxGrade,1)
  const x=s=>s/stage.routeLength*600
  const y=v=>63-57*(v-lo)/Math.max(1,top-lo)
  const trace=f=>line.map(p=>x(p[0]).toFixed(2)+','+f(p).toFixed(2)).join('L')
  const profile=trace(p=>y(p[3])),grade=trace(p=>87-p[4]/mag*15)
  return {x,y,svg:`<svg preserveAspectRatio="none" width="100%" height="100%" viewBox="0 0 600 106" role="img" aria-label="${t('Elevation and grade','고도와 경사')}">
    <defs><linearGradient id="kr-elevation" x1="0" x2="0" y1="0" y2="1">
      <stop stop-color="var(--primary)" stop-opacity=".55"/><stop offset="100%" stop-color="var(--primary)" stop-opacity=".05"/>
    </linearGradient></defs>
    <path d="M0 64L${profile}L600 64Z" fill="url(#kr-elevation)"/>
    <path d="M${profile}" stroke="var(--primary)" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>
    <path d="M0 87H600" stroke="#f9f9f95c" stroke-dasharray="2 3"/>
    <path d="M${grade}" stroke="var(--detail)" stroke-width="1.4" fill="none" vector-effect="non-scaling-stroke"/>
    <path class="kr-needle" d="M0 0V106" stroke="white" stroke-width="1.4" vector-effect="non-scaling-stroke"/>
    </svg>`}
}
export function cursorText(stage,s,ko){
  const [,lon,lat,h,grade]=inProfile(stage,s)
  return {value:km(s)+' · '+Math.round(h)+' m · '+percent(grade),
    note:lat.toFixed(4)+'° N  '+lon.toFixed(4)+'° E',xy:[lon,lat]}
}

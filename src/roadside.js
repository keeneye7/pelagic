import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {hash,floor,noise,abs,min,max,smooth} from './route.js'

// Installation types are scenic, not an inventory of highway equipment.
// Hold one system around a bend. The survey can change uphill side halfway
// through a hairpin, so do the selection separately on either side.
const OPEN=0,GRANITE=1,RAIL=2,PARAPET=3,DITCH=4
export function shoulder(survey,r,sign){
  if(r.gallery)return OPEN
  const s=floor(r.s/24)*24+12
  const elevation=d=>survey.grade(s+d,sign)
  const drop=-(elevation(0)*.46+(elevation(-8)+elevation(8))*.20+
        (elevation(-19)+elevation(19))*.07)
  // Preserve the open sightline down the valley before the first switchback.
  if(r.s<974){
    if(sign===1){
      if(r.s>=239&&r.s<406||r.s>=457&&r.s<539||r.s>=587&&r.s<641||r.s>=940)return RAIL
      if(r.s>=406&&r.s<451)return PARAPET
      if(r.s>=171&&r.s<239||r.s>=544&&r.s<587||r.s>=641&&r.s<661)return GRANITE
    }
    if(sign===-1){
      if(r.s>=704&&r.s<823)return RAIL
      if(r.s>=823&&r.s<878)return GRANITE
      if(r.s>=884&&r.s<941)return PARAPET
    }
    return OPEN
  }
  if(drop< -3.91&&noise(s*.00811+sign*12)>.47)return DITCH
  if(drop<.71)return OPEN
  if(s<3220){
    if(drop>5.23)return hash(floor(s/288)+3)>.52?RAIL:PARAPET
    return drop>2.43?GRANITE:OPEN
  }
  if(s<5270)return drop>4.91?RAIL:drop>1.71?GRANITE:OPEN
  return drop>.93?RAIL:OPEN
}

export function markerStone(maps,season){
  const mat=new T.MeshStandardMaterial({map:maps.cement,roughness:.91})
  const g=new RoundedBoxGeometry(1,1,1,1,.064)
  mat.userData.shape=g
  mat.onBeforeCompile=shader=>{
    shader.uniforms.snow=season
    const vars='varying vec3 rockPoint;uniform float snow;\n'
    shader.vertexShader=vars+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 p=instanceMatrix[3].xyz;
      vec2 seed=fract(p.xz*.313);
      rockPoint=position;
      rockPoint.xz+=seed;
      transformed.xz*=.951-.143*position.y;
      transformed.xz+=.021*cos(p.zx+13.3*position.xy+15.6*position.zy);
      transformed.y+=position.x*(seed.y-.5)*.093+.057*snow*smoothstep(.38,.498,position.y);
    `)
    shader.fragmentShader=vars+shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 fleck=texture2D(map,rockPoint.xy*.731+rockPoint.zy*.517).rgb;
      vec3 salt=texture2D(map,rockPoint.xz*.396+rockPoint.yy*.263).rgb;
      float damp=smoothstep(-.183,.224,rockPoint.y+.36*(salt.g-.19));
      float spall=smoothstep(.04,.25,fleck.r+.34*(salt.g-.18));
      vec3 cement=vec3(.063,.058,.052)+fleck*.638+salt*.363;
      vec3 chalk=vec3(.271,.267,.246)+.613*fleck;
      vec3 patina=mix(cement,chalk,(.24+.64*spall)*damp);
      patina*=mix(vec3(.406,.422,.313),vec3(1.),damp);
      diffuseColor.rgb*=mix(patina,vec3(.745,.817,.926),snow*smoothstep(.401,.535,rockPoint.y+.23*salt.r));
    `)
  }
  return mat
}

function granitePost(items,r,sign){
  const seed=hash(r.s*37+sign),h=.374+seed*.17
  const edge=(r.width+.297)*sign,w=.27+.094*hash(4*r.s-1)
  items.add('granite',r,edge,(h-.253)*.5,w,h+.253,w*1.14,
    seed<.17?0xc7bcab:0xebe8df,(seed-.5)*.152)
}

export const metalGLSL=`
  vec3 grain=texture2D(map,vMapUv*vec2(1.6,2.51)).rgb;
  float streak=texture2D(map,vMapUv*vec2(.73,.17)).r;
  float rib=landInfo.x;
  float rust=smoothstep(.218,.491,grain.r+.271*streak)*(1.-rib);
  vec3 zinc=vec3(.383,.431,.476)*(.437+.842*rib)*(.706+.792*grain+.451*streak);
  zinc=mix(zinc,zinc*vec3(.743,.569,.371),rust*.61);
  float cover=snow*smoothstep(.77,.974,landInfo.y+.053*streak);
  diffuseColor.rgb*=mix(zinc,vec3(.847,.917,1.),cover);
  vec3 eye=normalize(pGeo-cameraPosition);
  float reflected=reflect(eye,normalize(localN)).y;
  float glancing=pow(1.-clamp(abs(dot(eye,normalize(localN))),0.,1.),4.);
  vec3 sky=mix(vec3(.093,.093,.076),vec3(.324,.477,.671),smoothstep(-.043,.31,reflected));
  totalEmissiveRadiance+=sky*(.111+glancing*(.224+.18*rib))*(1.-.89*cover);
`

export const curbGLSL=`
  float height=landInfo.x;
  float stone=landInfo.z;
  float foot=smoothstep(-.063,.113,height);
  float phase=landInfo.y*mix(.328,1.194,stone)+.17;
  vec3 chip=texture2D(map,vMapUv).rgb;
  float streak=texture2D(map,vMapUv*vec2(2.1,.19)).g;
  float bed=texture2D(talus,vMapUv*.47).g;
  float face=abs(localN.y);
  float seamDistance=abs(fract(phase+.046*stone*(chip.g-.178))-.5);
  float joint=(1.-smoothstep(.002,.008+.017*stone,seamDistance))
              *(1.-smoothstep(.009,.227,fwidth(phase)));
  float moss=(1.-foot)*(.66+bed)+stone*smoothstep(.173,.453,bed)*.291;
  vec3 concrete=vec3(.352,.349,.322)*(.484+1.92*chip+.577*streak+bed*.49);
  vec3 lime=vec3(.317,.307,.262)*(.613+1.113*chip+.713*bed);
  vec3 blocks=mix(concrete,lime,stone);
  blocks*=1.-joint*.612;
  blocks*=mix(vec3(1.),vec3(.443,.429,.277),moss)*(.74+.294*foot);
  float snowLine=smoothstep(.134,.472,face+.166*bed)*snow;
  diffuseColor.rgb*=mix(blocks,vec3(.689,.759,.849)*(.831+chip),snowLine);
`

// Folded W-beam with an overlapping lip. Turn the ends away from the
// carriageway rather than leaving a flat cut at every culling boundary.
const beam=[[.291,.518,.5],[.194,.567,.92],[.195,.588,.77],[.263,.642,.24],
  [.263,.673,.28],[.197,.731,.79],[.194,.752,1.],[.279,.811,.94],[.318,.812,.76]]
function guard(parent,piece,sign,items,mats,survey,strip){
  const n=survey.rows.length-1
  const t=piece.map(row=>{
    const pick=d=>shoulder(survey,survey.rows[min(n,max(0,row.s+d))],sign)
    return pick(0)!==RAIL||pick(-1)!==RAIL?1:pick(1)!==RAIL||pick(-2)!==RAIL?.29:0
  })
  const first=piece[0].s
  const profile=beam.map(([d,h,peak])=>r=>{
    const end=t[r.s-first]
    return [(r.width+d+.319*end)*sign,h-.372*end,r.s/2.61,h*.73,peak,(h-.51)/.31]
  })
  strip(parent,piece,sign<0?profile.reverse():profile,mats.rail,true)
  for(let i=0;i<piece.length-1;i++){
    const r=piece[i],d=r.width
    if(r.s%4===0&&t[i]===0){
      items.add('steel',r,(d+.356)*sign,.403,.116,.752,.097,0x737774)
      items.add('steel',r,(d+.354)*sign,.154,.221,.036,.245,0x6b6964)
      items.add('steel',r,(d+.258)*sign,.661,.063,.05,.051,0x71716d)
    }
    if(r.s%12===0&&t[i]===0){
      items.add('steel',r,(d+.193)*sign,.657,.073,.114,.129,0x272623)
      items.add('lamp',r,(d+.19)*sign,.661,.054,.069,.134,sign>0?0xff6d27:0xe6f6ff)
    }
  }
}

export function edgeSection(parent,piece,sign,style,items,mats,survey,strip){
  if(style===RAIL)guard(parent,piece,sign,items,mats,survey,strip)
  if(style===RAIL||style===PARAPET||style===DITCH){
    const high=style===PARAPET
    const h=high?.49:style===RAIL?.126:.092
    const near=high?.124:.022,back=style===DITCH?.266:.546
    const shape=[[near,-.431,-.458],[near,h-.036,h-.036],[near+.024,h,h],
      [back-.032,h,h+back-near],[back,h-.038,h+back],[back,-.368,h*2+back+.334]]
    const profile=shape.map(([d,y,u])=>r=>{
      const fade=smooth(-.35,.047,y)
      const chip=high?(noise(r.s*.483)-.5)*.073:.0
      return [(r.width+d+chip*.31)*sign,y+chip*fade,r.s*.413,u*.474,y,r.s,+high]
    })
    strip(parent,piece,sign<0?profile.reverse():profile,mats.curb,high,true)
  }
  for(let i=0;i<piece.length-1;i++){
    const row=piece[i],d=row.width
    if(style===GRANITE&&row.s%8===3+floor(hash(floor(row.s/8))*2))granitePost(items,row,sign)
    if(row.s%(row.s<3220?72:36)===0&&survey.grade(row.s,sign)<2.75){
      const off=(d+(style===RAIL?.486:style===PARAPET?.698:.426))*sign
      items.add('structure',row,off,.313,.111,1.316,.093,0xe4e3da)
      items.add('structure',row,off,.911,.118,.258,.102,0x141619)
      items.add('structure',row,off,1.095,.112,.116,.096,0xe3e2db)
      items.add('lamp',row,off,.917,.064,.143,.106,sign>0?0xff762c:0xf1f7ec)
    }
  }
}

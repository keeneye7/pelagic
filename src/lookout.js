import * as T from 'three'
import {PI,TAU,max,min,sin,abs,mod,hash,floor} from './route.js'
import {Model} from './models.js'
import {coastX,haze} from './tropic.js'
import {cloudShadow} from './atmosphere.js'

const trim=0xfff6dc,stone=0xae9e85,glass=0x1c3841,metal=0x3e4541
const paint=[0xfff6e2,0xf4b678,0xffe4bb,0xf1cd90]
const shutter=[0x166f81,0x305f53,0x588279,0x397285]
const tile=[0xbe5834,0xb95736,0xc97543,0xa75830]

// Whitewashed walls, terracotta, shutters and a solid foundation tall
// enough to carry a house on a stepped hillside.
function villa(kind,far=false){
  const m=new Model(),storeys=far?2:[1,2,2,3][kind]
  const h=storeys*2.91,w=6.8,z=2.64
  const flat=kind===0||kind===2
  m.box([0,-9.17,0],[w+.376,18.68,z*2+.4],stone)
  m.box([0,.235,0],[w+.476,.284,z*2+.592],trim)
  m.box([0,h*.5+.112,0],[w,h+.147,z*2],paint[kind])
  if(flat){
    m.box([0,h+.224,0],[w+.336,.395,z*2+.313],trim)
    for(const side of [-1,1]){
      m.box([0,h+.623,side*z],[w,.527,.187],paint[kind])
      m.box([side*w*.5,h+.623,0],[.196,.527,z*2+.133],paint[kind])
    }
    m.box([-1.41,h+1.123,-.763],[3.11,1.72,2.56],paint[kind])
    m.box([-1.41,h+2.06,-.763],[3.28,.187,2.78],trim)
    if(!far)m.box([-1.47,h+1.124,.533],[.94,1.72,.056],shutter[kind])
  }else{
    const a=.278
    for(const side of [-1,1]){
      m.box([0,h+.51,side*1.428],[w+.65,.276,3.08],tile[kind],[side*a,0,0])
      m.box([0,h+.063,side*2.638],[w+.45,.174,.286],trim)
    }
    m.box([0,h+.917,0],[w+.74,.34,.27],tile[kind])
    m.box([0,h+.4,0],[w,.644,2.295],paint[kind])
  }
  m.box([2.045,h+.64,-1.21],[.562,1.927,.651],paint[kind])
  m.box([2.045,h+1.634,-1.21],[.764,.163,.834],tile[kind])
  for(let floor=0;floor<storeys;floor++){
    const y=1.685+floor*2.91
    for(const side of [-1,1]){
      const facade=side*z
      for(const col of [-1,0,1]){
        const x=2.15*col
        const door=!floor&&!col&&side>0
        const frame=door?1.967:1.467
        const yc=door?1.271:y
        m.box([x,yc,facade+side*.063],[door?1.23:.902,frame,.164],door?shutter[kind]:glass)
        if(far)continue
        m.box([x,yc+frame*.5,facade+side*.116],[door?1.47:1.24,.154,.223],trim)
        if(door){
          m.box([x,.279,3.077],[1.577,.235,.817],stone)
          m.box([x,.103,3.563],[1.915,.193,.729],stone)
          m.box([x+.273,1.38,2.818],[.078,.097,.074],0xd5ab63)
        }else{
          m.box([x,y-.756,facade+side*.17],[1.172,.116,.311],trim)
          if(side>0){
            m.box([x,y,facade+side*.157],[.045,1.39,.075],trim)
            m.box([x,y+.214,facade+side*.158],[.96,.049,.066],trim)
            const closed=mod(col*7+kind*5+floor*11,9)===0
            for(const wing of [-1,1]){
              const xWing=x+(closed?.234:.71)*wing
              const depth=closed?.224:.079
              const yaw=closed?0:wing*(.112+.1*mod(col+kind+floor,3))
              m.box([xWing,y,facade+depth],[.448,1.5,.094],shutter[kind],[0,yaw,0])
            }
            if(floor===1&&col!==0&&kind!==1){
              m.box([x,y-.608,facade+.296],[.961,.227,.31],tile[kind])
              for(let b=-2;b<=2;b++){
                const p=x+.178*b
                m.put(new T.IcosahedronGeometry(.195,0),0x526e2f,[p,y-.423,facade+.328])
                m.put(new T.IcosahedronGeometry(.102,0),kind===2?0xdc5861:0xb73449,
                  [p+.031,y-.373+.042*sin(b*31),facade+.461])
              }
            }
          }
        }
      }
      for(const j of [-1,1]){
        const x=side*(w*.5+.058)
        m.box([x,y,j*1.367],[.14,1.35,.92],glass)
        if(!far){
          m.box([x,y-.695,j*1.367],[.268,.126,1.216],trim)
          m.box([x,y+.715,j*1.367],[.182,.139,1.131],trim)
          m.box([x+side*.078,y,j*1.367],[.075,1.374,.043],trim)
          for(const wing of [-1,1]){
            m.box([x,y,j*1.367+wing*.647],[.145,1.381,.337],shutter[kind],[0,wing*.107,0])
          }
        }
      }
    }
    if(floor===1&&kind===1&&!far){
      m.box([0,3.214,z+.371],[w+.285,.157,1.18],trim)
      for(let i=-9;i<=9;i++)m.box([i*.365,3.721,z+.903],[.051,.91,.044],metal)
      m.box([0,4.174,z+.903],[w,.075,.082],metal)
      for(const side of [-1,1])m.box([side*3.278,4.174,z+.436],[.076,.082,.96],metal)
    }
  }
  if(!far&&(kind===1||kind===3)){
    const red=kind===1?0xa93e39:0x2a7691
    for(let j=-7;j<=7;j++){
      const c=j%2===0?trim:red
      m.box([j*.431,2.763,z+.674],[.434,.085,1.492],c,[.264,0,0])
      m.box([j*.431,2.437,z+1.387],[.435,.264,.057],c)
    }
    for(const side of [-1,1])m.line([side*2.918,2.14,z+.073],[side*2.918,2.513,z+1.344],.052,.045,metal)
  }
  if(kind===0&&!far){
    for(const d of [-1,1]){
      m.box([d*2.8,1.408,z+1.37],[.141,2.805,.148],0x83603d)
      m.box([0,2.83,z+.67+d*.71],[w,.112,.149],0x765538)
    }
    for(let i=-6;i<=6;i++)m.box([i*.522,2.952,z+.739],[.213,.11,1.799],i%3?trim:0x398e9e)
  }
  return m.build()
}

function tower(){
  const m=new Model()
  m.box([0,-3.657,0],[5.216,8.58,5.216],stone)
  m.box([0,5.2,0],[4.364,10.571,4.364],0xfff2d4)
  for(const y of [.5,6.763,10.28,14.18]){
    m.box([0,y,0],[4.828,.314,4.828],trim)
    m.box([0,y-.185,0],[4.567,.16,4.567],0xcaae8b)
  }
  for(const side of [-1,1]){
    m.box([0,3.6,2.189*side],[.748,2.636,.125],glass)
    m.box([2.189*side,3.6,0],[.125,2.636,.748],glass)
    m.cyl([0,8.552,2.224*side],1.159,1.159,.123,0x375b66,24,[PI/2,0,0])
    m.cyl([0,8.552,2.32*side],1.029,1.029,.106,trim,24,[PI/2,0,0])
    m.box([.064,8.894,2.388*side],[.078,.826,.061],metal,[0,0,-.215])
    m.box([-.215,8.423,2.388*side],[.682,.078,.061],metal,[0,0,.623])
    for(const dx of [-1,1])m.box([dx*1.667,12.26,1.667*side],[.65,3.715,.65],trim)
  }
  m.cyl([0,12.548,0],.591,.917,1.59,0xb5823f,18)
  m.cyl([0,11.711,0],.939,1.26,.34,0x9c733d,18)
  m.cyl([0,14.993,0],2.12,2.12,1.563,trim,24)
  m.put(new T.SphereGeometry(2.143,24,12,0,TAU,0,PI*.5),0x216c99,[0,15.714,0])
  m.cyl([0,18.232,0],.062,.113,1.28,0xc9aa63,7)
  return m.build()
}

function lantern(){
  const m=new Model()
  m.cyl([0,.44,0],.111,.161,1.014,metal,8)
  m.cyl([0,1.89,0],.052,.088,3.694,metal,8)
  m.cyl([0,3.748,0],.215,.071,.231,metal,8)
  m.cyl([0,4.063,0],.209,.16,.443,0xffe4a0,6)
  m.cyl([0,4.421,0],.079,.306,.298,metal,6)
  m.cyl([0,4.605,0],.027,.066,.14,metal,6)
  for(let j=0;j<6;j++){
    const a=TAU*j/6
    m.cyl([Math.cos(a)*.193,4.064,sin(a)*.193],.016,.017,.504,metal,4)
  }
  return m.build()
}

function weathered(art,light){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.91})
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{stucco:{value:art.sand},masonry:{value:art.rock},t:light.now,zAdvance:light.zTravel})
    shader.vertexShader='varying vec3 localWall,worldWall; varying vec2 address;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        localWall=position;
        address=vec2(fract(dot(instanceMatrix[3].xz,vec2(.3731,.7413))),abs(normal.x));
        worldWall=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
      `)
    shader.fragmentShader='varying vec3 localWall,worldWall;varying vec2 address;uniform sampler2D stucco,masonry;uniform float t,zAdvance;\n'+cloudShadow+'\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 st=vec2(localWall.x+localWall.z,localWall.y+localWall.z*.57);
        float wash=texture2D(stucco,st*.317).g;
        float age=texture2D(stucco,st*.068).r;
        diffuseColor.rgb*=.742+.651*wash+.397*age;
        diffuseColor.rgb*=.56+.44*smoothstep(-.56,1.69,localWall.y+wash);
        vec3 slate=texture2D(masonry,st*.173).rgb;
        if(localWall.y<.17)diffuseColor.rgb*=.68+2.917*slate;
        float side=step(.56,address.y);
        float across=mix(localWall.x/2.15,localWall.z/2.734-.5,side);
        float storey=floor(localWall.y/2.91);
        float seed=fract(address.x*7.316+storey*.641+.763*floor(across+.5));
        vec2 windowUV=vec2((fract(across+.5)-.5)*mix(2.15,2.734,side),
          mod(localWall.y,2.91)-1.685);
        if(vColor.r>.43&&vColor.g>.22){
          vec3 tint=mix(vec3(1.031,.93,.84),vec3(.936,1.05,1.127),address.x);
          diffuseColor.rgb*=tint;
          vec2 frame=max(abs(windowUV)-vec2(.556,.829),vec2(0.));
          diffuseColor.rgb*=1.-.185*exp(-9.52*length(frame));
        }
        if(vColor.b>2.6*vColor.r&&vColor.b<.089){
          vec3 direction=reflect(-normalize(vViewPosition),normalize(vNormal));
          direction=inverseTransformDirection(direction,viewMatrix);
          float gleam=smoothstep(-.11,.216,direction.y+.047*age);
          float slat=.5+.5*sin(localWall.y*56.34);
          float fold=.54+.46*cos(windowUV.x*28.);
          vec3 reflection=mix(vec3(.007,.023,.028),vec3(.086,.209,.294),gleam);
          vec3 blinds=mix(vec3(.269,.223,.149),vec3(.32,.312,.289),seed);
          float closed=smoothstep(.023,.046,windowUV.y-.897+1.47*pow(seed,2.));
          float curtain=smoothstep(.21,.431,abs(windowUV.x))*step(.51,fract(seed*4.19));
          diffuseColor.rgb+=reflection*(.52+.68*fract(seed*91.319));
          diffuseColor.rgb=mix(diffuseColor.rgb,blinds*(.723+.189*slat+.165*fold),max(closed,curtain*.53));
        }else if(vColor.g>2.1*vColor.r){
          float slat=sin(localWall.y*63.);
          float clarity=1.-smoothstep(.047,.11,fwidth(localWall.y));
          diffuseColor.rgb*=.87+.187*slat*clarity;
        }
        if(vColor.r>vColor.g*1.94){
          vec2 tile=localWall.xz*vec2(5.,3.);
          float width=fwidth(tile.x);
          float ridge=sin(tile.x*6.283);
          float rows=1.-smoothstep(.423,.48,abs(fract(tile.y)-.5));
          diffuseColor.rgb*=1.+(.173*ridge+.221*rows-.151)*(1.-smoothstep(.34,.67,width));
        }
      `)
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        reflectedLight.directDiffuse*=cloudShade(worldWall,t,zAdvance);
      `)
      .replace('#include <fog_fragment>',haze)
  }
  return mat
}
export function villageModels(register,art,light){
  const stucco=weathered(art,light)
  for(let i=0;i<4;i++)register('villa'+i,villa(i),stucco,true,647)
  register('rooftops',villa(1,true),stucco,false,991)
  register('terraces',villa(0,true),stucco,false,991)
  register('tower',tower(),stucco,true,1054)
  register('lantern',lantern(),null,true,420)
}

export function village(path,surface,put,rand){
  for(let j=0;j<path.length-1;j++){
    const r=path[j]
    if(r.town<.255||r.softness<.99)continue
    const district=Math.round((r.s-1289)/1471)
    const centre=1289+district*1471
    const busy=mod(district,3)===1
    if(r.s===centre-19&&r.town>.6&&mod(district,3)!==2){
      const d=-(r.width+15),x=coastX(r,d)
      put('tower',x,surface(r,d)-.16,-j,1.12,1.12,1.12,r.yaw+PI/2)
    }
    if(r.town>.52&&r.s%34===0){
      const side=r.s%68===0?1:-1
      put('lantern',r.x+side*(r.width+.618),r.y+side*r.bank*r.width+.178,-j,1,1,1)
    }
    for(const side of [-1,1])for(let band=0;band<5;band++){
      const step=[16,19,17,23,31][band]
      if(mod(r.s+band*13+side*17,step)!==0)continue
      if(side<0&&band===1&&abs(r.s-centre+19)<9)continue
      const density=side<0?.927:busy?.827:.574
      if(rand()>density*min(1,r.town*1.28))continue
      const front=band===0
      const setback=front?(6.37+1.44*rand())*Math.hypot(1,r.dx):[0,18,31,48,70][band]+rand()*3.782
      const off=side*(r.width+setback)
      const x=coastX(r,off),h=surface(r,off)
      if(h<.45||!Number.isFinite(h))continue
      const fall=abs(surface(r,off+3)-surface(r,off-3))
      if(fall>5.12||h>r.y+19&&band>2)continue
      const size=.84+rand()*.337
      const kind=floor(hash(r.s+district*431+band*73+side*1963)*4)
      const yaw=r.yaw-side*PI*.5+(rand()-.5)*(front?.29:.74)
      const model=band<2?'villa'+kind:kind<2?'rooftops':'terraces'
      surface.shade(r,off,6.75*size,.61)
      const shade=.843+rand()*.216
      put(model,x,h+.239+fall*.127,-j,size,size*(.91+rand()*.25),size,yaw,shade)
    }
  }
}

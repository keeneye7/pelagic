import * as T from 'three'
import {kits,cssColor} from './fit.js'
import {Model} from './models.js'
import {rng,sin,cos,TAU} from './route.js'

// A single periodic map at roughly 0.3 mm per texel. Store pigment,
// microrelief and the shafts of fine hairs in separate linear channels.
// Make it once. It stays anchored to the skin when the bars turn.
function forearmAtlas(){
  const rand=rng(37234),canvas=document.createElement('canvas')
  const w=canvas.width=768,h=canvas.height=1280
  const ctx=canvas.getContext('2d'),map=ctx.createImageData(w,h),p=map.data
  for(let i=0;i<w*h*4;i+=4){
    p[i]=78+rand()*102
    p[i+1]=34+rand()*191
    p[i+2]=0;p[i+3]=255
  }
  ctx.putImageData(map,0,0)
  for(let i=0;i<7400;i++){
    const x=rand()*w,y=rand()*h
    const a=rand(),size=.61+a*a*2.68
    ctx.fillStyle='rgba(36,52,0,'+(.11+.21*rand())+')'
    ctx.beginPath();ctx.ellipse(x,y,size,.73*size,rand()*3,0,TAU);ctx.fill()
    if(rand()<.49)continue
    const l=5.5+rand()*25,dx=1.38*sin(x*.00818+y*.0057)+rand()-.5
    const j=Math.sqrt(1+dx*dx)
    const u=x+dx*l/j,v=y-l/j
    ctx.strokeStyle='rgba(81,162,255,'+(.26+.73*rand())+')'
    ctx.lineWidth=.48+rand()*.71
    for(const off of [0,x<64?w:-w]){
      ctx.beginPath();ctx.moveTo(x+off,y)
      ctx.quadraticCurveTo((x+u)*.5+rand()*10-5+off,v,u+off,v)
      ctx.stroke()
      if(x>64&&x<w-64)break
    }
  }
  const tex=new T.CanvasTexture(canvas)
  tex.wrapS=T.RepeatWrapping
  tex.anisotropy=4;tex.flipY=false
  return tex
}

const micro=`
  float t=armCoords.z;
  float a=6.283185*armCoords.x;
  vec3 tex=texture2D(surfaceField,armCoords.xy).rgb;
  float hair=tex.b;
  float pores=tex.g-.5;
  float small=tex.r-.5;
  float veinWave=a*4.+.63*cos(t*8.+2.*cos(a))+.41*sin(23.*t+.5*a*2.);
  float vein=pow(max(.0,cos(veinWave)),9.)*smoothstep(.14,.44,t);
  float tendons=pow(max(.0,cos(7.*a+2.71*t)),4.)*smoothstep(.51,.88,t);
  float exposed=1.-smoothstep(.857,.905,t);
  float mottle=texture2D(surfaceField,armCoords.xy*vec2(5.,.19)).r-.5;
  float tanLine=.953+.047*sin(2.*a+.81*t+.63*cos(8.*t));
  float value=tanLine*(1.+.264*small+.17*mottle-.61*hair+.063*tendons);
  diffuseColor.rgb*=mix(vec3(1.),vec3(value)*mix(vec3(1.),vec3(.913,.969,.987),vein),exposed);
  float cuticle=(.00009*pores+.000138*hair+.00068*vein+.00062*tendons)*exposed;
`
let skin
export function bareArm(){
  if(skin)return skin
  const field=forearmAtlas()
  skin=new T.MeshStandardMaterial({roughness:.574,vertexColors:true})
  skin.customProgramCacheKey=()=> 'road-skin'
  skin.onBeforeCompile=s=>{
    s.uniforms.surfaceField={value:field}
    const vars='varying vec3 armCoords;\n'
    s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      armCoords=vec3(uv.x,clamp(position.y,.0,1.),position.y);
    `)
    s.fragmentShader=vars+'uniform sampler2D surfaceField;\n'+s.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n'+micro)
      .replace('#include <normal_fragment_maps>',`
        vec3 du=dFdx(-vViewPosition),dv=dFdy(-vViewPosition);
        vec3 U=cross(dv,normal),W=cross(normal,du);
        float det=dot(du,U);
        vec3 slope=sign(det)*(U*dFdx(cuticle)+W*dFdy(cuticle));
        normal=normalize(normal-.78*slope/max(.00000001,abs(det)));
      `)
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        vec3 eye=normalize(vViewPosition);
        float rim=pow(1.-clamp(dot(normal,eye),0.,1.),2.96);
        float side=clamp(normal.y*.69+.37,0.,1.);
        float glow=.64+1.31*length(reflectedLight.directDiffuse);
        vec3 amber=vec3(1.,.768,.524);
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.134,.095,.073)*exposed;
        reflectedLight.indirectSpecular+=glow*exposed*amber*((.078+.18*side)*rim+
          hair*(.23+1.338*rim)*(.093+.918*side)+.007*pores);
      `)
  }
  return skin
}

// Road shoe. A hard heel cup, two cable closures and raised traction pads
// on a thin carbon outsole. The cuff wraps over the cleat and ankle pivot.
export function raceShoe(side,guide){
  const m=new Model()
  const upper=guide?0xf6f4ee:0xe0e1db,trim=0xc1c7c8,base=0x172127
  m.ball([0,-.025,-.044],[.054,.042,.141],upper,[.015,0,0])
  m.ball([0,-.008,.032],[.048,.054,.061],upper)
  m.ball([0,.001,-.01],[.048,.038,.078],upper,[.305,0,0])
  m.ball([0,-.056,-.048],[.056,.015,.141],base)
  m.ball([0,-.063,-.08],[.053,.011,.081],0x3a4149)
  m.ball([0,-.062,.046],[.038,.012,.036],base)
  m.ball([0,-.07,.063],[.025,.005,.02],trim)
  m.box([0,-.075,-.069],[.078,.014,.064],0x27282b)
  m.box([0,-.024,.092],[.034,.009,.005],base,[-.18,0,0])
  for(const f of [-1,1]){
    const from=[f*.049,-.032,-.096],to=[f*.036,-.034,.067]
    m.line(from,to,.004,.002,trim)
    m.line([f*.045,-.006,.027],[f*.02,-.023,.085],.003,.004,trim)
  }
  for(const z of [-.026,-.089]){
    const x=side*(z<-.068?.043:.039),y=.021+.27*z
    m.cyl([x,y,z],.013,.014,.009,0x525961,14,[0,0,-side*.82])
    m.cyl([x+side*.006,y+.004,z],.011,.011,.004,upper,14,[0,0,-side*.82])
    m.line([x,y,z],[-x*.39,y+.012,z-.016],.0016,.0016,base,6)
    m.line([x,y,z],[-x*.39,y+.018,z+.013],.0016,.0016,base,6)
  }
  return m.build()
}

// The same cutting pattern is printed for the two colourways. Its vertical
// coordinate is distance along the back in metres, not a ring number.
function dye(guide,jersey){
  const canvas=document.createElement('canvas')
  const w=canvas.width=1536,h=canvas.height=640,c=canvas.getContext('2d')
  const [base,side,accent,ink]=guide?['#efece5','#c2c6c8','#328287','#18232a']:kits[jersey].map(cssColor)
  const fade=c.createLinearGradient(0,0,0,h)
  fade.addColorStop(0,side);fade.addColorStop(.215,base);fade.addColorStop(.52,base);fade.addColorStop(1,side)
  c.fillStyle=fade;c.fillRect(0,0,w,h)
  for(const s of [-1,1]){
    c.save();c.translate(w/2,0);c.scale(s,1)
    c.beginPath();c.moveTo(309,0);c.lineTo(617,0)
    c.quadraticCurveTo(421,206,495,406);c.lineTo(469,h);c.lineTo(278,h)
    c.quadraticCurveTo(261,375,355,154);c.lineTo(309,0);c.closePath()
    c.fillStyle=side;c.fill()
    c.globalAlpha=.7;c.strokeStyle=accent;c.lineWidth=5;c.stroke()
    c.globalAlpha=.64
    for(let i=0;i<72;i++){
      c.fillStyle=accent
      c.fillRect(332+Math.sin(i*.12)*18,83+i*3.6,81+i*.6,1.6)
    }
    c.globalAlpha=.38
    c.strokeStyle=side;c.lineWidth=3
    c.beginPath();c.moveTo(98,-10);c.bezierCurveTo(178,114,272,112,243,255)
    c.lineTo(207,417);c.lineTo(240,h);c.stroke()
    c.restore()
  }
  c.fillStyle=ink;c.textAlign='center'
  c.font='italic 900 78px Arial';c.fillText('PELAGIC',768,277,365)
  c.fillStyle=accent;c.fillRect(645,296,246,7)
  c.fillStyle=ink;c.font='bold 22px Arial';c.fillText('C Y C L I N G',768,337)
  c.fillStyle=accent;c.fillRect(752,0,32,71)
  c.fillStyle=side;c.fillRect(0,581,w,46)
  c.fillStyle=accent;c.fillRect(0,601,w,7)
  const tex=new T.CanvasTexture(canvas)
  tex.wrapS=T.RepeatWrapping;tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace
  return tex
}
export function jerseyCloth(guide,jersey){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.71})
  const transfer=dye(guide,jersey)
  mat.addEventListener('dispose',()=>transfer.dispose())
  mat.customProgramCacheKey=()=> 'printed'
  mat.onBeforeCompile=s=>{
    s.uniforms.dyeMap={value:transfer}
    const vars='varying vec2 panelCoord;varying float panelLift;\n'
    s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      panelCoord=vec2(uv.x+.5,(position.y-.086)*2.32);
      panelLift=position.z;
    `)
    s.fragmentShader=vars+'uniform sampler2D dyeMap;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 knit=texture2D(dyeMap,panelCoord).rgb;
        float region=smoothstep(.063,.096,panelCoord.y)*(1.-smoothstep(.977,1.04,panelCoord.y));
        vec2 st=panelCoord*vec2(561.,233.);
        float AA=1.-smoothstep(.45,1.13,max(length(dFdx(st)),length(dFdy(st))));
        float thread=cos(6.283185*st.x)*cos(6.283185*(st.y+st.x*.43));
        float occlude=mix(1.,smoothstep(.025,.108,panelLift),smoothstep(.041,.106,panelLift));
        diffuseColor.rgb=mix(diffuseColor.rgb,.91*knit,region)*occlude*(1.+.152*AA*thread);
      `)
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        float edge=pow(1.-max(.0,dot(normal,normalize(vViewPosition))),3.14);
        reflectedLight.indirectSpecular+=vec3(.044,.05,.06)*edge;
      `)
  }
  return mat
}

// Contour each pocket over the lumbar area; jersey folds carry through
// under them. The elastic top slopes down slightly towards the flank.
export function pockets(m,guide,jersey,cut){
  const [fabric,shadow,accent]=guide?[0xe9e9e4,0xb0b2ba,0x37969a]:kits[jersey]
  function sample(y){
    const i=cut.findIndex(row=>row[0]>=y)
    const a=cut[i-1],b=cut[i],t=(y-a[0])/(b[0]-a[0])
    return [a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
  }
  for(let n=-1;n<=1;n++){
    const from=n*.623-.295,to=n*.623+.295
    const path=(a,h,depth)=>{
      const y=.13+.111*h-.006*Math.abs(n)
      const [w,d]=sample(y)
      return [(w+.004)*sin(a),y,(d+.006)*cos(a)+depth]
    }
    const segments=10
    const geo=new T.PlaneGeometry(1,1,segments,4)
    const p=geo.getAttribute('position')
    for(let i=0;i<=4;i++)for(let j=0;j<=segments;j++){
      const h=(4-i)*.25,v=j/segments,angle=from+(to-from)*v
      const lift=.005+.016*sin(3.14159*v)*sin(2.4*h)
      p.setXYZ(i*(segments+1)+j,...path(angle,h,lift))
    }
    geo.computeVertexNormals();m.put(geo,fabric,[0,0,0])
    for(let i=0;i<segments;i++){
      const at=u=>path(from+(to-from)*u,1,.006+.011*sin(3.14159*u))
      m.line(at(i/segments),at((i+1)/segments),.003,.003,!n&&i>=3&&i<7?accent:shadow)
    }
    for(const a of [from,to])m.line(path(a,0,.005),path(a,1,.006),.0028,.0028,shadow)
  }
}

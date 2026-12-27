// Close-up finishes for the expedition bike. Coordinates on the kit are
// millimetres, so a drop of water keeps its size on both a cable and a cuff.
import * as T from 'three'
import {lensSky} from './instrument.js'
import {rng,TAU,sin,cos,clamp} from './route.js'

export const LABEL=9,GRIP=10
let weave
function fibres(){
  const n=512,rnd=rng(841),data=new Uint8Array(4*n*n)
  const canvas=document.createElement('canvas')
  canvas.width=n;canvas.height=144
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#fff'
  ctx.font='italic 900 112px Arial'
  ctx.textAlign='center'
  ctx.fillText('PELAGIC',n/2,105,451)
  const mask=ctx.getImageData(0,0,n,canvas.height).data
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const k=4*(i+j*n),x=i*TAU/n,y=j*TAU/n
    const yarn=sin(33*x+41*y+1.1*sin(9*x+4*y))*.084+cos(117*x-196*y)*.078
    data[k]=255*clamp(.5+yarn+(rnd()-.5)*.674)
    data[k+3]=mask[4*(i+Math.floor(j*canvas.height/n)*n)+3]
  }
  // Periodic packed height fields. Hydrophobic beads and the irregular
  // grains in a patch of adhering snow have different footprints.
  const stamp=(cx,cy,r,aspect,channel,opacity)=>{
    const wide=Math.ceil(r),high=Math.ceil(r*aspect)
    for(let j=-high;j<=high;j++)for(let i=-wide;i<=wide;i++){
      const d=1-(i*i+j*j/(aspect*aspect))/(r*r)
      if(d<=0)continue
      const k=4*(((cx+i)&511)+((cy+j)&511)*n)+channel
      data[k]=Math.max(data[k],opacity*Math.sqrt(d))
    }
  }
  for(let i=0;i<585;i++){
    const x=Math.floor(rnd()*n),y=Math.floor(rnd()*n)
    stamp(x,y,1.32+9*rnd()**4,.84+.52*rnd(),1,255)
  }
  for(let i=0;i<743;i++){
    const x=Math.floor(rnd()*n),y=Math.floor(rnd()*n),size=1.54+16*rnd()**4
    for(let j=0;j<size*2.76;j++){
      const angle=rnd()*TAU,d=size*rnd()
      stamp(x+Math.round(cos(angle)*d),y+Math.round(sin(angle)*d),.73+2.93*rnd(),.6+rnd(),2,51+204*rnd())
    }
  }
  const atlas=new T.DataTexture(data,n,n,T.RGBAFormat)
  atlas.wrapT=atlas.wrapS=T.RepeatWrapping
  atlas.magFilter=T.LinearFilter;atlas.minFilter=T.LinearMipmapLinearFilter
  atlas.anisotropy=4;atlas.generateMipmaps=true;atlas.needsUpdate=true
  return atlas
}

const surface=`
  vec2 q=fibre.xy;
  float kind=fibre.z;
  bool label=kind>8.5&&kind<9.5;
  vec2 screen=vec2(length(dFdx(q)),length(dFdy(q)));
  float span=max(screen.x,screen.y);
  float fine=1.-smoothstep(.48,1.47,span),medium=1.-smoothstep(1.36,4.7,span);
  vec2 st=q;
  st.x*=fibre.w;
  vec3 warp=texture2D(kitMap,st/91.+vec2(.175*fibre.w,.31)).rgb;
  float dye=warp.r-.5;
  float coarse=texture2D(kitMap,st/333.).r-.5;
  vec2 bias=vec2(q.x+.618*q.y,q.x-.883*q.y);
  float twill=cos(4.86*bias.x)*cos(4.8*bias.y);
  float rough=.51,metal=.018,rim=.163;
  float relief=.19*dye+.014*twill*fine;
  if(kind<.5){
    relief*=.51;
  }else if(kind<1.5){
    vec2 lattice=fract(.239*bias)-.5;
    float pore=1.-smoothstep(.081,.248,length(lattice));
    relief=.44*dye+.136*coarse+(.146*twill-.419*pore)*fine;
    rough=.817;rim=.16;
  }else if(kind<2.5){
    float pebble=sin(2.61*q.x+1.7*coarse)*cos(2.34*q.y+1.9*dye);
    relief=.416*dye+.24*coarse+.093*pebble*fine;
    rough=.637;
  }else if(kind<3.5){
    float flange=cos(2.12*q.y+.4*q.x);
    relief=.125*dye+.176*flange*fine;
    rough=.71;rim=.121;
  }else if(kind<4.5){
    vec2 p=vec2(q.x+q.y,q.y-q.x)*.303;
    float thread=step(1.5,mod(floor(p.x)+floor(p.y),4.));
    relief=(.175*(thread-.5)+.123*mix(cos(p.x*6.283),cos(p.y*6.283),thread))*medium+.066*dye;
    rough=.341;metal=.264;rim=.384;
  }else if(kind<5.5){
    vec2 panes=abs(fract(q/7.79)-.5);
    float grid=smoothstep(.434,.5,max(panes.x,panes.y));
    relief=.329*dye+.14*coarse+.218*twill*fine+.093*grid*medium;
    rough=.735;rim=.193;
  }else if(kind<6.5){
    rough=.294;metal=.637;rim=.49;
  }else if(kind<7.5){
    relief=.54*(.5-smoothstep(.314,.463,abs(fract(q.x*.267)-.5)))*medium;
    rough=.72;rim=.147;
  }else if(kind<8.5){
    rough=.429;metal=.134;rim=.187;
  }else if(label){
    vec2 labelUV=vec2(.5+(q.x-.5)*fibre.w,1.-q.y);
    float ink=texture2D(kitMap,labelUV).a;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.44,.515,.538),ink);
    relief=.18*ink;rough=.64;
  }else{
    vec2 tread=smoothstep(.23,.46,abs(fract(vec2(q.x+.71*q.y,q.x-.71*q.y)/3.3)-.5));
    relief=(.37-.414*max(tread.x,tread.y))*medium+.25*dye;
    rough=.772;rim=.104;
  }
  float exposed=label?0.:smoothstep(-.09,.76,panelShade.x);
  float cling=(kind>3.5&&kind<4.5)||(kind>5.5&&kind<6.5)?.323:1.;
  float field=sin(.141*st.y+.414*st.x)+sin(.39*st.y-.11*st.x+cos(.132*st.x));
  float clump=smoothstep(.04,1.49,field+.51*coarse);
  float snow=surfaceLoad.y*exposed*cling*smoothstep(.308,.923,warp.b)*(.089+.84*clump);
  float wet=surfaceLoad.x*(.21+.79*exposed);
  float bead=wet*smoothstep(.178,.928,warp.g)*(.61+.39*clump);
  float grime=surfaceLoad.z*exposed*smoothstep(.056,.63,warp.b);
  float edge=smoothstep(.09,.56,bead);
  rough=mix(rough,.187,edge);
  rough=mix(rough,.846,snow);
  rough*=1.-.17*wet;
  metal*=1.-snow;
  diffuseColor.rgb*=max(.12,1.+relief)*(1.-wet*.183-.285*edge);
  diffuseColor.rgb+=vec3(.135,.081,.038)*grime;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.612,.681,.721),snow*.92);
  float depthMM=.275*relief+.68*bead+.471*snow;
`

const finish=`
  // Ray in the rider's environment, with the same sky and sun as the LCD.
  vec3 view=normalize(vViewPosition);
  vec3 ray=normalize(reflect(-view,normal)*mat3(viewMatrix));
  float outer=pow(1.-sat(dot(normal,view)),2.616);
  vec3 sky=min(reflectSky(ray,2.1+5.*rough),vec3(1.42,1.58,1.79));
  vec3 fill=vec3(.096,.123,.16)+1.57*sky;
  float top=sat(panelShade.x);
  float lobe=.015+.039*top+.225*outer;
  float contact=panelShade.y;
  vec3 hint=fill*rim*lobe*(1.+wet*.13);
  float drop=smoothstep(.11,.74,bead);
  hint+=drop*(.19*sky+vec3(.033,.034,.042));
  reflectedLight.indirectSpecular+=hint;
  reflectedLight.indirectDiffuse+=diffuseColor.rgb*.118;
  reflectedLight.directDiffuse*=contact;
  reflectedLight.directSpecular*=contact;
  reflectedLight.indirectDiffuse*=contact;
  reflectedLight.indirectSpecular*=contact;
`

export function shellMaterial(light){
  weave??=fibres()
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})
  const load=mat.userData.load=new T.Vector3()
  mat.customProgramCacheKey=()=> 'expedition-shell'
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,light,{surfaceLoad:{value:load},kitMap:{value:weave}})
    const vars='varying vec4 fibre; varying vec2 panelShade;\n'
    s.vertexShader=vars+'attribute float contact; attribute float finish;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float hand=sign(dot(cross(modelMatrix[0].xyz,modelMatrix[1].xyz),modelMatrix[2].xyz));
        fibre=vec4(uv,finish,hand);
        panelShade=vec2(dot(normalize(transformedNormal),viewMatrix[1].xyz),1.-contact);
      `)
    s.fragmentShader=vars+lensSky+'uniform sampler2D kitMap;uniform vec3 surfaceLoad;\n'+s.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n'+surface)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=rough;')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=metal;')
      .replace('#include <normal_fragment_maps>',`
        vec3 du=dFdx(-vViewPosition),dv=dFdy(-vViewPosition);
        vec3 U=cross(dv,normal),W=cross(normal,du);
        float det=dot(du,U);
        vec3 slope=sign(det)*(U*dFdx(depthMM)+W*dFdy(depthMM));
        normal=normalize(normal-.001*slope/max(.00000001,abs(det)));
      `)
      .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+finish)
  }
  return mat
}

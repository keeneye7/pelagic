import * as T from 'three'
import {asset} from './assets.js'
import {clamp,smooth,min,max} from './route.js'

// Only these two original, periodic materials are fetched. Their generator
// and the channel conventions are in tools/snowV1.cpp.
let pack
export function snowMaps(){
  if(!pack){
    const loader=new T.TextureLoader()
    const material=async(name,quality)=>{
      const m=await loader.loadAsync(asset('art/'+name+'.jpg'))
      m.colorSpace=T.NoColorSpace
      m.wrapS=m.wrapT=T.RepeatWrapping
      m.flipY=false;m.anisotropy=quality
      return m
    }
    pack=Promise.all([material('snowV1',4),material('snowV1Plume',1)])
      .then(([sastrugi,plume])=>({sastrugi,plume}))
      .catch(e=>{pack=null;throw e})
  }
  return pack
}

// Survey coordinates are in metres, x north and z east. Build this when
// opening Verbier so the light field always matches the loaded terrain.
// One 16 m sample covers 8x8 of the closest measured terrain cells.
export function skyExposure(field){
  const w=field.nx*16,h=field.nz*16
  const dem=new Float32Array(w*h)
  const data=new Uint8Array(w*h*4)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)dem[j*w+i]=field.at(field.x0+16*i,field.z0+16*j)
  const sunSteps=[1,2,3,4,6,8,11,15,21,29,40,56,79,109]
  const skySteps=[1,3,9,27,71]
  const stride=[1,-1,w,-w,w+1,w-1,-w+1,-w-1]
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const k=j*w+i,s=dem[k]
    // The alpine light is (-1, .73, -.5). The 2:1 grid walk keeps the
    // direct horizon exactly on that bearing, with a soft penumbra.
    let skyline=-1.
    for(let m=0;m<sunSteps.length;m++){
      const d=sunSteps[m]
      if(2*d>i||d>j)break
      skyline=max(skyline,(dem[k-(2+w)*d]-s)/(32*d))
    }
    let upper=0,convex=0
    const margin=min(min(i,w-i-1),min(j,h-j-1))
    for(let a=0;a<8;a++){
      const delta=stride[a]
      let slope=0
      for(let m=0;m<skySteps.length;m++){
        const d=skySteps[m]
        if(d>margin)break
        const rise=(dem[k+delta*d]-s)/(d*16)
        slope=max(slope,rise)
        if(m<3)convex-=rise
      }
      if(a>=4)slope*=.707107
      upper+=slope*slope/(1+slope*slope)
    }
    data[k*4]=Math.round(255*(1-smooth(.61,.846,skyline)))
    data[k*4+1]=Math.round(255*clamp(1-upper*.295))
    data[k*4+2]=Math.round(255*clamp(.5+convex*.128))
    data[k*4+3]=Math.round(255*clamp(.44-.57*skyline))
  }
  return exposureMap(data,field)
}

export function exposureMap(data,field){
  const w=field.nx*16,h=field.nz*16
  if(data.length!==w*h*4)throw Error('Wrong snow exposure size')
  const tex=new T.DataTexture(data,w,h,T.RGBAFormat)
  tex.generateMipmaps=true
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
  tex.needsUpdate=true
  return tex
}

export const surveyUV=`
  vec2 skyUV(vec2 point){
    return (point+vec2(4872.,7048.))/vec2(9728.,11776.);
  }
  vec2 localUV(vec2 point){
    return (point+vec2(2048.,1280.))/4096.;
  }
  // The same broad moving penumbrae travel over open snow and treetops.
  // Only the material response is modulated. The sky stays continuous.
  float cloudLight(vec3 p,float t){
    vec2 f=(p.xz+p.y*vec2(1.369863,.684932)+t*vec2(-3.4,1.38))*.0097;
    float a=sin(1.09*f.x+.91*f.y)+cos(1.6*f.y-.37*f.x);
    float w=.7*sin(2.82*f.x-2.74*f.y)+.358*cos(5.1*f.y+2.13*f.x);
    return smoothstep(-1.31,1.74,a+w);
  }
`

// Three's standard depth pass knows about alpha testing, but not about
// our packed conifer atlas. Reuse the exact crown and wind field of the
// colour pass. Keep the moving cascade coherent even against white snow.
export function crownDepth(map,light,powder=false){
  const m=new T.MeshDepthMaterial({map,side:T.DoubleSide,alphaTest:.435,
    depthPacking:T.RGBADepthPacking})
  m.customProgramCacheKey=()=>powder?'verbier-canopy-depth':'park-canopy-depth'
  m.onBeforeCompile=shader=>{
    shader.uniforms.canopyTime=light.now
    shader.vertexShader='uniform float canopyTime;\n'+shader.vertexShader
      .replace('#include <uv_vertex>',`
        #include <uv_vertex>
        vec3 rooted=instanceMatrix[3].xyz;
        float code=dot(rooted.xz,vec2(${powder?'.721,.263':'.7321,.2183'}));
        if(vMapUv.x<.21)vMapUv.x+=.2*floor(fract(code)*4.);
      `)
    if(powder)shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
      vec4 mvPosition=instanceMatrix*vec4(transformed,1.);
      float treeHeight=length(instanceMatrix[1].xyz);
      float height=clamp((mvPosition.y-rooted.y)/treeHeight,0.,1.);
      float gust=sin(canopyTime*1.73+.140*rooted.x+.23*rooted.z);
      mvPosition.x+=(.026*gust+.013*sin(canopyTime*4.11+mvPosition.z))*height*height*treeHeight*.30;
      mvPosition=modelViewMatrix*mvPosition;
      gl_Position=projectionMatrix*mvPosition;
    `)
  }
  return m
}

// A shallow inversion follows the valley floor. Intersect the actual view
// ray with the sloping layer. One optical depth sampled at the closest
// point is enough for this slowly advected sheet of ground cloud.
export const cloudPath=`
  float valleyPath(vec3 p,vec3 eye,float time){
    vec3 ray=p-eye;
    float width=length(ray);
    if(width<134.)return 0.;
    vec3 n=vec3(.033,1.,-.137);
    float origin=dot(eye,n)+207.;
    float span=dot(ray,n);
    float t=clamp(-origin*span/(span*span+396.),.0,1.);
    vec3 point=eye+t*ray;
    vec2 f=(point.xz+time*vec2(-3.016,.934))*.0097;
    float puff=.463*sin(f.x+1.033*f.y)+.29*sin(f.y*1.88-.41*f.x)+.127*cos(f.x*3.12+.79*f.y);
    float axis=origin+span*t+62.*puff;
    float volume=1.-smoothstep(44.,217.,abs(axis));
    float swath=width*min(1.,261./max(1.,abs(span)));
    float density=smoothstep(-.731,.727,puff);
    return volume*smoothstep(134.,462.,width)*min(.321,swath*.000286)*(.156+.844*density);
  }
`
export const inCloud=`
  vec3 groundCloud(vec3 c,float amount,float stormCover){
    vec3 colour=mix(vec3(.811,.917,1.087),vec3(.337,.367,.408),stormCover);
    return mix(c,colour,amount*(.164+.836*stormCover));
  }
`
export function surveyAir(shader,light,source){
  shader.uniforms.airClock=light.now
  shader.uniforms.airWeather=light.storm
  shader.vertexShader=cloudPath+'varying float airDepth;uniform float airClock;\n'+shader.vertexShader
    .replace('#include <worldpos_vertex>',`
      #include <worldpos_vertex>
      airDepth=valleyPath(${source},cameraPosition,airClock);
    `)
  shader.fragmentShader=inCloud+'varying float airDepth;uniform float airWeather;\n'+shader.fragmentShader
    .replace('#include <opaque_fragment>',`
      outgoingLight=groundCloud(outgoingLight,airDepth,airWeather);
      #include <opaque_fragment>
    `)
}

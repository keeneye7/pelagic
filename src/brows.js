import * as T from 'three'
import {smooth,clamp} from './route.js'

// The two illustrated faces have different, oppositely oriented colour
// charts. Locate the arc in the bind UVs, in mm relative to the eye line.
// The other ten faces use the same arch as the procedural pigment.
export function browGuide(profile,p,sample,uv,paint,noise){
  if(p.y>.041&&(profile.hair==='wave'||profile.hair==='swell')){
    const short=profile.hair==='swell'
    if(p.z>-.058||Math.abs(p.x)>.046)return
    const edge=(short?.052:.056)+.0019*Math.sin(172*p.x)-.0032*(p.x/.052)**2
    const amount=smooth(edge-.003,edge+.011,p.y)*smooth(.075,.065,p.y)
    if(noise()>=.538*amount)return
    const part=profile.fringe==='swept'?-.012:.002
    const angle=.63*Math.tanh((p.x-part)*154)+.48*(noise()-.5)+.138*Math.cos(291*p.x)
    const reach=.005+.009*noise()
    return [reach*Math.sin(angle),reach*Math.cos(angle),.00093*noise(),.54+.63*noise()]
  }
  if(p.z>-.049||p.y<.005||p.y>.031)return
  let x=Math.abs(p.x*1000),y=p.y*1000
  const female=profile.model==='female'
  let center,width,weight,head,tail
  if(uv){
    const u=sample(uv.array,0,2)*1254,v=(1-sample(uv.array,1,2))*1254
    x=Math.abs(u-(female?627:634))/(female?5.71:4.94)
    y=((female?524:521)-v)/(female?6.09:5.08)
    if(female){
      center=13.2+1.81*smooth(20,33,x)+.47*smooth(36,46,x)-2.1*smooth(50,58,x)
      width=2.52-.96*smooth(41,56,x)
      head=19;tail=55
    }else{
      center=10.74+5.4*smooth(10,32,x)+2.09*smooth(33,48,x)
        -3.2*smooth(49,57,x)+.47*Math.sign(p.x)
      width=4.51-1.83*smooth(42,55,x)
      head=11;tail=54
    }
    weight=Math.exp(-(((y-center)/width)**2))
  }else{
    const a=x-32
    center=(female?16.5:15)+(female?4.3:5.7)*Math.exp(-(((a-8)/14)**2))-.32*Math.max(0,a-11)
    width=female?2.67:4.1
    weight=clamp(sample(paint.array,2))
    head=12;tail=53
  }
  const bridge=smooth(head-1,head+7,x),end=smooth(tail-10,tail,x)
  if(noise()>=weight**1.45*bridge*(1-end))return
  // Hairs at the bridge rise, then upper and lower rows converge on a
  // shared ridge. Avoid a comb pattern by perturbing both tilt and bend.
  const layer=clamp((y-center)/width,-1,1)
  const turn=1-smooth(head,head+16,x)
  const slope=clamp(1.26*turn-.607*end-.421*layer+.56*(noise()-.5),-1.35,1.558)
  const length=(.00225+.00351*noise())*(female?.89:1.08)*(1-.32*turn)
  const arc=length*(.022+.153*noise()-.1*layer)
  return [Math.sign(p.x)*length*Math.cos(slope),length*Math.sin(slope),arc,.55+.42*noise()]
}

// A curved, tapered ribbon measured in metres. Feather a subpixel hair
// in screen space. Its projected area stays proportional to its diameter.
export function browMaterial(uniforms){
  return new T.ShaderMaterial({uniforms:{...uniforms,rootTone:{value:new T.Color()}},transparent:true,side:T.DoubleSide,forceSinglePass:true,
    blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,
    blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,depthWrite:false,
    vertexShader:`
      uniform float height;
      uniform vec3 load,light,rootTone;
      attribute vec3 anchorPoint,follicleNormal,movement0,movement1,movement2;
      attribute vec4 trait;
      varying vec4 ink;
      varying vec2 uvHair;
      void main(){
        float t=position.y;
        vec3 root=anchorPoint+load.x*movement0+load.y*movement1+load.z*movement2;
        vec3 n=follicleNormal;
        vec3 a=vec3(trait.xy,0.);
        a.z=dot(a,n)/max(.36,-n.z);
        vec3 bow=vec3(0.,trait.z,0.)+n*.00036;
        vec3 v=root+t*a+4.*t*(1.-t)*bow+.000093*n;
        vec3 d=a+4.*(1.-2.*t)*bow;
        vec4 positionEye=modelViewMatrix*vec4(v,1.);
        vec3 ray=normalize(-positionEye.xyz);
        vec3 dir=mat3(modelViewMatrix)*d;
        vec2 along=dir.xy-ray.xy*dir.z/ray.z;
        float span=length(along);
        float scale=.5*height*projectionMatrix[1][1]/max(.02,-positionEye.z);
        float w=max(.000056,.79/scale);
        positionEye.xy+=w*position.x*vec2(-along.y,along.x)/max(.000001,span);
        gl_Position=projectionMatrix*positionEye;
        float lit=max(0.,dot(normalize(mat3(modelMatrix)*n),light));
        float facing=dot(ray,normalize(normalMatrix*n));
        float slant=dot(normalize(dir),normalize(ray+mat3(viewMatrix)*light));
        float silk=exp(-63.*(slant+.06)*(slant+.06));
        float tone=.42+lit*(.78+silk*1.5);
        vec3 colorInk=mix(vec3(.032,.018,.016),rootTone*.43,step(.041,anchorPoint.y));
        ink=vec4(colorInk*tone,trait.w*smoothstep(.12,.44,facing)
          *smoothstep(.4,2.2,span*scale)*min(.89,.000137/w));
        uvHair=position.xy;
      }`,
    fragmentShader:`
      varying vec4 ink;
      varying vec2 uvHair;
      void main(){
        float taper=smoothstep(.0,.18,uvHair.y)*(1.-smoothstep(.39,1.,uvHair.y));
        gl_FragColor=vec4(ink.rgb,ink.a*taper*(1.-abs(uvHair.x)));
      }`})
}

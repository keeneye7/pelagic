import {Color,Matrix4} from 'three'
import {tones} from './fit.js'
import {clamp,smooth} from './route.js'

// Equivalent 24 mm sensor height and f/3.8. Work in camera space after
// the real head pose has been evaluated. Both eyes stay inside the
// sharp band at a three-quarter angle. Fade to a flat field at the back.
const relative=new Matrix4()
function distance(p,m){
  return -(m[2]*p.x+m[6]*p.y+m[10]*p.z+m[14])
}
export function focusEyes(out,face,camera,height){
  if(!face)return out.set(0,0,0,0)
  relative.multiplyMatrices(camera.matrixWorldInverse,face.face.matrixWorld)
  const m=relative.elements
  const a=distance(face.centres[0],m),b=distance(face.centres[1],m)
  const depth=(a+b)*.5
  const front=-m[10]/Math.hypot(m[2],m[6],m[10])
  const gate=.024,focal=gate*.5*camera.projectionMatrix.elements[5]
  const radius=.5*focal*focal/(3.8*gate*Math.max(.13,depth-focal))
  return out.set(depth,radius*smooth(.037,.617,front),.011+.5*Math.abs(a-b),height)
}

// Thin-lens blur in linear light. Keep the two eyes inside the sharp
// band, and reject foreground samples on the far side of the hairline.
export const defocus=`
    uniform vec4 lensFocus;
    vec3 portraitExposure(sampler2D sheet,vec2 uv,vec3 lit){
      if(lensFocus.y<=0.)return lit;
      float z=distanceToEye(uv);
      float delta=abs(z-lensFocus.x);
      float radius=clamp(lensFocus.y*max(0.,delta-lensFocus.z)/z,0.,.0042);
      float size=radius*lensFocus.w;
      if(z>6.||size<.4)return lit;
      radius=min(radius,4.7/lensFocus.w);
      vec2 disk=radius*vec2(sweepPixel.x/sweepPixel.y,1.);
      vec3 total=lit;
      float weight=1.;
      vec2 axis=vec2(.599,.801);
      for(int i=0;i<14;i++){
        vec2 st=uv+axis*disk*sqrt((float(i)+.5)/14.);
        float zz=distanceToEye(st);
        float w=1.-smoothstep(.018,.084,abs(z-zz));
        total+=w*texture2D(sheet,st).rgb;
        weight+=w;
        axis=mat2(-.737369,.67549,-.67549,-.737369)*axis;
      }
      return mix(lit,total/weight,smoothstep(.4,1.43,size));
    }
`

// Meter the selected diffuse swatch once, independently of the moving
// lights. Use a gentler toe for the shadows to retain chroma and shape.
// No changes to skin textures, neutral sculpting or frame inspection.
export const meterFor=Object.fromEntries(Object.entries(tones).map(([id,tint])=>{
  const {r,g,b}=new Color(tint)
  const light=.265*r+.671*g+.064*b
  return [id,clamp(Math.log2(.2/light)/2.32)]
}))

export const printResponse=`
      #ifdef TONE_MAPPING
        gl_FragColor.rgb*=1.+.364*meter;
        vec3 neutral=toneMapping(gl_FragColor.rgb);
        vec3 frame=max(vec3(0.),gl_FragColor.rgb*toneMappingExposure);
        float level=dot(frame,vec3(.265,.671,.064));
        float toe=.357+.611*smoothstep(.009,.055,level);
        float balance=min(.68,1.25*meter)*(1.-smoothstep(.096,.37,level));
        gl_FragColor.rgb=mix(neutral,frame*toe,balance);
      #endif
`

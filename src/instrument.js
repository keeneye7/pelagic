import * as T from 'three'
import {upperSky} from './skylight.js'

// The cover glass, its LCD and the surrounding equipment all see the same
// upper hemisphere. Use the current direction in world space, including
// the mount tilt, roll, grade and changing position of the rider's eye.
export const lensSky=`
uniform vec3 sun;
uniform float alps,air,marine,storm,evening,shelter;
float sat(float x){return clamp(x,0.,1.);}
${upperSky}
vec3 reflectSky(vec3 ray,float lod){
  vec3 s=cloudCeiling(ray,lod);
  s=mix(vec3(.048,.052,.059),s,smoothstep(-.08,.25,ray.y));
  return mix(s,vec3(.031,.028,.025),shelter);
}
`
export function mountScreen(light,map){
  const vertexShader=`
  varying vec3 point3,normal3;
  varying vec2 st;
  void main(){
    st=uv;
    normal3=normalize(mat3(modelMatrix)*normal);
    point3=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`
  const fragmentShader=lensSky+`
  uniform sampler2D face;
  varying vec3 point3,normal3;
  varying vec2 st;

  void main(){
    vec3 n=normalize(normal3),v=normalize(cameraPosition-point3);
    float nv=clamp(dot(n,v),0.,1.);
    vec3 r=reflect(-v,n);
    vec3 sky=min(vec3(3.8),reflectSky(r,1.73));
    float edge=min(min(st.x,1.-st.x),min(st.y,1.-st.y)*1.49);
    float seal=.39+.61*smoothstep(0.,.06,edge);
    float polarized=smoothstep(.22,.92,nv);
    vec3 lcd=texture2D(face,st).rgb;
    float reflection=.089+.36*pow(1.-nv,3.83);
    vec3 light=sky*reflection*vec3(.777,.886,1.02);
    vec3 body=mix(vec3(.0047,.0091,.0128),lcd*vec3(.277,.316,.312),.53+.47*polarized);
    body*=mix(1.,.49,shelter);
    vec3 color=light+body*seal;
    color+=.14*vec3(.38,.49,.56)*pow(max(0.,dot(r,sun)),965.)*(1.-shelter);
    gl_FragColor=vec4(color,1.);
  }`
  return new T.ShaderMaterial({uniforms:{...light,face:{value:map}},vertexShader,fragmentShader})
}

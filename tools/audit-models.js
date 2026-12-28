import * as T from 'three'
import {basis} from '../src/atmosphere.js'
import {gatherLight} from '../src/irradiance.js'
import {footprint} from '../src/footprint.js'
import {relightMLP} from '../src/relightWeights.js'
import {surfaceMLP} from '../src/surfaceWeights.js'

// Evaluate the actual generated GLSL, not a JavaScript recreation. This
// detects mismatches such as transposing the serialized 4x4 blocks.
export function compare(lab,field,cases){
  const {ren,optics:o}=lab.g
  const light=field==='relight'
  const w=light?4:5,h=cases.length
  const pixels=new Float32Array(cases.flatMap(([x])=>x))
  const input=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.FloatType)
  input.needsUpdate=true
  const out=new T.WebGLRenderTarget(h,1,{type:T.FloatType,depthBuffer:false})
  const prefix=light?'#define PROBES 8\n'+basis+gatherLight+relightMLP:basis+footprint+surfaceMLP
  const frag=prefix+`
    uniform highp sampler2D sourceValues;
    vec4 packAt(int i){return texelFetch(sourceValues,ivec2(i,int(gl_FragCoord.x)),0);}
    void main(){
      ${light?`LocalLight f=LocalLight(packAt(0),packAt(1),packAt(2),packAt(3));
        gl_FragColor=inferLight(f);`:`Field v;
        v.crossY=packAt(0);v.diagonalY=packAt(1);v.depth=packAt(2);v.space=packAt(3);v.time=packAt(4);
        gl_FragColor=inferKernel(v);`}
    }`
  const material=new T.ShaderMaterial({depthTest:false,depthWrite:false,
    uniforms:{sourceValues:{value:input}},vertexShader:o.contact.material.vertexShader,fragmentShader:frag})
  const mesh=new T.Mesh(o.contact.geometry,material)
  const buff=new Float32Array(4*h)
  const initial=ren.getRenderTarget()
  try{
    ren.setRenderTarget(out);ren.render(mesh,o.camera)
    ren.readRenderTargetPixels(out,0,0,h,1,buff)
    const goal=cases.flatMap(([,v])=>v)
    const errors=goal.map((x,i)=>Math.abs(x-buff[i]))
    const maxAbs=Math.max(...errors)
    if(lab.shaderError||ren.getContext().getError()||!Number.isFinite(maxAbs))throw Error('GLSL '+lab.shaderError)
    return {field,cases:h,outputs:buff.length,maxAbs,meanAbs:errors.reduce((x,y)=>x+y,0)/buff.length}
  }finally{
    ren.setRenderTarget(initial);input.dispose();material.dispose();out.dispose()
  }
}

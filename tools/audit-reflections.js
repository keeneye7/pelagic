// Analytic scene. The camera looks horizontally from 1.8 m above a perfectly
// flat wet plane. The only red object is a facade at z=-18. The empty half of
// the view has a bright green sky. It must not leak in on a missed ray.
import * as T from 'three'
import {basis} from '../src/atmosphere.js'
import {puddles} from '../src/puddles.js'
export function testPlane(lab,w,h){
  const {ren,optics:o}=lab.g
  const near=.085,far=16500,slope=.646,lx=w/h*slope
  const depth=new Float32Array(w*h),color=new Float32Array(w*h*4)
  const eye=1.8,wall=18
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const k=x+y*w
    const slopeY=(2*(y+.5)/h-1)*slope
    const floor=slopeY>=0?far:-eye/slopeY
    const z=x<w/2?Math.min(floor,wall):floor
    depth[k]=(1.-near/z)/(1.-near/far)
    color.set(z===wall?[1,0,0,1]:z<far?[.1,.1,.1,-1]:[0,1,0,1],4*k)
  }
  const zbuf=new T.DataTexture(depth,w,h,T.RedFormat,T.FloatType)
  const scene=new T.DataTexture(color,w,h,T.RGBAFormat,T.FloatType)
  zbuf.needsUpdate=scene.needsUpdate=true
  const target=new T.WebGLRenderTarget(w,h,{depthBuffer:false,type:T.FloatType})
  const material=new T.ShaderMaterial({depthTest:false,depthWrite:false,
    uniforms:{zbuf:{value:zbuf},sceneTex:{value:scene},screen:{value:new T.Vector2(w,h)},
      lens:{value:new T.Vector2(lx,slope)},clipRange:{value:new T.Vector2(near,far)},
      viewToWorld:{value:new T.Matrix3()}},vertexShader:o.contact.material.vertexShader,
    fragmentShader:basis+'uniform sampler2D sceneTex;\n'+puddles+`
      void main(){
        float z=rangeOf(texture2D(zbuf,vUv).r);
        vec3 val=wetSurface(vUv,vec3(.1),1.,z);
        gl_FragColor=vec4(val,1.);
      }`})
  const mesh=new T.Mesh(o.contact.geometry,material)
  const old=ren.getRenderTarget()
  try{
    ren.setRenderTarget(target);ren.render(mesh,o.camera)
    const result=new Float32Array(w*h*4)
    ren.readRenderTargetPixels(target,0,0,w,h,result)
    let expected=0,reflected=0,open=0,leak=0,peak=0
    for(let y=Math.ceil(.203*h);y<h*.377;y++)for(let x=Math.ceil(w*.154);x<w*.846;x++){
      const k=(y*w+x)*4
      if(x<w*.47){
        expected++
        if(result[k]>.142&&result[k]>result[k+1]+.034)reflected++
      }else if(x>w*.53){
        open++
        const value=Math.abs(result[k+1]-.1)
        peak=Math.max(peak,value)
        if(value>.00005)leak++
      }
    }
    if(lab.shaderError||ren.getContext().getError())throw Error('Plane test shader '+lab.shaderError)
    return {size:[w,h],expected,reflected,open,leak,peak}
  }finally{
    ren.setRenderTarget(old);zbuf.dispose();scene.dispose();material.dispose();target.dispose()
  }
}

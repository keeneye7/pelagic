import * as T from 'three'

// One extra byte per vertex differentiates surfaces in a single draw.
// Values are constant on each triangle. The controls operate on linear
// colours in the existing lighting pass, including on the Metal path.
export const paintwork=0,tyre=1,composite=2,machined=3,brushed=4,canvas=5

export function finish(){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.2})
  mat.customProgramCacheKey=()=> 'pelagic-bike-finish-1'
  mat.onBeforeCompile=s=>{
    const shared='varying vec4 stock;\n'
    s.vertexShader=shared+'attribute float treatment;\n'+s.vertexShader
      .replace('#include <begin_vertex>','\n#include <begin_vertex>\nstock=vec4(position,treatment);')
    s.fragmentShader=shared+s.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        float tyre=1.-step(.5,abs(stock.w-1.));
        float carbon=1.-step(.5,abs(stock.w-2.));
        float alloy=1.-step(.5,abs(stock.w-3.));
        float slider=1.-step(.5,abs(stock.w-4.));
        float textile=step(4.5,stock.w);
        float enamel=1.-step(.5,stock.w);
        float castPart=1.-smoothstep(.018,.059,max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b));
        float ink=castPart*enamel;
        vec2 texel=vec2(stock.y+.52*stock.z+.37*stock.x,stock.z-.53*stock.y+.23*stock.x);
        // Cross-ply twill and sidewall ribbing, filtered in object space.
        vec2 bias=texel*1919.;
        float fine=1.-smoothstep(.69,3.14,max(fwidth(bias.x),fwidth(bias.y)));
        float twill=sin(bias.x)*sin(bias.y)*fine;
        float tireRing=length(stock.yz);
        float rib=cos(3697.*tireRing)*(1.-smoothstep(.87,3.1,3697.*fwidth(tireRing)));
        float bushing=cos((stock.y+.33*stock.z)*6148.)*fine;
        diffuseColor.rgb*=1.+twill*(.144*carbon+.078*textile+.037*ink)
          +.049*tyre*rib+.036*slider*bushing;
        // Keep black carbon legible even opposite the key.
        diffuseColor.rgb+=vec3(.002,.0024,.0029)*(carbon+tyre+ink);
      `)
      .replace('#include <roughnessmap_fragment>',`
        float roughnessFactor=.281*enamel+.137*ink+.638*tyre+
          .367*carbon+.386*alloy+.208*slider+.783*textile;
        roughnessFactor+=.074*twill*carbon+.021*tyre*rib+.037*slider*bushing;
      `)
      .replace('#include <metalnessmap_fragment>',`
        float metalnessFactor=.287*enamel-.176*ink+.035*tyre+.191*carbon
          +.683*alloy+.718*slider;
      `)
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        // Analytic broad sky and narrow softbox highlights. Direction is
        // stable in the world. Their colour and strength follow scene light.
        vec3 view=normalize(vViewPosition);
        vec3 ray=inverseTransformDirection(reflect(-view,normal),viewMatrix);
        float horizon=smoothstep(-.17,.29,ray.y);
        float gloss=1.-roughnessFactor;
        float edge=1.-clamp(dot(normal,view),0.,1.);
        float fresnel=edge*edge*edge;
        float rail=abs(ray.y-.361+.11*ray.z);
        float strip=1.-smoothstep(.027*gloss,.045+.188*roughnessFactor,rail);
        float soft=abs(dot(ray,vec3(.819,.407,-.409))-.236);
        float card=(1.-smoothstep(.014,.075+.079*roughnessFactor,soft))*smoothstep(-.6,.32,ray.y);
        vec3 source=vec3(.354);
        #if NUM_HEMI_LIGHTS > 0
          source+=.309*hemisphereLights[0].skyColor;
        #endif
        #if NUM_DIR_LIGHTS > 0
          source+=.102*directionalLights[0].color;
        #endif
        vec3 tint=mix(vec3(1.),sqrt(max(vec3(.0),diffuseColor.rgb)),metalnessFactor*.916);
        vec3 env=mix(vec3(.038,.031,.036),vec3(.141,.171,.203),horizon);
        float film=(.115+.584*fresnel)*gloss*gloss;
        float sheen=(.148*strip+.207*card)*gloss*gloss*gloss;
        float base=.54*alloy+.152*carbon+.41*slider+.085*(enamel-ink);
        reflectedLight.indirectSpecular+=source*tint*((film+.33*base)*env+sheen*(.36+base+.49*fresnel));
      `)
  }
  return mat
}

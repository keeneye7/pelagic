// SPDX-License-Identifier: MIT
// The seal, stones and worn marking mask share a footprint. Keep the
// footprint in route metres. The texture repeat is never camera-relative.
// Small frequencies converge to the mean instead of aliasing at speed.
export const aggregateGLSL=`
  uniform sampler2D waySeal;
  vec4 wayPaving(vec2 m,float roadDetail){
    // Exact periods in the wrapping 8,192 m coast frame.
    float phaseWay=m.y*(6.28318530718/8192.);
    float warp=sin(phaseWay*192.+sin(m.x*1.57))*.037+.162*sin(phaseWay*53.);
    vec2 uv=m*vec2(.29,1966./8192.)+vec2(warp,0.);
    vec3 lith=texture2D(waySeal,uv).rgb;
    vec3 seal=texture2D(waySeal,vec2(m.y*(1716./8192.),-uv.x*.873)).rgb;
    vec3 bits=texture2D(waySeal,vec2(m.y,-m.x)*(5292./8192.)).rgb;
    float wayBlend=.5+.31*sin(phaseWay*678.+m.x*.34)+.19*cos(phaseWay*199.-m.x*.76);
    vec3 tar=mix(seal,lith,smoothstep(.21,.79,wayBlend));
    float wear=clamp((bits.g-.095)*6.,-.38,.6)*roadDetail;
    float cracks=smoothstep(.017,.074,tar.r);
    float gaps=smoothstep(.022,.095,tar.r)*smoothstep(.026,.105,bits.r);
    float pigment=mix(.72,clamp(gaps*(.63+wayBlend*.264+wear*.42)+.12,.12,1.),roadDetail);
    vec3 base=tar*vec3(.996,.96,1.005)*mix(.73,1.,cracks);
    return vec4(base*clamp(.83+.18*wayBlend+1.55*wear,.34,1.86),pigment);
  }
`

// Reuse the binder in existing roads. The paint, drainage, snowfall and
// wheel paths in each track stay in charge of the final layer.
export function bindSeal(shader,seal){
  if(!seal)return
  shader.uniforms.waySeal={value:seal}
  shader.fragmentShader='#define WAYSIDE_SEAL\n'+aggregateGLSL+shader.fragmentShader
}

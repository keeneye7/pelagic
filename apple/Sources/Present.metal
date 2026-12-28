#include <metal_stdlib>
using namespace metal;
// The first row of the scene is at the bottom. Resolve orientation once
// when presenting the scaler output. Both passes use display-encoded RGB.
struct Out { float4 p [[position]]; float2 uv; };
vertex Out pelagicPresent(uint i [[vertex_id]]) {
    float2 q = float2(i == 1 ? 2.0 : 0.0, i == 2 ? 2.0 : 0.0);
    return { float4(q*2.0 - 1.0,0.0,1.0),q };
}
fragment half4 pelagicDisplay(Out v [[stage_in]],texture2d<half> screen [[texture(0)]]) {
    constexpr sampler s(coord::normalized,address::clamp_to_edge,filter::linear);
    return half4(screen.sample(s,v.uv).rgb,1.0h);
}

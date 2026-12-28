#include <metal_stdlib>
using namespace metal;

// Packed by FrameMotion. Coordinates throughout are those of the offscreen
// scene. Present.metal handles the one final vertical flip after upscaling.
struct PelagicTransforms {
    float4 camera;                   // delta time, near, far, vertical FOV
    float4 lens;                     // half tangents, lens effect, history valid
    float4 history;                  // previous effect, rider and guide visibility
    float4x4 cameraToPrevious;
    float4x4 toRider;
    float4x4 riderToPrevious;
    float4x4 toGuide;
    float4x4 guideToPrevious;
};
static inline bool belongsToBike(float4 local) {
    return abs(local.x)<0.46f && local.y>0.038f && local.y<2.04f && abs(local.z)<1.09f;
}

kernel void pelagicVelocity(depth2d<float> raw [[texture(0)]],
                            texture2d<float,access::write> depth [[texture(1)]],
                            texture2d<half,access::write> velocity [[texture(2)]],
                            constant PelagicTransforms& t [[buffer(0)]],
                            uint2 xy [[thread_position_in_grid]]) {
    const float2 size=float2(raw.get_width(),raw.get_height());
    const float2 p=(float2(xy)+0.5f)/size-0.5f;
    const float2 ray=p*(1.0f-t.lens.z*(0.046f-0.092f*dot(p,p)));
    constexpr sampler s(coord::normalized,address::clamp_to_edge,filter::nearest);
    const float z=raw.sample(s,ray+0.5f);
    depth.write(float4(z),xy);
    const float near=t.camera.y,far=t.camera.z;
    const float d=near*far/max(near,far-z*(far-near));
    const float4 view=float4(2.0f*ray*t.lens.xy*d,-d,1.0f);
    float4 prev=t.cameraToPrevious*view;
    if(t.history.y>0.5f) {
        const float4 local=t.toRider*view;
        if(belongsToBike(local))prev=t.riderToPrevious*local;
    }
    if(t.history.z>0.5f) {
        const float4 local=t.toGuide*view;
        if(belongsToBike(local))prev=t.guideToPrevious*local;
    }
    // Undo the preceding frame's lens mapping. MetalFX uses current-to-
    // previous motion in input pixels, including the camera's translation.
    const float2 q=clamp(0.5f*prev.xy/max(near,prev.w),-1.0f,1.0f);
    float2 r=q;
    for(int i=0;i<2;i++)r=q/(1.0f-t.history.x*(0.046f-0.092f*dot(r,r)));
    const float2 v=(prev.w>near && t.lens.w>0.5f)?(r-p)*size:float2(0);
    velocity.write(half4(half2(v),0,0),xy);
}

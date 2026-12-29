// A close portrait has a floating point target. The opaque alpha channel
// can carry incident diffuse light without another framebuffer or draw.
// Keep the microroughness, pigment, wet lip and corneal reflection local.
// Ordinary ride materials never write a marker, even with an HDR camera.
export const irradianceTag=`
    #include <opaque_fragment>
    if(skinStage>.5 && skin>.65 && cavity<.27 && roots<.38 && brow<.45){
      vec3 luminance=vec3(.265,.647,.088);
      float E=(dot(totalDiffuse,luminance)+.003)/(dot(diffuseColor.rgb,luminance)+.003);
      gl_FragColor.a=8.+clamp(E,.035,2.18);
    }
`

// One deterministic disk around the shading point. Depth rejection is
// in metres, so a hair, the far side of the nose or a different surface
// cannot pull light into the near cheek. The wider red tail models the
// warm penumbra. Weights are local normalisations including the centre.
export const skinTransfer=`
    vec3 relight(sampler2D sheet,vec2 uv,float tag){
      if(tag<8.01)return vec3(1.);
      float z=distanceToEye(uv);
      float centre=tag-8.;
      vec2 px=sweepPixel/z;
      vec3 sum=vec3(0.);
      vec3 weights=vec3(2.36,4.12,5.37);
      vec2 axis=vec2(.965926,.258819);
      for(int i=0;i<8;i++){
        float x=float(i)/7.;
        float r=.00039+.00386*x*x;
        vec2 offset=px*r*axis;
        vec3 kernel=exp(-r*r*vec3(113400.,683400.,1953125.));
        for(int side=-1;side<=1;side+=2){
          vec2 st=uv+offset*float(side);
          float depth=distanceToEye(st);
          float t=texture2D(sheet,st).a;
          float range=.0012+1.04*r;
          vec3 w=kernel*step(8.01,t)*(1.-smoothstep(range,2.*range,abs(depth-z)));
          sum+=(t-tag)*w;
          weights+=w;
        }
        axis=mat2(-.362358,.932039,-.932039,-.362358)*axis;
      }
      vec3 change=sum/(weights*max(.215,centre));
      return 1.+clamp(change,vec3(-.274),vec3(.42))*.81;
    }
`

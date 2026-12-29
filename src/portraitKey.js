// The portrait key is an orthographic light. At close range, use the
// separation of the actual cast and receiving surfaces to estimate the
// aperture footprint. This keeps lashes crisp while fringe and chin cast
// broader, softer shadows. The ride uses one directional light, so its
// compiled program excludes this path entirely.
export const portraitKey=`
  #include <shadowmap_pars_fragment>
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHTS == 3 && defined(SHADOWMAP_TYPE_PCF_SOFT)
    float keyShadow(sampler2D depths,vec2 size,float intensity,float bias,float radius,vec4 coord){
      if(skinStage<.5)return getShadow(depths,size,intensity,bias,radius,coord);
      vec3 p=coord.xyz/coord.w;
      vec3 dx=dFdx(p),dy=dFdy(p);
      if(any(lessThan(p,vec3(0.)))||any(greaterThan(p,vec3(1.))))return 1.;
      // The light volume spans 0.78 m in XY and 4 m in depth. Estimate
      // a local receiver plane to reject the lit side of curved surfaces.
      float det=dx.x*dy.y-dx.y*dy.x;
      vec2 slope=vec2(dx.z*dy.y-dy.z*dx.y,dx.x*dy.z-dy.x*dx.z)
        *(sign(det)/max(1.e-13,abs(det)));
      slope*=min(1.,.38/max(1.e-5,length(slope)));
      p.z+=bias;
      const mat2 turn=mat2(-.737369,.67549,-.67549,-.737369);
      vec2 axis=vec2(.309017,.951057);
      float depth=0.,weights=0.;
      for(int i=0;i<9;i++){
        vec2 off=axis*((.4+1.64*float(i))/size);
        float blocker=unpackRGBAToDepth(texture2D(depths,p.xy+off));
        float delta=p.z+dot(slope,off)*.86-blocker;
        float w=smoothstep(.00014,.00091,delta);
        depth+=max(0.,p.z-blocker)*w;
        weights+=w;
        axis=turn*axis;
      }
      float separation=depth/max(.23,weights);
      float spread=clamp(.87+separation*1476.,1.15,21.);
      float cover=0.;
      for(int i=0;i<20;i++){
        float t=(float(i)+.5)*.05;
        vec2 off=axis*(spread*sqrt(t)/size);
        float blocker=unpackRGBAToDepth(texture2D(depths,p.xy+off));
        float delta=p.z+dot(slope,off)*.83-blocker;
        float sigma=.000132+spread*.000016;
        cover+=smoothstep(-sigma*.43,sigma,delta)*(1.-.74*t);
        axis=turn*axis;
      }
      return 1.-cover*(.927/12.6);
    }
    #define getShadow keyShadow
  #endif
`

import * as T from 'three'

// Receive the existing key map on the studio sweep. Separate rubber
// contact from suspended parts by light-space distance, in metres.
// Derivatives of the plane compensate for the pitched softbox at each
// tap. A wide fade prevents a cut when a shadow reaches the map edge.
export function sweepShadow(){
  const mat=new T.ShadowMaterial({opacity:.43,color:0x0e2331,depthWrite:false})
  mat.customProgramCacheKey=()=> 'pelagic-sweep'
  mat.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <shadowmap_pars_fragment>',`
      #include <shadowmap_pars_fragment>
      #if defined(USE_SHADOWMAP) && defined(SHADOWMAP_TYPE_PCF_SOFT)
        float sweepMask(sampler2D depths,vec2 size,float intensity,float bias,float radius,vec4 coord){
          vec3 p=coord.xyz/coord.w;
          vec3 dx=dFdx(p),dy=dFdy(p);
          vec2 corner=min(p.xy,1.-p.xy);
          if(min(corner.x,corner.y)<0.||p.z<0.||p.z>1.)return 1.;
          float edge=smoothstep(.0,.144,min(corner.x,corner.y));
          float det=dx.x*dy.y-dx.y*dy.x;
          vec2 slope=vec2(dx.z*dy.y-dy.z*dx.y,dx.x*dy.z-dy.x*dx.z)
            *(sign(det)/max(1.e-13,abs(det)));
          const mat2 turn=mat2(-.737369,.67549,-.67549,-.737369);
          float sum=0.,weight=0.;
          vec2 axis=vec2(.309017,.951057);
          for(int i=0;i<21;i++){
            float t=(float(i)+.22)/21.;
            vec2 off=.0198*t*axis;
            float z=unpackRGBAToDepth(texture2D(depths,p.xy+off));
            float delta=10.*(p.z+dot(slope,off)-z);
            float separation=smoothstep(.0001,.009,delta);
            float w=1.-.87*t;
            sum+=w*separation*(1.-.73*smoothstep(.009,.96,delta));
            weight+=w;
            axis=turn*axis;
          }
          return 1.-edge*min(1.,.81+.41*intensity)*sum/weight;
        }
        #define getShadow sweepMask
      #endif
    `)
  }
  return mat
}

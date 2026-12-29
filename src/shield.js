import * as T from 'three'
import {PI,sin,cos,smooth,mix} from './route.js'

// The edge trim and the tinted wrap use the same fitted curve. A deeper
// bridge clears the nose. The upper outside corner turns into the temple.
export function shieldPoint(u,v,snow=false){
  const a=(u-.5)*2.55,k=sin(a),e=Math.abs(k)
  const corner=smooth(.72,.976,e)
  const bridge=1-smooth(.013,.306,e)
  const bottom=(snow?-.034:-.0295)+.008*k*k+(snow?.019:.015)*bridge+.006*corner
  const brow=(snow?.032:.026)-.007*k*k-.005*corner-.002*bridge
  const bow=(snow?.0067:.0044)*sin(v*PI)
  return [(snow?.092:.089)*k,mix(bottom,brow,v),-.020-(snow?.109:.106)*cos(a)-bow]
}

// World-anchored reflection and angle-dependent tint. Use the HDR sky
// probe already installed on the ride scene. Derive a sky and ground
// pair from the hemisphere light when no filtered cube is present.
export function shieldMaterial(){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.114,metalness:.61})
  mat.customProgramCacheKey=()=> 'visor-film-1'
  mat.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      vec3 v=normalize(vViewPosition);
      vec3 direction=reflect(-v,normal);
      vec3 ray=inverseTransformDirection(direction,viewMatrix);
      float falloff=1.-clamp(dot(v,normal),0.,1.);
      float phase=7.3*ray.x+ray.z*3.84;
      float ridge=.103+.038*sin(phase)+.024*cos(13.*ray.x-8.*ray.z+.97*sin(1.6*phase));
      ridge+=.007*sin(31.*ray.x+4.3*cos(phase*1.44));
      float haze=max(.009,min(.11,fwidth(ray.y)));
      float high=smoothstep(ridge-.019-haze,ridge+.011+haze,ray.y);
      float ice=step(diffuseColor.b,diffuseColor.r);
      vec3 low=vec3(.061,.068,.079),sky=vec3(.456,.669,.82);
      #if NUM_HEMI_LIGHTS > 0
        low*=hemisphereLights[0].groundColor*.81;
        sky*=hemisphereLights[0].skyColor*.57;
      #endif
      vec3 field=mix(low,sky,high);
      #ifdef USE_ENVMAP
        field=.47*field+getIBLRadiance(v,normal,.138)*3.11;
      #endif
      float roll=exp(-1.93*max(0.,ray.y));
      vec3 film=mix(vec3(.069,.759,.917),vec3(.233,.072,.597),smoothstep(.1,.47,falloff));
      film=mix(film,mix(vec3(.996,.407,.048),vec3(.908,.089,.151),smoothstep(.09,.46,falloff)),ice);
      vec3 coating=field*(film+.094)*(.248+.826*roll);
      float band=exp(-abs(ray.y-ridge)*19.)*high;
      vec3 light=vec3(1.);
      #if NUM_DIR_LIGHTS > 0
        float beam=max(0.,dot(directionalLights[0].direction,direction));
        light=directionalLights[0].color;
        coating+=light*(.207*pow(beam,22.)+1.49*pow(beam,417.));
      #endif
      #if NUM_DIR_LIGHTS == 3
        float arc=abs(dot(ray,vec3(-.354,.765,-.538))-.376);
        coating+=.596*(1.-smoothstep(.0,.074+haze,arc))*smoothstep(.24,.39,ray.y);
      #endif
      reflectedLight.indirectDiffuse*=.136;
      reflectedLight.directDiffuse*=.124;
      reflectedLight.directSpecular*=.16;
      reflectedLight.indirectSpecular=.48*reflectedLight.indirectSpecular+coating
        +light*(.044*band+.048*falloff*falloff);
    `)
  }
  return mat
}

import * as T from 'three'
import {asset} from './assets.js'

// RGB stores a log-encoded hemisphere of measured scene radiance. The
// vertical axis is elevation above the horizon. Both the backdrop and water
// use the same sun-centred parameterisation. No landscape is in these maps.
export async function loadSky(){
  const loader=new T.TextureLoader()
  const maps=await Promise.all(['midday','haze','dusk','overcast'].map(async name=>{
    const map=await loader.loadAsync(asset('art/sky-'+name+'.jpg'))
    map.colorSpace=T.NoColorSpace
    map.wrapS=T.RepeatWrapping
    map.magFilter=T.LinearFilter
    map.minFilter=T.LinearMipmapLinearFilter
    return map
  }))
  const [middayMap,veilMap,duskMap,greyMap]=maps.map(value=>({value}))
  return {middayMap,veilMap,duskMap,greyMap}
}

export const upperSky=`
uniform sampler2D middayMap,veilMap,duskMap,greyMap;
uniform vec2 windEast;
vec3 radiance(sampler2D field,vec2 coord,float lod){
  vec3 encoded=textureLod(field,coord,lod).rgb;
  return (exp2(9.*encoded)-1.)*.03125;
}
vec3 cloudCeiling(vec3 ray,float lod){
  // Pin the brightest feature at the sun position even when the terrain
  // needs a lower light angle. Near the horizon the wind shift approaches 0.
  vec3 d=normalize(ray);
  float h=sat(d.y);
  float incidence=sat(dot(d,sun));
  vec2 w=d.xz+windEast*h*(1.-smoothstep(.86,.997,incidence));
  float lengthXZ=max(.00008,length(w));
  float k=length(sun.xz)/max(.025,sun.y);
  float u=.5+.159154943*atan(w.y*sun.x-w.x*sun.z,.000001+dot(w,sun.xz));
  float up=.636619772*atan(h,lengthXZ);
  float v=.636619772*atan(h*clamp(k*1.105,.78,1.64),lengthXZ);
  vec3 sunny=radiance(middayMap,vec2(u,v),lod);
  vec3 cirrus=radiance(veilMap,vec2(u,.636619772*atan(h*clamp(.776*k,.64,1.51),lengthXZ)),lod);
  // Rayleigh blue in the upper hemisphere, with low-angle aerosol haze.
  float grazing=exp(-6.4*h);
  float aerosol=.11+.087*alps+.118*grazing;
  vec3 blue=vec3(.042,.183,.421);
  vec3 milk=vec3(.61,.753,1.);
  vec3 daylight=mix(blue,milk,grazing);
  vec3 field=mix(sunny*vec3(.88,1.19,1.23),cirrus*vec3(.73,1.12,1.39),aerosol);
  float diffuseLevel=dot(field,vec3(.2126,.7152,.0722));
  float scattering=1.-smoothstep(.23,1.,diffuseLevel);
  field=mix(field,daylight,(.13+.096*alps)*scattering);
  field*=vec3(1.16,1.265,1.18);
  // Correct for the long blue air column in the captured panoramas.
  // Increase separation only in clear sky, preserving white cloud radiance.
  float clear=smoothstep(.048,.308,h)*smoothstep(.18,.52,(field.b-field.r)/(.027+field.b));
  field*=mix(vec3(1.),vec3(.505,.856,1.05),clear*(.61+.39*alps));
  field*=1.+.15*smoothstep(.57,2.3,diffuseLevel);
  if(evening>.018){
    float row=.636619772*atan(h*clamp(k*.1759,.35,2.78),lengthXZ);
    vec3 sunset=radiance(duskMap,vec2(u,row),lod);
    vec3 warm=vec3(.743,.374,.193)*(.94+.28*air);
    vec3 shade=vec3(.242,.228,.316);
    sunset*=mix(warm,shade,smoothstep(.07,.56,h)*.67+.33*(1.-incidence));
    // Preserve the hue of bright clouds just above the sunset. Constrain
    // the isolated green edge left by clipping in the warm source sky.
    float excess=max(0.,sunset.g-dot(sunset.rb,vec2(.55,.45)));
    sunset+=vec3(.82,-.82,.37)*excess;
    float green=max(0.,sunset.g-max(sunset.b,sunset.r));
    sunset+=vec3(.86,-.812,.41)*green;
    field=mix(field,sunset,smoothstep(.07,.949,evening));
  }
  if(marine+storm>.002){
    vec3 cover=radiance(greyMap,vec2(u,up),lod);
    cover*=mix(vec3(.354,.386,.422),vec3(.167,.202,.253),storm);
    field=mix(field,cover,mix(.89,.966,storm)*max(marine,storm));
  }
  float line=exp(-23.*h);
  vec3 low=mix(milk,mix(vec3(.56,.347,.262),vec3(1.4,.774,.389),pow(incidence,10.)),evening);
  low=mix(low,vec3(.51,.64,.759),marine);
  low=mix(low,vec3(.205,.236,.292),storm);
  return mix(field,low,.77*line);
}
`

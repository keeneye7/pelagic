// Only puddles and polished strips request the short reflection ray.
// Negative opaque HDR alpha carries their wetness. Portal coverage uses
// ordinary [0,1] alpha. On RGBA8 targets the existing roughness and direct
// reflections remain intact and the extra screen-space pass is off.
export const puddles=`
vec3 groundPoint(vec2 q){
  float z=rangeOf(texture2D(zbuf,q).r);
  return vec3((q*2.-1.)*lens,-1.)*z;
}
vec3 tangentGround(vec3 at,vec2 q,vec2 dx){
  vec3 a=groundPoint(q+dx)-at,b=at-groundPoint(q-dx);
  return abs(a.z)<abs(b.z)?a:b;
}
vec2 findReflection(vec3 sampleAt){
  return .5+.5*sampleAt.xy/(max(.08,-sampleAt.z)*lens);
}
vec3 wetSurface(vec2 uv,vec3 color,float wet,float z){
  vec3 hit=vec3((uv*2.-1.)*lens,-1.)*z;
  vec3 dx=tangentGround(hit,uv,vec2(2.6,0.)/screen);
  vec3 dy=tangentGround(hit,uv,vec2(0.,2.6)/screen);
  vec3 normal=normalize(cross(dx,dy));
  vec3 V=normalize(hit);
  vec3 ray=reflect(V,normal);
  if((viewToWorld*normal).y<.79||ray.z>=-.06)return color;
  float facing=max(0.,-dot(V,normal));
  float fresnel=.032+.93*pow(1.-min(1.,facing),5.);
  float influence=wet*fresnel*(1.-smoothstep(22.,62.,z));
  if(influence<.012)return color;
  vec2 low=uv,site=uv;
  float t=.225;
  float last=.07;
  // A missed ray is already represented by the environment on the
  // source asphalt. A nearby screen texel is not a reflected object.
  float certainty=0.;
  // Grow step length with the widening footprint as the ray approaches
  // the horizon. Refine the first crossing, rejecting thin foreground hits.
  for(int i=0;i<14;i++){
    vec3 sampleAt=hit+t*ray;
    site=findReflection(sampleAt);
    if(any(greaterThan(abs(site-.5),vec2(.499))))return color;
    float dz=-groundPoint(site).z+sampleAt.z;
    if(dz<-.034){
      float behind=t;
      for(int j=0;j<4;j++){
        float mid=(last+behind)*.5;
        vec3 p=hit+mid*ray;
        vec2 q=findReflection(p);
        if(groundPoint(q).z-p.z>.034)behind=mid;
        else last=mid;
      }
      vec3 surface=hit+behind*ray;
      site=findReflection(surface);
      float gap=abs(groundPoint(site).z-surface.z);
      certainty=1.-smoothstep(.27,.82+behind*.214,gap);
      break;
    }
    last=t;
    t=t*1.53+.22;
  }
  if(certainty<=.001)return color;
  float border=1.-smoothstep(.421,.499,max(abs(site.x-.5),abs(site.y-.5)));
  vec2 blur=vec2(1.31,1.93)*(1.35-wet*.81)/screen;
  vec3 bounce=.39*texture2D(sceneTex,site).rgb
    +.203*(texture2D(sceneTex,site+blur).rgb+texture2D(sceneTex,site-blur).rgb
      +texture2D(sceneTex,site+blur*vec2(-.63,.57)).rgb);
  return mix(color,min(vec3(2.8),bounce),influence*certainty*border);
}`

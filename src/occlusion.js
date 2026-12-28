// Half-resolution ambient contact for terrain, bikes and buildings.
// This needs only the resolved opaque depth. No position or normal buffer.
export const contactPass=`
uniform float sampleCount;
vec3 eyePoint(vec2 px){
  vec2 st=(floor(px)+.5)/screen;
  float z=rangeOf(texture2D(zbuf,st).r);
  return vec3((st*2.-1.)*lens,-1.)*z;
}
vec3 tangentAt(vec3 p,vec2 xy,vec2 direction){
  vec3 a=eyePoint(xy+direction)-p;
  vec3 b=p-eyePoint(xy-direction);
  // Pick the neighbour that belongs to the same depth surface.
  return abs(a.z)<abs(b.z)?a:b;
}
void main(){
  vec2 px=clamp(vUv*screen,vec2(1.),screen-2.);
  vec3 p=eyePoint(px);
  float z=-p.z;
  if(z>110.){gl_FragColor=vec4(0.,1.,1.,1.);return;}
  vec3 a=tangentAt(p,px,vec2(1.,0.));
  vec3 b=tangentAt(p,px,vec2(0.,1.));
  vec3 n=normalize(cross(a,b));
  // Pixel footprint grows slowly with distance. Hands receive much smaller
  // contact radii than a village across the road.
  float footprint=2.*lens.y*z/screen.y;
  float radius=min(.162+.082*z,2.97);
  float r=clamp(radius/footprint,4.,69.);
  float phase=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float phi=phase*6.2831853;
  vec2 axis=vec2(cos(phi),sin(phi));
  float mask=0.;
  float bias=.066+.047*smoothstep(20.,76.,z);
  for(int i=0;i<19;i++){
    if(float(i)>=sampleCount)break;
    float t=(float(i)+.663)/sampleCount;
    vec2 q=px+axis*(1.5+(r-1.5)*t*t);
    vec3 v=eyePoint(q)-p;
    axis=mat2(-.7373689,.6754903,-.6754903,-.7373689)*axis;
    float dd=dot(v,v);
    float access=max(0.,dot(v,n)*inversesqrt(dd+.0000001)-bias);
    float falloff=1.-smoothstep(.04,1.,dd/(radius*radius));
    mask+=access*falloff;
  }
  mask=clamp(2.83*mask/sampleCount,0.,.79);
  mask*=smoothstep(.113,.42,z)*(1.-smoothstep(37.,105.,z));
  // Log eye depth is split over two bytes. Leaves thin spokes and the
  // irregular edge of a helmet crisp when the filter crosses a silhouette.
  float q=log2(1.+z)*.141;
  gl_FragColor=vec4(mask,floor(255.*q)/255.,fract(255.*q),1.);
}
`

export const contactResolve=`
uniform float occlusion,useRelight;
uniform sampler2D ambientTex;
vec3 ambientContact(vec2 uv,float z){
  if(occlusion<.001||z>105.)return vec3(0.);
  float q=log2(1.+z)*.141;
  ivec2 size=textureSize(ambientTex,0);
  vec2 p=uv*vec2(size)-.5;
  ivec2 centre=ivec2(floor(p+.5));
  float w=0.;
  vec3 m=vec3(0.);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    ivec2 ij=clamp(centre+ivec2(i,j),ivec2(0),size-1);
    vec4 tap=texelFetch(ambientTex,ij,0);
    float delta=useRelight>.5?(tap.a-z)/(.018+.033*z):(tap.g+tap.b/255.-q)*143.;
    vec2 d=vec2(ij)-p;
    float f=max(0.,1.-dot(d,d)*.261)/(1.+delta*delta);
    m+=(useRelight>.5?tap.rgb:tap.rrr)*f;
    w+=f;
  }
  return min(vec3(.69),occlusion*m/max(.92,w));
}
`

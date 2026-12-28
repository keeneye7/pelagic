// A two-scale estimate of local visibility and colour transfer. The training
// tool and the runtime use exactly the same camera and surface reconstruction.
// Distances, including the tolerance at a disocclusion, are in metres.
export const gatherLight=`
uniform sampler2D sceneTex;
uniform float sampleSpin;

vec3 atPixel(vec2 px){
  vec2 uv=(floor(px)+.5)/screen;
  float z=rangeOf(texture2D(zbuf,uv).r);
  return vec3((uv*2.-1.)*lens,-1.)*z;
}
vec3 samePlane(vec3 p,vec2 px,vec2 dir){
  vec3 a=atPixel(px+dir)-p;
  vec3 b=p-atPixel(px-dir);
  return abs(a.z)<abs(b.z)?a:b;
}
struct Surface {
  vec3 p;
  vec3 n;
  float widthM;
  float nearM;
  float wideM;
  float angle;
};
Surface atSurface(vec2 px,vec3 p){
  float z=-p.z;
  vec3 du=samePlane(p,px,vec2(1.,0.));
  vec3 dv=samePlane(p,px,vec2(0.,1.));
  vec3 n=normalize(cross(du,dv));
  float pixel=2.*lens.y*z/screen.y;
  float nearM=clamp(.038+.021*z,pixel*4.,.73+pixel*4.);
  float wideM=clamp(.24+.105*z,pixel*8.,3.86+pixel*8.);
  float angle=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))+sampleSpin;
  return Surface(p,n,pixel,nearM,wideM,6.2831853*angle);
}
const vec3 Y=vec3(.2126,.7152,.0722);
vec3 diffuseCap(vec2 uv){
  vec3 c=max(vec3(0.),texture2D(sceneTex,uv).rgb);
  // A compact radiance range keeps a glint from illuminating a whole wall.
  return c/(.64+c);
}
struct Ring { vec4 stats; vec3 radiance; };
Ring ringLight(Surface s,vec2 px,float radius,float spin){
  vec2 dir=vec2(cos(spin),sin(spin));
  float rp=min(radius/s.widthM,86.);
  float bias=.049+.028*smoothstep(23.,98.,-s.p.z);
  vec4 sum=vec4(0.);
  vec3 glow=vec3(0.);
  for(int i=0;i<PROBES;i++){
    float f=(float(i)+.52)/float(PROBES);
    vec2 site=px+dir*(1.31+(rp-1.31)*f*(.51+.49*f));
    dir=mat2(-.7373689,.6754903,-.6754903,-.7373689)*dir;
    vec3 v=atPixel(site)-s.p;
    float d2=dot(v,v);
    float w=1.-smoothstep(.022,1.,d2/(radius*radius));
    float cosA=dot(v,s.n)*inversesqrt(d2+1.e-9);
    float access=w*max(0.,cosA-bias);
    sum+=vec4(access,access*access,w,w*step(.13,cosA));
    if(access>.001)glow+=access*diffuseCap((floor(site)+.5)/screen);
  }
  return Ring(sum/float(PROBES),glow/float(PROBES));
}
struct LocalLight {vec4 a;vec4 b;vec4 c;vec4 d;};
LocalLight measureLight(Surface s,vec2 px){
  Ring n=ringLight(s,px,s.nearM,s.angle);
  Ring m=ringLight(s,px,s.wideM,s.angle+1.896);
  vec3 bounce=mix(n.radiance,m.radiance,.62);
  float facing=clamp(dot(s.n,normalize(-s.p)),0.,1.);
  vec4 a=vec4(facing,(viewToWorld*s.n).y*.5+.5,
    min(1.,s.widthM*8./s.nearM),dot(Y,diffuseCap((floor(px)+.5)/screen)));
  return LocalLight(a,sqrt(n.stats),sqrt(m.stats),
    sqrt(vec4(bounce,dot(n.radiance,Y))));
}
vec4 integrateLight(LocalLight l){
  float obscured=mix(l.b.x*l.b.x,l.c.x*l.c.x,.57);
  return min(vec4(1.),vec4(2.97*obscured,2.35*l.d.xyz*l.d.xyz));
}
`

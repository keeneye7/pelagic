// Shared by the renderer and the offline 2x teacher. Only the present
// local footprint and a single reprojected colour sample are inputs.
export const footprint=`
uniform mat4 toPrevious;
uniform float reuse,surfaceMotion,frost;
uniform sampler2D prevSurface,sceneTex;
uniform vec3 bikes[2];
const vec3 K=vec3(.2126,.7152,.0722);
float luma(vec3 rgb){return dot(K,rgb);}
float riderField(vec3 p,vec3 rider){
  vec3 d=p-rider;
  return smoothstep(1.72,3.15,dot(d,d));
}
struct Field {
  vec4 crossY, diagonalY, depth, space, time;
  vec3 row,col,diagonal,prior;
};
Field neighbourhood(vec2 uv,vec3 centre,float z,bool reactive){
  vec2 x=vec2(1./screen.x,0.),y=vec2(0.,1./screen.y);
  vec3 e=texture2D(sceneTex,uv+x).rgb,w=texture2D(sceneTex,uv-x).rgb;
  vec3 n=texture2D(sceneTex,uv+y).rgb,s=texture2D(sceneTex,uv-y).rgb;
  vec3 a=texture2D(sceneTex,uv+x+y).rgb,b=texture2D(sceneTex,uv-x-y).rgb;
  vec3 c=texture2D(sceneTex,uv-x+y).rgb,d=texture2D(sceneTex,uv+x-y).rgb;
  float mid=luma(centre);
  vec4 pairs=vec4(luma(e),luma(w),luma(n),luma(s));
  vec4 corners=vec4(luma(a),luma(b),luma(c),luma(d));
  float mean=dot(pairs+corners,vec4(.125));
  float denom=.024+.55*mid+.45*mean;
  Field v;
  v.row=.5*(e+w)-centre;
  v.col=.5*(n+s)-centre;
  v.diagonal=.25*(a+b+c+d)-centre;
  v.crossY=clamp((pairs-mid)/denom,-2.,2.);
  v.diagonalY=clamp((corners-mid)/denom,-2.,2.);
  vec4 z1=vec4(rangeOf(texture2D(zbuf,uv+x).r),rangeOf(texture2D(zbuf,uv-x).r),
    rangeOf(texture2D(zbuf,uv+y).r),rangeOf(texture2D(zbuf,uv-y).r));
  v.depth=clamp((z1-z)/(.02+.065*z),-1.,1.);
  float dev=sqrt(dot(v.crossY,v.crossY)*.25);
  v.space=vec4(mid/(.2+mid),z/(18.+z),min(dev,1.65),clamp((mean-mid)/denom,-1.,1.));
  v.prior=vec3(0.);
  v.time=vec4(0.);
  float opacity=(1.-surfaceMotion)*(1.-smoothstep(.11,.81,frost));
  if(!reactive&&reuse>.01&&z>1.2&&opacity>.03){
    vec3 p=vec3((uv*2.-1.)*lens,-1.)*z;
    vec3 pos=eye+viewToWorld*p;
    vec4 prev=toPrevious*vec4(p,1.);
    vec2 q=.5+.5*prev.xy/max(.01,prev.w);
    float score=riderField(pos,bikes[0])*riderField(pos,bikes[1]);
    if(score>.01&&prev.w>1.&&all(lessThan(abs(q-.5),vec2(.49965)))){
      vec4 old=texture2D(prevSurface,q);
      float dz=abs(old.a-prev.w)/(.008+prev.w*.011);
      float validity=(1.-smoothstep(.24,1.46,dz))*score*opacity;
      vec3 lower=min(centre,min(min(n,s),min(e,w)));
      vec3 upper=max(centre,max(max(n,s),max(e,w)));
      vec3 aged=clamp(old.rgb,lower,upper)-centre;
      float relative=abs(luma(old.rgb)-mid)/denom;
      float chroma=length((old.rgb-centre)-vec3(luma(old.rgb)-mid))/denom;
      float motion=length((q-uv)*screen);
      validity*=1.-smoothstep(.13,.69,chroma);
      validity*=1.-smoothstep(.31,.81,relative);
      validity*=1.-smoothstep(21.,66.,motion);
      // Subpixel phase distinguishes a sharp carry from a filtered blend.
      vec2 phase=fract(q*screen-.5);
      v.prior=aged*validity;
      v.time=vec4(luma(v.prior)/denom,validity,motion/(5.+motion),dot(phase,1.-phase)*2.);
    }
  }
  return v;
}
`

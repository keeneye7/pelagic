// Deterministic small-scale terrain atlas. Red encodes clustered crowns,
// green woodland extent, blue a second colour field. Tile size is 144 m.
// c++ -O3 -std=c++17 tools/groves.cpp -o /tmp/groves && /tmp/groves | \
// ffmpeg -loglevel error -f rawvideo -pix_fmt rgb24 -s 512x512 -i pipe:0 \
// -y -frames:v 1 public/art/groves.png
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <vector>
namespace {
using std::vector;
using std::max;using std::min;
constexpr int N=512,S=N*N;
constexpr float PI=3.141592654f,TAU=2*PI;
unsigned seed=131773;
float u(){
  seed^=seed<<13;seed^=seed>>17;seed^=seed<<5;
  return (seed&0xffff)/65535.f;
}
int idx(int i,int j){return (i&(N-1))+N*(j&(N-1));}
float mix(float a,float b,float t){return a+(b-a)*t;}
float sat(float v){return std::clamp(v,.0f,1.f);}
float ease(float v){v=sat(v);return v*v*(3-2*v);}
vector<float> field(S),elev(S),shade(S);
float noise(float x,float y,int period){
  x*=period;y*=period;
  int a=int(floorf(x)),b=int(floorf(y));
  auto sample=[&](int i,int j){return field[idx(i&(period-1),j&(period-1))];};
  float a0=mix(sample(a,b),sample(a+1,b),ease(x-a));
  float a1=mix(sample(a,b+1),sample(a+1,b+1),ease(x-a));
  return mix(a0,a1,ease(y-b));
}
float terrain(float x,float y){
  float value=.13f;
  for(int i=0,period=4;i<6;i++,period*=2){
    value+=(noise(x,y,period)-.5f)*(.67f*powf(.636f,i));
  }
  return sat(.365f+1.3f*value);
}
void crown(float x,float y,float r,float h,float v){
  for(int j=int(y-r);j<=int(y+r);j++)
  for(int i=int(x-r);i<=int(x+r);i++){
    float dx=(i-x)/r,dy=(j-y)/r;
    float len2=dx*dx+dy*dy;
    if(len2>=1)continue;
    int k=idx(i,j);
    float f=sqrtf(1-len2),height=h+r*f+u()*.377f;
    if(height>elev[k]){
      elev[k]=height;
      shade[k]=(v+.14f*u())*(.37f+.54f*f+.236f*dx+.254f*dy);
    }
  }
}
}
int main(){
  for(float& v:field)v=u();
  for(int i=0;i<2401;i++){
    float x=u()*N,y=u()*N,r=3.72f+u()*6.28f;
    float v=.48f+u()*.36f;
    crown(x,y,r,1.5f,v*.76f);
    for(int k=0;k<12;k++){
      float a=u()*TAU,n=u()*r*.87f;
      float rx=x+n*cosf(a),ry=y+n*sinf(a);
      crown(rx,ry,r*(.27f+.39f*u()),(1-n/r*.52f)*r,v);
    }
  }
  vector<unsigned char> image(S*3);
  for(int j=0;j<N;j++)
  for(int i=0;i<N;i++){
    int p=idx(i,j);
    float shadow=1,lo=0;
    for(int d=1;d<16;d++){
      int k=idx(i+int(.64f*d),j+d);
      float delta=elev[k]-elev[p]-1.07f*d;
      shadow=min(shadow,1.f-.68f*ease((delta+1)*.28f));
    }
    float value=(.084f+shade[p])*shadow;
    float x=i/float(N),y=j/float(N);
    image[3*p]=255*sat(value*.86f+.057f*u());
    image[3*p+1]=255*terrain(x,y);
    image[3*p+2]=255*terrain(x+.31f,y-.18f);
  }
  return fwrite(image.data(),1,image.size(),stdout)==image.size()?0:1;
}

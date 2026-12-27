// Pelagic volcanic archipelago. Generate offline with C++17:
// c++ -O3 -std=c++17 tools/coast.cpp -o /tmp/bake-coast && /tmp/bake-coast
// The packed relief is tileable along the route. This is fictional terrain.
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <fstream>
#include <vector>

namespace {
using std::abs;
using std::min;
using std::max;
using std::vector;
constexpr int W=1024,H=2048,N=W*H;
constexpr float PI=3.14159265359f;
constexpr float STEP=4.f;
constexpr float SEA=-16.f,TOP=768.f;
struct Isle{float x,z,a,b,theta,summit;};
constexpr Isle islands[]={
  { 737.f, 657.f, 431.f, 694.f, .42f,254.f},
  {1309.f,1200.f, 145.f, 343.f,-.29f,143.f},
  { 444.f,1885.f, 107.f, 214.f, .18f, 51.f},
  {1182.f,2480.f, 392.f, 615.f,-.59f,183.f},
  { 812.f,3530.f, 176.f, 356.f, .19f,117.f},
  { 502.f,4163.f, 121.f, 185.f, .37f, 49.f},
  {1637.f,4279.f, 246.f, 782.f, .82f,288.f},
  {1000.f,5200.f, 386.f,1044.f,-.25f,337.f},
  { 542.f,5685.f, 238.f, 289.f, .33f,102.f},
  { 640.f,6172.f, 153.f, 345.f, .46f, 92.f},
  {1518.f,7094.f, 341.f, 701.f, .98f,269.f},
  { 631.f,7654.f, 178.f, 307.f,-.52f, 93.f},
  { 483.f, 261.f,  89.f, 143.f,-.67f, 55.f},
};
float hash(int x,int y){
  uint32_t h=uint32_t(x)*0x4f87429bu^uint32_t(y)*0x84caa73bu;
  h=uint32_t(h^(h>>16))*0xbf9a3a31u;
  h=uint32_t(h^(h>>16))*0x94d049bbu;
  return float((h^(h>>16))>>8)/16777215.f;
}
float sat(float v){return std::clamp(v,0.f,1.f);}
float eased(float v){v=sat(v);return v*v*(3.f-2.f*v);}
float mix(float a,float b,float t){return a+t*(b-a);}
float grid(float x,float z,int n) {
  x=x/8192.f*n+59.374f;z=z/8192.f*n;
  int i=int(floorf(x)),j=int(floorf(z));
  float a=eased(x-i),b=eased(z-j);
  int v=(j%n+n)%n,u=(v+1)%n;
  return mix(mix(hash(i,v),hash(i+1,v),a),mix(hash(i,u),hash(i+1,u),a),b);
}
float warp(float x,float z,int n){
  float a=0,b=1;
  for(int i=0;i<5;i++){
    a+=(grid(x,z,n)-.5f)*b;
    x*=1.041f;n*=2;b*=.486f;
  }
  return a;
}
float relief(float X,float Z){
  float u=warp(X,Z,10),v=warp(X-595,Z+937,12);
  float x=X+232*u,z=Z+222*v;
  float j=grid(x,z,19),k=grid(x+1344,z,38);
  float g=0,f=.60f,scale=1;
  for(int i=0,n=14;i<6;i++){
    float a=grid(-x,z,n),b=1.f-abs(a*2.f-1);
    g+=f*(b*b-.34f)*scale;
    scale=sat(2.1f*b+.09f);f*=.568f;n*=2;
    x+=13*(a-.5f);
  }
  float a=z*(2*PI/8192);
  float line=-650-280*sinf(3*a)-140*sinf(5*a-.6f)-90*sinf(13*a);
  float width=545+275*cosf(3*a)+227*j;
  float summit=435+115*sinf(a*4+1.8f)+77*cosf(8*a)+123*(j-.5f);
  float r=abs(x-line)/width;
  float base=summit*(1.f-r)+65*sinf(13*a+x*.006f)+102*(k-.5f);
  base=max(base,(1.f-abs(x+1470+185*sinf(10*a))/487.f)*(187+254*k));
  // Set the windward face steeper, with narrow tilted secondary ridges.
  float h=base*eased((-x-60)/202.f)-48.f+min(140.f,base*.48f)*g;
  // Broad coves and steep headlands interrupt the windward coast.
  // Using the signed distance to a warped coastline avoids forming a
  // single wall where high volcanic peaks would otherwise meet the sea.
  float edge=std::clamp(-236.f+89.f*sinf(a*7.f-.53f)+42.f*cosf(a*14.f)+154.f*u+93.f*v,-422.f,-108.f);
  float shore=edge-X;
  float grade=1.12f+.26f*sinf(5.f*a)+.51f*g+.31f*(k-.5f);
  float cap=shore*std::clamp(grade,.48f,1.86f)+34.f*(k-.5f);
  h=min(h,cap);
  h=mix(h,-72.f,eased((X+131)/73.f));
  if(X>124.f){
    for(Isle t:islands){
      float dx=x-t.x,dz=z-t.z;
      dz-=roundf(dz/8192.f)*8192.f;
      if(abs(dx)>t.a+t.b+214||abs(dz)>t.a+t.b+214)continue;
      float du=(cosf(t.theta)*dx-sinf(t.theta)*dz)/t.a;
      float dv=(cosf(t.theta)*dz+sinf(t.theta)*dx)/t.b;
      float r=sqrtf(du*du+dv*dv);
      float s=1.f-r+.17f*(j-.5f)+.09f*(k-.5f);
      float flank=t.summit*(s+.52f*g*eased(s*2.8f));
      h=max(h,flank);
    }
    h=mix(-47.f,h,eased((X-184)/133.f));
  }
  h+=min(37.f,max(7.f,abs(h)*.217f))*warp(x,z,97);
  h+=1.6f*(grid(x,z,661)-.5f);
  h=mix(.39f*h,h,eased(abs(h)/25.f));
  h*=1.f-eased((abs(X)-1810)/194);
  h-=36.f*eased((abs(X)-1840)/155);
  return max(SEA,h);
}
constexpr int shift[8]={1,1+W,W,W-1,-1,-1-W,-W,1-W};
inline int ix(int n){return n&(N-1);}
void erode(vector<float>& high){
  vector<int> order(N),lower(N);
  vector<float> fall(N),flux(N),out(N);
  for(int i=0;i<N;i++)order[i]=i;
  for(int k=0;k<8;k++){
    std::sort(order.begin(),order.end(),[&](int a,int b){return high[a]>high[b];});
    for(int i=0;i<N;i++){
      int jar=i;float dir=0;
      for(int d=0;d<8;d++){
        int j=ix(i+shift[d]);
        float delta=(high[i]-high[j])*(d&1?.7071f:1.f);
        if(delta>dir){dir=delta;jar=j;}
      }
      lower[i]=jar;fall[i]=dir;flux[i]=1;
    }
    for(int i:order)if(lower[i]!=i)flux[lower[i]]+=flux[i]*.976f;
    for(int i:order){
      float worn=.138f*sqrtf(flux[i])*sqrtf(fall[i]);
      float smooth=0;
      for(int d=0;d<8;d++)smooth+=high[ix(i+shift[d])]*.125f;
      float h=high[i]-.49f*min(fall[i],worn);
      float thermal=.208f+.33f*eased((fall[i]-7.f)/9.f);
      out[i]=mix(h,smooth,thermal);
    }
    high.swap(out);
  }
}
}
int main(){
  vector<float> high(N);
  for(int y=0;y<H;y++)for(int x=0;x<W;x++)high[x+W*y]=relief((x-W/2)*STEP,y*STEP);
  erode(high);
  vector<unsigned char> encoded(N);
  for(int i=0;i<N;i++)encoded[i]=uint8_t(255.f*sqrtf(sat((high[i]-SEA)/TOP))+.5f);
  std::ofstream file("public/art/tropic.bin",std::ios::binary);
  file.write(reinterpret_cast<char*>(encoded.data()),encoded.size());
  return file.good()?0:1;
}

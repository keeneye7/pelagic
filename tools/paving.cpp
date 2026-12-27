// Pelagic · weathering plates. A long strip of physical pavement,
// repeating along the road. R cracks, G replacement asphalt, B flecks.
// Compile with C++17. Write 768 x 4096 rgb24 to stdout via tools/bake.sh.
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <random>
#include <vector>
namespace {
constexpr int W = 768, H = 4096;
constexpr float length = 64.f, width = 6.4f;
constexpr float X=W/width, Y=H/length;
std::mt19937 engine(30261318);
float randomUnit(){return static_cast<float>(engine() >> 8) / 16777216.f;}
float range(float a,float b){return a+(b-a)*randomUnit();}
float sat(float v){return std::max(0.f,std::min(1.f,v));}
float ease(float f){f=sat(f);return f*f*(3.f-2.f*f);}
float mix(float a,float b,float k){return a+k*(b-a);}
struct Sample {float seal=0, patch=0;};
std::vector<Sample> plate(W*H);
Sample& pigment(int x,int y){return plate[(y&(H-1))*W+x];}

float hash(int a,int b){
  uint32_t h=uint32_t(a)*0x04f87429bu ^ uint32_t(b)*0xa89144d5u;
  h=uint32_t(h^(h>>16))*0x94d049bbu;
  h=uint32_t(h^(h>>16))*0x977987cbu;
  return static_cast<float>((h^(h>>15))>>8) / 16777216.f;
}
float noise(float x,float y,int k){
  y*=float(k)/H;x*=float(k)*Y/(X*H);
  int i=int(std::floor(x)),j=int(std::floor(y));
  float u=ease(x-float(i)),v=ease(y-float(j));
  int b=j&(k-1),c=(j+1)&(k-1);
  return mix(mix(hash(i,b),hash(i+1,b),u),mix(hash(i,c),hash(i+1,c),u),v);
}
void stroke(float ax,float ay,float bx,float by,float radius,float shade){
  float dx=bx-ax,dy=by-ay,len=dx*dx+dy*dy;
  if(len<1e-10f)return;
  int lo=std::max(0,int((std::min(ax,bx)-radius)*X)-1);
  int hi=std::min(W-1,int((std::max(ax,bx)+radius)*X)+1);
  int low=int((std::min(ay,by)-radius)*Y)-2;
  int high=int((std::max(ay,by)+radius)*Y)+2;
  for(int y=low;y<=high;y++)for(int x=lo;x<=hi;x++){
    float u=(x+.5f)/X-ax, v=(y+.5f)/Y-ay;
    float t=sat((u*dx+v*dy)/len);
    float a=u-dx*t,b=v-dy*t;
    float k=ease(.5f+(radius-std::sqrt(a*a+b*b))*79.f);
    auto& p=pigment(x,y);
    p.seal=std::max(p.seal,k*shade);
  }
}
void breakUp(float x,float y,float heading,int n,float r,int depth){
  float a=heading;
  for(int i=0;i<n;i++){
    if(x<-.5f||x>width+.5f)break;
    float seg=range(.026f,.109f);
    a=mix(a,heading,.14f)+range(-.46f,.46f);
    float u=x+seg*std::cos(a),v=y+seg*std::sin(a);
    const float k=ease((1-float(i)/n)*3.f);
    stroke(x,y,u,v,r*(.23f+.77f*k)*range(.81f,1.17f),.84f);
    if(depth>0&&randomUnit()<.046f){
      int count=int(range(3,25));
      float twist=(randomUnit()<.5f?1.f:-1.f)*range(.5f,1.5f);
      breakUp(u,v,a+twist,count,r*.63f,depth-1);
    }
    x=u;y=v;
  }
}
void repair(){
  for(int i=0;i<14;i++){
    const float x=range(.4f,6.3f), y=range(-4,61), w=range(.23f,1.14f),
        h=range(.24f,2.46f), ang=range(-.202f,.202f),power=range(.43f,.97f);
    int lo=std::max(0,int(X*(x-w-1.))),hi=std::min(W-1,int(X*(x+w+1.)));
    for(int y1=int(Y*(y-h-.46f));y1<int(Y*(y+h+.46f));y1++)
      for(int x1=lo;x1<=hi;x1++){
        float u=x1/X-x,v=y1/Y-y;
        float d=std::max(std::abs(u+ang*v)-w,std::abs(v-ang*u)-h)
             +.14f*(noise(x1,y1,128)-.5f)+.038f*(noise(x1,y1,1024)-.5f);
        if(d>.05f)continue;
        auto& p=pigment(x1,y1);
        p.patch=mix(p.patch,power,ease(.5f-d*27.f));
        p.seal=std::max(p.seal,ease(1.f-std::abs(d)*42.f)*.683f);
      }
  }
}
}
int main(){
  repair();
  for(int i=0;i<118;i++){
    bool across=i%4==1;
    float x=across?0.f:range(.15f,width-.18f);
    float y=range(0,length),a=across?range(-.33f,.33f):range(.54f,2.5f);
    int n=int(range(8.f,across?122.f:56.f));
    float r=range(.0041f,.019f);
    breakUp(x,y,a,n,r,2);
  }
  std::vector<uint8_t> bytes(W*H*3);
  for(int j=0;j<H;j++)for(int i=0;i<W;i++){
    const auto& p=pigment(i,j);
    float veins=.32f*noise(i,j,64)+.19f*noise(i,j,256)+.37f*noise(i,j,1024)
               +.24f*noise(i,j,4096)+.174f*(randomUnit()-.5f);
    int k=3*(j*W+i);
    bytes[k]=uint8_t(sat(p.seal*(.62f+veins*.74f))*255.f);
    bytes[k+1]=uint8_t(sat(p.patch)*255.f);
    bytes[k+2]=uint8_t(sat(veins)*255.f);
  }
  return std::fwrite(bytes.data(),1,bytes.size(),stdout)==bytes.size()?0:1;
}

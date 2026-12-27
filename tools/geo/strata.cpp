// Reproject real rock surfaces and their normal maps into a tileable relief
// field. All geometry is in metres. Instances wrap at both image edges.
// Input consists of tightly packed glTF vertices, faces and texture pixels
// from tools/geo/escarpment.py. This is an offline material compiler.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <iostream>
#include <vector>
using std::vector;
using u32=std::uint32_t;
using u8=std::uint8_t;
constexpr int width=4096, height=2048, size=2048;
constexpr float line=56.f;
struct V {float x,y,z;};
struct UV {float u,v;};
struct Tex {u8 r,g,b;};
struct Corner {V p,n;UV uv;};
struct Tri {u32 a,b,c;};
V operator+(V a,V b){return {a.x+b.x,a.y+b.y,a.z+b.z};}
V operator-(V a,V b){return {a.x-b.x,a.y-b.y,a.z-b.z};}
V operator*(V a,float k){return {a.x*k,a.y*k,a.z*k};}
float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
V unit(V a){return a*(1.f/std::sqrt(std::max(.0000001f,dot(a,a))));}
V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
V linear(Tex t){return V{float(t.r),float(t.g),float(t.b)}*(1.f/255);}
float sat(float a){return std::clamp(a,0.f,1.f);}
float sq(float a){return a*a;}
float smooth(float a){return a*a*(3.f-2.f*a);}
float rand01(){
  static u32 seed=123;
  seed=1664525*seed+1013904223;
  return float(seed>>8)*(1.f/(1<<24));
}
template<class T>void read(T* p,size_t n=1){
  if(!std::cin.read(reinterpret_cast<char*>(p),sizeof(T)*n))throw std::runtime_error("Short read");
}
struct Surface {
  vector<Corner> points;
  vector<Tri> tris;
  vector<Tex> albedo,tangent,arm;
  V centre;
  float span,lift;
  Surface():albedo(size*size),tangent(size*size),arm(size*size){
    u32 n,t;read(&n);read(&t);
    if(n>2000000||t>2000000)throw std::runtime_error("Invalid mesh");
    points.resize(n);tris.resize(t);
    read(points.data(),n);read(tris.data(),t);
    read(albedo.data(),albedo.size());read(tangent.data(),tangent.size());read(arm.data(),arm.size());
    V lo{1e6f,1e6f,1e6f},hi{-1e6f,-1e6f,-1e6f};
    for(auto c:points){
      auto p=c.p;
      lo={std::min(lo.x,p.x),std::min(lo.y,p.y),std::min(lo.z,p.z)};
      hi={std::max(hi.x,p.x),std::max(hi.y,p.y),std::max(hi.z,p.z)};
    }
    centre=(lo+hi)*.5f;span=hi.x-lo.x;lift=hi.y-lo.y;
  }
};
struct Buffer {float h=-1.e6f;V color{},normal{};};
vector<Buffer> output(width*height);
int key(int x,int y){return (x&(width-1))+(y&(height-1))*width;}

void stamp(const Surface& surface,float east,float up,float metres,float level,float angle){
  float step=metres/surface.span,zoom=width*step/line;
  float si=std::sin(angle),co=std::cos(angle),slope=(rand01()-.3f)*.47f;
  float vl=std::sin(slope),vk=std::cos(slope);
  auto rotate=[&](V q){
    float y=vk*q.y-vl*q.z;
    return V{q.x*co-y*si,q.x*si+y*co,vl*q.y+vk*q.z};
  };
  vector<V> coords;
  coords.reserve(surface.points.size());
  for(auto a:surface.points){
    auto p=rotate(a.p-surface.centre);
    coords.push_back(V{east+p.x*zoom,up-p.y*zoom,p.z*step});
  }
  for(Tri tri:surface.tris){
    auto a=coords[tri.a],b=coords[tri.b],c=coords[tri.c];
    const auto A=surface.points[tri.a],B=surface.points[tri.b],C=surface.points[tri.c];
    const float dx=b.x-a.x,dy=b.y-a.y,ex=c.x-a.x,ey=c.y-a.y;
    float area=dx*ey-dy*ex;
    if(area>=-.0001f)continue;
    float inv=1.f/area;
    float du=B.uv.u-A.uv.u,dv=B.uv.v-A.uv.v,eu=C.uv.u-A.uv.u,ev=C.uv.v-A.uv.v;
    float handed=du*ev-dv*eu<0?-1.f:1.f;
    V tangent=unit(((B.p-A.p)*ev-(C.p-A.p)*dv)*handed);
    int l=int(std::floor(std::min({a.x,b.x,c.x}))),r=int(std::ceil(std::max({a.x,b.x,c.x})));
    int t=int(std::floor(std::min({a.y,b.y,c.y}))),d=int(std::ceil(std::max({a.y,b.y,c.y})));
    for(int y=t;y<d;y++)for(int x=l;x<r;x++){
      float h=x+.5f-a.x,k=y+.5f-a.y;
      float u=(h*ey-k*ex)*inv,v=(k*dx-h*dy)*inv,w=1-u-v;
      if(std::min({w,u,v})<-.000001f)continue;
      auto& pix=output[key(x,y)];
      V local=A.p*w+B.p*u+C.p*v-surface.centre;
      // Sink the unscanned margins into their neighbours so the source
      // model's cut edges do not reappear as straight horizontal seams.
      float e=std::max(std::abs(local.x)*2/surface.span,std::abs(local.y)*2/surface.lift);
      float recession=step*.81f*surface.lift*sq(sat((e-.66f)*2.94f));
      float depth=(a.z*w+b.z*u+c.z*v)*.83f+level-recession;
      if(depth<pix.h)continue;
      int tx=int((A.uv.u+u*du+v*eu)*size)&(size-1),ty=int((A.uv.v+u*dv+v*ev)*size)&(size-1);
      int p=tx+ty*size;
      V n=unit(A.n*w+B.n*u+C.n*v),s=unit(tangent-n*dot(tangent,n));
      V binormal=cross(n,s)*handed;
      V tilt=linear(surface.tangent[p])*2.f-V{1,1,1};
      V bump=unit(n*tilt.z+(s*tilt.x+binormal*tilt.y)*.87f);
      float ambient=.35f+.65f*float(surface.arm[p].r)/255;
      pix={depth,linear(surface.albedo[p])*std::sqrt(ambient),rotate(bump)};
    }
  }
}

int main(){
  Surface shore,broken,flat;
  // A ridged shelf, occasional extruded blocks, and fine laminated seams.
  for(int j=0;j<6;j++)for(int k=0;k<2;k++){
    stamp(shore,width*(.5f*k+.173f*j),height*j/6.f,38.f+rand01()*7,-3.7f+rand01(),.04f+(rand01()-.5f)*.171f);
  }
  for(int j=0;j<5;j++)for(int k=0;k<4;k++){
    stamp(broken,width*(.25f*k+.077f*j+.06f*rand01()),height*(j+.48f*rand01())/5.f,
          17.5f+rand01()*7,-.59f+rand01()*1.65f,(rand01()-.5f)*.57f);
  }
  for(int i=0;i<38;i++){
    stamp(flat,width*rand01(),height*rand01(),5.f+rand01()*8.2f,-.96f+rand01()*2.76f,(rand01()-.5f)*1.07f);
  }
  int misses=0;
  for(auto& p:output)if(p.h<-100.f){
    misses++;
    p={-2.5f,{.29f,.25f,.19f},{0.f,0.f,1.f}};
  }
  std::cerr<<"Uncovered "<<misses<<"/"<<width*height<<"\n";
  if(misses>width*height/1000)return 1;
  std::cout.write(reinterpret_cast<char*>(output.data()),sizeof(Buffer)*output.size());
  return std::cout.good()?0:1;
}

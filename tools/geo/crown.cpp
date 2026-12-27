// Pelagic. Orthographic colour and opacity bake for measured tree crowns.
// Receives three indexed surfaces with sRGB texture and occlusion samples.
// stdout is RGBA, top row first. The renderer is an offline build tool.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <iostream>
#include <vector>
#include <limits>
using std::vector;
using byte=std::uint8_t;

struct Vertex {float x,y,z,u,v,shade;};
struct Triangle {std::uint32_t a,b,c;};
struct Pixel {byte r,g,b,a;};
struct View {float x,y,z,extent,angle,slope,twig;};
struct Surface {
  vector<Vertex> v;
  vector<Triangle> t;
  vector<Pixel> tex;
};
constexpr int width=512,ss=3,side=width*ss;
template<class T>void read(T* p,size_t n){
  if(!std::cin.read(reinterpret_cast<char*>(p),sizeof(T)*n))throw std::runtime_error("Short input");
}
float sat(float x){return std::max(0.f,std::min(1.f,x));}
byte cell(float x){return byte(std::clamp(x+.5f,0.f,255.f));}
void draw(const Surface& shape,const View& view,vector<Pixel>& target,vector<float>& depth){
  const float s=std::sin(view.angle),c=std::cos(view.angle);
  const float l=std::sin(view.slope),k=std::cos(view.slope);
  const float zoom=side/view.extent;
  vector<Vertex> q;
  q.reserve(shape.v.size());
  for(const auto& v:shape.v){
    const float x=v.x-view.x,y=v.y-view.y,z=v.z-view.z;
    const float horizontal=x*c-z*s,a=x*s+z*c;
    q.push_back({side*.5f+horizontal*zoom,side*.5f-(y*k-a*l)*zoom,
                 (a*k+y*l)/view.extent,v.u,v.v,v.shade});
  }
  for(Triangle face:shape.t){
    const auto a=q[face.a],b=q[face.b],c=q[face.c];
    const int left=std::max(0,int(std::min({a.x,b.x,c.x})));
    const int right=std::min(side-1,int(std::max({a.x,b.x,c.x})));
    if(left>right)continue;
    const int top=std::max(0,int(std::min({a.y,b.y,c.y})));
    const int bottom=std::min(side-1,int(std::max({a.y,b.y,c.y})));
    if(top>bottom)continue;
    if(view.twig&&std::min({a.z,b.z,c.z})>.38f)continue;
    const float dx=b.x-a.x,dy=b.y-a.y,ex=c.x-a.x,ey=c.y-a.y;
    const float area=dx*ey-dy*ex;
    if(std::abs(area)<.00001f)continue;
    const float inv=1.f/area;
    for(int j=top;j<=bottom;j++)for(int i=left;i<=right;i++){
      const float x=i+.5f-a.x,y=j+.5f-a.y;
      const float u=(x*ey-y*ex)*inv,v=(dx*y-dy*x)*inv,w=1-u-v;
      if(std::min({w,u,v})<-.000001f)continue;
      const float z=a.z*w+b.z*u+c.z*v;
      const int p=j*side+i;
      if(z<depth[p]||(view.twig&&(z>.38f||z<-.32f)))continue;
      const int tu=int(1024*(a.u*w+b.u*u+c.u*v))&1023;
      const int tv=int(1024*(a.v*w+b.v*u+c.v*v))&1023;
      const auto color=shape.tex[tv*1024+tu];
      if(color.a<103)continue;
      float tone=w*a.shade+u*b.shade+v*c.shade;
      if(view.twig)tone=.643f+.552f*tone;
      // Keep partial coverage at thin leaf tips. Fade out the corners of
      // branch stamps, using a small scallop to break the circular border.
      float weight=1.f;
      if(view.twig){
        float ax=2.f*(i+.5f)/side-1,ay=2.f*(j+.5f)/side-1;
        float d=std::sqrt(ax*ax+ay*ay);
        float cut=.913f+.047f*std::sin(13.4f*ax+17.5f*ay);
        weight=sat((cut-d)*3.42f);
      }
      depth[p]=z;
      target[p]={cell(color.r*tone),cell(color.g*tone),cell(color.b*tone),cell(color.a*weight)};
    }
  }
}
void render(const vector<Surface>& geo,const View& view){
  vector<float> z(side*side,-std::numeric_limits<float>::max());
  vector<Pixel> image(side*side),small(width*width);
  for(const auto& part:geo)draw(part,view,image,z);
  for(int y=0;y<width;y++)for(int x=0;x<width;x++){
    float r=0,g=0,b=0,w=0;
    for(int j=0;j<ss;j++)for(int i=0;i<ss;i++){
      const auto a=image[(y*ss+j)*side+x*ss+i];
      w+=a.a;r+=a.r*a.a;g+=a.g*a.a;b+=a.b*a.a;
    }
    if(w<1)continue;
    small[y*width+x]={cell(r/w),cell(g/w),cell(b/w),cell(w/(ss*ss))};
  }
  std::cout.write(reinterpret_cast<char*>(small.data()),small.size()*sizeof(Pixel));
}
int main(){
  std::ios::sync_with_stdio(false);
  static_assert(sizeof(Pixel)==4 && sizeof(Vertex)==24 && sizeof(Triangle)==12);
  vector<Surface> geo(3);
  for(auto& g:geo){
    std::uint32_t counts[2];read(counts,2);
    if(counts[0]>4000000||counts[1]>4000000)return 1;
    g.v.resize(counts[0]);g.t.resize(counts[1]);g.tex.resize(1024*1024);
    read(g.v.data(),g.v.size());read(g.t.data(),g.t.size());read(g.tex.data(),g.tex.size());
    for(auto t:g.t)if(std::max({t.a,t.b,t.c})>=g.v.size())return 1;
  }
  View camera[3];
  read(camera,3);
  for(auto v:camera)render(geo,v);
  return std::cout.good()?0:1;
}

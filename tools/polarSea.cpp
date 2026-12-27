// Bake the looping water tile read by the ocean and surf shaders.
// R torn foam films, G entrained air, B concentrated refracted light,
// A broad eddies. Independent samples in local water coordinates.
// c++ -std=c++17 -O3 tools/polarSea.cpp -o polarSea
// Run the binary from the project root, or supply an output file.
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <fstream>
#include <vector>

namespace {
constexpr int size = 1024;
using std::sqrt;
struct V {
    float x,y;
    V operator+(V b) const { return {x+b.x,y+b.y}; }
    V operator-(V b) const { return {x-b.x,y-b.y}; }
    V operator*(float k) const { return {x*k,y*k}; }
};
float sat(float f) { return std::clamp(f,0.f,1.f); }
float ease(float v) { return v*v*(3-2*v); }
float smooth(float a,float b,float v) { return ease(sat((v-a)/(b-a))); }
float mix(float a,float b,float f) { return a+(b-a)*f; }
int wrap(int n,int p) { return (n%p+p)%p; }
uint32_t sample(int x,int y,int n,unsigned seed) {
    uint32_t v=wrap(x,n)+n*wrap(y,n)+seed;
    v^=v>>16; v*=0x7feb352du; v^=v>>15; v*=0x846ca68bu;
    return v^(v>>16);
}
float value(int x,int y,int n,unsigned seed) {
    return float(sample(x,y,n,seed)>>8)/8388608.f-1;
}
// The value and derivatives share the same toroidal lattice. A fifth
// order interpolant keeps the refractive normal continuous at cell edges.
struct Field { float value; V slope; };
float curve(float v) { return v*v*v*(v*(v*6-15)+10); }
float derivative(float v) { return 30*v*v*(1-v)*(1-v); }
Field field(V p,int n,unsigned seed) {
    p=p*float(n);
    int i=int(std::floor(p.x)),j=int(std::floor(p.y));
    float x=p.x-i,y=p.y-j;
    float a=value(i,j,n,seed), b=value(i+1,j,n,seed);
    float c=value(i,j+1,n,seed), d=value(i+1,j+1,n,seed);
    float u=curve(x),v=curve(y);
    float bottom=mix(a,b,u),top=mix(c,d,u);
    return {mix(bottom,top,v),{mix(b-a,d-c,v)*derivative(x),(top-bottom)*derivative(y)}};
}
float clouds(V p,int n,unsigned seed) {
    return .55f*field(p,n,seed).value+.28f*field(p,2*n,seed+17).value+
           .14f*field(p,4*n,seed+46).value+.07f*field(p,8*n,seed+81).value;
}
// Follow a passive tracer backwards in a divergence-free curl field. Each
// scale shears the film into thinner branches instead of painting spots.
V eddy(V p,int n,unsigned seed,float dt) {
    V g=field(p,n,seed).slope;
    return p+V{-g.y,g.x}*(dt/n);
}
V transport(V p) {
    p=eddy(p,76,421,.038f);
    p=eddy(p,41,741,.057f);
    p=eddy(p,25,381,.068f);
    p=eddy(p,14,162,.091f);
    p=eddy(p,9,782,.145f);
    p=eddy(p,6,951,.216f);
    return p;
}
// Weighted distances give large and small adjacent bubbles. Their
// drainage borders survive downsampling better than hard line tests.
float bubble(V p,int n,int seed,float thickness) {
    p=p*float(n);
    int i=int(std::floor(p.x)),j=int(std::floor(p.y));
    float first=8.f,next=8.f;
    for(int y=j-1;y<=j+1;y++)for(int x=i-1;x<=i+1;x++){
        uint32_t u=sample(x,y,n,seed);
        float a=p.x-x-.06f-.88f*(u&1023)/1024.f;
        float b=p.y-y-.06f-.88f*((u>>10)&1023)/1024.f;
        float d=sqrt(a*a+b*b)-.39f*float(u>>20)/4096.f;
        if(d<first){next=first;first=d;}
        else next=std::min(d,next);
    }
    float delta=(next-first)/thickness;
    return 1.f/(1.f+delta*delta);
}
// Integer transforms preserve the tile and keep the grid directions of
// the different swells from lining up. Rotate the gradients back to world.
V swell(V p,int u,int v,int n,int seed){
    V g=field({u*p.x+v*p.y,-v*p.x+u*p.y},n,seed).slope;
    return V{u*g.x-v*g.y,v*g.x+u*g.y}*(1.f/sqrt(float(u*u+v*v)));
}
std::vector<float> caustic(size*size);
int pixel(int i,int j) { return (i&(size-1))+(j&(size-1))*size; }
void focus(){
    // Trace parallel rays through a choppy periodic interface. The incident
    // ray is vertical. Project each transmitted ray to a shallow plane and
    // accumulate its energy bilinearly, including across all four edges.
    constexpr int sub=4;
    constexpr float eta=1.f/1.333f;
    for(int y=0;y<size*sub;y++)for(int x=0;x<size*sub;x++){
        V p{(x+.5f)/(size*sub),(y+.5f)/(size*sub)};
        V g=swell(p,2,1,2,249)*.154f+swell(p,3,-2,3,741)*.122f+
            swell(p,4,3,5,17389)*.079f+swell(p,2,7,6,969)*.044f+
            swell(p,2,-1,33,11719)*.018f;
        float c=1.f/sqrt(1+g.x*g.x+g.y*g.y);
        float k=(sqrt(1-eta*eta*(1-c*c))-eta*c)*c;
        V floor=(p-g*(.146f*k/(eta+k)))*size;
        floor=floor-V{.5f,.5f};
        int i=int(std::floor(floor.x)),j=int(std::floor(floor.y));
        float a=floor.x-i,b=floor.y-j;
        caustic[pixel(i,j)]+=(1-a)*(1-b);
        caustic[pixel(i+1,j)]+=a*(1-b);
        caustic[pixel(i,j+1)]+=(1-a)*b;
        caustic[pixel(i+1,j+1)]+=a*b;
    }
    for(auto& x:caustic)x=1-std::exp(-x*(.31f/(sub*sub)));
}
uint8_t pack(float x) { return uint8_t(255*sat(x)+.5f); }
}
int main(int argc,char** argv) {
    if(argc>2)return 2;
    focus();
    std::vector<uint8_t> data(size*size*4);
    for(int y=0;y<size;y++)for(int x=0;x<size;x++){
        V p{(x+.5f)/size,(y+.5f)/size},u=transport(p);
        float billow=clouds(u,8,383),silt=clouds(p,47,1553);
        float coarse=clouds(u,5,241);
        float tide=clouds(u,20,517)+.46f*silt;
        float grit=value(x,y,size,911);
        float mass=.49f+.38f*billow+.337f*tide+.168f*silt+.049f*grit;
        float thickness=.045f+.19f*smooth(.18f,.86f,mass);
        float film=bubble(u,17,529,thickness);
        float pearls=bubble(u,41,951,thickness*.73f);
        float salt=bubble(p,141,731,thickness*.61f);
        float wall=.86f*film+.357f*pearls+.244f*salt+.57f*(mass-.33f)+.101f*grit;
        int i=pixel(x,y);
        data[4*i+0]=pack(wall);
        data[4*i+1]=pack(mass);
        data[4*i+2]=pack(caustic[i]);
        data[4*i+3]=pack(.5f+.503f*coarse+.226f*billow+.084f*tide);
    }
    std::ofstream out(argc==2?argv[1]:"public/art/polarSea.bin",std::ios::binary);
    out.write(reinterpret_cast<const char*>(data.data()),data.size());
    out.close();
    return out.good()?0:1;
}

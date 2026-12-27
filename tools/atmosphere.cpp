// Offline participating medium. Each texel stores density, light from two
// sun elevations, and diffuse sky visibility. No runtime native dependency.
// c++ -std=c++17 -O3 tools/atmosphere.cpp -o /tmp/air && /tmp/air
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <fstream>
#include <thread>
#include <vector>

namespace {
constexpr int N = 128;
constexpr int size = N*N*N;
using byte = unsigned char;
float field[size];
byte result[size*4];
float mix(float a, float b, float t) { return a+(b-a)*t; }
float clamp(float a) { return std::clamp(a,0.f,1.f); }
float ease(float a) { a=clamp(a); return a*a*(3-2*a); }
float random3(int x,int y,int z,int f) {
    uint32_t h = (x%f)*73856093u ^ (y%f)*19349663u ^ (z%f)*83492791u;
    h=(h^(h>>16))*0x7feb352du;
    h=(h^(h>>15))*0x846ca68bu;
    return ((h^(h>>16))>>8)/16777216.f;
}
float noise(float u,float v,float w, int f) {
    u*=f; v*=f; w*=f;
    int x=u,y=v,z=w;
    auto sample=[&](int a,int b){
        return mix(random3(x,a,b,f),random3(x+1,a,b,f),ease(u-x));
    };
    return mix(mix(sample(y,z),sample(y+1,z),ease(v-y)),
               mix(sample(y,z+1),sample(y+1,z+1),ease(v-y)),ease(w-z));
}
int index(int x,int y,int z) { return (x&127)+N*(y+N*(z&127)); }
float density(float x,float y,float z) {
    float a=noise(x,y,z,5),b=noise(x,y,z,11),c=noise(x,y,z,19);
    float d=noise(x,y,z,39), e=noise(x,y,z,80);
    float height=std::abs(y-.39f);
    float k = .62f*a+.20f*b+.10f*c+.055f*d+.025f*e;
    k += .035f*(1-std::abs(2*d-1));
    k -= .25f*ease((height-.08f)/.46f);
    k += .10f*(1-ease((y-.20f)/.20f));
    return ease((k-.535f)*8)*ease((y-.105f)*15)*ease((.97f-y)*8);
}
float light(int x,int y,int z,float dx,float dy,float dz) {
    float depth=0;
    for(float t=1;t<100 && depth<34;){
        float dt=1.f+t*.083f;
        int h=int(y+dy*t+.5f);
        if(h<0||h>=N) break;
        depth+=dt*field[index(int(x+dx*t+128.5f),h,int(z+dz*t+128.5f))];
        t+=dt;
    }
    return std::exp(-.165f*depth);
}
template<class Fn> void parallel(Fn fn){
    std::vector<std::thread> threads;
    unsigned count=std::max(1u,std::thread::hardware_concurrency()*3/4);
    for(unsigned i=0;i<count;i++) threads.emplace_back([=]{
        for(int z=i;z<N;z+=count) for(int y=0;y<N;y++) for(int x=0;x<N;x++) fn(x,y,z);
    });
    for(auto &t:threads)t.join();
}
}
int main(){
    parallel([](int x,int y,int z){
        field[index(x,y,z)]=density((x+.5f)/N,(y+.5f)/N,(z+.5f)/N);
    });
    parallel([](int x,int y,int z){
        int i=index(x,y,z);
        auto dst=result+4*i;
        dst[0]=byte(255*field[i]+.5f);
        if(!dst[0]){dst[1]=dst[2]=dst[3]=255;return;}
        dst[1]=byte(255*light(x,y,z,.415f,.21f,-.885f));
        dst[2]=byte(255*light(x,y,z,.37f,.49f,-.79f));
        dst[3]=byte(51*(light(x,y,z,0,1,0)+light(x,y,z,.77f,.638f,0)+
            light(x,y,z,-.77f,.638f,0)+light(x,y,z,0,.638f,.77f)+light(x,y,z,0,.638f,-.77f)));
    });
    std::ofstream out("public/art/air.bin",std::ios::binary);
    out.write(reinterpret_cast<const char*>(result),sizeof(result));
    return out.good()?0:1;
}

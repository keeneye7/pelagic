// Offline cumulus model, packed into a single 8 MiB RGBA8 3D texture.
// R is a signed distance estimate (negative = inside), G and B are sunlight
// transmission at sunset and noon, A is visibility integrated over a sky dome.
// c++ -std=c++17 -O3 tools/atmosphere.cpp -o /tmp/air && /tmp/air
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <fstream>
#include <thread>
#include <string>
#include <vector>
#include <array>

namespace {
constexpr int N=128, volume=N*N*N;
constexpr float pi=3.14159265358979323846f;
using byte=unsigned char;
float field[volume], mass[volume];
byte result[volume*4];
float mix(float a,float b,float x) { return a+(b-a)*x; }
float sat(float x) { return std::clamp(x,0.f,1.f); }
float smooth(float x){x=sat(x);return x*x*(3.f-2.f*x);}
float wrap(float x){return x-std::floor(x+.5f);}
int index(int x,int y,int z) {return (x&127)+N*(y+N*(z&127));}
float smin(float a,float b,float k){
    float h=sat(.5f+.5f*(b-a)/k);
    return mix(b,a,h)-k*h*(1.f-h);
}
unsigned state=0x43f2d211;
float rnd(){
    state^=state<<13u;state^=state>>17u;state^=state<<5u;
    return (state&0xffffff)/16777216.f;
}
float random3(int x,int y,int z,int n){
    uint32_t h=uint32_t((x%n+n)%n)*73856093u^uint32_t((y%n+n)%n)*19349663u^uint32_t((z%n+n)%n)*83492791u;
    h=(h^(h>>16))*0x7feb352du;h=(h^(h>>15))*0x846ca68bu;
    return ((h^(h>>16))>>8)/16777216.f;
}
float noise(float u,float v,float w,int f){
    u*=f;v*=f;w*=f;
    int x=int(floor(u)),y=int(floor(v)),z=int(floor(w));
    auto row=[&](int j,int k){
        return mix(random3(x,j,k,f),random3(x+1,j,k,f),smooth(u-x));
    };
    return mix(mix(row(y,z),row(y+1,z),smooth(v-y)),
        mix(row(y,z+1),row(y+1,z+1),smooth(v-y)),smooth(w-z));
}
template<class F>void parallel(F fn){
    unsigned n=std::clamp(std::thread::hardware_concurrency()/2,1u,12u);
    std::vector<std::thread> pool;
    for(unsigned i=0;i<n;i++)pool.emplace_back([=]{
        for(int z=i;z<N;z+=n)for(int y=0;y<N;y++)for(int x=0;x<N;x++)fn(x,y,z);
    });
    for(auto& t:pool)t.join();
}

// Anisotropic signed-distance splat. The distance bound is conservative
// outside the ellipsoid so a ray can leap over the clear parts of the sky.
void puff(float cx,float cy,float cz,float rx,float ry,float rz,float seam){
    const float d=std::min({rx,ry,rz}),r=1.f+.079f/d;
    int loX=int(floor((cx-rx*r)*N)),hiX=int(ceil((cx+rx*r)*N));
    int loY=std::max(0,int(floor((cy-ry*r)*N))),hiY=std::min(N,int(ceil((cy+ry*r)*N)));
    int loZ=int(floor((cz-rz*r)*N)),hiZ=int(ceil((cz+rz*r)*N));
    for(int z=loZ;z<hiZ;z++){
        float a=((z+.5f)/N-cz)/rz;
        for(int y=loY;y<hiY;y++){
            float b=((y+.5f)/N-cy)/ry;
            for(int x=loX;x<hiX;x++){
                float c=((x+.5f)/N-cx)/rx;
                float s=d*(std::sqrt(a*a+b*b+c*c)-1.f);
                auto& v=field[index(x,y,z)];
                v=smin(v,s,seam);
            }
        }
    }
}
// Columns of buoyant air rise in tiers. Each tier has a cauliflower rim,
// with lobes whose radius decreases towards the cloud top.
void tower(float x,float z,float top,float width,float seed){
    const float foot=.105f;
    int levels=std::max(2,int(std::ceil((top-foot)/(width*1.06f))));
    float shear=.047f*(rnd()-.53f);
    for(int j=0;j<levels;j++){
        float f=j/float(levels-1);
        float cx=x+shear*f+.19f*width*std::sin(seed+f*4.23f);
        float cz=z+.21f*width*std::cos(seed+f*6.2f);
        float r=width*(1.f-.34f*f)*(.88f+.23f*rnd());
        float y=mix(foot,top-.63f*width,f);
        puff(cx,y,cz,r,r*1.36f,r*.79f,r*.42f);
        for(int i=0;i<9;i++){
            float theta=i*2.399963f+seed+j*1.1f;
            float a=.45f+.49f*rnd(),br=r*(.42f+.37f*rnd());
            float bx=cx+cos(theta)*a*r,bz=cz+sin(theta)*a*r*.78f;
            float by=y+(rnd()-.43f)*r*1.29f;
            puff(bx,by,bz,br,br*1.15f,br*.72f,br*.51f);
            for(int k=0;k<3;k++){
                float a=theta+(rnd()-.5f)*3.5f,s=br*(.38f+.23f*rnd());
                puff(bx+cos(a)*br*.86f,by+(rnd()-.15f)*br,
                    bz+sin(a)*br*.67f,s,s*.98f,s*.78f,s*.53f);
            }
        }
    }
}
void form(){
    std::fill(field,field+volume,.073f);
    // Leave a winding channel around the alpine updraft.
    tower(.292f,.908f,.702f,.064f,2.4f);
    tower(.743f,.844f,.47f,.084f,5.6f);
    tower(.706f,.629f,.714f,.078f,3.27f);
    tower(.284f,.579f,.512f,.081f,1.62f);
    tower(.71f,.375f,.38f,.083f,4.45f);
    tower(.325f,.347f,.572f,.064f,1.27f);
    tower(.788f,.146f,.536f,.104f,3.8f);
    tower(.361f,.118f,.433f,.062f,3.8f);
    for(int i=0;i<20;i++){
        float x=wrap(.415f*(rnd()-.5f));
        float z=rnd(),h=.29f+.48f*rnd(),r=.046f+.078f*rnd(),seed=7.f*rnd();
        tower(x,z,h,r,seed);
    }
    for(int i=0;i<84;i++){
        float x=.5f+((i&1)?1.f:-1.f)*(.082f+rnd()*.255f);
        float z=rnd(),h=.155f+.132f*rnd(),r=.024f+.035f*rnd();
        puff(x,h,z,r,r*.83f,r*.76f,r*.71f);
    }
    // Continuous stratus sheet with a broken sunlit top.
    for(int i=0;i<179;i++){
        float x=rnd(),z=rnd();
        float amp=smooth((std::abs(x-.5f)-.03f)*8);
        float r=.028f+.071f*rnd(),h=(.081f+.083f*rnd())*(.78f+.27f*amp);
        puff(x,h,z,r*1.38f,r*.78f,r*.9f,r*.64f);
    }
    parallel([](int x,int y,int z){
        const int i=index(x,y,z);
        float u=(x+.5f)/N,v=(y+.5f)/N,w=(z+.5f)/N;
        float low=noise(u,v,w,7), mid=noise(u,v,w,17), small=noise(u,v,w,38);
        float base=.063f+.048f*low+.012f*std::cos(4*pi*w);
        float sdf=smin(field[i],v-base,.024f);
        // Small deformations soften the joins between successively rising
        // puffs without replacing the cauliflower fields with uniform fog.
        sdf+=.018f*(mid-.51f)+.013f*(small-.42f)+.007f*(noise(u,v,w,70)-.5f);
        sdf=std::max({sdf,.018f-v,v-.977f});
        field[i]=sdf;
        mass[i]=smooth(.31f-sdf*80.f);
    });
}
float sample(float x,float y,float z){
    int i=int(std::floor(x)),j=int(std::floor(y)),k=int(std::floor(z));
    auto row=[&](int a,int b){return mix(mass[index(i,a,b)],mass[index(i+1,a,b)],x-i);};
    return mix(mix(row(j,k),row(j+1,k),y-j),
               mix(row(j,k+1),row(j+1,k+1),y-j),z-k);
}
float transmit(int x,int y,int z,float dx,float dy,float dz,float attenuation){
    float optical=0.f;
    for(float t=.53f;t<126 && optical<9.f;){
        const float dT=.81f+.051f*t;
        const float yy=y+t*dy;
        if(yy<0.f||yy>=N-1)break;
        optical+=dT*attenuation*sample(x+t*dx,yy,z+t*dz);
        t+=dT;
    }
    return std::exp(-optical);
}
float sunlight(int x,int y,int z,float dx,float dy,float dz){
    float value=transmit(x,y,z,dx,dy,dz,.244f);
    float penumbra=transmit(x,y,z,dx-.034f,dy+.062f,dz,.161f);
    float ambient=transmit(x,y,z,dx+.055f,dy+.036f,dz,.084f);
    return .66f*value+.23f*penumbra+.11f*ambient;
}
void illuminate(){
    parallel([](int x,int y,int z){
        const int i=index(x,y,z);
        auto p=result+4*i;
        auto pack=[](float a){return byte(255.f*sat(a)+.5f);};
        p[0]=pack(.5f+5.f*field[i]);

        p[1]=pack(sunlight(x,y,z,.094f,.181f,-.976f));
        if(field[i]>.047f){p[2]=p[3]=255;return;}
        p[2]=pack(sunlight(x,y,z,.196f,.96f,-.195f));
        float sky=0.f;
        for(int j=0;j<8;j++){
            float t=j*2.399963f;
            float h=.17f+.79f*((j%3)+.51f)/3.f;
            float r=std::sqrt(1.f-h*h);
            sky+=transmit(x,y,z,r*std::cos(t),h,r*std::sin(t),.154f);
        }
        p[3]=pack(sky*.125f);
    });
}
}
int main(int argc,char** argv){
    // Optional output path and shape seed allow a separate validation field.
    if(argc>3)return 2;
    if(argc==3)state=static_cast<unsigned>(std::stoul(argv[2],nullptr,0));
    form();illuminate();
    std::ofstream out(argc>1?argv[1]:"public/art/air.bin",std::ios::binary);
    out.write(reinterpret_cast<const char*>(result),sizeof(result));
    return out.good()?0:1;
}

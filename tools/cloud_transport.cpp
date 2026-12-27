// CPU reference for the indirect (order 2..12) solar source in air.bin.
// Unit distance is one voxel. This traces a finite-order model of the
// authored volume, not a full atmosphere or a spectral droplet simulation.
// Build and data generation are driven by train_cloud.py.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <fstream>
#include <iostream>
#include <string>
#include <thread>
#include <vector>

namespace {
constexpr int N=128, size=N*N*N;
constexpr float tau=6.28318530718f;
constexpr float sigma=.244f, albedo=.987f, g=.66f;
constexpr int order=12;
struct P {
    float x,y,z;
    P operator+(P b)const{return {x+b.x,y+b.y,z+b.z};}
    P operator*(float k)const{return {x*k,y*k,z*k};}
    float dot(P b)const{return x*b.x+y*b.y+z*b.z;}
    P cross(P b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
    P unit()const{return *this*(1.f/std::sqrt(dot(*this)));}
};
const P sun=P{.094f,.181f,-.976f}.unit();
struct Rng{
    uint32_t x;
    float draw(){
        x^=x<<13;x^=x>>17;x^=x<<5;
        return (float(x>>9)+.5f)/8388608.f;
    }
};
float mix(float a,float b,float u){return a+(b-a)*u;}
float square(float x){return x*x;}
float sat(float x){return std::clamp(x,0.f,1.f);}
float smooth(float x){x=sat(x);return x*x*(3.f-2.f*x);}
int slot(int x,int y,int z){return (x&127)+N*(y+N*(z&127));}

// Periodic across x and z, vacuum outside the top and bottom of the tile.
using Field=std::array<float,size>;
Field sdf,exposure,sky,density,straight,noon;
float read(const Field& f,P p){
    int x=int(std::floor(p.x)),y=int(std::floor(p.y)),z=int(std::floor(p.z));
    auto row=[&](int a,int b){return mix(f[slot(x,a,b)],f[slot(x+1,a,b)],p.x-x);};
    return mix(mix(row(y,z),row(y+1,z),p.y-y),
               mix(row(y,z+1),row(y+1,z+1),p.y-y),p.z-z);
}

template<class Fn>void parallel(int end,Fn fn){
    unsigned workers=std::clamp(std::thread::hardware_concurrency()/2,1u,10u);
    std::vector<std::thread> pool;
    for(unsigned i=0;i<workers;i++)pool.emplace_back([=](){
        for(int j=int(i);j<end;j+=workers)fn(j);
    });
    for(auto& w:pool)w.join();
}

bool load(const char* file){
    std::ifstream input(file,std::ios::binary);
    std::vector<unsigned char> data(size*4);
    input.read(reinterpret_cast<char*>(data.data()),std::streamsize(data.size()));
    if(!input||input.peek()!=std::char_traits<char>::eof())return false;
    for(int i=0;i<size;i++){
        sdf[i]=(data[i*4]/255.f-.5f)*.2f;
        exposure[i]=data[i*4+1]/255.f;
        sky[i]=data[i*4+3]/255.f;
        noon[i]=data[i*4+2]/255.f;
        density[i]=smooth(.31f-80.f*sdf[i]);
    }
    // A separate direct-beam integration for next-event estimation. The
    // inference feature G is the much broader penumbra in the shipped atlas.
    parallel(N,[](int z){
        for(int y=0;y<N;y++)for(int x=0;x<N;x++){
            P p{float(x),float(y),float(z)};
            float depth=0;
            for(float t=.34f;t<256.f&&depth<11.f;t+=.68f){
                P q=p+sun*t;
                if(q.y>=127)break;
                depth+=.68f*sigma*read(density,q);
            }
            straight[slot(x,y,z)]=std::exp(-depth);
        }
    });
    return true;
}

// A unit direction on the cone centred on axis. Henyey-Greenstein sampling
// cancels the phase function on each continuation. Direct sunlight at the
// new vertex still needs a phase weight (normalised to an isotropic phase).
P cone(P axis,float mu,float phi){
    P a=std::abs(axis.y)>.91f?P{1,0,0}:P{0,1,0};
    P u=axis.cross(a).unit(),v=axis.cross(u);
    float radius=std::sqrt(std::max(0.f,1.f-mu*mu));
    return axis*mu+u*(radius*std::cos(phi))+v*(radius*std::sin(phi));
}
float phase(float mu){
    float a=1.f+g*g-2.f*g*mu;
    return (1.f-g*g)/(a*std::sqrt(a));
}
bool collision(P& p,P d,Rng& rng){
    // Delta tracking with a unit density majorant. Limit free flights to
    // two horizontal tiles to keep near-horizontal escape paths bounded.
    float t=0;
    for(;;){
        float step=-std::log(rng.draw())/sigma;
        t+=step;
        p=p+d*step;
        if(p.y<0||p.y>=127||t>=256)return false;
        if(rng.draw()<read(density,p))return true;
    }
}
float trace(P p,P view,Rng& rng){
    float total=0,weight=albedo;
    for(int k=2;k<=order;k++){
        float a=(1-g*g)/(1-g+2*g*rng.draw());
        float mu=std::clamp((1+g*g-a*a)/(2*g),-1.f,1.f);
        view=cone(view,mu,tau*rng.draw());
        if(!collision(p,view,rng))break;
        weight*=albedo;
        total+=weight*read(straight,p)*phase(view.dot(sun));
    }
    return total;
}

using Row=std::array<float,12>;
Row generate(int index,int paths,uint32_t seed){
    // One deterministic stream per row makes the output independent of
    // thread scheduling. Concentrate effort at the visible SDF boundary.
    Rng rng{(seed+0x9e3779b9u*uint32_t(index+1))|1u};
    for(int k=0;k<5;k++)rng.draw();
    P p;
    float edge;
    const bool surface=rng.draw()<.72f;
    do{
        p={128*rng.draw(),1.f+110.f*rng.draw(),128*rng.draw()};
        edge=read(sdf,p);
    }while(edge< (surface?-.011f:-.052f)||edge>(surface?.008f:.014f));
    const float angle=rng.draw();
    const float mu=1-2*square(1-angle);
    // Average over azimuth because the low-cost runtime estimator only
    // observes the angle to the sun. Two half batches expose Monte Carlo
    // noise independently from the variation of the model's residuals.
    auto estimate=[&](){
        double sum=0;
        const float offset=rng.draw();
        for(int k=0;k<paths;k++){
            const float phi=tau*(k+offset)/paths;
            sum+=trace(p,cone(sun,mu,phi),rng);
        }
        return float(sum/paths);
    };
    const float gSoft=read(exposure,p),visibility=read(sky,p);
    const float first=estimate(),second=estimate();
    // A second sample five mean free paths up-sun reveals nearby light in
    // a shadow. The noon channel is an independent vertical opacity probe.
    const P f=p+sun*20.f;
    return {gSoft,visibility,edge,mu,first,second,p.y,read(noon,p),
            read(exposure,f),read(sky,f),read(sdf,f),read(noon,f)};
}
} // namespace

int main(int argc,char** argv){
    if(argc!=6){
        std::cerr<<"Usage: cloud_transport VOLUME OUTPUT ROWS PATHS_PER_HALF SEED\n";
        return 2;
    }
    const int rows=std::stoi(argv[3]),paths=std::stoi(argv[4]);
    const auto seed=uint32_t(std::stoul(argv[5]));
    if(rows<1||paths<1||!load(argv[1]))return 1;
    std::vector<Row> dataset(rows);
    parallel(rows,[&](int i){dataset[i]=generate(i,paths,seed);});
    std::ofstream out(argv[2],std::ios::binary);
    out.write(reinterpret_cast<const char*>(dataset.data()),std::streamsize(rows*sizeof(Row)));
    return out.good()?0:1;
}

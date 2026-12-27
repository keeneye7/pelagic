// Local ocean spectrum. Inverse transforms of a directional power spectrum
// give continuous, tileable wave slopes (RG) and a coloured turbulence field
// (B). A distorted cellular distance at three scales supplies bubble walls (A).
// Build with tools/bake.sh. No math or image library is required.
#include <algorithm>
#include <cmath>
#include <complex>
#include <cstdint>
#include <fstream>
#include <vector>
namespace {
using C=std::complex<float>;
constexpr int N=1024, L=N*N;
constexpr float tau=6.283185307179586f;
using std::min;
using std::max;
float norm(float x){return std::clamp(x,0.f,1.f);}
unsigned seed=72767320;
float rnd(){seed^=seed<<13;seed^=seed>>17;seed^=seed<<5;return (seed&0xffff)/65536.f;}
std::vector<C> grid(L),wave(L);
uint8_t dst[L*4];
void fft(C* a){
    for(int i=1,j=0;i<N;++i){
        int k=N>>1;
        for(;j&k;k>>=1)j^=k;
        j^=k;
        if(i<j)std::swap(a[i],a[j]);
    }
    for(int len=2;len<=N;len<<=1){
        C root=std::polar(1.f,tau/len);
        for(int i=0;i<N;i+=len){
            C w=1;
            for(int j=0;j<len/2;j++){
                C u=a[i+j],v=a[i+j+len/2]*w;
                a[i+j]=u+v;a[i+j+len/2]=u-v;
                w*=root;
            }
        }
    }
}
void inverse(){
    for(int pass=0;pass<2;pass++){
        for(int y=0;y<N;y++)fft(&grid[y*N]);
        for(int y=0;y<N;y++)for(int x=y+1;x<N;x++)std::swap(grid[y*N+x],grid[x*N+y]);
    }
}
uint32_t hash(uint32_t a){
    a^=a>>16;a*=0x7feb352d;a^=a>>15;a*=0x846ca68b;a^=a>>16;return a;
}
float cells(float x,float y,int n){
    x+=2;y+=2;x*=n;y*=n;
    int i=int(x),j=int(y);
    float closest=4,second=5;
    for(int dy=-1;dy<=1;dy++)for(int dx=-1;dx<=1;dx++){
        uint32_t h=hash(((i+dx)%n)+n*((j+dy)%n)+4121);
        float a=x-(i+dx)-((h>>16)/65535.f);
        float b=y-(j+dy)-((h&65535)/65535.f);
        float d=a*a+b*b;
        if(d<closest){second=closest;closest=d;}
        else second=min(second,d);
    }
    return expf(-5.1f*(sqrtf(second)-sqrtf(closest)));
}
}
int main(){
    for(auto& a:wave)a=std::polar(sqrtf(-2*logf(max(.0001f,rnd()))),rnd()*tau);
    for(int channel=0;channel<3;channel++){
        for(int y=0;y<N;y++)for(int x=0;x<N;x++){
            float u=x>N/2?x-N:x,v=y>N/2?y-N:y;
            float k=sqrtf(u*u+v*v);
            int q=y*N+x;
            if(!k){grid[q]=0;continue;}
            float spectral=expf(-27.f/(k*k)-k*k*.000018f)/(k*k);
            float dot=(u*.81f+v*.5864f)/k;
            C height=wave[q]*(.25f+.75f*std::abs(dot))*spectral;
            if(channel<2)grid[q]=C(0,channel?u:v)*height;
            else grid[q]=std::polar(powf(k,-1.32f)*expf(-65/(k*k)),tau*rnd())*sqrtf(-2*logf(max(.0001f,rnd())));
        }
        inverse();
        double sum=0;
        for(C c:grid)sum+=c.real()*c.real();
        float scaling=(channel<2?.16f:.168f)/sqrt(sum/L);
        for(int i=0;i<L;i++)dst[i*4+channel]=uint8_t(255*norm(.5f+grid[i].real()*scaling)+.5f);
    }
    for(int j=0;j<N;j++)for(int i=0;i<N;i++){
        int k=(j*N+i)*4;
        float x=i/float(N)+.008f*(dst[k+2]/255.f-.5f);
        float y=j/float(N)+.01f*dst[4*((i*N+j+33)%L)+2]/255.f;
        float walls=cells(x,y,44)*.53f+cells(x,y,101)*.31f+cells(x,y,177)*.16f;
        dst[k+3]=uint8_t(255*norm(walls*1.35f));
    }
    std::ofstream out("public/art/swell.bin",std::ios::binary);
    out.write(reinterpret_cast<char*>(dst),sizeof(dst));
    return out.good()?0:1;
}

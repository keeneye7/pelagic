// Original procedural snow. No downloaded sources or example images.
// Build from the repository root on a C++17 host with FFmpeg.
// c++ -std=c++17 -O3 tools/snowV1.cpp -o /tmp/pelagic-snow
// /tmp/pelagic-snow | ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1024x1024 -i - -frames:v 1 -pix_fmt yuvj444p -q:v 2 public/art/snowV1.jpg
// /tmp/pelagic-snow plume | ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 256x256 -i - -frames:v 1 -pix_fmt yuvj444p -q:v 1 public/art/snowV1Plume.jpg
// /tmp/pelagic-snow piste | ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1536x2048 -i - -frames:v 1 -pix_fmt yuvj444p -q:v 2 public/art/snowV1Piste.jpg
#include <algorithm>
#include <cstring>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstdio>
using namespace std;

namespace {
using U=uint32_t;
float hash(U x,U y,U seed){
    U a=seed*747796405u+x*316281829u+y*1442695041u;
    a=(a^(a>>16))*2246822519u;
    a=(a^(a>>13))*3266489917u;
    return float((a^(a>>16))&0xffffffu)/8388608.f-1.f;
}
float sat(float x){return clamp(x,0.f,1.f);}
float blend(float x){return x*x*(3.f-2.f*x);}
float mix(float a,float b,float t){return a+(b-a)*t;}
float noise(float u,float v,int w,int h,int seed){
    float x=(u-floorf(u))*w,y=(v-floorf(v))*h;
    int i=int(x),j=int(y);
    float a=blend(x-i),b=blend(y-j);
    auto f=[&](int k,int l){return hash(k%w,l%h,seed);};
    return mix(mix(f(i,j),f(i+1,j),a),mix(f(i,j+1),f(i+1,j+1),a),b);
}
unsigned char pack(float x){return (unsigned char)floorf(255*sat(x)+.5f);}
void rgb(float a,float b,float c){
    unsigned char bytes[]={pack(a),pack(b),pack(c)};
    fwrite(bytes,1,3,stdout);
}

// Lengths in metres. Low winds deposit overlapping crescents on sheltered
// slopes and leave facets with a sharp lip on the exposed windward face.
// The same field is sampled at two physical scales on the mountain.
constexpr int N=1024;
constexpr float step=.01f;
float bed[N*N];
float level(int x,int y){return bed[((y+N)%N)*N+(x+N)%N];}

float crust(float u,float v){
    float shear=.044f*noise(u,v,4,3,21)+.015f*noise(u,v,8,9,26)+.0047f*noise(u,v,22,25,25);
    float u1=u+shear,v1=v+.022f*noise(u,v,5,4,22);
    float drift=noise(u1,v1,6,4,28);
    float dune=noise(u1+.037f*drift,v1,14,6,41);
    float bedform=.6f*drift+.4f*dune;
    float exposed=blend(sat(.35f+.72f*noise(u,v,3,4,87)+.24f*dune));
    float ripple=noise(u1+.004f*dune,v1,43,13,34);
    float crest=blend(sat((ripple-.12f)*1.91f));
    float crust=noise(u1,v1,94,38,35);
    float flake=noise(u,v,186,147,36);
    float grain=noise(u,v,470,440,37);
    float ice=.0066f*crest+.0047f*crust+.0027f*flake;
    float powder=.0032f*noise(u,v,39,28,57)+.002f*noise(u,v,93,70,19)+.00163f*flake;
    return .036f*bedform+.009f*ripple+mix(powder,ice,exposed)+grain*.00103f;
}
void surface(){
    for(int j=0;j<N;j++)for(int i=0;i<N;i++)bed[j*N+i]=crust((i+.5f)/N,(j+.5f)/N);
    for(int y=0;y<N;y++)for(int x=0;x<N;x++){
        float dx=(level(x+1,y)-level(x-1,y))/(2*step);
        float dy=(level(x,y+1)-level(x,y-1))/(2*step);
        // A linear height channel keeps the projected ridges stable under
        // mip filtering. The first two channels encode the slope.
        rgb(.5f-dx*1.34f,.5f-dy*1.34f,.5f+level(x,y)*12.f);
    }
}

// Three correlated but distinct wrinkled density fields. The fragment
// shader uses the plume age to drift between them, never screen position.
float fog(float u,float v,int seed){
    float x=u+.061f*noise(u,v,5,4,seed)+.027f*noise(u,v,10,9,seed+1);
    float y=v+.047f*noise(u,v,5,5,seed+2)+.017f*noise(u,v,14,12,seed+3);
    float n=.37f*noise(x,y,6,7,seed+4)+.26f*noise(x,y,12,14,seed+5);
    for(int i=0;i<3;i++){
        int k=21<<i;
        float grain=noise(x,y,k,k+7,seed+6+i);
        n+=(.16f/(i+1))*(1.f-2.8f*abs(grain));
    }
    return .5f+.964f*n;
}
void mist(){
    for(int j=0;j<256;j++)for(int i=0;i<256;i++){
        float u=(i+.5f)/256,v=(j+.5f)/256;
        rgb(fog(u,v,82),fog(u,v,11),fog(u,v,173));
    }
}

// Two strips of measured width. The first is 18 × 120 m of churned
// ski / board snow, the other 4.8 × 24 m of worn summer singletrack.
// Red/green encode the two slopes, blue is compressed signed height.
// A smooth blank margin at both ends keeps filtering out of the seam.
constexpr int H=2048, W=1536;
constexpr float tau=6.28318530718f;
float track[H][W];
float bell(float d){return 1.f-blend(sat((abs(d)-.27f)*1.34f));}

void cut(int row,float x,float halfwidth,float depth,float lip,bool mud){
    const int offset=mud?1024:0,width=mud?512:1024;
    const float step=mud?4.8f/512.f:18.f/1024.f;
    float center=x/step-.5f+width*.5f;
    int extent=int(2.8f*halfwidth/step)+4;
    float boundary=1.f-blend(sat((abs(x/step)/width-.41f)*13.f));
    if(boundary<=0.f)return;
    for(int i=max(int(center)-extent,0);i<min(int(center)+extent,width);i++){
        float d=(i-center)*step/halfwidth;
        float rut=bell(d),bank=bell((abs(d)-1.143f)*1.443f);
        float ridge=lip*(d>0.f?1.f:.34f)*bank;
        float &bedrock=track[row][offset+i];
        bedrock=bedrock*(1.f-rut*.787f*boundary)+(ridge-rut*depth)*boundary;
    }
}
void piste(){
    for(int j=0;j<H;j++){
        float t=(j+.5f)/H,phase=t*tau;
        for(int k=0;k<22;k++){
            float seed=k*2.4f,swipe=seed+phase*(k%4+2)+.83f*sin(phase+seed*.6f);
            float edge=sin(swipe),arc=abs(edge);
            float lane=hash(k,3,7)*4.18f+edge*(1.34f+.86f*hash(k,14,42));
            lane+=.44f*cos(phase*(k%5+2)-seed)+.092f*noise(.07f*k,t,23,33,17);
            float drop=blend(sat(.57f+.83f*noise(.14f*k,t,15,6,18)));
            float packed=.73f+.182f*hash(k,51,314)+.243f*noise(.21f*k,t,5,17,25);
            float depth=(.0104f+.0086f*arc)*drop*packed;
            float loose=1.f+.39f*noise(.13f*k,t,7,127,44);
            if(k%5==0){
                cut(j,lane,.073f+.084f*arc,depth*.546f,depth*.184f*loose,false);
                cut(j,lane+edge*.094f,.042f,depth*.741f,depth*.35f*loose,false);
            }else{
                for(int side: {-1,1}){
                    float spacing=.154f+.044f*noise(.07f*k,t,14,23,32)+.039f*cos(phase*4.f+seed);
                    float load=.783f+.271f*edge*side;
                    float groove=lane+side*spacing;
                    cut(j,groove,.049f+.052f*arc,depth*load*.67f,depth*.173f*loose,false);
                    cut(j,groove+edge*.023f,.028f+.013f*arc,depth*load,depth*.417f*loose,false);
                }
            }
        }
        for(int k=0;k<10;k++){
            float seed=k*1.9f;
            float rut=hash(k,3,8)*.854f+.242f*cos(phase+seed)+.092f*sin(phase*2.f+seed*.742f);
            float travel=noise(.133f*k,t,8,6,44);
            float strength=blend(sat(.62f+travel));
            float wheel=.5f+.5f*cos(tau*267.f*t+seed);
            float height=.011f+.007f*noise(.247f*k,t,6,11,42);
            rut+=travel*.087f;
            cut(j,rut,.125f,strength*height*.49f,height*.19f,true);
            cut(j,rut,.041f,strength*height*(.681f+.234f*wheel),height*.21f,true);
            for(float d:{-1.f,1.f})cut(j,rut+d*.019f,.014f,height*strength*(.611f+.39f*wheel),0.f,true);
        }
    }
    for(int j=0;j<H;j++)for(int i=0;i<W;i++){
        bool mud=i>=1024;
        float sx=mud?4.8f/512.f:18.f/1024.f,sy=mud?24.f/H:120.f/H;
        float dx=(track[j][min(i+1,W-1)]-track[j][max(i-1,0)])/(sx*2.f);
        float dy=(track[(j+1)%H][i]-track[(j+H-1)%H][i])/(sy*2.f);
        rgb(.5f-.926f*dx,.5f-.926f*dy,.5f+track[j][i]*22.f);
    }
}
}
int main(int argc,char**argv){
    if(argc>1&&strcmp(argv[1],"piste")==0)piste();
    else if(argc>1)mist();
    else surface();
    return ferror(stdout)?1:0;
}

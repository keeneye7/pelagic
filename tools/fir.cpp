// Standalone deterministic evergreen impostor baker. Emits 4 x 512x1024 plus
// a bough + a grass clump. Channels are leaf light, snow cover, wood and alpha.
// tools/bake.sh converts this raw field into a local GPU texture.
#include <cmath>
#include <vector>
#include <algorithm>
#include <cstdint>
#include <cstdio>
using namespace std;

namespace {
struct P{
    float x,y,z;
    P operator+(P q) const {return {x+q.x,y+q.y,z+q.z};}
    P operator*(float a) const{return {x*a,y*a,z*a};}
};
unsigned seed=17313;
float u(){seed^=seed<<13;seed^=seed>>17;seed^=seed<<5;return (seed&0xffffff)/16777216.f;}
float norm(float v){return clamp(v,0.f,1.f);}
constexpr int W=2560,H=1024;
vector<float> depth(W*H,-1e6f);
vector<unsigned char> img(W*H*4);
int slot=0;
void pen(P a,P b,float r0,float r1,float lit,float ice,float bark=0){
    float dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
    int steps=max(1,int(1+1.08*max(abs(dx),abs(dy))));
    float xoff=slot*512+256;
    for(int k=0;k<=steps;++k){
        float f=float(k)/steps,r=(r0+f*(r1-r0)),x=xoff+a.x+dx*f,y=1023-(a.y+f*dy);
        for(int j=int(y-r);j<=int(y+r);++j){
            if(j<0||j>=H)continue;
            for(int i=int(x-r);i<=int(x+r);++i){
                if(i<slot*512+2||i>=(slot+1)*512-2)continue;
                float px=i+.5f-x,py=j+.5f-y;
                float d=sqrt(px*px+py*py),alpha=norm(r+.53f-d);
                int n=j*W+i;
                float z=a.z+f*dz+sqrt(max(0.f,r*r-d*d));
                if(!alpha||z<depth[n])continue;
                float shade=norm(.8f-.24f*py/(r+.5f)-.14f*px/(r+.5f));
                if(alpha>.4f)depth[n]=z;
                auto put=[&](int c,float v){auto& dst=img[n*4+c];dst=alpha*norm(v)*255+(1-alpha)*dst;};
                put(0,lit*shade);put(1,ice*norm(1.f-py/(r+.5f)));put(2,bark);
                img[n*4+3]=max(img[n*4+3],(unsigned char)(255*alpha));
            }
        }
    }
}
void branch(P a,float theta,float length,float age,float sag){
    P dir={cos(theta),0,sin(theta)},right={-dir.z,0,dir.x};
    float lit=.30f+.20f*u()+.18f*age+.104f*sin(theta)-.075f*cos(theta);
    float rise=(age-.48f)*.47f+u()*.29f;
    auto p=[&](float t){
        return a+dir*(t*length)+P{0,length*t*(rise-sag*(1.4f-t)),0};
    };
    pen(a,p(.98f),length*.013f,.67f,.27f,0.f,1.f);
    int steps=7+int(length*.17f);
    for(int n=0;n<steps;n++){
        float t=(n+u())/steps;
        P tip=p(t),tail=p(max(0.f,t-.14f));
        float b=(1.f-t)*.85f+.36f;
        for(int s=-1;s<=1;s+=2){
            float l=(.11f+.22f*u())*length*b;
            P start=tail+P{0,2*u()-1,0};
            P next=tip+right*(s*l*.86f)+dir*(l*.34f)
                +P{0,l*(.1f+.55f*age-sag*.84f-u()*.67f),0};
            float light=lit*(.85f+.42f*u())*(.79f+t*.52f);
            float ice=norm(.27f+u()*.77f+age*.12f);
            pen(start,next,2.7f*b,.57f,light,ice*.43f);
            if(length>38.f){
                P cap=P{0,2.f+2.f*ice,0};
                pen(start+cap,next+cap,(1.56f+3.16f*ice)*b,1.45f,light*.93f,ice);
            }
            for(int j=0;j<9;j++){
                float f=u();
                P q=start*(1.f-f)+next*f;
                P delta=right*((u()-.27f)*s*l*.37f)+dir*((u()-.18f)*l*.33f)
                         +P{0,(u()-.46f-sag*.29f)*l*.62f,0};
                pen(q,q+delta,1.44f*b,.27f,light*(.7f+.63f*u()),ice*(delta.y>=0?.88f:.21f));
            }
        }
    }
}
void pine(int type){
    float length[]={186,143,203,170};
    float foot[]={.083f,.24f,.117f,.132f};
    float base=foot[type],k=length[type],bend=(u()-.5f)*34;
    auto stem=[&](float h){return P{bend*h*h+3.f*sin(h*9),h*991.f+3,0};};
    for(int j=0;j<60;j++){
        float h=j/60.f;
        pen(stem(h),stem(h+1/60.f),13-12*h,12.7f-12*h,.45f-h*.12f,0,1);
    }
    for(float h=base;h<1.f;){
        float age=(h-base)/(1.f-base);
        float width=k*pow(1-age,.66f)*(.88f+.19f*u());
        float angle=u()*6.28f;
        int arms=6+int(u()*4);
        for(int j=0;j<arms;j++){
            float t=h+u()*.022f;
            branch(stem(t),angle+6.2832f*j/arms+u()*.24f,
               width*(.62f+.47f*u()),age,(.29f+u()*.4f)*(1-age));
        }
        h+=(.014f+.025f*u())*(.67f+.49f*(1-age));
    }
}
void detail(){
    for(int j=0;j<2;j++){
        branch({-215,703.f+u()*40,j*15.f},j?.18f:-.31f,391,.74f,.35f);
    }
    for(int i=0;i<290;i++){
        float x=(u()-.5f)*357,dir=.84f*(u()-.5f)+x*.0019f;
        float h=(.35f+.63f*u())*(1-abs(x)*.0017f)*423.f;
        P p={x,5,0};
        float shade=.46f+u()*.53f;
        for(int k=1;k<=8;k++){
            float f=k/8.f;
            P q={x+dir*h*f*f,h*f,i*.2f};
            pen(p,q,3.9f-f*3.41f,3.6f-f*3.4f,shade*(.26f+.82f*f),0);
            p=q;
        }
    }
}
}
int main(){
    for(slot=0;slot<4;slot++)pine(slot);
    detail();
    return fwrite(img.data(),1,img.size(),stdout)==img.size()?0:1;
}

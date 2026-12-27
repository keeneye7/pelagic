// Pelagic leaves and tropical tree atlas. All cells are generated with
// a deterministic branch and leaf model. Output is raw 2048 x 2048 RGBA.
// c++ -O3 -std=c++17 tools/canopy.cpp -o /tmp/canopy && /tmp/canopy | \
// ffmpeg -loglevel error -f rawvideo -pix_fmt rgba -s 2048x2048 -i pipe:0 \
// -lavfi 'split[x][p];[p]palettegen=max_colors=256:transparency_color=000000[pal];[x][pal]paletteuse=dither=none:alpha_threshold=89' \
// -compression_level 9 -y -frames:v 1 public/art/canopy.png
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdio>
#include <cstdint>
#include <vector>

namespace {
using std::array;
using std::min;
using std::max;
using std::vector;
using Byte=unsigned char;
constexpr int Q=512,W=Q*4,H=Q*4;
constexpr float PI=3.14159265359f,TAU=2*PI;
struct Color{
  float r,g,b;
  Color operator*(float k) const{return {r*k,g*k,b*k};}
  Color operator+(Color c) const{return {r+c.r,g+c.g,b+c.b};}
};
struct Pt{
  float x,y,z;
  Pt operator+(Pt q)const{return {x+q.x,y+q.y,z+q.z};}
  Pt operator*(float t)const{return {x*t,y*t,z*t};}
};
float sat(float v){return std::clamp(v,0.f,1.f);}
unsigned seed=529413;
float random(){
  seed^=seed<<13;seed^=seed>>17;seed^=seed<<5;
  return (seed&0xffffff)/16777216.f;
}
float between(float lo,float hi){return lo+(hi-lo)*random();}
float bipolar(){return 2*random()-1;}
vector<float> depth(W*H,-8192);
vector<unsigned char> image(W*H*4);
int row=0,col=0;
void start(int n){row=(n/4)*Q;col=(n%4)*Q;}
void fill(int i,int j,float z,Color c,float alpha=1){
  if(i<4||j<4||i>=Q-4||j>=Q-4||alpha<=.01f)return;
  int k=i+col+W*(row+Q-1-j);
  if(z<depth[k])return;
  if(alpha>.1f)depth[k]=z;
  Byte *d=image.data()+k*4;
  float a=sat(alpha),mix=d[3]>0?a:1.f;
  for(auto input:{c.r,c.g,c.b}){
    *d=min(255.f,max(0.f,(*d)*(1-mix)+mix*input));d++;
  }
  *d=max(*d,Byte(255*a));
}
void stroke(Pt a,Pt b,float r0,float r1,Color tone){
  Pt diff=b+a*(-1);
  int n=1+int(max(std::abs(diff.x),std::abs(diff.y))*1.12f);
  for(int k=0;k<=n;k++){
    float t=k/float(n);
    Pt p=a+diff*t;
    float r=r0+(r1-r0)*t;
    for(int y=int(p.y-r-.6f);y<int(p.y+r+.6f);y++)
    for(int x=int(p.x-r-.6f);x<int(p.x+r+.6f);x++){
      float d=hypotf(x+.5f-p.x,y+.5f-p.y);
      float v=.84f+.19f*(x+.5f-p.x)/(r+.3f);
      fill(x,y,p.z,tone*v,r+.7f-d);
    }
  }
}
void leaf(Pt center,float length,float width,float direction,Color hue){
  float cs=cosf(direction),sn=sinf(direction);
  float w=width+.45f,scale=1.f/max(.34f,length),reach=length+width*.67f;
  float shade=.77f+.22f*sn+.16f*cs;
  float v=between(.73f,1.25f);
  for(int y=int(center.y-reach);y<=int(center.y+reach);y++)
  for(int x=int(center.x-reach);x<=int(center.x+reach);x++){
    float a=x+.5f-center.x,b=y+.5f-center.y;
    float u=(a*cs+b*sn)*scale,t=(-a*sn+b*cs);
    if(std::abs(u)>1)continue;
    float edge=(1-u*u)*w-std::abs(t);
    if(edge<-.65f)continue;
    float face=(t>0?1.f:.76f)*v+.23f*shade+.045f*sn;
    float vein=std::max(.0f,1.f-std::abs(t)*.92f)*.12f;
    fill(x,y,center.z+.28f*u,hue*(face+vein),edge+.59f);
  }
}
void blades(int id){
  constexpr Color winter{198,183,96},fruit{248,75,37},seedTone{220,197,139};
  for(int n=0;n<415;n++){
    float x=256+bipolar()*127,lean=between(-.215,.215)+(x-256)*.00153;
    float h=between(.28f,.92f)*(474.f-std::abs(x-256));
    int k=9;
    float w=between(.78,4.1)*(id==2?2.01f:.94f);
    float spike=random();
    float arch=(id==2?between(.4f,.76f):between(.15f,.52f));
    float z=n/5.f;
    Color tint=Color{96+41*random(),144+36*random(),33+25*random()}*between(.52f,1.09f);
    if(id==1&&random()>.67f)tint=winter*between(.6,1.05);
    if(id==2)tint=Color{52,131,52}*between(.62f,1.12f);
    float root=3+between(.0f,21.f)+.163f*std::abs(x-256);
    Pt p={x,root,z};
    for(int j=1;j<=k;j++){
      float t=j/float(k);
      Pt q={x+h*lean*t*(1.11f+.15f*sinf(t*PI)),root+h*t*(1-arch*t*t)+6*sinf(t*PI),z};
      float radius=w*(.56f+.55f*sinf(t*PI))*std::sqrt(1.f-t)+.22f;
      stroke(p,q,radius+.38f,radius,tint*(.36f+.74f*t));
      p=q;
    }
    if((id==1&&spike>.78f)||(id==3&&spike>.87f)){
      Pt end=p+Pt{lean*h*.39f,h*.24f,0};stroke(p,end,1.24f,.39f,tint);
      if(id==1){
        for(int j=0;j<14;j++){
          float t=j/14.f;
          Pt q=end+Pt{-lean*t*48,-t*45.f,1};
          leaf(q+Pt{bipolar()*5,0,2},6.1f,1.96f,PI*.5f+between(-.84,.84),seedTone*between(.56,1.02));
        }
      }else{
        Color floret=random()>.65f?fruit:Color{245,201,39};
        for(int i=0;i<7;i++){
          float angle=i*TAU/7;
          leaf(end+Pt{cosf(angle)*6,sinf(angle)*6,1},6.57f,2.93f,angle,floret);
        }
        leaf(end+Pt{0,0,2},2.6f,2.7f,0,seedTone);
      }
    }
  }
}

void tuft(Pt p,float radius,Color tint,int n,int petal){
  for(int i=0;i<n;i++){
    float a=random()*TAU;
    float v=bipolar(),rr=std::sqrt(max(0.f,1-v*v))*between(.66,1.06);
    float x=cosf(a)*rr,z=sinf(a)*rr;
    Pt q=p+Pt{x*radius,v*radius*.86f,z*radius};
    float light=std::clamp(.6f+.31f*v+.22f*x+.13f*z,.25f,1.15f);
    float size=between(.113f,.267f)*radius;
    leaf(q,size,size*.56f,between(-.92f,.78f),tint*(light*between(.7f,1.38f)));
  }
  if(petal&&random()>.46f){
    const Color flowers[]={{255,91,24},{232,32,82},{236,191,227}};
    auto c=flowers[petal-1];
    for(int i=0;i<9;i++){
      Pt bud=p+Pt{radius*between(-.39,.4),radius*between(-.18,.44),radius*.97f};
      float s=radius*between(.058,.17);
      for(int j=0;j<6;j++){
        float a=j*TAU/6;
        leaf(bud+Pt{cosf(a)*s,sinf(a)*s,0},1.33f*s,s*.87f,a,c*between(.62,1.11));
      }
      leaf(bud+Pt{0,0,1},s*.47f,s*.6f,0,{254,219,85});
    }
  }
}
void bunch(Pt stem,Pt top,float size,Color c,int petal=0){
  Color wood{83,65,44};
  int m=3+int(random()*3.6f);
  stroke(stem,top,size*.052f,size*.024f,wood*.61f);
  for(int n=0;n<m;n++){
    float a=n*TAU/m,t=between(.61f,1.05f)*size;
    Pt tip=top+Pt{cosf(a)*t,sinf(a)*t*.61f,bipolar()*size*.61f};
    stroke(stem*.41f+top*.59f,tip,size*.024f,.85f,wood);
    float r=size*between(.57f,.96f);
    float l=.73f+random()*.48f;
    tuft(tip,r,c*l,170,petal);
  }
}
void bush(int id){
  for(int n=0;n<102;n++){
    float a=between(.03f,PI-.03f),r=std::sqrt(random());
    Pt top={256+cosf(a)*r*189,33+374*r*sinf(a),bipolar()*105};
    Pt base={256+.31f*(top.x-256),between(6,34),top.z*.36f};
    Color c={74+36*random(),137+36*random(),48+21*random()};
    bunch(base,top,between(20,33),c*(.58f+top.y*.00126f),id);
  }
}
void branch(int id){
  // Leafy tips attach inside each crown. Distinct growth points avoid
  // dark triangular fans underneath a tree when viewed from below.
  for(int i=0;i<79;i++){
    float a=i*2.399963f+random()*.36f;
    float radius=.887f*std::sqrt(random());
    float side=cosf(a)*radius,up=sinf(a)*radius;
    Pt p={251+196*side,258+164*up+19*side,bipolar()*63};
    Pt sprig={p.x*.836f+39.f,p.y-23.f,p.z-12.f};
    float l=.606f+p.y*.0011f+.139f*random();
    Color hue=Color{68+47*random(),140+49*random(),36+27*random()}*l;
    if(id==1)hue=Color{126,163,49}*l;
    if(id==2)hue=Color{41,121,64}*l;
    if(id==3)hue=Color{87,131,53}*l;
    bunch(sprig,p,between(14,42),hue);
  }
}
void crown(int id){
  float lean=bipolar()*36;
  auto centre=[&](float h){return Pt{256.f+h*lean+8*sinf(h*7),h*439.f+1,0};};
  Color wood{77,58,36};
  for(int i=0;i<12;i++){
    const float t=i/14.f;
    stroke(centre(t),centre(t+1/14.f),11-9*t,10-9*t,wood*(.62f+.48f*t));
  }
  for(int n=0;n<102;n++){
    float h=between(.2f,.92f),a=TAU*random();
    float r=(id==0?186.f:id==1?142.f:91.f)*between(.26f,1.09f);
    float shape=std::sqrt(std::max(.01f,1-(h-.55f)*(h-.55f)*6.41f));
    if(id==0)h=.43f+.51f*h;
    if(id==2)shape=.73f*(1-.35f*h);
    float width=shape*r;
    Pt p=centre(h)+Pt{cosf(a)*width,bipolar()*21,sinf(a)*width};
    Color hue=Color{69+43*random(),143+28*random(),47+11*random()}*(.53f+.54f*h);
    if(id==2)hue=Color{40,93,48}*(.57f+.56f*h);
    bunch(centre(h*.72f),p,between(14,32),hue);
  }
}
void palm(){
  Color wood={99,79,47};
  auto stem=[](float h){return Pt{216+56*sinf(1.72f*h),h*355.f+2,0};};
  for(int j=0;j<28;j++){
    float h=j/28.f;
    stroke(stem(h),stem(h+1/28.f),10-h*5,10-h*5,wood*between(.74f,1.f));
  }
  for(int k=0;k<32;k++){
    float angle=k*2.399f;
    float rise=between(.44,1.99)-k*.025f;
    float run=between(143,215);
    float curve=between(.43f,1.37f);
    auto step=[&](float t){return stem(1)+Pt{cosf(angle)*t*run,run*t*(rise-curve*t),sinf(angle)*t*run};};
    Pt p=step(0);
    Color green=Color{93,142,49}*between(.51f,1.12f);
    for(int j=1;j<=36;j++){
      float h=j/36.f;
      Pt q=step(h);
      stroke(p,q,2.43f-1.63f*h,2.27f-1.65f*h,green*1.28f);
      for(float d:{-1.f,1.f}){
        float w=(.33f+.72f*sinf(PI*h))*between(32,46);
        Pt tip=q+Pt{w*cosf(angle)*.73f+w*sinf(angle)*d*.4f,-w*.8f,w*d*.41f};
        stroke(q,tip,2.36f,.13f,green*between(.73f,1.18f));
      }
      p=q;
    }
  }
}
}
int main(){
  for(int id=0;id<16;id++){
    start(id);
    if(id<4)blades(id);
    else if(id<8)bush(id-4);
    else if(id<12)branch(id-8);
    else if(id<15)crown(id-12);
    else palm();
  }
  return fwrite(image.data(),1,image.size(),stdout)==image.size()?0:1;
}

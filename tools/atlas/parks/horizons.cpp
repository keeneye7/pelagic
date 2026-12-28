// Bake bounded, single-valued horizon angles in local NAD83 / UTM metres.
// A line of sight near the live sun is independent of hemispherical shelter.
// MIT. No mesh engine, GPU or vendor SDK is required.
#include <algorithm>
#include <atomic>
#include <cmath>
#include <cstdio>
#include <cstdint>
#include <cstdlib>
#include <thread>
#include <vector>
using namespace std;
struct Step {int dx,dy;float inverse;};
struct Ray {vector<Step> steps;};
int main(int argc,char**argv){
  if(argc!=7)return 1;
  const int w=atoi(argv[1]),h=atoi(argv[2]);
  const float direction=atan2f(atof(argv[4]),atof(argv[3]));
  if(w<64||w>8000||h<64||h>8000)return 2;
  vector<float> dem(w*h);
  FILE *in=fopen(argv[5],"rb");
  if(!in||fread(dem.data(),sizeof(float),dem.size(),in)!=dem.size())return 3;
  fclose(in);
  vector<uint8_t> result(w*h*2);
  vector<Ray> rays;
  for(int i=0;i<14;i++){
    float a=i<3?direction+(i-1)*.0125f:(i-3)*6.283185307f/11;
    Ray ray;
    for(float radius=1;radius<1120;radius=radius*(i<3?1.09f:1.35f)+1){
      int x=roundf(radius*cosf(a)),y=roundf(radius*sinf(a));
      ray.steps.push_back({x,y,1.f/(4.f*hypotf(x,y))});
    }
    rays.push_back(ray);
  }
  atomic<int> rows(0);
  auto task=[&](){
    for(int j;(j=rows.fetch_add(4))<h;){
      for(int y=j;y<min(h,j+4);y++)for(int x=0;x<w;x++){
        int k=x+w*y;
        float p=dem[k]+1.72f,occlusion=0,angle=0;
        for(int i=0;i<14;i++){
          float horizon=0;
          for(const Step& s:rays[i].steps){
            int cx=x+s.dx,cy=y+s.dy;
            if(cx<0||cx>=w||cy<0||cy>=h)break;
            horizon=max(horizon,(dem[cx+w*cy]-p)*s.inverse);
          }
          float u=horizon/sqrtf(1+horizon*horizon);
          if(i<3)angle+=(i==1?.6f:.2f)*u;
          else occlusion+=u;
        }
        result[2*k]=lroundf(clamp(angle,0.f,1.f)*255);
        result[2*k+1]=lroundf((1.f-clamp(occlusion/11.f,0.f,1.f))*255);
      }
    }
  };
  vector<thread> threads;
  for(int i=0;i<min(12u,max(1u,thread::hardware_concurrency()));i++)threads.emplace_back(task);
  for(auto &t:threads)t.join();
  FILE* out=fopen(argv[6],"wb");
  if(!out||fwrite(result.data(),1,result.size(),out)!=result.size())return 4;
  fclose(out);
}

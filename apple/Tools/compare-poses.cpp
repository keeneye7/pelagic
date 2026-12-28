#include "../Sources/RiderPose.hpp"
#include <iostream>
using namespace PelagicPose;

std::vector<U> packet(){
    U length=0;
    std::cin.read((char *)&length,4);
    require(std::cin && length>0 && length<=1u<<24);
    std::vector<U> data(length);
    std::cin.read((char *)data.data(),length*4);
    require(bool(std::cin));
    return data;
}
float compare(const std::vector<float> &actual,float bound){
    const auto w=packet();
    if(w.size()!=actual.size())std::cerr<<w.size()<<" vs "<<actual.size()<<"\n";
    require(w.size()==actual.size());
    auto expected=reinterpret_cast<const float *>(w.data());
    float worst=0;
    for(U i=0;i<w.size();i++){
        float diff=std::abs(expected[i]-actual[i]);
        require(std::isfinite(diff));
        worst=std::max(worst,diff);
    }
    if(worst>bound)throw std::runtime_error("pose difference "+std::to_string(worst));
    return worst;
}
int main(){
    float position=0,material=0;
    U frames=0;
    try {
        while(std::cin.peek()!=EOF){
            const auto h=packet(),d=packet(),s=packet(),k=packet();
            Strands hair(h.data(),h.size());
            Suit suit(s.data(),s.size());
            std::vector<float> p(hair.vertices),a(p.size()),n(p.size());
            std::vector<float> skin(suit.vertices),fabric(suit.vertices/3*4);
            hair.project(reinterpret_cast<const float *>(d.data()+1),d.size()-1,p.data(),a.data(),n.data());
            suit.project(reinterpret_cast<const float *>(k.data()+1),k.size()-1,skin.data(),fabric.data());
            position=std::max(position,compare(p,2e-6f));
            material=std::max(material,compare(a,1e-5f));
            material=std::max(material,compare(n,2e-5f));
            position=std::max(position,compare(skin,2e-6f));
            material=std::max(material,compare(fabric,1e-5f));
            ++frames;
        }
        require(frames>0);
        std::cout<<frames<<" poses, maximum position error "<<position<<" m, direction & material "<<material<<"\n";
    }catch(const std::exception &e){
        std::cerr<<"Failed at pose "<<frames<<" ("<<e.what()<<")\n";
        return 1;
    }
}

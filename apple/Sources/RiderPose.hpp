#pragma once
#include <simd/simd.h>
#include <algorithm>
#include <vector>
#include <cstdint>
#include <stdexcept>
#include <cmath>
#include <cstring>

// The same rest mesh and solver as rideStrands.js and rideSurface.js.
// Project on the serial Metal encoder worker so the web process need
// only transport guide knots and the fabric control grid. All indices
// below are checked once at bind time, before being cached for later use.
namespace PelagicPose {
using U = uint32_t;
using V = simd_float3;
inline void require(bool ok) {
    if (!ok) throw std::runtime_error("Invalid rider data");
}
inline U index(float x, U maximum) {
    require(x>=0 && x<maximum && x==std::floor(x));
    return U(x);
}
inline V load(const float *p) { return V{p[0],p[1],p[2]}; }
inline void store(float *p,V v) { p[0]=v.x;p[1]=v.y;p[2]=v.z; }

struct Strands {
    struct Ring {
        U first,end,lo,hi;
        float weight,invLength;
        bool pinned;
    };
    U tangent,normal,vertices,knots;
    std::vector<Ring> rings;
    std::vector<float> rest;
    std::vector<V> offsets;
    Strands(const U *p,U n) {
        require(n>=6);
        tangent=p[1];normal=p[2];vertices=p[3];knots=p[4];
        U count=p[5];
        require(count>0&&count<65536&&vertices>0&&vertices<=3000000&&vertices%3==0
                &&knots>=6&&knots<300000&&knots%3==0&&n==6+3*vertices+8*count+knots);
        const float *f=reinterpret_cast<const float *>(p+6);
        rest.assign(f,f+n-6);
        const float *base=rest.data()+3*vertices,*map=base+3*count,*edges=map+3*count;
        U cursor=0;
        for(U i=0;i<count;i++){
            U start=3*index(edges[2*i],vertices/3),size=3*(1+index(edges[2*i+1],vertices/3));
            require(start==cursor&&size<=vertices-start);
            cursor+=size;
            bool pinned=map[3*i]<0;
            U a=0,b=0;
            float inverse=0;
            if(!pinned){
                a=index(map[3*i],knots/3);b=index(map[3*i+1],knots/3);
                require(i>0&&(a==b||i+1<count));
                const V d=load(base+3*(a==b?i:i+1))-load(base+3*(i-1));
                inverse=1/std::max(.0001f,simd_length(d));
            }
            rings.push_back({start,cursor,a*3,b*3,map[3*i+2],inverse,pinned});
        }
        require(cursor==vertices);
        offsets.resize(count);
    }
    void project(const float *f,U n,float *point,float *axis,float *norm) {
        require(n==knots+3);
        const V anchor=load(f);
        const float *q=f+3,*bind=rest.data(),*dir=bind+vertices,*normal0=dir+vertices;
        const float *centres=normal0+vertices,*original=centres+8*rings.size();
        for(U k=0;k<rings.size();k++){
            auto r=rings[k];
            if(r.pinned)offsets[k]=anchor*r.weight;
            else{
                V a=load(q+r.lo)-load(original+r.lo);
                V b=load(q+r.hi)-load(original+r.hi);
                offsets[k]=a+(b-a)*r.weight;
            }
        }
        for(U k=0;k<rings.size();k++){
            auto r=rings[k];
            if(r.pinned){
                for(U j=r.first;j<r.end;j+=3)store(point+j,load(bind+j)+offsets[k]);
                std::memcpy(axis+r.first,dir+r.first,(r.end-r.first)*sizeof(float));
                std::memcpy(norm+r.first,normal0+r.first,(r.end-r.first)*sizeof(float));
                continue;
            }
            V u=load(dir+r.first);
            V v=u+(offsets[r.lo==r.hi?k:k+1]-offsets[k-1])*r.invLength;
            v/=std::max(1e-6f,simd_length(v));
            const V cross=simd_cross(u,v);
            const float a=1/std::max(1e-6f,1+simd_dot(u,v));
            const V centre=load(centres+3*k);
            auto rotate=[&](V x) {
                V c=simd_cross(cross,x);
                return x+c+a*simd_cross(cross,c);
            };
            V translation=centre+offsets[k];
            for(U j=r.first;j<r.end;j+=3){
                store(point+j,translation+rotate(load(bind+j)-centre));
                store(norm+j,rotate(load(normal0+j)));
                store(axis+j,v);
            }
        }
    }
};

struct Suit {
    struct Patch {
        U vertex,side,panel,a,b;
        U sample[7];
        float mode[13],mix[7],u,v;
    };
    struct Panel { U columns,count,start; };
    U living,vertices,frameSize=226;
    std::vector<Panel> panels;
    std::vector<Patch> patches;
    std::vector<float> rest;
    Suit(const U *p,U n) {
        require(n>=5);
        living=p[1];vertices=p[2];
        U count=p[3],num=p[4];
        require(vertices>0&&vertices<=3000000&&vertices%3==0&&count<=vertices/3&&num<=16&&
                n==5+2*num+2*vertices+34*count);
        for(U i=0;i<num;i++){
            U width=p[5+2*i],length=p[6+2*i];
            require(length<=65536&&width>0&&width<length);
            panels.push_back({width,length,frameSize});
            frameSize+=length*3;
        }
        const float *f=reinterpret_cast<const float *>(p+5+2*num);
        rest.assign(f,f+vertices*2);
        const float *ids=f+2*vertices,*maps=ids+count,*modes=maps+4*count,*uv=modes+13*count;
        const float *samples=uv+2*count,*mix=samples+7*count;
        patches.resize(count);
        for(U j=0;j<count;j++){
            auto &r=patches[j];
            r.vertex=index(ids[j],vertices/3);
            r.side=index(maps[4*j],8);
            r.panel=index(maps[4*j+1],num);
            auto panel=panels[r.panel];
            r.a=index(maps[4*j+2],panel.count-panel.columns);
            r.b=index(maps[4*j+3],panel.count-panel.columns);
            r.u=uv[2*j];r.v=uv[2*j+1];
            for(U l=0;l<7;l++)r.sample[l]=index(samples[7*j+l],97);
            std::copy_n(modes+13*j,13,r.mode);
            std::copy_n(mix+7*j,7,r.mix);
        }
    }
    void project(const float *f,U n,float *point,float *live) const {
        require(n==frameSize);
        const float seated=1-f[0],breath=f[1],*skin=f+2,*glide=skin+14,*radius=glide+98,*tension=radius+98;
        std::memcpy(point,rest.data(),vertices*sizeof(float));
        std::memset(live,0,vertices/3*4*sizeof(float));
        for(const auto &r:patches){
            float bulge=0,slide=0,tone=0;
            const float *w=r.mode;
            for(U l=0;l<7;l++){
                if(w[l]==0)continue;
                U a=r.sample[l];
                auto sample=[&](const float *v){return v[a]+(v[a+1]-v[a])*r.mix[l];};
                bulge+=w[l]*(skin[r.side+l]+sample(radius));
                slide+=w[l]*sample(glide);
                tone+=w[l]*tension[r.side+l];
            }
            float seat=w[8]*seated;
            float base=(bulge+w[7]*breath)*(1-.75f*seat)-.0024f*seat;
            auto panel=panels[r.panel];
            auto grid=[&](U field){
                if(w[9]<=0)return 0.f;
                const float *s=f+panel.start+field*panel.count;
                auto row=[&](U k){return (1-r.u)*s[r.a+k]+r.u*s[r.b+k];};
                return w[9]*((1-r.v)*row(0)+r.v*row(panel.columns));
            };
            float slip=grid(1),radial=std::min(.0105f,std::max(-.0048f,base+grid(0)));
            float along=std::min(.006f,std::max(-.006f,slide+slip));
            V d=load(w+10)*along;
            U i=r.vertex*3;
            V normal=load(rest.data()+vertices+i);
            store(point+i,load(rest.data()+i)+normal*(radial-simd_dot(d,normal))+d);
            float *l=live+4*r.vertex;
            l[0]=radial;l[1]=grid(2);l[2]=slip;l[3]=std::min(1.f,tone);
        }
    }
};
}

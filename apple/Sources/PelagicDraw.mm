#import "PelagicDraw.h"
#import <QuartzCore/QuartzCore.h>
#include "DrawFormats.hpp"
#include "RiderPose.hpp"
#include "PassTiming.hpp"
#include "BundledMaps.hpp"
#include <atomic>

@implementation PelagicMotion
@end

// The gameplay layer owns simulation, rigging and Three's scene graph.
// This serial device driver owns buffers, textures, depth, render passes
// and shader pipelines. No browser context or image readback for the ride.
namespace RideGPU {
struct Attribute {
    U buffer=0,size=4,type=GL_FLOAT,stride=16,offset=0,divisor=0;
    bool normalized=false,enabled=false;
};
struct Layout {
    std::array<Attribute,16> attrs;
    U element=0;
};
struct Upload {
    id<MTLBuffer> data=nil;
    Key lastRead=0;
};
struct Buffer : Upload {
    std::unique_ptr<PelagicPose::Strands> hair;
    std::unique_ptr<PelagicPose::Suit> suit;
    std::array<Upload,2> spare;
    U size=0;
};
struct Texture {
    id<MTLTexture> data=nil;
    U s=GL_CLAMP_TO_EDGE,t=GL_CLAMP_TO_EDGE,r=GL_CLAMP_TO_EDGE;
    U min=GL_LINEAR,mag=GL_LINEAR,aniso=1;
    U comparison=0,reference=GL_LEQUAL;
    id<MTLSamplerState> sampler=nil;
    bool drawn=false;
};
struct Framebuffer {
    U color=0,depth=0,samples=1;
    id<MTLTexture> msColor=nil,msDepth=nil;
};
struct Field {
    U type=0,count=1,stride=0,offset=0,unit=0;
    int vertex=-1,fragment=-1;
    bool texture=false;
};
struct Program {
    id<MTLFunction> vs=nil, fs=nil;
    std::vector<U> active,textures;
    std::vector<Field> fields;
    U vsSize=0,fsSize=0;
    std::vector<unsigned char> values;
    std::unordered_map<Key,id<MTLRenderPipelineState>> pipelines;
};
struct Region { U x=0,y=0,w=0,h=0; };
struct Target {
    id<MTLTexture> color=nil;
    bool used=false;
};
struct Renderer {
    id<MTLDevice> device=nil;
    id<MTLCommandQueue> queue=nil;
    id<MTLLibrary> library=nil;
    NSDictionary *catalog=nil;
    NSArray<NSString *> *programKeys=nil;
    NSURL *assetRoot=nil;
    NSArray<NSString *> *mapNames=nil;
    std::unordered_map<U,Program> programs;
    std::unordered_map<U,Texture> images;
    std::unordered_map<U,Layout> layouts;
    std::unordered_map<U,Buffer> buffers;
    std::unordered_map<U,Framebuffer> targets;
    std::unordered_map<Key,id<MTLDepthStencilState>> depthStates;
    std::unordered_map<Key,id<MTLSamplerState>> samplers;
    std::array<U,32> units={};
    std::array<std::array<float,4>,16> generic={};
    Target slots[3];
    Key serial=0;
    std::atomic<Key> completed{0};
    PelagicMotion *motion=nil;
    int active=-1;
    U vao=0,array=0,boundFB=0,renderbuffer=0,program=0,unit=0;
    U unpackRow=0,skipY=0,skipX=0,unpackHeight=0,align=4;
    U clearMask=0,depthFunc=GL_LEQUAL,cullMode=GL_BACK,front=GL_CCW;
    U srcRGB=GL_ONE,srcAlpha=GL_ONE,dstRGB=GL_ZERO,dstAlpha=GL_ZERO,opRGB=GL_FUNC_ADD,opAlpha=GL_FUNC_ADD;
    MTLClearColor color={0,0,0,0};
    MTLColorWriteMask colorMask=MTLColorWriteMaskAll;
    float z=1,offsetUnits=0,offsetFactor=0;
    bool depthTest=true,depthWrite=true,scissorTest=false,cull=true,blend=false,bias=false;
    Region viewport,scissor;
    id<MTLCommandBuffer> command=nil;
    id<MTLRenderCommandEncoder> pass=nil;
    id<MTLTexture> colorTarget=nil,depthTarget=nil;
    id<MTLRenderPipelineState> pipeline=nil;
    id<MTLDepthStencilState> depth=nil;
    U current=0,draws=0,maxAnisotropy=8;
    U presentWidth=0,presentHeight=0;
    bool diagnostics=false;
    id<MTLCounterSet> stamps=nil;
    std::shared_ptr<PassTiming> timing;
    NSString *lastError=nil;
    void link(U identifier,U slot) {
        check(slot<programKeys.count&&identifier!=0&&programs.count(identifier)==0,"Shader index");
        NSString *key=programKeys[slot];
        NSDictionary *info=catalog[key];
        Program &p=programs[identifier];
        p.vs=[library newFunctionWithName:[@"vs" stringByAppendingString:key]];
        p.fs=[library newFunctionWithName:[@"fs" stringByAppendingString:key]];
        check(p.vs&&p.fs,"Shader library mismatch");
        p.vsSize=[info[@"vsize"] unsignedIntValue];p.fsSize=[info[@"fsize"] unsignedIntValue];
        p.values.resize(16+std::max(p.vsSize,p.fsSize));
        for(NSDictionary *a in info[@"a"]){
            const U location=[a[@"location"] unsignedIntValue];
            const int count=[a[@"type"] unsignedIntValue]==GL_FLOAT_MAT4?4:1;
            for(int i=0;i<count;i++)p.active.push_back(location+i);
        }
        for(NSDictionary *row in info[@"u"]){
            Field field;
            field.type=[row[@"type"] unsignedIntValue];
            field.count=[row[@"size"] unsignedIntValue];
            field.stride=[row[@"stride"] unsignedIntValue];
            field.vertex=row[@"v"]?[row[@"v"] intValue]:-1;
            field.fragment=row[@"f"]?[row[@"f"] intValue]:-1;
            field.texture=[row[@"texture"] boolValue];
            field.offset=std::max(field.vertex,field.fragment);
            if(field.texture)p.textures.push_back((U)p.fields.size());
            p.fields.push_back(field);
        }
    }

    void uniform(const U *u,U n){
        check(n>=2&&program!=0);
        auto &p=programs.at(program);
        check(u[0]<p.fields.size());
        auto &field=p.fields[u[0]];
        if(field.texture){check(u[1]<units.size());field.unit=u[1];return;}
        const U size=components(field.type);
        check((n-1)%size==0 && (n-1)/size<=field.count,"Uniform size");
        const U stride=field.stride?field.stride:size*4;
        for(U i=0;i<(n-1)/size;i++){
            const U at=field.offset+i*stride;
            const auto *src=u+1+i*size;
            auto *dst=p.values.data()+at;
            if(size==9||field.type==GL_FLOAT_MAT2){
                const U columns=size==9?3:2;
                check(at+columns*16<=p.values.size());
                for(U j=0;j<columns;j++)memcpy(dst+j*16,src+j*columns,columns*4);
            }else{
                check(at+size*4<=p.values.size());
                memcpy(dst,src,size*4);
            }
        }
    }
    // A cancelled upload can end halfway through a pass. Release an
    // unfinished command without submitting or presenting partial work.
    ~Renderer(){close();command=nil;}
    void close(){
        if(pass){[pass endEncoding];pass=nil;}
        pipeline=nil;depth=nil;
        colorTarget=nil;depthTarget=nil;
    }
    void finish(){
        close();
        if(command){[command commit];command=nil;}
    }
    void prepare(U w,U h){
        check(w>=1&&h>=1&&w<=4096&&h<=4096);
        if(active<0){
            motion=nil;
            ++serial;
            if(stamps&&serial%37==0)timing=std::make_shared<PassTiming>(device,stamps);
            for(int i=0;i<3;i++)if(!slots[i].used){active=i;break;}
            check(active>=0,"No free frame");
            auto &slot=slots[active];
            if(!slot.color||w!=slot.color.width||h!=slot.color.height){
                auto *d=[MTLTextureDescriptor texture2DDescriptorWithPixelFormat:MTLPixelFormatRGBA8Unorm width:w height:h mipmapped:NO];
                d.storageMode=MTLStorageModePrivate;
                d.usage=MTLTextureUsageShaderRead|MTLTextureUsageRenderTarget;
                slot.color=[device newTextureWithDescriptor:d];
                check(slot.color!=nil,"Frame allocation");
            }
            presentWidth=w;presentHeight=h;draws=0;
        }
        if(!command)command=[queue commandBuffer];
        check(command!=nil);
    }
    id<MTLTexture> multisample(id<MTLTexture> original,id<MTLTexture> prior,U samples){
        if(prior&&prior.width==original.width&&prior.height==original.height&&
           prior.pixelFormat==original.pixelFormat&&prior.sampleCount==samples)return prior;
        check((samples==2||samples==4)&&[device supportsTextureSampleCount:samples],"Unsupported antialiasing");
        auto *d=[MTLTextureDescriptor texture2DDescriptorWithPixelFormat:original.pixelFormat
                    width:original.width height:original.height mipmapped:NO];
        d.textureType=MTLTextureType2DMultisample;
        d.sampleCount=samples;
        d.storageMode=MTLStorageModePrivate;
        d.usage=MTLTextureUsageRenderTarget;
        auto t=[device newTextureWithDescriptor:d];
        check(t!=nil,"Multisample allocation");
        return t;
    }
    void begin(){
        if(pass)return;
        Framebuffer &fb=targets[boundFB];
        colorTarget=boundFB?images[fb.color].data:slots[active].color;
        depthTarget=boundFB&&fb.depth?images[fb.depth].data:nil;
        check(colorTarget!=nil,"Missing color target");
        auto *d=[MTLRenderPassDescriptor renderPassDescriptor];
        auto *a=d.colorAttachments[0];
        a.texture=colorTarget;
        a.loadAction=clearMask&GL_COLOR_BUFFER_BIT?MTLLoadActionClear:MTLLoadActionLoad;
        a.clearColor=color;a.storeAction=MTLStoreActionStore;
        if(depthTarget){
            d.depthAttachment.texture=depthTarget;
            d.depthAttachment.clearDepth=z;
            d.depthAttachment.loadAction=clearMask&GL_DEPTH_BUFFER_BIT?MTLLoadActionClear:MTLLoadActionLoad;
            d.depthAttachment.storeAction=MTLStoreActionStore;
        }
        if(fb.samples>1){
            // Texture uploads can split a pass, so keep its samples for
            // later load actions as well as resolving for post-processing.
            a.resolveTexture=colorTarget;
            colorTarget=fb.msColor=multisample(colorTarget,fb.msColor,fb.samples);
            a.texture=colorTarget;
            a.storeAction=MTLStoreActionStoreAndMultisampleResolve;
            if(depthTarget){
                auto *depth=d.depthAttachment;
                depth.resolveTexture=depthTarget;
                depthTarget=fb.msDepth=multisample(depthTarget,fb.msDepth,fb.samples);
                depth.texture=depthTarget;
                depth.storeAction=MTLStoreActionStoreAndMultisampleResolve;
            }
        }
        clearMask=0;
        if(timing)timing->mark(d,colorTarget,!boundFB,depthTarget!=nil);
        pass=[command renderCommandEncoderWithDescriptor:d];
        check(pass!=nil,"Missing encoder");
        pipeline=nil;depth=nil;
    }
    void capability(U value,bool on){
        switch(value){
            case GL_CULL_FACE:cull=on;break;
            case GL_DEPTH_TEST:depthTest=on;break;
            case GL_BLEND:blend=on;break;
            case GL_SCISSOR_TEST:scissorTest=on;break;
            case GL_POLYGON_OFFSET_FILL:bias=on;break;
        }
    }

    id<MTLRenderPipelineState> state(Program &p,const Layout &layout){
        Key key=colorTarget.pixelFormat;
        mix(key,colorTarget.sampleCount);mix(key,depthTarget.pixelFormat);mix(key,colorMask);mix(key,blend);
        if(blend)for(U v:{srcRGB,dstRGB,srcAlpha,dstAlpha,opRGB,opAlpha})mix(key,v);
        for(auto location:p.active){
            check(location<layout.attrs.size());
            const auto &v=layout.attrs[location];
            mix(key,v.enabled);
            if(v.enabled){mix(key,v.type);mix(key,v.size);mix(key,v.normalized);mix(key,v.stride);mix(key,v.divisor);}
        }
        auto it=p.pipelines.find(key);
        if(it!=p.pipelines.end())return it->second;
        auto *d=[MTLRenderPipelineDescriptor new];
        d.vertexFunction=p.vs;d.fragmentFunction=p.fs;
        d.rasterSampleCount=colorTarget.sampleCount;
        d.depthAttachmentPixelFormat=depthTarget.pixelFormat;
        auto *a=d.colorAttachments[0];
        a.pixelFormat=colorTarget.pixelFormat;a.writeMask=colorMask;
        a.blendingEnabled=blend;
        if(blend){
            a.sourceRGBBlendFactor=factor(srcRGB);a.sourceAlphaBlendFactor=factor(srcAlpha);
            a.destinationRGBBlendFactor=factor(dstRGB);a.destinationAlphaBlendFactor=factor(dstAlpha);
            a.rgbBlendOperation=equation(opRGB);a.alphaBlendOperation=equation(opAlpha);
        }
        auto *vertex=[MTLVertexDescriptor new];
        for(auto location:p.active){
            const auto &v=layout.attrs[location];
            U slot=location+1;
            auto *attr=vertex.attributes[location];
            attr.bufferIndex=slot;
            attr.format=v.enabled?vertexFormat(v.type,v.size,v.normalized):MTLVertexFormatFloat4;
            attr.offset=0;
            auto *buffer=vertex.layouts[slot];
            buffer.stride=v.enabled?v.stride:16;
            buffer.stepFunction=!v.enabled?MTLVertexStepFunctionConstant:
                v.divisor?MTLVertexStepFunctionPerInstance:MTLVertexStepFunctionPerVertex;
            buffer.stepRate=v.enabled?std::max(1u,v.divisor):0;
        }
        d.vertexDescriptor=vertex;
        NSError *error=nil;
        id<MTLRenderPipelineState> result=[device newRenderPipelineStateWithDescriptor:d error:&error];
        if(!result)throw std::runtime_error(error.localizedDescription.UTF8String?:"Missing Metal pipeline");
        p.pipelines[key]=result;
        return result;
    }

    id<MTLSamplerState> sample(Texture &t){
        if(t.sampler)return t.sampler;
        // PCF shadow textures use sample_compare. A regular sampler defaults
        // to Never on Metal, making the entire shadow frustum appear dark.
        const auto compare=t.comparison==GL_COMPARE_REF_TO_TEXTURE?
            static_cast<MTLCompareFunction>(t.reference-GL_NEVER):MTLCompareFunctionNever;
        Key key=0;
        for(U value:{t.min,t.mag,t.s,t.t,t.r,std::min(maxAnisotropy,t.aniso),U(compare)})mix(key,value);
        auto &known=samplers[key];
        if(!known){
            auto *desc=[MTLSamplerDescriptor new];
            desc.minFilter=filter(t.min);desc.magFilter=filter(t.mag);desc.mipFilter=mip(t.min);
            desc.sAddressMode=wrap(t.s);desc.tAddressMode=wrap(t.t);desc.rAddressMode=wrap(t.r);
            desc.maxAnisotropy=std::clamp(t.aniso,1u,maxAnisotropy);
            desc.compareFunction=compare;
            known=[device newSamplerStateWithDescriptor:desc];
        }
        return t.sampler=known;
    }
    void draw(U primitive,U count,U instances,U type,U start){
        if(!count||!instances||!viewport.w||!viewport.h)return;
        if(count>16000000 || instances>2000000 || uint64_t(instances)*count>50000000)
            throw std::runtime_error("Draw size "+std::to_string(count)+" x "+std::to_string(instances));
        begin();
        auto &p=programs.at(program);
        const auto &layout=layouts.at(vao);
        auto next=state(p,layout);
        if(next!=pipeline){pipeline=next;[pass setRenderPipelineState:next];}
        const bool compare=depthTest&&bool(depthTarget);
        const auto op=compare?static_cast<MTLCompareFunction>(depthFunc-GL_NEVER):MTLCompareFunctionAlways;
        const auto depthKey=op*2+unsigned(compare&&depthWrite);
        auto &ds=depthStates[depthKey];
        if(!ds){
            auto *d=[MTLDepthStencilDescriptor new];
            d.depthCompareFunction=op;d.depthWriteEnabled=compare&&depthWrite;
            ds=[device newDepthStencilStateWithDescriptor:d];
        }
        if(depth!=ds){depth=ds;[pass setDepthStencilState:ds];}
        [pass setCullMode:!cull?MTLCullModeNone:cullMode==GL_FRONT?MTLCullModeFront:MTLCullModeBack];
        // Vertex shaders invert clip Y to preserve the framebuffer's GL row order.
        [pass setFrontFacingWinding:front==GL_CCW?MTLWindingClockwise:MTLWindingCounterClockwise];
        [pass setDepthBias:bias?offsetUnits:0 slopeScale:bias?offsetFactor:0 clamp:0];
        [pass setViewport:MTLViewport{double(int32_t(viewport.x)),double(int32_t(viewport.y)),
                                     double(viewport.w),double(viewport.h),0,1}];
        MTLScissorRect box={0,0,colorTarget.width,colorTarget.height};
        if(scissorTest){
            if(scissor.x>=box.width||scissor.y>=box.height)return;
            box.x=scissor.x;box.y=scissor.y;
            box.width=std::min<NSUInteger>(scissor.w,box.width-box.x);
            box.height=std::min<NSUInteger>(scissor.h,box.height-box.y);
            if(!box.width||!box.height)return;
        }
        [pass setScissorRect:box];
        if(p.vsSize)[pass setVertexBytes:p.values.data() length:(p.vsSize+15)&~15u atIndex:0];
        if(p.fsSize)[pass setFragmentBytes:p.values.data() length:(p.fsSize+15)&~15u atIndex:0];
        for(U index:p.active){
            const auto &v=layout.attrs[index];
            if(!v.enabled){
                [pass setVertexBytes:generic[index].data() length:16 atIndex:index+1];
                continue;
            }
            auto &b=buffers.at(v.buffer);
            check(b.data&&v.offset<b.size,"Missing vertex buffer");
            b.lastRead=serial;
            [pass setVertexBuffer:b.data offset:v.offset atIndex:index+1];
        }
        for(auto k:p.textures){
            const auto &field=p.fields[k];
            auto &t=images.at(units[field.unit]);
            check(t.data!=nil,"Missing texture");
            t.drawn=true;
            auto sampler=sample(t);
            if(field.vertex>=0){
                [pass setVertexTexture:t.data atIndex:field.vertex];
                [pass setVertexSamplerState:sampler atIndex:field.vertex];
            }
            if(field.fragment>=0){
                [pass setFragmentTexture:t.data atIndex:field.fragment];
                [pass setFragmentSamplerState:sampler atIndex:field.fragment];
            }
        }
        if(type){
            auto &b=buffers.at(layout.element);
            const U step=scalarBytes(type);
            check((step==2||step==4)&&start<=b.size&&count<=(b.size-start)/step,"Invalid index buffer");
            b.lastRead=serial;
            [pass drawIndexedPrimitives:shape(primitive) indexCount:count
                      indexType:step==2?MTLIndexTypeUInt16:MTLIndexTypeUInt32
                      indexBuffer:b.data indexBufferOffset:start instanceCount:instances];
        }else{
            [pass drawPrimitives:shape(primitive) vertexStart:start vertexCount:count instanceCount:instances];
        }
        ++draws;
    }

    // A frame slot is not a fence for an individual attribute. A vertex
    // buffer can be referenced by several consecutive command buffers even
    // when only a few bytes change. Recycle only after the last GPU read.
    void writable(Buffer &b,bool preserve){
        const Key finished=completed.load(std::memory_order_acquire);
        if(b.data&&b.data.length==b.size&&b.lastRead<=finished)return;
        auto previous=b.data;
        auto &slot=b.spare[b.spare[1].lastRead<b.spare[0].lastRead?1:0];
        if(slot.data&&slot.lastRead<=finished&&slot.data.length==b.size){
            b.data=slot.data;
        }else{
            b.data=[device newBufferWithLength:b.size options:MTLResourceStorageModeShared];
            check(b.data!=nil,"Buffer allocation");
        }
        if(previous&&previous.length==b.size){
            if(preserve)memcpy(b.data.contents,previous.contents,b.size);
            slot.data=previous;slot.lastRead=b.lastRead;
        }else{slot.data=nil;slot.lastRead=0;}
        b.lastRead=0;
    }
    void fill(const U *u,U n,bool patch){
        U base=patch?3:4;
        check(n>=base);
        U len=u[base-1],at=patch?u[1]:0;
        check(len<=maxBytes&&n==base+(len+3)/4);
        U boundID=u[0]==GL_ARRAY_BUFFER?array:layouts.at(vao).element;
        auto &b=buffers.at(boundID);
        if(!patch)b.size=len?len:u[2];
        check(b.size<=maxBytes&&at<=b.size&&len<=b.size-at);
        if(!b.size)return;
        writable(b,patch&&len!=b.size);
        if(len)memcpy(static_cast<uint8_t *>(b.data.contents)+at,u+base,len);
    }
    float *output(U name,U floats){
        auto &b=buffers.at(name);
        check(floats>0&&floats<=maxBytes/4&&b.size==floats*4,"Pose output size");
        writable(b,false);
        return static_cast<float *>(b.data.contents);
    }
    void pose(const U *u,U n) {
        check(n>=1);
        auto &b=buffers.at(u[0]);
        auto f=reinterpret_cast<const float *>(u+1);
        switch(current){
            case op_bindStrands:
                b.hair=std::make_unique<PelagicPose::Strands>(u,n);
                break;
            case op_moveStrands: {
                auto &h=b.hair;
                check(h&&h->tangent!=h->normal&&u[0]!=h->normal&&u[0]!=h->tangent);
                h->project(f,n-1,output(u[0],h->vertices),output(h->tangent,h->vertices),output(h->normal,h->vertices));
                break;
            }
            case op_bindSuit:
                b.suit=std::make_unique<PelagicPose::Suit>(u,n);
                break;
            case op_moveSuit: {
                auto &s=b.suit;
                check(s&&u[0]!=s->living);
                s->project(f,n-1,output(u[0],s->vertices),output(s->living,s->vertices/3*4));
                break;
            }
        }
    }
    Texture &bound(){return images.at(units[unit]);}
    void storage(Texture &t, U target,U format,U w,U h,U d,U levels,bool render=false){
        check(w>0&&h>0&&d>0&&w<=16384&&h<=16384&&d<=2048&&uint64_t(w)*h*d<=67108864);
        auto *desc=[MTLTextureDescriptor new];
        desc.textureType=target==GL_TEXTURE_3D?MTLTextureType3D:target==GL_TEXTURE_2D_ARRAY?
            MTLTextureType2DArray:target==GL_TEXTURE_CUBE_MAP?MTLTextureTypeCube:MTLTextureType2D;
        desc.width=w;desc.height=h;
        desc.depth=target==GL_TEXTURE_3D?d:1;
        desc.arrayLength=target==GL_TEXTURE_2D_ARRAY?d:1;
        desc.pixelFormat=textureFormat(format);
        desc.mipmapLevelCount=levels;
        bool isDepth=desc.pixelFormat==MTLPixelFormatDepth32Float;
        desc.storageMode=(render||isDepth)?MTLStorageModePrivate:MTLStorageModeShared;
        desc.usage=MTLTextureUsageShaderRead;
        if(render||isDepth||desc.textureType==MTLTextureType2D)
            desc.usage|=MTLTextureUsageRenderTarget;
        t.data=[device newTextureWithDescriptor:desc];t.drawn=false;
        check(t.data!=nil,"Texture allocation");
    }
    // A texture can be referenced by an older in-flight frame. Orphan the
    // old allocation before replacing its entire base level.
    void detach(Texture &t,U level,U w,U h){
        if(t.drawn&&level==0&&t.data.textureType==MTLTextureType2D&&w==t.data.width&&h==t.data.height){
            auto *desc=[MTLTextureDescriptor texture2DDescriptorWithPixelFormat:t.data.pixelFormat
                width:w height:h mipmapped:t.data.mipmapLevelCount>1];
            desc.storageMode=MTLStorageModeShared;
            desc.usage=t.data.usage;
            t.data=[device newTextureWithDescriptor:desc];t.drawn=false;
            check(t.data!=nil,"Texture replacement");
        }
    }
    void uploadMap(const U *u,U n){
        check(n==4&&u[0]<mapNames.count&&u[3]<=1,"Map index");
        auto &t=bound();
        U w=u[1],h=u[2];
        detach(t,0,w,h);
        auto dst=t.data;
        check(dst&&!t.drawn&&dst.textureType==MTLTextureType2D&&
              dst.storageMode==MTLStorageModeShared&&dst.width==w&&dst.height==h&&
              (dst.pixelFormat==MTLPixelFormatRGBA8Unorm||dst.pixelFormat==MTLPixelFormatRGBA8Unorm_sRGB),
              "Map destination");
        NSURL *url=[assetRoot URLByAppendingPathComponent:mapNames[u[0]]];
        bool ok=PelagicMaps::decode(url,w,h,u[3],[&](const void *bytes,size_t stride){
            [dst replaceRegion:MTLRegionMake2D(0,0,w,h) mipmapLevel:0 withBytes:bytes bytesPerRow:stride];
        });
        check(ok,"Map decode");
    }
    void upload(const U *u,U n,bool sub,bool volume){
        const U fields=volume?(sub?10:9):8;
        check(n>=fields+1&&u[fields]<=maxBytes&&n==fields+1+(u[fields]+3)/4);
        const U *dim=u+(sub?(volume?5:4):3);
        const U w=dim[0],h=dim[1],d=volume?dim[2]:1,level=u[1];
        const U format=u[fields-2],type=u[fields-1];
        const bool cube=u[0]>=GL_TEXTURE_CUBE_MAP_POSITIVE_X&&u[0]<=GL_TEXTURE_CUBE_MAP_NEGATIVE_Z;
        auto &t=bound();
        if(!sub&&(!cube||!t.data))storage(t,cube?GL_TEXTURE_CUBE_MAP:u[0],u[2],w,h,d,1);
        if(!u[fields])return;
        detach(t,level,w,h);
        const size_t components=(format==GL_RED||format==GL_RED_INTEGER)?1:
                              (format==GL_RG||format==GL_RG_INTEGER)?2:format==GL_RGB?3:4;
        const size_t pixel=scalarBytes(type)*components;
        const size_t stride=((unpackRow?unpackRow:w)*pixel+align-1)/align*align;
        const size_t plane=stride*(unpackHeight?unpackHeight:h),head=skipX*pixel+skipY*stride;
        const U x=sub?u[2]:0,y=sub?u[3]:0,slice=cube?u[0]-GL_TEXTURE_CUBE_MAP_POSITIVE_X:0;
        const U layer=volume&&sub?u[4]:0;
        check(t.data&&w&&h&&d&&level<t.data.mipmapLevelCount&&w+x<=t.data.width&&h+y<=t.data.height);
        check(head+plane*(d-1)+stride*(h-1)+w*pixel<=u[fields],"Bad texture length");
        const uint8_t *bytes=reinterpret_cast<const uint8_t *>(u+fields+1)+head;
        if(t.data.textureType==MTLTextureType2DArray){
            check(layer+d<=t.data.arrayLength);
            for(U i=0;i<d;i++)[t.data replaceRegion:MTLRegionMake2D(x,y,w,h) mipmapLevel:level
                slice:i+layer withBytes:bytes+i*plane bytesPerRow:stride bytesPerImage:0];
        }else{
            [t.data replaceRegion:MTLRegionMake3D(x,y,layer,w,h,d) mipmapLevel:level slice:slice
                withBytes:bytes bytesPerRow:stride bytesPerImage:volume?plane:0];
        }
    }

    void run(NSData *data){
        check(data.length>0 && data.length%4==0 && data.length<=maxBytes);
        const U *cursor=static_cast<const U *>(data.bytes), *end=cursor+data.length/4;
        while(cursor<end){
            const U header=*cursor++,n=header>>8;
            current=header&255;
            const U *u=cursor;
            const float *f=reinterpret_cast<const float *>(cursor);
            check(current>0&&current<sizeof(sizes)&&n<=end-cursor&&(!sizes[current]||sizes[current]==n));
            cursor+=n;
            if((current>=op_uniform1f&&current<=op_uniform4ui)||
               (current>=op_uniform1fv&&current<=op_uniformMatrix4fv)){
                uniform(u,n);continue;
            }
            if(current>=op_vertexAttrib1f&&current<=op_vertexAttrib4f){
                check(u[0]<generic.size());
                memcpy(generic[u[0]].data(),f+1,(n-1)*4);continue;
            }
            switch(current){
                case op_bundledMap:uploadMap(u,n);break;
                case op_motionFrame:{
                    check(n==93);
                    auto depth=images.at(u[0]).data;
                    check(depth&&depth.pixelFormat==MTLPixelFormatDepth32Float&&
                          depth.width==presentWidth&&depth.height==presentHeight,"Motion depth");
                    for(U i=1;i<n;i++)check(std::isfinite(f[i]),"Motion transform");
                    motion=[PelagicMotion new];
                    motion.depth=depth;
                    motion.parameters=[NSData dataWithBytes:f+1 length:92*sizeof(float)];
                    break;
                }
                case op_bindStrands:case op_moveStrands:case op_bindSuit:case op_moveSuit:pose(u,n);break;
                case op_createBuffer:buffers.emplace(u[0],Buffer{});break;
                case op_deleteBuffer:buffers.erase(u[0]);break;
                case op_bindBuffer:
                    if(u[0]==GL_ARRAY_BUFFER)array=u[1];
                    else if(u[0]==GL_ELEMENT_ARRAY_BUFFER)layouts.at(vao).element=u[1];
                    else throw std::runtime_error("Unexpected buffer target");
                    break;
                case op_bufferData:case op_bufferSubData:fill(u,n,current==op_bufferSubData);break;
                case op_createVertexArray:layouts.emplace(u[0],Layout{});break;
                case op_deleteVertexArray:layouts.erase(u[0]);break;
                case op_bindVertexArray:vao=u[0];break;
                case op_enableVertexAttribArray:case op_disableVertexAttribArray:
                    layouts.at(vao).attrs.at(u[0]).enabled=current==op_enableVertexAttribArray;break;
                case op_vertexAttribDivisor:layouts.at(vao).attrs.at(u[0]).divisor=u[1];break;
                case op_vertexAttribIPointer:case op_vertexAttribPointer:{
                    auto &a=layouts.at(vao).attrs.at(u[0]);
                    a.buffer=array;a.size=u[1];a.type=u[2];a.normalized=n==6&&u[3];
                    a.stride=u[n-2]?u[n-2]:u[1]*scalarBytes(u[2]);a.offset=u[n-1];
                    check(a.stride>0 && a.stride<=2048 && a.size>0&&a.size<=4);
                    break;
                }
                case op_anisotropyLimit:
                    maxAnisotropy=std::clamp(u[0],1u,8u);
                    for(auto &entry:images)entry.second.sampler=nil;
                    break;
                case op_linkShaderPair:link(u[0],u[1]);break;
                case op_useProgram:program=u[0];break;
                case op_deleteProgram:programs.erase(u[0]);break;
                case op_createFramebuffer:targets.emplace(u[0],Framebuffer{});break;
                case op_deleteFramebuffer:targets.erase(u[0]);break;
                case op_bindFramebuffer:
                    check(n==2);
                    if(boundFB!=u[1]){
                        if(clearMask)begin();
                        close();boundFB=u[1];
                    }
                    break;
                case op_createRenderbuffer:case op_createTexture:images.emplace(u[0],Texture{});break;
                case op_deleteRenderbuffer:case op_deleteTexture:images.erase(u[0]);break;
                case op_bindRenderbuffer:renderbuffer=u[1];break;
                case op_renderbufferStorage:storage(images.at(renderbuffer),GL_TEXTURE_2D,u[1],u[2],u[3],1,1,true);break;
                case op_framebufferRenderbuffer:case op_framebufferTexture2D:case op_framebufferTexture2DMS:{
                    close();
                    auto &fb=targets.at(boundFB);
                    if(current==op_framebufferTexture2DMS)fb.samples=u[5];
                    if(u[1]==GL_COLOR_ATTACHMENT0)fb.color=u[3];else fb.depth=u[3];
                    break;
                }
                case op_activeTexture:unit=u[0]-GL_TEXTURE0;check(unit<units.size());break;
                case op_bindTexture:units[unit]=u[1];break;
                case op_texStorage2D:case op_texStorage3D:
                    storage(bound(),u[0],u[2],u[3],u[4],n==6?u[5]:1,u[1]);break;
                case op_texImage2D:case op_texImage3D:case op_texSubImage2D:case op_texSubImage3D:
                    upload(u,n,current==op_texSubImage2D||current==op_texSubImage3D,
                         current==op_texImage3D||current==op_texSubImage3D);break;
                case op_pixelStorei:
                    check(u[1]<=16384);
                    switch(u[0]){
                        case GL_UNPACK_ALIGNMENT:align=u[1];check(align==1||align==2||align==4||align==8);break;
                        case GL_UNPACK_ROW_LENGTH:unpackRow=u[1];break;
                        case GL_UNPACK_IMAGE_HEIGHT:unpackHeight=u[1];break;
                        case GL_UNPACK_SKIP_ROWS:skipY=u[1];break;
                        case GL_UNPACK_SKIP_PIXELS:skipX=u[1];break;
                    }
                    break;
                case op_texParameteri:case op_texParameterf:{
                    auto &t=bound();
                    t.sampler=nil;
                    switch(u[1]){
                        case GL_TEXTURE_COMPARE_MODE:
                            check(u[2]==0||u[2]==GL_COMPARE_REF_TO_TEXTURE);
                            t.comparison=u[2];break;
                        case GL_TEXTURE_COMPARE_FUNC:
                            check(u[2]>=GL_NEVER&&u[2]<=GL_ALWAYS);
                            t.reference=u[2];break;
                        case GL_TEXTURE_MIN_FILTER:t.min=u[2];break;
                        case GL_TEXTURE_MAG_FILTER:t.mag=u[2];break;
                        case GL_TEXTURE_WRAP_S:t.s=u[2];break;
                        case GL_TEXTURE_WRAP_T:t.t=u[2];break;
                        case GL_TEXTURE_WRAP_R:t.r=u[2];break;
                        case 34046:t.aniso=(U)std::clamp(f[2],1.f,16.f);break;
                    }
                    break;
                }
                case op_generateMipmap:{
                    auto texture=bound().data;
                    if(texture.mipmapLevelCount>1){
                        close();
                        auto encoder=[command blitCommandEncoder];
                        [encoder generateMipmapsForTexture:texture];
                        [encoder endEncoding];
                    }
                    break;
                }
                case op_scissor:scissor={u[0],u[1],u[2],u[3]};break;
                case op_viewport:viewport={u[0],u[1],u[2],u[3]};break;
                case op_enable:case op_disable:capability(u[0],current==op_enable);break;
                case op_clearColor:color={f[0],f[1],f[2],f[3]};break;
                case op_clearDepth:z=f[0];break;
                case op_clear:close();clearMask|=u[0];break;
                case op_colorMask:colorMask=static_cast<MTLColorWriteMask>(
                    (u[0]?MTLColorWriteMaskRed:0)|(u[1]?MTLColorWriteMaskGreen:0)|
                    (u[2]?MTLColorWriteMaskBlue:0)|(u[3]?MTLColorWriteMaskAlpha:0));break;
                case op_depthMask:depthWrite=u[0];break;
                case op_depthFunc:depthFunc=u[0];check(u[0]>=GL_NEVER&&u[0]<=GL_ALWAYS);break;
                case op_cullFace:cullMode=u[0];break;
                case op_frontFace:front=u[0];break;
                case op_polygonOffset:offsetFactor=f[0];offsetUnits=f[1];break;
                case op_blendEquation:case op_blendEquationSeparate:opRGB=u[0];opAlpha=u[n-1];break;
                case op_blendFunc:case op_blendFuncSeparate:
                    srcRGB=u[0];dstRGB=u[1];srcAlpha=u[n-2];dstAlpha=u[n-1];break;
                case op_drawArrays:case op_drawArraysInstanced:draw(u[0],u[2],n==4?u[3]:1,0,u[1]);break;
                case op_drawElements:case op_drawElementsInstanced:draw(u[0],u[1],n==5?u[4]:1,u[2],u[3]);break;
                case op_drawBuffers:case op_invalidateFramebuffer:case op_clearStencil:
                case op_stencilFunc:case op_stencilMask:case op_stencilOp:case op_lineWidth:break;
                default:throw std::runtime_error("Unsupported operation");
            }
        }
    }
};
} // namespace RideGPU

using namespace RideGPU;
static NSString *stringify(id obj){
    NSData *data=[NSJSONSerialization dataWithJSONObject:obj options:0 error:nil];
    return [[NSString alloc] initWithData:data encoding:NSUTF8StringEncoding]?:@"null";
}

@interface PelagicDraw ()
@property (atomic, readwrite) double gpuSeconds;
@property (atomic, readwrite) NSUInteger gpuFrames;
@property (atomic, readwrite, copy) NSDictionary *stageTotals;
@end

@implementation PelagicDraw {
    dispatch_queue_t _worker;
    Renderer _gpu;
}
- (nullable instancetype)initWithQueue:(id<MTLCommandQueue>)queue diagnostics:(BOOL)diagnostics {
    self=[super init];
    if(self){
        _worker=dispatch_queue_create("Pelagic.scene",dispatch_queue_attr_make_with_qos_class(
            DISPATCH_QUEUE_SERIAL,QOS_CLASS_USER_INTERACTIVE,0));
        _gpu.queue=queue;
        _gpu.device=queue.device;
        _gpu.diagnostics=diagnostics;
        _stageTotals=@{};
        if(diagnostics&&[NSProcessInfo.processInfo.arguments containsObject:@"--passes"]&&
           [queue.device supportsCounterSampling:MTLCounterSamplingPointAtStageBoundary]){
            for(id<MTLCounterSet> counters in queue.device.counterSets){
                if([counters.name isEqualToString:MTLCommonCounterSetTimestamp])_gpu.stamps=counters;
            }
        }
        _gpu.layouts[0]=Layout{};
        NSURL *base=[NSBundle.mainBundle.bundleURL URLByAppendingPathComponent:@"PelagicData"];
        NSURL *library=[base URLByAppendingPathComponent:@"Pelagic.metallib"];
        #if TARGET_OS_SIMULATOR
        NSURL *sim=[base URLByAppendingPathComponent:@"Pelagic-sim.metallib"];
        if([sim checkResourceIsReachableAndReturnError:nil])library=sim;
        #endif
        NSError *error=nil;
        _gpu.library=[queue.device newLibraryWithURL:library error:&error];
        if(!_gpu.library)return nil;
        NSData *meta=[NSData dataWithContentsOfURL:[base URLByAppendingPathComponent:@"Shaders.json"]];
        if(!meta)return nil;
        _gpu.catalog=[NSJSONSerialization JSONObjectWithData:meta options:0 error:nil];
        if(![_gpu.catalog isKindOfClass:NSDictionary.class])return nil;
        _gpu.assetRoot=base;
        _gpu.mapNames=PelagicMaps::names(base);
        _gpu.programKeys=[_gpu.catalog.allKeys sortedArrayUsingSelector:@selector(compare:)];
    }
    return self;
}
- (NSString *)query:(NSString *)message {
    NSDictionary *cmd=[NSJSONSerialization JSONObjectWithData:[message dataUsingEncoding:NSUTF8StringEncoding] options:0 error:nil];
    if(![cmd isKindOfClass:NSDictionary.class])return @"null";
    if(![cmd[@"command"] isEqual:@"open"])return @"null";
    NSMutableArray *result=[NSMutableArray arrayWithCapacity:_gpu.programKeys.count];
    for(NSString *key in _gpu.programKeys){
        NSDictionary *item=_gpu.catalog[key];
        [result addObject:@[key,@{@"u":item[@"u"],@"a":item[@"a"]}]];
    }
    return stringify(@{@"programs":result,@"maps":_gpu.mapNames});
}
- (void)execute:(NSData *)commands width:(NSInteger)width height:(NSInteger)height
          frame:(BOOL)present completion:(void (^)(id<MTLTexture>, NSInteger, NSString *, double, PelagicMotion *))completion {
    dispatch_async(_worker,^{
        @autoreleasepool {
            auto &gpu=self->_gpu;
            CFTimeInterval begin=CACurrentMediaTime();
            NSString *failure=nil;
            id<MTLTexture> texture=nil;
            NSInteger slot=-1;
            try {
                if(gpu.lastError)throw std::runtime_error(gpu.lastError.UTF8String);
                gpu.prepare((U)width,(U)height);
                gpu.run(commands);
                if(present){
                    const auto serial=gpu.serial;
                    [gpu.command addCompletedHandler:^(id<MTLCommandBuffer> finished){
                        self->_gpu.completed.store(serial,std::memory_order_release);
                    }];
                    if(gpu.timing){
                        auto sample=std::move(gpu.timing);
                        [gpu.command addCompletedHandler:^(id<MTLCommandBuffer> completed){
                            if(completed.status==MTLCommandBufferStatusCompleted)
                                self.stageTotals=sample->totals(self.stageTotals);
                        }];
                    }
                    if(gpu.diagnostics){
                        [gpu.command addCompletedHandler:^(id<MTLCommandBuffer> cmd){
                            self.gpuSeconds+=std::max(0.,cmd.GPUEndTime-cmd.GPUStartTime);
                            self.gpuFrames+=1;
                            if(cmd.status==MTLCommandBufferStatusError){
                                NSString *reason=cmd.error.localizedDescription;
                                dispatch_async(self->_worker,^{self->_gpu.lastError=reason;});
                            }
                        }];
                    }
                    gpu.finish();
                    slot=gpu.active;
                    auto &dst=gpu.slots[slot];
                    dst.used=true;texture=dst.color;gpu.active=-1;
                }
            }catch(const std::exception &error){
                failure=[NSString stringWithFormat:@"%s at command %u, draw %u",error.what(),gpu.current,gpu.draws];
                gpu.close();gpu.command=nil;
            }
            double ms=(CACurrentMediaTime()-begin)*1000;
            PelagicMotion *info=present?gpu.motion:nil;
            dispatch_async(dispatch_get_main_queue(),^{completion(texture,slot,failure,ms,info);});
        }
    });
}
- (void)retire:(NSInteger)slot {
    if(slot>=0&&slot<3)dispatch_async(_worker,^{self->_gpu.slots[slot].used=false;});
}
@end

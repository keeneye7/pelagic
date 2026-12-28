#pragma once
#import <Metal/Metal.h>

// Optional stage timestamps. Keep samples off the gameplay path and return
// only anonymous target dimensions, stage ticks and a count per target.
namespace RideGPU {
struct PassTiming {
    static constexpr NSUInteger limit=24;
    id<MTLCounterSampleBuffer> buffer=nil;
    NSMutableArray<NSString *> *labels=nil;
    explicit PassTiming(id<MTLDevice> device,id<MTLCounterSet> stamps) {
        auto *desc=[MTLCounterSampleBufferDescriptor new];
        desc.counterSet=stamps;
        desc.storageMode=MTLStorageModeShared;
        desc.sampleCount=limit*4;
        buffer=[device newCounterSampleBufferWithDescriptor:desc error:nil];
        labels=[NSMutableArray arrayWithCapacity:limit];
    }
    void mark(MTLRenderPassDescriptor *pass,id<MTLTexture> tex,bool screen,bool depth) {
        const auto i=labels.count;
        if(!buffer||i>=limit)return;
        [labels addObject:[NSString stringWithFormat:@"%lux%lu-%@",(unsigned long)tex.width,
            (unsigned long)tex.height,screen?@"screen":depth?@"scene":@"color"]];
        auto *mark=pass.sampleBufferAttachments[0];
        mark.sampleBuffer=buffer;
        mark.startOfVertexSampleIndex=4*i;
        mark.endOfVertexSampleIndex=4*i+1;
        mark.startOfFragmentSampleIndex=4*i+2;
        mark.endOfFragmentSampleIndex=4*i+3;
    }
    NSDictionary *totals(NSDictionary *prior) const {
        if(!labels.count)return prior;
        NSData *data=[buffer resolveCounterRange:NSMakeRange(0,labels.count*4)];
        if(data.length!=labels.count*4*sizeof(MTLCounterResultTimestamp))return prior;
        const auto *p=static_cast<const MTLCounterResultTimestamp *>(data.bytes);
        NSMutableDictionary *result=[prior mutableCopy];
        for(NSString *label in labels){
            const uint64_t v=p[0].timestamp,w=p[1].timestamp,f=p[2].timestamp,g=p[3].timestamp;
            p+=4;
            if(w<v||g<f||w==MTLCounterErrorValue||g==MTLCounterErrorValue)continue;
            auto *rec=(NSArray<NSNumber *> *)result[label];
            result[label]=@[@(rec[0].unsignedLongLongValue+1),@(rec[1].unsignedLongLongValue+w-v),
                            @(rec[2].unsignedLongLongValue+g-f)];
        }
        return [result copy];
    }
};
}

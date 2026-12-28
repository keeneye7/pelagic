#include "../Sources/BundledMaps.hpp"
#include <cstdio>

int main(int argc,char **argv){
    @autoreleasepool {
        if(argc!=2)return 2;
        NSURL *root=[NSURL fileURLWithPath:[NSString stringWithUTF8String:argv[1]] isDirectory:YES];
        for(NSString *map in PelagicMaps::names(root)){
            @autoreleasepool {
                NSURL *file=[root URLByAppendingPathComponent:map];
                auto source=CGImageSourceCreateWithURL((__bridge CFURLRef)file,nullptr);
                if(!source)return 3;
                NSDictionary *info=CFBridgingRelease(CGImageSourceCopyPropertiesAtIndex(source,0,nullptr));
                CFRelease(source);
                size_t w=[info[(__bridge NSString *)kCGImagePropertyPixelWidth] unsignedIntegerValue];
                size_t h=[info[(__bridge NSString *)kCGImagePropertyPixelHeight] unsignedIntegerValue];
                printf("%s %zu %zu",map.UTF8String,w,h);
                for(int flip=0;flip<2;flip++){
                    bool good=PelagicMaps::decode(file,w,h,flip,[&](const void *bytes,size_t stride){
                        auto data=static_cast<const uint8_t *>(bytes);
                        for(size_t y=0;y<19;y++){
                            for(size_t x=0;x<19;x++){
                                const uint8_t *p=data+stride*(y*(h-1)/18)+4*(x*(w-1)/18);
                                printf(" %u %u %u %u",p[0],p[1],p[2],p[3]);
                            }
                        }
                    });
                    if(!good)return 4;
                }
                printf("\n");
            }
        }
    }
}

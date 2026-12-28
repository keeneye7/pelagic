#pragma once
#import <Foundation/Foundation.h>
#import <CoreGraphics/CoreGraphics.h>
#import <ImageIO/ImageIO.h>

// The client receives only these immutable, local JPEGs and sends a numeric
// slot. No client-supplied name ever reaches a file API.
namespace PelagicMaps {
inline NSArray<NSString *> *names(NSURL *root) {
    NSMutableArray *result=[NSMutableArray array];
    // Limit the fast path to maps that match WKWebView in both directions.
    // Chroma upsampling differs on some lighting and normal maps.
    for(NSString *map in @[
        @"art/pali-diff.jpg",@"art/pali-nor_gl.jpg",@"art/paving.jpg",
        @"art/sky-dusk.jpg",@"art/sky-haze.jpg",@"art/sky-midday.jpg",@"art/sky-overcast.jpg",
        @"art/snowV1.jpg",@"art/snowV1Piste.jpg",@"art/snowV1Plume.jpg",
        @"art/strata-slope.jpg",@"art/strata.jpg",@"art/wind-field.jpg",@"art/wind-slope.jpg",
        @"atlas/yosemite-sky.jpg",@"atlas/yosemite-surface.jpg",
        @"atlas/zion-sky.jpg",@"atlas/zion-surface.jpg",
        @"bernard/albedo.jpg",@"bernard/solar.jpg",@"verbier/silva.jpg"
    ]){
        if([[root URLByAppendingPathComponent:map] checkResourceIsReachableAndReturnError:nil])
            [result addObject:map];
    }
    return result;
}

// Draw straight into an RGBA8 buffer in the same orientation and sRGB space
// as Canvas getImageData. This is only used for opaque, whole JPEG uploads.
template<class Store>
inline bool decode(NSURL *file,size_t w,size_t h,bool flip,Store store) {
    if(!file.isFileURL||!w||!h||w>8192||h>8192||w*h>16777216)return false;
    auto source=CGImageSourceCreateWithURL((__bridge CFURLRef)file,nullptr);
    if(!source)return false;
    auto image=CGImageSourceCreateImageAtIndex(source,0,nullptr);
    CFRelease(source);
    if(!image)return false;
    if(CGImageGetWidth(image)!=w||CGImageGetHeight(image)!=h){
        CGImageRelease(image);return false;
    }
    auto space=CGColorSpaceCreateWithName(kCGColorSpaceSRGB);
    size_t stride=(w*4+63)&~size_t(63);
    auto context=CGBitmapContextCreate(nullptr,w,h,8,stride,space,
        (uint32_t)kCGImageAlphaPremultipliedLast|(uint32_t)kCGBitmapByteOrder32Big);
    CGColorSpaceRelease(space);
    if(context){
        CGContextSetBlendMode(context,kCGBlendModeCopy);
        CGContextSetInterpolationQuality(context,kCGInterpolationNone);
        if(flip){
            CGContextTranslateCTM(context,0,h);
            CGContextScaleCTM(context,1,-1);
        }
        CGContextDrawImage(context,CGRectMake(0,0,w,h),image);
        store(CGBitmapContextGetData(context),stride);
        CGContextRelease(context);
    }
    CGImageRelease(image);
    return context!=nullptr;
}
}

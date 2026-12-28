#pragma once
#import <Metal/Metal.h>
#include <array>
#include <vector>
#include <string>
#include <memory>
#include <unordered_map>
#include <stdexcept>
#include <algorithm>
#include <cmath>
#include "DrawTypes.h"
#include "../Generated/Codes.h"

namespace RideGPU {
using U=uint32_t;
using Key=uint64_t;
constexpr U maxBytes=64*1024*1024;
inline void check(bool ok,const char *reason="Invalid command"){
    if (!ok) throw std::runtime_error(reason);
}
inline void mix(Key &hash,Key value){ hash=(hash^value)*1099511628211ULL; }
inline U scalarBytes(U raw){
    switch(raw){
        case GL_BYTE:case GL_UNSIGNED_BYTE:return 1;
        case GL_HALF_FLOAT:case GL_SHORT:case GL_UNSIGNED_SHORT:return 2;
        case GL_FLOAT:case GL_INT:case GL_UNSIGNED_INT:return 4;
        default: throw std::runtime_error("Unsupported scalar");
    }
}
inline MTLVertexFormat vertexFormat(U type,U size,bool normalized){
    check(size>=1&&size<=4);
    MTLVertexFormat first=MTLVertexFormatInvalid,base=MTLVertexFormatInvalid;
    switch(type){
        case GL_UNSIGNED_BYTE:
            first=normalized?MTLVertexFormatUCharNormalized:MTLVertexFormatUChar;
            base=normalized?MTLVertexFormatUChar2Normalized:MTLVertexFormatUChar2;break;
        case GL_BYTE:
            first=normalized?MTLVertexFormatCharNormalized:MTLVertexFormatChar;
            base=normalized?MTLVertexFormatChar2Normalized:MTLVertexFormatChar2;break;
        case GL_UNSIGNED_SHORT:
            first=normalized?MTLVertexFormatUShortNormalized:MTLVertexFormatUShort;
            base=normalized?MTLVertexFormatUShort2Normalized:MTLVertexFormatUShort2;break;
        case GL_SHORT:
            first=normalized?MTLVertexFormatShortNormalized:MTLVertexFormatShort;
            base=normalized?MTLVertexFormatShort2Normalized:MTLVertexFormatShort2;break;
        case GL_FLOAT:first=MTLVertexFormatFloat;base=MTLVertexFormatFloat2;break;
        case GL_HALF_FLOAT:first=MTLVertexFormatHalf;base=MTLVertexFormatHalf2;break;
        case GL_INT:first=MTLVertexFormatInt;base=MTLVertexFormatInt2;break;
        case GL_UNSIGNED_INT:first=MTLVertexFormatUInt;base=MTLVertexFormatUInt2;break;
        default:throw std::runtime_error("Unknown vertex format");
    }
    return size==1?first:static_cast<MTLVertexFormat>(base+size-2);
}
inline MTLPixelFormat textureFormat(U raw){
    switch(raw){
        case GL_RGB:case GL_RGB8:case GL_RGBA:case GL_RGBA8:return MTLPixelFormatRGBA8Unorm;
        case GL_SRGB8_ALPHA8:return MTLPixelFormatRGBA8Unorm_sRGB;
        case GL_RED:case GL_R8:return MTLPixelFormatR8Unorm;
        case GL_RG:case GL_RG8:return MTLPixelFormatRG8Unorm;
        case GL_R16F:return MTLPixelFormatR16Float;
        case GL_RG16F:return MTLPixelFormatRG16Float;
        case GL_RGBA16F:return MTLPixelFormatRGBA16Float;
        case GL_R32F:return MTLPixelFormatR32Float;
        case GL_RG32F:return MTLPixelFormatRG32Float;
        case GL_RGBA32F:return MTLPixelFormatRGBA32Float;
        case GL_R16UI:return MTLPixelFormatR16Uint;
        case GL_R32UI:return MTLPixelFormatR32Uint;
        case GL_RGBA8UI:return MTLPixelFormatRGBA8Uint;
        case GL_DEPTH_COMPONENT:case GL_DEPTH_COMPONENT16:case GL_DEPTH_COMPONENT24:case GL_DEPTH_COMPONENT32F:
        case GL_DEPTH24_STENCIL8:case GL_DEPTH_STENCIL:return MTLPixelFormatDepth32Float;
        default: throw std::runtime_error("Unsupported image format "+std::to_string(raw));
    }
}
inline MTLBlendFactor factor(U raw){
    switch(raw){
        case GL_ZERO:return MTLBlendFactorZero;
        case GL_ONE:return MTLBlendFactorOne;
        case GL_SRC_ALPHA:return MTLBlendFactorSourceAlpha;
        case GL_ONE_MINUS_SRC_ALPHA:return MTLBlendFactorOneMinusSourceAlpha;
        case GL_SRC_COLOR:return MTLBlendFactorSourceColor;
        case GL_ONE_MINUS_SRC_COLOR:return MTLBlendFactorOneMinusSourceColor;
        case GL_DST_ALPHA:return MTLBlendFactorDestinationAlpha;
        case GL_ONE_MINUS_DST_ALPHA:return MTLBlendFactorOneMinusDestinationAlpha;
        case GL_DST_COLOR:return MTLBlendFactorDestinationColor;
        case GL_ONE_MINUS_DST_COLOR:return MTLBlendFactorOneMinusDestinationColor;
        default:throw std::runtime_error("Unsupported blend factor");
    }
}
inline MTLBlendOperation equation(U value){
    switch(value){
        case GL_FUNC_SUBTRACT:return MTLBlendOperationSubtract;
        case GL_FUNC_REVERSE_SUBTRACT:return MTLBlendOperationReverseSubtract;
        case GL_MIN:return MTLBlendOperationMin;
        case GL_MAX:return MTLBlendOperationMax;
        default:return MTLBlendOperationAdd;
    }
}
inline MTLPrimitiveType shape(U primitive){
    switch(primitive){
        case GL_TRIANGLES:return MTLPrimitiveTypeTriangle;
        case GL_POINTS:return MTLPrimitiveTypePoint;
        case GL_TRIANGLE_STRIP:return MTLPrimitiveTypeTriangleStrip;
        case GL_LINES:return MTLPrimitiveTypeLine;
        case GL_LINE_STRIP:return MTLPrimitiveTypeLineStrip;
        default:throw std::runtime_error("Unsupported primitive");
    }
}
inline MTLSamplerAddressMode wrap(U value){
    if (value==GL_REPEAT) return MTLSamplerAddressModeRepeat;
    if (value==GL_MIRRORED_REPEAT) return MTLSamplerAddressModeMirrorRepeat;
    return MTLSamplerAddressModeClampToEdge;
}
inline MTLSamplerMinMagFilter filter(U value){
    if(value==GL_NEAREST||value==GL_NEAREST_MIPMAP_NEAREST||value==GL_NEAREST_MIPMAP_LINEAR)
        return MTLSamplerMinMagFilterNearest;
    return MTLSamplerMinMagFilterLinear;
}
inline MTLSamplerMipFilter mip(U value){
    if (value==GL_NEAREST||value==GL_LINEAR) return MTLSamplerMipFilterNotMipmapped;
    if (value==GL_NEAREST_MIPMAP_NEAREST||value==GL_LINEAR_MIPMAP_NEAREST) return MTLSamplerMipFilterNearest;
    return MTLSamplerMipFilterLinear;
}
inline U components(U type){
    switch(type){
        case GL_FLOAT_VEC2:case GL_INT_VEC2:return 2;
        case GL_FLOAT_VEC3:case GL_INT_VEC3:return 3;
        case GL_FLOAT_VEC4:case GL_INT_VEC4:case GL_FLOAT_MAT2:return 4;
        case GL_FLOAT_MAT3:return 9;
        case GL_FLOAT_MAT4:return 16;
        default:return 1;
    }
}
}

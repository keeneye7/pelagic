#import <Foundation/Foundation.h>
#import <Metal/Metal.h>

NS_ASSUME_NONNULL_BEGIN

NS_SWIFT_SENDABLE
@interface PelagicMotion : NSObject
@property (nonatomic, strong) id<MTLTexture> depth;
@property (nonatomic, copy) NSData *parameters;
@end

/// Owns a single serial graphics context. No graphics object, buffer pointer or
/// external path crosses the scripting boundary.
NS_SWIFT_SENDABLE
@interface PelagicDraw : NSObject
- (nullable instancetype)initWithQueue:(id<MTLCommandQueue>)queue diagnostics:(BOOL)diagnostics;
@property (atomic, readonly) double gpuSeconds;
@property (atomic, readonly) NSUInteger gpuFrames;
@property (atomic, readonly, copy) NSDictionary *stageTotals;
- (NSString *)query:(NSString *)message;
- (void)execute:(NSData *)commands width:(NSInteger)width height:(NSInteger)height
          frame:(BOOL)present completion:(void (^)(id<MTLTexture> _Nullable texture,
                                                NSInteger slot, NSString * _Nullable failure,
                                                double milliseconds, PelagicMotion * _Nullable motion))completion;
- (void)retire:(NSInteger)slot;
@end

NS_ASSUME_NONNULL_END

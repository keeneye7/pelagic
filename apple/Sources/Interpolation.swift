#if canImport(MetalFX) && compiler(>=6.2)
import Metal
import MetalFX

// A history belongs to one unchanging render resolution. Inputs are on the
// renderer's queue and the generated frame goes through the regular spatial
// pass. No HUD, text, control or Bluetooth value is ever interpolated.
@available(iOS 26.0,*)
final class Interpolation {
    private let fx: MTLFXFrameInterpolator
    private let compute: MTLComputePipelineState
    private let depth, velocity, middle: MTLTexture
    private let previous: MTLTexture?
    private var ready = false
    let w,h: Int

    init?(_ device: MTLDevice, _ image: MTLTexture) {
        guard MTLFXFrameInterpolatorDescriptor.supportsDevice(device),
              let library = device.makeDefaultLibrary(),
              let kernel = library.makeFunction(name:"pelagicVelocity"),
              let pipeline = try? device.makeComputePipelineState(function:kernel) else { return nil }
        let width = image.width, height = image.height
        let d = MTLFXFrameInterpolatorDescriptor()
        d.inputWidth = width; d.inputHeight = height
        d.outputWidth = width; d.outputHeight = height
        d.colorTextureFormat = image.pixelFormat
        d.outputTextureFormat = image.pixelFormat
        d.depthTextureFormat = .r32Float
        d.motionTextureFormat = .rg16Float
        var internalHistory = false
        #if compiler(>=6.4)
        if #available(iOS 27.0,*) {
            d.requiresPrevColorTexture = false
            internalHistory = true
        }
        #endif
        guard let fx = d.makeFrameInterpolator(device:device),
              image.usage.isSuperset(of:fx.colorTextureUsage) else { return nil }
        func texture(_ format: MTLPixelFormat, _ usage:MTLTextureUsage) -> MTLTexture? {
            let t = MTLTextureDescriptor.texture2DDescriptor(pixelFormat:format,width:width,height:height,mipmapped:false)
            t.usage = usage
            t.storageMode = .private
            return device.makeTexture(descriptor:t)
        }
        guard let result = texture(d.outputTextureFormat,fx.outputTextureUsage.union(.shaderRead)),
              let z = texture(d.depthTextureFormat,fx.depthTextureUsage.union(.shaderWrite)),
              let v = texture(d.motionTextureFormat,fx.motionTextureUsage.union(.shaderWrite)) else { return nil }
        if internalHistory { previous = nil }
        else {
            guard let texture = texture(d.colorTextureFormat,fx.colorTextureUsage) else { return nil }
            previous = texture
        }
        self.fx = fx; self.compute = pipeline; self.w = width; self.h = height
        self.middle = result; depth = z; velocity = v
        fx.motionVectorScaleX = 1; fx.motionVectorScaleY = 1
        fx.isDepthReversed = false
        fx.aspectRatio = Float(width)/Float(height)
    }

    func encode(_ source: MTLTexture, _ pose: PelagicMotion, _ command: MTLCommandBuffer) -> MTLTexture? {
        let data = pose.parameters
        guard data.count == 92*4, let encoder = command.makeComputeCommandEncoder() else { ready=false; return nil }
        encoder.setComputePipelineState(compute)
        encoder.setTexture(pose.depth,index:0)
        encoder.setTexture(depth,index:1)
        encoder.setTexture(velocity,index:2)
        data.withUnsafeBytes { (buf: UnsafeRawBufferPointer) in
            encoder.setBytes(buf.baseAddress!,length:buf.count,index:0)
            let p = buf.bindMemory(to:Float.self)
            fx.deltaTime = p[0]; fx.nearPlane = p[1]; fx.farPlane = p[2]; fx.fieldOfView = p[3]
            fx.shouldResetHistory = !ready || p[7] == 0
        }
        encoder.dispatchThreads(MTLSize(width:w,height:h,depth:1),
                                threadsPerThreadgroup:MTLSize(width:16,height:8,depth:1))
        encoder.endEncoding()
        fx.colorTexture = source
        fx.prevColorTexture = previous
        fx.depthTexture = depth
        fx.motionTexture = velocity
        fx.outputTexture = middle
        let publish = !fx.shouldResetHistory
        fx.encode(commandBuffer:command)
        fx.colorTexture = nil
        if let previous {
            guard let blit = command.makeBlitCommandEncoder() else { ready=false; return nil }
            blit.copy(from:source,to:previous)
            blit.endEncoding()
        }
        ready = true
        return publish ? middle:nil
    }
}
#endif

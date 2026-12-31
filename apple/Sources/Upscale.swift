import UIKit
import MetalKit
#if canImport(MetalFX)
import MetalFX
#endif

// Only the Metal drawable acquisition crosses the queue boundary. All
// layout, view and layer mutations remain isolated to ScaledSurface.
private struct DrawableRequest: @unchecked Sendable {
    private let target: CAMetalLayer
    init(layer: CAMetalLayer) { target = layer }
    func next() -> CAMetalDrawable? { target.nextDrawable() }
}

// The surface is always behind the UI. Keep the HUD and rider editor at
// the display's pixel density regardless of the selected 3D input size.
final class ScaledSurface: UIView {
    override class var layerClass: AnyClass { CAMetalLayer.self }
    private var target: CAMetalLayer { layer as! CAMetalLayer }
    private var driver: Driver?
    // nextDrawable can block when all three drawables are in use. WebKit,
    // CoreBluetooth and the FTMS watchdog must be able to run in that time.
    private let acquisitions = DispatchQueue(label:"Pelagic.drawable",qos:.userInitiated)
    private var generation = 0
    func invalidateDrawables() { generation &+= 1 }
    private func acquire() async -> CAMetalDrawable? {
        let request = DrawableRequest(layer:target)
        return await withCheckedContinuation { continuation in
            acquisitions.async {
                autoreleasepool {
                    continuation.resume(returning:request.next())
                }
            }
        }
    }
    private var fault = false
    var captureNext = false
    private(set) var rotations = 0
    private(set) var transientSizes = 0
    var interpolatorSupported: Bool {
        #if canImport(MetalFX) && compiler(>=6.2)
        if #available(iOS 26.0,*), let device { return flowFault.isEmpty && MTLFXFrameInterpolatorDescriptor.supportsDevice(device) }
        #endif
        return false
    }
    private var inputs: [MTLTexture] = []
    private var free = [true,true,true]
    private var lastSize = [Int]()
    #if canImport(MetalFX)
    private var session: Scaler?
    private var interpolation: AnyObject?
    #endif
    var onInterpolationFailure: (() -> Void)?
    private var flowFault = ""
    private func failInterpolation(_ reason: String) {
        guard flowFault.isEmpty else { return }
        flowFault = reason
        #if canImport(MetalFX)
        interpolation = nil
        #endif
        onInterpolationFailure?()
    }
    private var generatedCount = 0, flowCount = 0
    private var flowMs = 0.0, nativeLatency = 0.0
    private var nativeCount = 0
    var flowStats: [String:Any] {
        ["failure":flowFault,"generated":generatedCount,"encoded":flowCount,
         "gpu":flowMs/Double(max(1,flowCount)), "delay":nativeLatency/Double(max(1,nativeCount))]
    }
    private(set) var completed = 0
    private(set) var gpuMilliseconds: Double = 0
    private(set) var times = [Double]()
    var ride = RideDisplay()
    private(set) var scaled = 0
    var device: MTLDevice? { driver?.device }
    var queue: MTLCommandQueue? { driver?.queue }
    var supported: Bool {
        #if canImport(MetalFX)
        if let device { return !fault && MTLFXSpatialScalerDescriptor.supportsDevice(device) }
        #endif
        return false
    }
    var resolution: [Int] { [Int(target.drawableSize.width),Int(target.drawableSize.height)] }
    var inputSize: [Int] { lastSize }

    override init(frame: CGRect) {
        super.init(frame:frame)
        isUserInteractionEnabled = false
        backgroundColor = UIColor(named:"DeepSea")
        guard let d = MTLCreateSystemDefaultDevice(), let driver = Driver(d) else { return }
        self.driver = driver
        target.device = d
        target.pixelFormat = .bgra8Unorm
        target.colorspace = CGColorSpace(name:CGColorSpace.sRGB)
        target.framebufferOnly = !(Run.qa && Run.args.contains("--still"))
        target.isOpaque = true
        target.maximumDrawableCount = 3
    }
    required init?(coder: NSCoder) { nil }

    override func layoutSubviews() {
        super.layoutSubviews()
        let scale = window?.windowScene?.screen.scale ?? contentScaleFactor
        let size = CGSize(width:round(bounds.width*scale),height:round(bounds.height*scale))
        if size != target.drawableSize {
            if Run.qa { rotations += 1 }
            target.drawableSize = size
            clear()
        }
    }
    // One explicitly requested QA still of the game's Metal drawable. This
    // never captures another app, the camera, system overlays or trainer data.
    private func capture(_ command: MTLCommandBuffer,_ image: MTLTexture) {
        let w = image.width, h = image.height, stride = ((w*4+255)/256)*256
        guard let buffer = device?.makeBuffer(length:stride*h,options:.storageModeShared),
              let blit = command.makeBlitCommandEncoder() else { return }
        blit.copy(from:image,sourceSlice:0,sourceLevel:0,sourceOrigin:.init(x:0,y:0,z:0),
                  sourceSize:.init(width:w,height:h,depth:1),to:buffer,destinationOffset:0,
                  destinationBytesPerRow:stride,destinationBytesPerImage:stride*h)
        blit.endEncoding()
        command.addCompletedHandler { _ in
            DispatchQueue.global(qos:.utility).async {
                let info = CGBitmapInfo.byteOrder32Little.rawValue | CGImageAlphaInfo.premultipliedFirst.rawValue
                guard let space = CGColorSpace(name:CGColorSpace.sRGB),
                      let context = CGContext(data:buffer.contents(),width:w,height:h,bitsPerComponent:8,
                                              bytesPerRow:stride,space:space,bitmapInfo:info),
                      let scene = context.makeImage() else { return }
                try? UIImage(cgImage:scene).jpegData(compressionQuality:0.96)?
                    .write(to:URL.documentsDirectory.appendingPathComponent("scene.jpg"),options:.atomic)
            }
        }
    }
    func clear() {
        invalidateDrawables()
        #if canImport(MetalFX)
        session = nil
        interpolation = nil
        #endif
        inputs.removeAll()
    }

    enum Result: Int { case delivered = 200, dropped = 202, unavailable = 409 }

    // WebGL compatibility path, for GPU drivers without native shader support.
    func submit(_ data: Data, width w: Int, height h: Int) async -> Result {
        guard let device, supported, (64...4096).contains(w), (64...4096).contains(h),
              data.count == w*h*4 else { return .unavailable }
        if inputs.first?.width != w || inputs.first?.height != h {
            let src = MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.rgba8Unorm,width:w,height:h,mipmapped:false)
            src.usage = .shaderRead
            src.storageMode = .shared
            inputs = (0..<3).compactMap { _ in device.makeTexture(descriptor:src) }
        }
        guard inputs.count == 3 else { return .unavailable }
        guard let idx = free.firstIndex(of:true) else { return .dropped }
        let source = inputs[idx]
        data.withUnsafeBytes { p in
            if let bytes = p.baseAddress {
                source.replace(region:MTLRegionMake2D(0,0,w,h),mipmapLevel:0,withBytes:bytes,bytesPerRow:w*4)
            }
        }
        free[idx] = false
        let status = await submit(source,scale:true) { [weak self] in self?.free[idx] = true }
        if status != .delivered { free[idx] = true }
        return status
    }

    // Native rendering writes the actual Metal input texture. The slot is
    // returned to the renderer only after Metal has finished reading it.
    func submit(_ source: MTLTexture,scale: Bool,motion: PelagicMotion?=nil,retire: @escaping ()->Void) async -> Result {
        let ticket = generation
        let start = Run.qa ? CACurrentMediaTime() : 0
        #if canImport(MetalFX) && compiler(>=6.2)
        if #available(iOS 26.0,*), let motion, let driver, scale, flowFault.isEmpty {
            var flow = interpolation as? Interpolation
            if flow?.w != source.width || flow?.h != source.height {
                flow = Interpolation(driver.device,source)
                interpolation = flow
                if flow == nil { failInterpolation("initialization") }
            }
            if let flow, let command = driver.queue.makeCommandBuffer() {
                let middle = flow.encode(source,motion,command)
                let diagnostics = Run.qa
                command.addCompletedHandler { [weak self] cmd in
                    guard diagnostics || cmd.status == .error else { return }
                    let failure = cmd.status == .error ? (cmd.error?.localizedDescription ?? "interpolation") : nil
                    let ms = (cmd.gpuEndTime-cmd.gpuStartTime)*1000
                    DispatchQueue.main.async {
                        guard let self else { return }
                        self.flowCount += 1
                        self.flowMs += max(0,ms)
                        if let failure { self.failInterpolation(failure) }
                    }
                }
                command.commit()
                if let middle {
                    _ = await display(middle,scale:scale,generated:true,start:start,ticket:ticket,retire:{})
                }
            }
        } else { interpolation = nil }
        #endif
        return await display(source,scale:scale,generated:false,start:start,ticket:ticket,retire:retire)
    }

    private func display(_ source: MTLTexture,scale: Bool,generated: Bool,start: Double,ticket: Int,retire: @escaping ()->Void) async -> Result {
        guard let driver, !fault else { return .unavailable }
        guard ticket == generation, let window, !window.isHidden, bounds.width>0, bounds.height>0 else { return .dropped }
        let w = source.width, h = source.height, out = resolution
        guard w>=64, h>=64, w<=4096, h<=4096 else { return .unavailable }
        guard out[0]>0, out[1]>0 else { return .dropped }
        // UIKit and WebKit commit rotations on different refreshes. Present
        // the last valid scene in the new bounds until the canvas catches up.
        let changing = abs(Double(w)/Double(h)-Double(out[0])/Double(out[1])) >= 0.04
        if changing && Run.qa { transientSizes += 1 }
        // Acquire before allocating a command buffer. Recheck the layer
        // after suspension, rotation or replacement of the renderer.
        guard let drawable = await acquire(), generation == ticket,
              self.window === window, !window.isHidden, !fault,
              let cmd = driver.queue.makeCommandBuffer() else { return .dropped }
        if !generated { lastSize = [w,h] }
        var image = source
        #if canImport(MetalFX)
        if !changing && scale && supported && out[0]>=w && out[1]>=h && (w<out[0] || h<out[1]) {
            if session?.w != w || session?.h != h || session?.format != source.pixelFormat {
                session = Scaler(driver.device,w,h,out[0],out[1],source.pixelFormat)
            }
            guard let session else { return .unavailable }
            let fx = session.scaler
            fx.colorTexture = source
            fx.inputContentWidth = w; fx.inputContentHeight = h
            // A CAMetalDrawable may use shared storage. MetalFX requires
            // private storage for its output, independent of usage flags.
            fx.outputTexture = session.output
            fx.encode(commandBuffer:cmd)
            fx.colorTexture = nil
            image = session.output
            scaled += 1
        } else { session = nil }
        #endif
        let pass = MTLRenderPassDescriptor()
        pass.colorAttachments[0].texture = drawable.texture
        pass.colorAttachments[0].loadAction = .dontCare
        pass.colorAttachments[0].storeAction = .store
        guard let encoder = cmd.makeRenderCommandEncoder(descriptor:pass) else { return .unavailable }
        encoder.setRenderPipelineState(driver.show)
        encoder.setFragmentTexture(image,index:0)
        encoder.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:3)
        encoder.endEncoding()
        if captureNext && !target.framebufferOnly && (!Run.args.contains("--middle") || generated) {
            captureNext = false
            capture(cmd,drawable.texture)
        }
        #if !targetEnvironment(simulator)
        if Run.qa || ride.active {
            let ticket = ride.token
            drawable.addPresentedHandler { [weak self] image in
                let time = image.presentedTime
                DispatchQueue.main.async {
                    guard let self else { return }
                    self.ride.present(time,token:ticket,generated:generated)
                    if Run.qa && time>0 && self.times.count<38000 {
                        self.times.append(time)
                        if generated { self.generatedCount += 1 }
                        else {
                            self.nativeCount += 1
                            self.nativeLatency += (time-start)*1000
                        }
                    }
                }
            }
        }
        #endif
        cmd.present(drawable)
        cmd.addCompletedHandler { [weak self] command in
            let ms = (command.gpuEndTime-command.gpuStartTime)*1000
            let failed = command.status == .error
            DispatchQueue.main.async {
                retire()
                guard let self else { return }
                if failed { self.fault = true }
                else { self.completed += 1; self.gpuMilliseconds += max(0,ms) }
            }
        }
        cmd.commit()
        return .delivered
    }
}

private final class Driver {
    let device: MTLDevice
    let queue: MTLCommandQueue
    let show: MTLRenderPipelineState
    init?(_ device: MTLDevice) {
        guard let library = device.makeDefaultLibrary(),let queue = device.makeCommandQueue() else { return nil }
        let descriptor = MTLRenderPipelineDescriptor()
        descriptor.vertexFunction = library.makeFunction(name:"pelagicPresent")
        descriptor.fragmentFunction = library.makeFunction(name:"pelagicDisplay")
        descriptor.colorAttachments[0].pixelFormat = .bgra8Unorm
        guard let pass = try? device.makeRenderPipelineState(descriptor:descriptor) else { return nil }
        self.device = device; self.queue = queue; show = pass
    }
}

#if canImport(MetalFX)
private final class Scaler {
    let w,h: Int
    let format: MTLPixelFormat
    let scaler: MTLFXSpatialScaler
    let output: MTLTexture
    init?(_ device: MTLDevice,_ w: Int,_ h: Int,_ width: Int,_ height: Int,_ format: MTLPixelFormat) {
        let d = MTLFXSpatialScalerDescriptor()
        d.inputWidth = w; d.inputHeight = h
        d.outputWidth = width; d.outputHeight = height
        d.colorTextureFormat = format
        d.outputTextureFormat = .bgra8Unorm
        d.colorProcessingMode = .perceptual
        guard let scaler = d.makeSpatialScaler(device:device) else { return nil }
        let dst = MTLTextureDescriptor.texture2DDescriptor(pixelFormat:d.outputTextureFormat,width:width,height:height,mipmapped:false)
        dst.usage = scaler.outputTextureUsage.union(.shaderRead)
        dst.storageMode = .private
        guard let output = device.makeTexture(descriptor:dst) else { return nil }
        self.w = w; self.h = h; self.format = format; self.scaler = scaler; self.output = output
    }
}
#endif

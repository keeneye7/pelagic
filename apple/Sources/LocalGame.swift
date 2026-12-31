import WebKit

@MainActor
final class LocalGame: NSObject, WKURLSchemeHandler {
    weak var surface: ScaledSurface?
    var share: ((String,Data)->Bool)?
    var renderer: PelagicDraw? {
        didSet {
            surface?.invalidateDrawables()
            pendingFrame?()
            pendingFrame = nil
            inFlight = 0
        }
    }
    private var inFlight = 0
    private var pendingFrame: (() -> Void)?
    private func release(_ renderer: PelagicDraw, _ index: Int) {
        renderer.retire(index)
        guard self.renderer === renderer else { return }
        inFlight -= 1
        let finish = pendingFrame
        pendingFrame = nil
        finish?()
    }
    var nativeTime: Double = 0
    var nativeCount = 0
    var lastFailure = ""
    private let root = Bundle.main.bundleURL.appendingPathComponent("PelagicData",isDirectory:true)
    private var active: [ObjectIdentifier:WKURLSchemeTask] = [:]
    private let files = DispatchQueue(label:"Pelagic.assets",qos:.userInitiated,attributes:.concurrent)

    func webView(_ webView: WKWebView,start task: WKURLSchemeTask) {
        if let url = task.request.url, BundlePath.local(url), task.request.httpMethod == "POST" {
            let parts = url.path.split(separator:"/")
            if parts.count == 2, parts[0] == "share", let data = task.request.httpBody {
                let name = String(parts[1])
                guard LocalExport.valid(name:name,bytes:data) else { finish(task,url,400);return }
                finish(task,url,share?(name,data) == true ? 200:409)
                return
            }
            if parts.count == 5, parts[0] == "commands", let renderer, let surface,
               let w = Int(parts[1]), let h = Int(parts[2]), let body = task.request.httpBody {
                let id = ObjectIdentifier(task)
                active[id] = task
                let frame = parts[4] != "0", scale = parts[4] == "2"
                renderer.execute(body,width:w,height:h,frame:frame) { [weak self] image,index,error,ms,motion in
                    Task { @MainActor in
                        guard let self, self.active[id] != nil, self.renderer === renderer else {
                            renderer.retire(index); return
                        }
                        let respond: (Int) -> Void = { [weak self] status in
                            guard let self, let task = self.active.removeValue(forKey:id) else { return }
                            self.finish(task,url,status,message:error ?? "")
                        }
                        if let error {
                            self.lastFailure = error
                            respond(422)
                        } else if let image {
                            self.nativeTime += ms; self.nativeCount += 1
                            self.inFlight += 1
                            let status = await surface.submit(image,scale:scale,motion:motion) { [weak self] in
                                self?.release(renderer,index)
                            }
                            if status != .delivered { self.release(renderer,index) }
                            guard self.renderer === renderer else { respond(202); return }
                            // Fetch serializes the stream. Return its last credit only
                            // after the GPU has released a target. Never discard a
                            // packet containing a texture upload or a uniform change.
                            // Allow the first drawable to finish while the launch
                            // cover is still visible. Subsequent frames retain
                            // triple buffering. A dropped frame has no callback.
                            let first = status == .delivered && surface.completed == 0
                            if first || self.inFlight >= 3 { self.pendingFrame = { respond(status.rawValue) } }
                            else { respond(status.rawValue) }
                        } else { respond(200) }
                    }
                }
                return
            }
            guard parts.count == 4, parts[0] == "frame", let w = Int(parts[1]), let h = Int(parts[2]),
                  let surface, let body = task.request.httpBody else {
                finish(task, url, 400); return
            }
            let id = ObjectIdentifier(task)
            active[id] = task
            Task { @MainActor [weak self] in
                guard let self, self.active[id] != nil else { return }
                let status = await surface.submit(body,width:w,height:h)
                guard let task = self.active.removeValue(forKey:id) else { return }
                self.finish(task,url,status.rawValue)
            }
            return
        }
        guard let url = task.request.url, let (file,type) = BundlePath.locate(url,root:root),
              task.request.httpMethod == "GET" || task.request.httpMethod == "HEAD" else {
            task.didFailWithError(URLError(.unsupportedURL))
            return
        }
        let id = ObjectIdentifier(task)
        let isHead = task.request.httpMethod == "HEAD"
        active[id] = task
        files.async { [weak self] in
            let data = try? Data(contentsOf:file,options:.mappedIfSafe)
            DispatchQueue.main.async {
                guard let task = self?.active.removeValue(forKey:id) else { return }
                guard let data else {
                    task.didFailWithError(URLError(.fileDoesNotExist)); return
                }
                let headers = [
                    "Content-Type": type, "Content-Length": String(data.count),
                    "Access-Control-Allow-Origin": "*", "X-Content-Type-Options":"nosniff",
                    "Cache-Control": "no-cache"
                ]
                guard let response = HTTPURLResponse(url:url,statusCode:200,httpVersion:"HTTP/1.1",headerFields:headers)
                else { task.didFailWithError(URLError(.badServerResponse)); return }
                task.didReceive(response)
                if !isHead { task.didReceive(data) }
                task.didFinish()
            }
        }
    }
    private func finish(_ task: WKURLSchemeTask,_ url: URL,_ status: Int,message: String = "") {
        let text = Data(message.utf8)
        let headers = ["Access-Control-Allow-Origin":"*", "Content-Length":String(text.count), "Content-Type":"text/plain", "Cache-Control":"no-store"]
        guard let response = HTTPURLResponse(url:url,statusCode:status,httpVersion:"HTTP/1.1",headerFields:headers)
        else { task.didFailWithError(URLError(.badServerResponse)); return }
        task.didReceive(response)
        if !text.isEmpty { task.didReceive(text) }
        task.didFinish()
    }
    func webView(_ webView: WKWebView,stop task: WKURLSchemeTask) {
        active.removeValue(forKey:ObjectIdentifier(task))
    }
}

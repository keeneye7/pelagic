import AVFAudio
import SwiftUI
import WebKit

@main
struct Pelagic: App {
    var body: some Scene {
        WindowGroup {
            BrowserGame()
                .ignoresSafeArea()
                .statusBarHidden()
                .persistentSystemOverlays(.hidden)
        }
    }
}

struct BrowserGame: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> RideController { RideController() }
    func updateUIViewController(_ controller: RideController, context: Context) {}
}

enum Run {
    static let args = ProcessInfo.processInfo.arguments
    static var qa: Bool { args.contains("--inspect") || args.contains("--benchmark") }
    static var simulatedSensor: Bool {
        #if targetEnvironment(simulator)
        return qa && args.contains("--sensor")
        #else
        return false
        #endif
    }
    static func option(_ key: String) -> String? {
        guard qa, let i = args.firstIndex(of:"--"+key), args.count > i+1 else { return nil }
        return args[i+1]
    }
    // Thermal scenarios are available to simulator UI tests only. A device
    // always follows the operating system, even during profiling.
    static var thermal: Int {
        let actual = ProcessInfo.processInfo.thermalState.rawValue
        #if targetEnvironment(simulator)
        if let forced = Int(option("thermal") ?? ""), (0...3).contains(forced) {
            return max(actual,forced)
        }
        #endif
        return actual
    }
    static var page: URL {
        guard qa else { return BundlePath.main }
        var url = URLComponents(url:BundlePath.main,resolvingAgainstBaseURL:false)!
        var options = [URLQueryItem]()
        for flag in ["course","lang","demo","studio","view","model","rider","outfit","hair","helmet","bike","mtb","pavement","paint","visor","snowWear","travel","expression","start","team","as","kit","size","pace","order","theme",
                     "korea","person","look","camera","bridge","m","weather","stop"] {
            if let v = option(flag) { options.append(URLQueryItem(name:flag=="course" ? "route":flag,value:v)) }
        }
        url.queryItems = options.isEmpty ? nil : options
        return url.url ?? BundlePath.main
    }
}

final class RideController: UIViewController, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    private var browser: WKWebView!
    private let loader = LocalGame()
    private let power = PowerLink()
    private let rooms = RoomLink()
    private var nativeGraphics: Bool { !Run.qa || !Run.args.contains("--web") }
    private var output: ScaledSurface!
    private var baseCount = 0
    private var sampleStart: CFTimeInterval = 0
    private var startMainGPU: Double = 0
    private var startMainCount: UInt = 0
    private var startFinalGPU: Double = 0
    private var failures = 0
    private var monitor: [String:Any] = [:]
    private var heatTrace: [[Int]] = []
    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { [.top,.bottom] }

    override func viewDidLoad() {
        super.viewDidLoad()
        // A broadcaster can keep its own player active when returning to the ride.
        try? AVAudioSession.sharedInstance().setCategory(.ambient, mode: .default)
        view.backgroundColor = UIColor(named:"DeepSea")
        let config = WKWebViewConfiguration()
        output = ScaledSurface(frame:view.bounds)
        output.autoresizingMask = [.flexibleWidth,.flexibleHeight]
        view.addSubview(output)
        loader.surface = output
        loader.share = { [weak self] name,data in self?.share(name,data) ?? false }
        config.setURLSchemeHandler(loader,forURLScheme:BundlePath.scheme)
        config.websiteDataStore = Run.qa ? .nonPersistent() : .default()
        config.preferences.isElementFullscreenEnabled = true
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        let content = config.userContentController
        content.add(power,name:"power")
        content.add(rooms,name:"rooms")
        content.addUserScript(WKUserScript(source:Self.preferences,injectionTime:.atDocumentStart,forMainFrameOnly:true))
        let key = Int(Run.option("fx") ?? "") ?? -1
        let tweaks = ["scale","fault","shadowRate","samples","mirrorRate","thermal"].compactMap { name -> String? in
            #if !targetEnvironment(simulator)
            if name == "thermal" { return nil }
            #endif
            guard let raw = Run.option(name), let n = Int(raw), (0...4096).contains(n) else { return nil }
            return name+":"+String(n)
        }.joined(separator:",")
        let boot = "window.pelagicSurface={tweak:{\(tweaks)},thermal:\(Run.thermal),supported:\(output.supported),native:\(nativeGraphics),mode:\(key),qa:\(Run.qa),simulated:\(Run.simulatedSensor),flow:\(nativeGraphics && output.interpolatorSupported),direct:\(Run.qa && Run.args.contains("--direct"))};"
        content.addUserScript(WKUserScript(source:boot,injectionTime:.atDocumentStart,forMainFrameOnly:true))
        if Run.qa {
            content.add(self,name:"probe")
            content.addUserScript(WKUserScript(source:QA.script,injectionTime:.atDocumentStart,forMainFrameOnly:true))
        }
        browser = WKWebView(frame:view.bounds,configuration:config)
        output.onInterpolationFailure = { [weak self] in
            self?.browser.callAsyncJavaScript("globalThis.pelagicDisableFlow?.()", arguments:[:],
                                              in:nil,in:.page,completionHandler:nil)
        }
        power.browser = browser
        rooms.browser = browser
        power.host = self
        power.onRide = { [weak self] active,fresh in self?.record(active:active,fresh:fresh) }
        browser.autoresizingMask = [.flexibleWidth,.flexibleHeight]
        browser.isOpaque = false; browser.backgroundColor = .clear
        browser.scrollView.backgroundColor = .clear
        browser.navigationDelegate = self; browser.uiDelegate = self
        browser.scrollView.bounces = false
        browser.scrollView.contentInsetAdjustmentBehavior = .never
        browser.allowsBackForwardNavigationGestures = false
        browser.allowsLinkPreview = false
        view.addSubview(browser)
        browser.load(URLRequest(url:Run.page))
        NotificationCenter.default.addObserver(self,selector:#selector(suspend),
            name:UIApplication.willResignActiveNotification,object:nil)
        NotificationCenter.default.addObserver(self,selector:#selector(activate),
            name:UIApplication.didBecomeActiveNotification,object:nil)
        NotificationCenter.default.addObserver(self,selector:#selector(thermalDidChange),
            name:ProcessInfo.thermalStateDidChangeNotification,object:nil)
    }

    private func share(_ name: String,_ data: Data) -> Bool {
        guard presentedViewController == nil, view.window != nil else { return false }
        let manager = FileManager.default
        let folder = manager.temporaryDirectory.appendingPathComponent(UUID().uuidString,isDirectory:true)
        do {
            try manager.createDirectory(at:folder,withIntermediateDirectories:true)
            let file = folder.appendingPathComponent(name)
            try data.write(to:file,options:[.atomic,.completeFileProtection])
            let sheet = UIActivityViewController(activityItems:[file],applicationActivities:nil)
            sheet.popoverPresentationController?.sourceView = view
            sheet.popoverPresentationController?.sourceRect = CGRect(x:view.bounds.midX,y:view.bounds.midY,width:1,height:1)
            sheet.completionWithItemsHandler = { _,_,_,_ in try? manager.removeItem(at:folder) }
            if Run.qa { save(["exportType":file.pathExtension,"exportBytes":data.count]) }
            present(sheet,animated:true)
            return true
        } catch {
            try? manager.removeItem(at:folder)
            return false
        }
    }

    static let preferences = """
    (() => {
      try {
        const name='pelagic.settings.v1'
        const settings=JSON.parse(localStorage.getItem(name)||'{}')
        if (settings.quality===undefined) {
          settings.quality=3
          localStorage.setItem(name,JSON.stringify(settings))
        }
      } catch {}
    })();
    """

    private func record(active: Bool, fresh: Bool) {
        let level = Run.thermal
        if active {
            output.ride.start(fresh:fresh,thermal:level)
            return
        }
        guard output.ride.active else { return }
        output.ride.pressure(level)
        output.ride.pause()
        var report: [String:Any] = ["fps":output.ride.fps ?? 0, "heat":output.ride.peak]
        if output.ride.fps != nil {
            report["longestMS"] = output.ride.longestIntervalMS.rounded()
            report["over50"] = output.ride.over50MS
        }
        if output.ride.generated > 0 { report["rendered"] = output.ride.renderedFPS ?? 0 }
        if let trend = output.ride.trend {
            report["first"] = trend.first; report["recent"] = trend.recent
        }
        browser.callAsyncJavaScript("globalThis.pelagicRideReport?.(report)",
            arguments:["report":report],in:nil,in:.page,completionHandler:nil)
        if Run.qa { save(["rideDisplay":report]) }
    }

    @objc private func activate() { power.resumePicker() }

    @objc private func thermalDidChange() {
        DispatchQueue.main.async { [weak self] in
            let level = Run.thermal
            self?.output.ride.pressure(level)
            if level >= 3 { self?.power.suspend() }
            self?.browser.evaluateJavaScript("window.pelagicThermal?.(\(level))")
        }
    }

    @objc private func suspend() {
        power.suspend()
        output.invalidateDrawables()
        browser.evaluateJavaScript("window.pelagicSuspend?.(); window.dispatchEvent(new Event('blur'))")
    }

    func webView(_ webView: WKWebView,runJavaScriptTextInputPanelWithPrompt prompt: String,
                 defaultText: String?,initiatedByFrame frame: WKFrameInfo,
                 completionHandler: @escaping (String?)->Void) {
        guard nativeGraphics, frame.isMainFrame, let url = frame.request.url, BundlePath.local(url),
              url.path == "/index.html", prompt == "pelagic.gpu", let command = defaultText,
              command.utf8.count < 1_500_000, let queue = output.queue else {
            completionHandler(nil); return
        }
        if command == #"{"command":"close"}"# {
            loader.renderer = nil
            completionHandler("{}")
            return
        }
        if command == #"{"command":"open"}"# {
            loader.renderer = PelagicDraw(queue:queue,diagnostics:Run.qa && Run.args.contains("--check"))
        }
        completionHandler(loader.renderer?.query(command))
    }
    func webView(_ webView: WKWebView,decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy)->Void) {
        guard let url = action.request.url else { decisionHandler(.cancel); return }
        if BundlePath.local(url) {
            if action.targetFrame == nil {
                decisionHandler(.cancel)
                let page = WKWebView(frame:.zero,configuration:localConfiguration())
                let sheet = UIViewController()
                sheet.view = page; sheet.modalPresentationStyle = .pageSheet
                present(sheet,animated:true); page.load(action.request)
            } else { decisionHandler(.allow) }
        } else {
            decisionHandler(.cancel)
            if action.navigationType == .linkActivated && url.scheme == "https" {
                UIApplication.shared.open(url)
            }
        }
    }
    private func localConfiguration() -> WKWebViewConfiguration {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(LocalGame(),forURLScheme:BundlePath.scheme)
        return config
    }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        power.suspend(close:true)
        rooms.stop()
        loader.renderer = nil
        failures += 1
        if Run.qa { save(["termination":failures]) }
        if failures <= 1 { webView.reload() }
        else { retry() }
    }
    func webView(_ webView: WKWebView,didFailProvisionalNavigation navigation: WKNavigation!,withError error: Error) {
        if (error as NSError).code != NSURLErrorCancelled { retry() }
    }
    private func retry() {
        guard presentedViewController == nil else { return }
        let ko = Locale.preferredLanguages.first?.hasPrefix("ko") == true
        let dialog = UIAlertController(title:"Pelagic",message:ko ? "주행을 다시 열어 주세요." : "Reopen the ride to continue.",preferredStyle:.alert)
        dialog.addAction(UIAlertAction(title:ko ? "다시 열기":"Reload",style:.default) { [weak self] _ in
            self?.failures = 0; self?.browser.load(URLRequest(url:Run.page))
        })
        present(dialog,animated:true)
    }
    func userContentController(_ userContentController: WKUserContentController,didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let url = message.frameInfo.request.url,BundlePath.local(url),
              message.name == "probe",Run.qa,let d = message.body as? [String:Any] else { return }
        save(d)
    }
    private func save(_ d: [String:Any]) {
        if d["sampling"] as? Bool == true {
            baseCount = output.completed; sampleStart = CACurrentMediaTime()
            startMainGPU = loader.renderer?.gpuSeconds ?? 0
            startMainCount = loader.renderer?.gpuFrames ?? 0
            startFinalGPU = output.gpuMilliseconds
            output.captureNext = Run.args.contains("--still")
        }
        let heat = Run.thermal
        if heatTrace.last?.last != heat {
            heatTrace.append([sampleStart>0 ? Int(CACurrentMediaTime()-sampleStart):0,heat])
        }
        #if targetEnvironment(simulator)
        if Run.simulatedSensor { monitor["testControl"] = power.testOps }
        #endif
        monitor["heatTrace"] = heatTrace
        monitor["thermal"] = heat
        monitor["interpolationSupported"] = output.interpolatorSupported
        monitor["interpolation"] = output.flowStats
        if d["finished"] as? Bool == true && sampleStart > 0 {
            if let gpu = loader.renderer, gpu.gpuFrames > startMainCount {
                monitor["sceneGPU"] = (gpu.gpuSeconds-startMainGPU)*1000 / Double(gpu.gpuFrames-startMainCount)
            }
            monitor["finalGPU"] = (output.gpuMilliseconds-startFinalGPU) / Double(max(1,output.completed-baseCount))
            monitor["metalFPS"] = Double(output.completed - baseCount)/max(0.001,CACurrentMediaTime()-sampleStart)
        }
        if d["finished"] as? Bool == true {
            let times = output.times.filter{$0 >= sampleStart}.sorted()
            if let first = times.first,let last = times.last,last>first {
                let dt = zip(times.dropFirst(),times).map{($0-$1)*1000}.sorted()
                let seconds = Int((last-first)/5)
                monitor["windows"] = (0..<seconds).map { n in
                    let a = first+Double(n*5)
                    let values = times.filter{$0>=a && $0<a+5}
                    return Double(values.count)*0.2
                }
                monitor["presentation"] = ["samples":dt.count,"fps":Double(dt.count)/(last-first),
                                           "median":dt[dt.count/2],"p95":dt[dt.count*95/100],
                                           "p99":dt[dt.count*99/100],"longest":dt.last!,"over25ms":dt.filter{$0>25}.count] as [String:Any]
            }
        }
        if nativeGraphics {
            if Run.args.contains("--passes") { monitor["stages"] = loader.renderer?.stageTotals }
            monitor["native"] = ["count":loader.nativeCount,"ms":loader.nativeTime/Double(max(1,loader.nativeCount)),
                                 "failure":loader.lastFailure] as [String:Any]
        }
        monitor["metal"] = [
            "scaled":output.scaled,"layouts":output.rotations,"resizing":output.transientSizes,
            "supported":output.supported,"count":output.completed,"input":output.inputSize,"output":output.resolution,
            "ms":output.gpuMilliseconds / Double(max(1,output.completed))
        ] as [String:Any]
        monitor.merge(d) { _,v in v }
        if let data = try? JSONSerialization.data(withJSONObject:monitor,options:[.sortedKeys]) {
            try? data.write(to:URL.documentsDirectory.appendingPathComponent("browser.json"),options:.atomic)
        }
    }
}

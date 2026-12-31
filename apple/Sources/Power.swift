import CoreBluetooth
import UIKit
import WebKit

// A local, typed bridge. The page never supplies a UUID or a byte to write.
// Keeping the watchdog and FTMS transaction state here also protects against
// a stopped animation loop or a terminated web process.
final class PowerLink: NSObject, WKScriptMessageHandler, CBCentralManagerDelegate, CBPeripheralDelegate {
    weak var host: UIViewController?
    weak var browser: WKWebView?
    var onRide: ((Bool,Bool)->Void)?
    private var central: CBCentralManager?
    private var picker: PowerPicker?
    private var pedal: CBPeripheral?
    private var previous: (UUID,String)?
    private var session = 0
    private var again = false
    private var ko = false
    private var subscribed = false
    private var capable = false
    private var offered = false
    private var scanning = false
    private var disconnecting = false
    private var armed = false
    private var startingAt: Double?
    private var deadline: Double?
    private var inputs = Set<CBUUID>()
    private var point: CBCharacteristic?
    private var status: CBCharacteristic?
    private var sensor = SensorFeed()
    private var control = TrainerControl()
    private var lastReport = ""
    private var waitingForActivation = false
    private var watch: Timer?
    #if targetEnvironment(simulator)
    private(set) var testOps = [Int]()
    private var testSignalEnd = Double.infinity
    #endif
    private var background = UIBackgroundTaskIdentifier.invalid
    private var riding = false
    private let cps = CBUUID(string:"1818"), ftms = CBUUID(string:"1826")
    private let meter = CBUUID(string:"2A63"), bike = CBUUID(string:"2AD2")
    private let features = CBUUID(string:"2ACC"), simulation = CBUUID(string:"2AD9"), machine = CBUUID(string:"2ADA")
    private var now: Double { ProcessInfo.processInfo.systemUptime }
    private var foreground: Bool { host?.viewIfLoaded?.window?.windowScene?.activationState == .foregroundActive }
    private var valid: Bool {
        foreground && riding && armed && subscribed && sensor.input(now) != nil &&
            Run.thermal < 3
    }
    private func tell(_ type: String,_ detail: [String:Any] = [:]) {
        var event = detail
        event["session"] = session; event["type"] = type
        browser?.callAsyncJavaScript("globalThis.pelagicPower?.(event)",arguments:["event":event],in:nil,in:.page,completionHandler:nil)
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let url = message.frameInfo.request.url,
              BundlePath.local(url), url.path == "/index.html", message.webView === browser,
              let body = message.body as? [String:Any], let op = body["op"] as? String else { return }
        if op == "ride" {
            riding = foreground && body["active"] as? Bool == true
            UIApplication.shared.isIdleTimerDisabled = riding
            onRide?(riding,body["fresh"] as? Bool == true)
            if !riding { stop() }
            return
        }
        guard let key = body["session"] as? Int, key >= 0, !Run.qa || Run.simulatedSensor else { return }
        if op == "pick" || op == "reconnect" {
            guard !control.active, startingAt == nil, foreground else { return }
            clear()
            session = key
            again = op == "reconnect"
            if !again { previous = nil }
            ko = body["ko"] as? Bool == true
            // Keep checking even while touch tracking changes the run-loop mode.
            let timer = Timer(timeInterval:0.25,repeats:true) { [weak self] _ in self?.check() }
            RunLoop.main.add(timer,forMode:.common)
            watch = timer
            #if targetEnvironment(simulator)
            if Run.simulatedSensor {
                subscribed = true; offered = true
                tell("selected",["name":"Practice trainer"])
                tell("ready")
                sampleTestSensor()
                tell("simulation")
                return
            }
            #endif
            guard !Run.qa else { return }
            deadline = now+45
            central = CBCentralManager(delegate:self,queue:.main)
            return
        }
        guard key == session else { return }
        switch op {
        case "disconnect":
            previous = nil
            disconnecting = true
            stop(disarm:true)
        case "arm":
            guard offered, foreground, !control.active, control.phase == .off else { return }
            armed = true
        case "disarm": stop(disarm:true)
        case "start":
            #if targetEnvironment(simulator)
            if Run.simulatedSensor {
                if Run.args.contains("--drop-signal") { testSignalEnd = now+3 }
                let packet = control.begin(now:now,valid:valid && offered)
                send(packet)
                return
            }
            #endif
            guard offered, valid, let point, let pedal, control.phase == .off else {
                armed = false; report(failed:true); return
            }
            startingAt = now
            if let status, !status.isNotifying { pedal.setNotifyValue(true,for:status) }
            if !point.isNotifying { pedal.setNotifyValue(true,for:point) }
            startIfReady()
        case "terrain":
            guard control.active, let grade = body["grade"] as? Int, (-150...300).contains(grade),
                  let rolling = body["rolling"] as? Int, (40...84).contains(rolling),
                  let wind = body["wind"] as? Int, (23...36).contains(wind) else { return }
            let desired = TerrainLoad(grade:grade,rolling:rolling,wind:wind)
            let packet = control.road(now:now,valid:valid,desired:desired)
            send(packet)
        case "stop": stop()
        default: break
        }
    }

    func suspend(close: Bool = false) {
        riding = false
        onRide?(false,false)
        UIApplication.shared.isIdleTimerDisabled = false
        if close { previous = nil; disconnecting = true }
        if scanning && !close { fail("cancel"); return }
        if control.active && background == .invalid {
            background = UIApplication.shared.beginBackgroundTask(withName:"Pelagic.release") { [weak self] in
                self?.fail("disconnected")
            }
        }
        if central != nil || Run.simulatedSensor { stop(disarm:true) }
    }
    #if targetEnvironment(simulator)
    private func sampleTestSensor() {
        guard Run.simulatedSensor, subscribed, foreground, now<testSignalEnd else { return }
        // 32.00 km/h, 86 rpm and 177 W in an FTMS Indoor Bike Data packet.
        receiveSample(Data([68,0,128,12,172,0,177,0]),isPower:false)
    }
    private func acknowledgeTestWrite(_ bytes: Data) {
        guard let operation = bytes.first else { return }
        let key = session
        testOps.append(Int(operation))
        let reply = Data([128,operation,1])
        DispatchQueue.main.asyncAfter(deadline:.now()+0.04) { [weak self] in
            guard let self, self.session == key, self.subscribed else { return }
            let wrote = self.control.didWrite(now:self.now,success:true)
            self.send(wrote)
            let confirmed = self.control.didReceive(reply,now:self.now)
            self.send(confirmed)
        }
    }
    #endif
    private func check() {
        #if targetEnvironment(simulator)
        if Run.simulatedSensor { sampleTestSensor() }
        #endif
        if let deadline, now >= deadline { fail("timeout"); return }
        if let start = startingAt, !valid || now-start>3 {
            startingAt = nil; armed = false; report(failed:true); return
        }
        guard control.active else { return }
        // A manual pause has already started releasing. Its opt-in must
        // not depend on which side of the 250 ms timer the ACK arrives.
        let releasing = control.phase == .releasing
        let packet = control.watch(now,valid:valid)
        if !releasing && control.phase == .releasing { armed = false }
        send(packet)
    }
    private func endBackground() {
        if background != .invalid {
            UIApplication.shared.endBackgroundTask(background)
            background = .invalid
        }
    }
    private func clear() {
        if scanning { central?.stopScan() }
        scanning = false
        waitingForActivation = false
        #if targetEnvironment(simulator)
        testSignalEnd = .infinity
        #endif
        picker?.select = nil
        picker?.navigationController?.dismiss(animated:true)
        picker = nil
        pedal?.delegate = nil
        if let pedal { central?.cancelPeripheralConnection(pedal) }
        central?.delegate = nil
        central = nil; pedal = nil; point = nil; status = nil
        armed = false; offered = false; capable = false; subscribed = false
        disconnecting = false; startingAt = nil; deadline = nil; inputs.removeAll()
        watch?.invalidate(); watch = nil
        control = TrainerControl(); sensor = SensorFeed()
        lastReport = ""
        endBackground()
    }
    private func fail(_ reason: String) {
        if control.active { control.lost() }
        tell("failed",["reason":reason,"uncertain":control.uncertain])
        clear()
    }
    private func pick(_ manager: CBCentralManager) {
        guard foreground, let host, host.presentedViewController == nil else { fail("cancel"); return }
        let list = PowerPicker(ko:ko)
        let sheet = UINavigationController(rootViewController:list)
        sheet.modalPresentationStyle = .formSheet
        sheet.presentationController?.delegate = list
        list.select = { [weak self] target, name in
            guard let self else { return }
            guard let target else { self.fail("cancel"); return }
            self.connect(target,name)
        }
        picker = list
        host.present(sheet,animated:true)
        scanning = true
        deadline = now+45
        manager.scanForPeripherals(withServices:[cps,ftms])
    }
    private func connect(_ target: CBPeripheral,_ name: String) {
        if scanning { central?.stopScan() }
        scanning = false
        picker?.navigationController?.dismiss(animated:true)
        picker = nil
        previous = (target.identifier,name)
        deadline = now+15
        pedal = target
        target.delegate = self
        tell("selected",["name":name])
        central?.connect(target)
    }
    func resumePicker() {
        if waitingForActivation, let central, central.state == .poweredOn {
            waitingForActivation = false
            centralManagerDidUpdateState(central)
        }
    }
    func centralManagerDidUpdateState(_ manager: CBCentralManager) {
        guard manager === central else { return }
        switch manager.state {
        case .poweredOn:
            guard !scanning, pedal == nil else { return }
            // The Bluetooth permission dialog can dismiss one run-loop turn
            // after poweredOn. Never scan while a scene is in the background.
            guard foreground else { waitingForActivation = true;return }
            if again, let old = previous, let p = manager.retrievePeripherals(withIdentifiers:[old.0]).first {
                connect(p,old.1)
            } else { pick(manager) }
        case .unknown, .resetting:
            if subscribed { fail("disconnected") }
        case .unauthorized: fail("padPermission")
        case .poweredOff: fail(subscribed ? "disconnected":"padBluetooth")
        default: fail("connection")
        }
    }
    func centralManager(_ manager: CBCentralManager,didDiscover peripheral: CBPeripheral,
                        advertisementData: [String:Any],rssi RSSI: NSNumber) {
        guard manager === central, scanning else { return }
        picker?.offer(peripheral,name:advertisementData[CBAdvertisementDataLocalNameKey] as? String ?? peripheral.name)
    }
    func centralManager(_ manager: CBCentralManager,didConnect peripheral: CBPeripheral) {
        guard manager === central, pedal === peripheral else { return }
        peripheral.discoverServices([cps,ftms])
    }
    func centralManager(_ manager: CBCentralManager,didFailToConnect peripheral: CBPeripheral,error: Error?) {
        if manager === central && pedal === peripheral { fail("connection") }
    }
    func centralManager(_ manager: CBCentralManager,didDisconnectPeripheral peripheral: CBPeripheral,error: Error?) {
        if manager === central && pedal === peripheral { fail("disconnected") }
    }
    func peripheral(_ p: CBPeripheral,didDiscoverServices error: Error?) {
        guard pedal === p else { return }
        let services = (p.services ?? []).filter{$0.uuid == cps || $0.uuid == ftms}
        guard error == nil && !services.isEmpty else { fail("profile"); return }
        for s in services {
            p.discoverCharacteristics(s.uuid == cps ? [meter]:[bike,features,simulation,machine],for:s)
        }
    }
    func peripheral(_ p: CBPeripheral,didDiscoverCharacteristicsFor service: CBService,error: Error?) {
        guard p === pedal, error == nil else { return }
        for c in service.characteristics ?? [] {
            let properties = c.properties
            let notify = properties.contains(.notify) || properties.contains(.indicate)
            switch c.uuid {
            case meter,bike:
                if notify { p.setNotifyValue(true,for:c) }
            case simulation:
                if properties.contains([.indicate,.write]) { point = c }
            case features:
                if properties.contains(.read) { p.readValue(for:c) }
            case machine:
                if notify { status = c }
            default: break
            }
        }
        offerControl()
    }
    private func offerControl() {
        guard subscribed && !offered && capable && point != nil else { return }
        offered = true
        tell("simulation")
    }
    func peripheral(_ p: CBPeripheral,didUpdateNotificationStateFor c: CBCharacteristic,error: Error?) {
        guard p === pedal else { return }
        if c === point || c === status {
            if error != nil || !c.isNotifying {
                if control.active { control.lost(); send(nil) }
                else { startingAt = nil; armed = false; report(failed:true) }
            } else { startIfReady() }
            return
        }
        guard c.uuid == meter || c.uuid == bike else { return }
        if error == nil && c.isNotifying {
            inputs.insert(c.uuid)
            if !subscribed {
                subscribed = true
                deadline = nil
                tell("ready")
                offerControl()
            }
        } else {
            inputs.remove(c.uuid)
            if subscribed && inputs.isEmpty { fail("disconnected") }
        }
    }
    func peripheral(_ p: CBPeripheral,didUpdateValueFor c: CBCharacteristic,error: Error?) {
        guard p === pedal, error == nil, let bytes = c.value, bytes.count <= 200 else { return }
        if c === point {
            let packet = control.didReceive(bytes,now:now)
            send(packet)
        } else if c === status, let op = bytes.first {
            control.revoked(op)
            send(nil)
        } else if c.uuid == features {
            capable = TerrainLoad.supported(bytes)
            offerControl()
        } else if inputs.contains(c.uuid) && foreground {
            receiveSample(bytes,isPower:c.uuid == meter)
        }
    }
    private func receiveSample(_ bytes: Data,isPower: Bool) {
        sensor.receive(bytes,type:isPower ? .cps:.ftms,now:now)
        tell("measurement",["source":isPower ? "CPS":"FTMS","bytes":Array(bytes),
                            "at":Date().timeIntervalSince1970*1000])
    }
    func peripheral(_ p: CBPeripheral,didWriteValueFor c: CBCharacteristic,error: Error?) {
        guard p === pedal, c === point else { return }
        let packet = control.didWrite(now:now,success:error == nil)
        send(packet)
    }
    private func startIfReady() {
        guard startingAt != nil, point?.isNotifying == true, status?.isNotifying != false else { return }
        startingAt = nil
        guard let request = control.begin(now:now,valid:valid) else { armed = false; report(failed:true); return }
        send(request)
    }
    private func stop(disarm: Bool = false) {
        if disarm { armed = false }
        startingAt = nil
        lastReport = ""
        let packet = control.end(now:now)
        send(packet)
    }
    private func send(_ data: Data?) {
        if let data {
            #if targetEnvironment(simulator)
            if Run.simulatedSensor {
                acknowledgeTestWrite(data)
                report()
                return
            }
            #endif
            if let point, point.isNotifying, let pedal, pedal.state == .connected, !Run.qa {
                pedal.writeValue(data,for:point,type:.withResponse)
            } else { control.lost() }
        }
        if control.phase == .lost { armed = false }
        report(failed:control.phase == .lost)
        if !control.active {
            endBackground()
            if disconnecting { clear() }
        }
    }
    private func report(failed: Bool = false) {
        guard offered else { return }
        let state: String
        if failed { state = "failed" }
        else if startingAt != nil { state = "starting" }
        else {
            switch control.phase {
            case .starting, .requesting: state = "starting"
            case .releasing: state = "stopping"
            case .live: state = "live"
            default: state = "off"
            }
        }
        let key = "\(state)/\(armed)/\(control.sent.grade)"
        if lastReport == key { return }
        lastReport = key
        tell("control",["state":state,"grade":control.sent.grade,"disarmed":!armed,
                        "reason":control.uncertain ? "release":""])
    }
}

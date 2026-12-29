import XCTest

final class GroupRide: XCTestCase {
    private let app = XCUIApplication()
    private var web: XCUIElement { app.webViews.firstMatch }
    private func button(_ prefix: String) -> XCUIElement {
        web.buttons.matching(NSPredicate(format:"label BEGINSWITH %@",prefix)).firstMatch
    }
    private func press(_ prefix: String, timeout: Double = 18) {
        // WebKit exposes aria-pressed controls as toggles on some iOS versions.
        let choice = ["Group","Coral","8","Pair","Yuna","Lead","Follow"].contains(prefix)
        let key = choice ? web.descendants(matching:.any).matching(NSPredicate(format:"label == %@",prefix)).firstMatch : button(prefix)
        XCTAssertTrue(key.waitForExistence(timeout:timeout),prefix)
        key.tap()
    }
    override func setUp() {
        continueAfterFailure = false
        XCUIDevice.shared.orientation = .landscapeLeft
    }
    func testMatchingPairAndGroup() {
        app.launchArguments = ["--inspect","--course","coast","--lang","en","--team","pair","--as","san"]
        app.launch()
        press("Ride together",timeout:65)
        press("Group")
        press("Coral")
        press("8")
        press("Change rider")
        let ara = web.descendants(matching:.any).matching(NSPredicate(format:"label BEGINSWITH 'Ara · Climber'")).firstMatch
        XCTAssertTrue(ara.waitForExistence(timeout:10))
        ara.tap()
        XCTAssertTrue(button("Change rider · Ara").waitForExistence(timeout:8))
        press("Start simulated ride")
        press("Swap pair and group views")
        press("Pause (Esc)")
        press("Ride together")
        press("Pair")
        press("Yuna")
        press("Lead")
        press("Apply to this ride")
        press("Resume")
        press("Swap lead")
        press("Pause (Esc)")
        press("Finish ride")
        XCTAssertTrue(button("Save CSV").waitForExistence(timeout:10))
    }
    func testTokyoPaceline() {
        app.launchArguments = ["--inspect","--course","tokyo","--lang","ko","--team","pair",
                               "--as","yuna","--order","lead","--kit","coral","--theme","iris"]
        app.launch()
        press("장비 없이 체험", timeout:75)
        let swap = button("선두 교대")
        XCTAssertTrue(swap.waitForExistence(timeout:40))
        XCTAssertTrue(swap.isHittable)
        let park = web.staticTexts.matching(NSPredicate(format:"label CONTAINS '스미다 공원'")).firstMatch
        XCTAssertTrue(park.waitForExistence(timeout:10))
        for name in ["Tokyo lead", "Tokyo follow"] {
            let shot = XCTAttachment(screenshot:XCUIScreen.main.screenshot())
            shot.name = name
            shot.lifetime = .keepAlways
            add(shot)
            swap.tap()
            XCTAssertTrue(park.exists)
        }
        press("일시정지")
    }
    func testRoomOnSimulator() async throws {
        // Optional self-hosted test. No real device or internet connection.
        #if targetEnvironment(simulator)
        let service = "http://127.0.0.1:4982"
        var request = URLRequest(url:URL(string:service)!)
        request.httpMethod = "HEAD"
        request.timeoutInterval = 2
        let probe = try? await URLSession.shared.data(for:request)
        guard let response = probe?.1 as? HTTPURLResponse, response.value(forHTTPHeaderField:"X-Pelagic-Rooms") == "1"
        else { throw XCTSkip("Start PORT=4982 npm run rooms on the simulator host to exercise the room server.") }
        let invite = await MainActor.run { () -> String? in
            app.launchArguments = ["--inspect","--course","coast","--lang","en","--team","online","--as","san","--sensor"]
            app.launch()
            let san = web.descendants(matching:.any).matching(NSPredicate(format:"label BEGINSWITH 'San Kim'")).firstMatch
            XCTAssertTrue(san.waitForExistence(timeout:65))
            san.tap()
            let host = web.textFields.firstMatch
            XCTAssertTrue(host.waitForExistence(timeout:65))
            host.tap()
            host.typeText(service + "\n")
            if app.keyboards.firstMatch.exists {
                web.staticTexts["Private room"].firstMatch.tap()
            }
            press("Create room")
            XCTAssertTrue(button("Copy link").waitForExistence(timeout:15))
            return web.textFields.firstMatch.value as? String
        }
        // An independent rider uses the browser origin and the displayed
        // invitation. The fixture never reads application storage or BLE.
        guard let invite, invite.hasPrefix(service + "/?route=coast#room="),
              let fragment = URL(string:invite)?.fragment, fragment.count == 27 else {
            XCTFail("Expected a local invitation")
            return
        }
        let code = String(fragment.dropFirst(5))
        var handshake = URLRequest(url:URL(string:"ws://127.0.0.1:4982/pelagic/live")!)
        handshake.setValue(service,forHTTPHeaderField:"Origin")
        handshake.setValue("pelagic.group.v1",forHTTPHeaderField:"Sec-WebSocket-Protocol")
        let socket = URLSession.shared.webSocketTask(with:handshake)
        socket.resume()
        defer { socket.cancel(with:.normalClosure,reason:nil) }
        try await socket.send(.string(#"{"op":"join","rider":"yuna","code":"\#(code)"}"#))
        let received = expectation(description:"San transmits a movement packet to Yuna")
        let reader = Task {
            while !Task.isCancelled {
                guard case .string(let text) = try await socket.receive(),
                      let msg = try JSONSerialization.jsonObject(with:Data(text.utf8)) as? [String:Any],
                      msg["op"] as? String == "states",
                      let states = msg["states"] as? [[Any]],
                      let pair = states.first, pair.count == 2, pair[0] as? String == "san",
                      let pose = pair[1] as? [NSNumber], pose.count == 10 else { continue }
                received.fulfill()
                return
            }
        }
        let publisher = Task {
            for index in 0..<500 {
                try await Task.sleep(nanoseconds:100_000_000)
                let station = Double(406 + index)
                try await socket.send(.string(#"{"op":"pose","p":[\#(station),0.5,10,1,0,0,0,2,0,0]}"#))
            }
        }
        defer { publisher.cancel(); reader.cancel() }
        await MainActor.run {
            XCTAssertTrue(button("Start with group").waitForExistence(timeout:10))
            press("Connect trainer")
            press("Connect")
            let meter = web.staticTexts.matching(NSPredicate(format:"label CONTAINS '177'")).firstMatch
            XCTAssertTrue(meter.waitForExistence(timeout:10))
            press("Return to lobby")
            press("Start with trainer")
            XCTAssertFalse(button("SIM ").exists)
            press("Pause (Esc)")
            press("Ride together")
            press("Regroup at a rider")
            press("Resume")
            press("Pause (Esc)")
            press("Ride together")
            press("Leave and ride solo")
            press("Resume")
            press("Pause (Esc)")
            press("Finish ride")
            XCTAssertTrue(button("Save CSV").waitForExistence(timeout:10))
        }
        await fulfillment(of:[received],timeout:5)
        #else
        throw XCTSkip("The loopback fixture is simulator-only.")
        #endif
    }
}

import XCTest

final class Controls: XCTestCase {
    func testSimulatedTrainer() {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launchArguments = ["--inspect","--course","coast","--lang","en","--sensor","--drop-signal"]
        app.launch()
        let web = app.webViews.firstMatch
        let buttons = web.buttons
        let device = buttons["Connect trainer"].firstMatch
        XCTAssertTrue(device.waitForExistence(timeout:65))
        device.tap()
        let pair = buttons["Connect"].firstMatch
        XCTAssertTrue(pair.waitForExistence(timeout:7))
        pair.tap()
        let start = buttons["Start ride"].firstMatch
        XCTAssertTrue(start.waitForExistence(timeout:15))
        let option = web.descendants(matching:.any).matching(NSPredicate(format:"label BEGINSWITH 'Terrain resistance'")).firstMatch
        XCTAssertTrue(option.waitForExistence(timeout:8))
        option.tap()
        let strength = web.descendants(matching:.any).matching(NSPredicate(format:"label BEGINSWITH 'Grade scale'")).firstMatch
        XCTAssertTrue(strength.waitForExistence(timeout:8))
        start.tap()
        let sim = buttons.matching(NSPredicate(format:"label BEGINSWITH 'SIM '")).firstMatch
        XCTAssertTrue(sim.waitForExistence(timeout:6))
        XCTAssertTrue(buttons["Reconnect"].firstMatch.waitForExistence(timeout:13))
        XCTAssertFalse(buttons["Resume"].firstMatch.exists)
        // The pause screen links to the device sheet. Reconnect there,
        // then verify the old control opt-in cannot cross the new session.
        buttons["Reconnect"].firstMatch.tap()
        XCTAssertTrue(option.waitForExistence(timeout:8))
        buttons["Reconnect"].firstMatch.tap()
        let resume = buttons["Resume"].firstMatch
        XCTAssertTrue(resume.waitForExistence(timeout:8))
        XCTAssertTrue(option.waitForExistence(timeout:8))
        XCTAssertFalse(strength.exists)
        resume.tap()
        let pause = buttons["Pause (Esc)"].firstMatch
        XCTAssertTrue(pause.waitForExistence(timeout:8))
        XCTAssertFalse(sim.exists)
        pause.tap()
        let end = buttons["Finish ride"].firstMatch
        XCTAssertTrue(end.waitForExistence(timeout:6))
        end.tap()
        XCTAssertTrue(buttons["Save CSV"].firstMatch.waitForExistence(timeout:8))
    }

    func testKoreanReadOnlyTrainer() {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launchArguments = ["--inspect","--course","tour","--lang","ko","--sensor"]
        app.launch()
        let web = app.webViews.firstMatch
        let buttons = web.buttons
        func press(_ title: String, _ timeout: TimeInterval = 9) {
            let control = buttons[title].firstMatch
            XCTAssertTrue(control.waitForExistence(timeout:timeout),title)
            control.tap()
        }
        press("트레이너 연결",60)
        press("기기 연결")
        let power = web.staticTexts.matching(NSPredicate(format:"label CONTAINS '177'")).firstMatch
        XCTAssertTrue(power.waitForExistence(timeout:10))
        let grade = web.descendants(matching:.any).matching(NSPredicate(format:"label BEGINSWITH '경사 반영'")).firstMatch
        XCTAssertFalse(grade.exists)
        press("라이딩 시작")
        let pause = buttons["일시정지 (Esc)"].firstMatch
        XCTAssertTrue(pause.waitForExistence(timeout:8))
        XCTAssertFalse(buttons.matching(NSPredicate(format:"label BEGINSWITH 'SIM '")).firstMatch.exists)
        pause.tap()
        press("계속 달리기")
        press("일시정지 (Esc)")
        press("라이딩 종료")
        XCTAssertTrue(buttons["CSV 저장"].firstMatch.waitForExistence(timeout:7))
    }

    func testCoolDownAllowsFinishing() {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launchArguments = ["--inspect","--course","coast","--lang","en","--thermal","3"]
        app.launch()
        let web = app.webViews.firstMatch
        let buttons = web.buttons
        let trial = buttons["Demo ride"].firstMatch
        XCTAssertTrue(trial.waitForExistence(timeout:45))
        trial.tap()
        let resume = buttons["Resume"].firstMatch
        XCTAssertTrue(resume.waitForExistence(timeout:8))
        XCTAssertFalse(resume.isEnabled)
        let message = web.staticTexts.matching(NSPredicate(format:"label CONTAINS 'Peak thermal state Critical'")).firstMatch
        XCTAssertTrue(message.waitForExistence(timeout:5))
        buttons["Finish ride"].firstMatch.tap()
        XCTAssertTrue(buttons["Save CSV"].firstMatch.waitForExistence(timeout:8))
    }

    func testRideThroughStudio() {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launchArguments = ["--inspect","--course","coast","--lang","en","--check",
                               "--studio","ride","--model","female","--outfit","contour","--hair","wave"]
        app.launch()
        let buttons = app.webViews.firstMatch.buttons
        func press(_ label: String, _ timeout: TimeInterval = 12) {
            let key = buttons[label].firstMatch
            XCTAssertTrue(key.waitForExistence(timeout:timeout),label)
            key.tap()
        }
        let rear = app.webViews.firstMatch.descendants(matching:.any).matching(NSPredicate(format:"label == 'Rear'")).firstMatch
        XCTAssertTrue(rear.waitForExistence(timeout:18))
        rear.tap()
        press("Save")
        press("Demo ride")
        press("Pause (Esc)")
        press("Rider & bike")
        press("Cancel")
        press("Resume")
        press("Change camera (C)")
        press("Pause (Esc)")
        press("Finish ride")
        XCTAssertTrue(buttons["Save CSV"].firstMatch.waitForExistence(timeout:8))
    }

    func testPhoneRotation() throws {
        guard UIDevice.current.userInterfaceIdiom == .phone else {
            throw XCTSkip("Phone layout only")
        }
        continueAfterFailure = false
        let device = XCUIDevice.shared
        device.orientation = .portrait
        defer { device.orientation = .portrait }
        let app = XCUIApplication()
        app.launchArguments = ["--inspect","--lang","en","--course","coast"]
        app.launch()
        let buttons = app.webViews.firstMatch.buttons
        func button(_ name: String) -> XCUIElement {
            let key = buttons[name].firstMatch
            XCTAssertTrue(key.waitForExistence(timeout:45),name)
            XCTAssertTrue(key.isHittable,name)
            return key
        }
        func snapshot(_ name: String) {
            let shot = XCTAttachment(screenshot:XCUIScreen.main.screenshot())
            shot.name = name
            shot.lifetime = .keepAlways
            add(shot)
        }
        let language = button("Switch to Korean")
        let rider = button("Rider & bike")
        let preview = button("2 min preview")
        XCTAssertLessThanOrEqual(language.frame.maxX,rider.frame.minX)
        // The preview is part of the route caption below the toolbar.
        XCTAssertLessThanOrEqual(max(rider.frame.maxY,language.frame.maxY),preview.frame.minY)
        snapshot("Portrait menu")
        device.orientation = .landscapeLeft
        let go = button("Demo ride")
        XCTAssertGreaterThan(app.frame.width,app.frame.height)
        snapshot("Landscape menu")
        go.tap()
        _ = button("Pause (Esc)")
        snapshot("Landscape ride")
        device.orientation = .landscapeRight
        button("Change camera (C)").tap()
        button("Pause (Esc)").tap()
        button("Resume").tap()
        device.orientation = .portrait
        _ = button("Pause (Esc)")
        snapshot("Portrait ride")
        button("Pause (Esc)").tap()
        button("Finish ride").tap()
        _ = button("Save CSV")
    }

    func testLocalRide() {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launchArguments = ["--inspect","--lang","en","--course","tour","--fx","0"]
        app.launch()
        let buttons = app.webViews.buttons
        let go = buttons["Demo ride"].firstMatch
        XCTAssertTrue(go.waitForExistence(timeout:75))
        go.tap()
        let pause = buttons["Pause (Esc)"].firstMatch
        XCTAssertTrue(pause.waitForExistence(timeout:25))
        let view = buttons["Change camera (C)"].firstMatch
        XCTAssertTrue(view.waitForExistence(timeout:10))
        view.tap()
        pause.tap()
        let resume = buttons["Resume"].firstMatch
        XCTAssertTrue(resume.waitForExistence(timeout:10))
        resume.tap()
        XCTAssertTrue(pause.waitForExistence(timeout:10))
    }
}

import XCTest

final class Controls: XCTestCase {
    #if targetEnvironment(simulator)
    func testTrainerWhileDisplayLate() {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launchArguments = ["--inspect","--course","coast","--lang","en","--sensor","--late-display"]
        app.launch()
        let web = app.webViews.firstMatch
        let buttons = web.buttons
        func press(_ title: String, _ timeout: TimeInterval = 12) {
            let control = buttons[title].firstMatch
            XCTAssertTrue(control.waitForExistence(timeout:timeout),title)
            control.tap()
        }
        press("Connect trainer",65)
        press("Connect")
        let terrain = web.descendants(matching:.any).matching(NSPredicate(format:"label BEGINSWITH 'Terrain resistance'")).firstMatch
        XCTAssertTrue(terrain.waitForExistence(timeout:12))
        terrain.tap()
        press("Start ride")
        let sim = buttons.matching(NSPredicate(format:"label BEGINSWITH 'SIM '")).firstMatch
        XCTAssertTrue(sim.waitForExistence(timeout:8))
        XCTAssertTrue(buttons["Timing test complete"].firstMatch.waitForExistence(timeout:18))
        XCTAssertFalse(buttons["Resume"].firstMatch.exists)
        XCTAssertFalse(buttons["Reconnect"].firstMatch.exists)
        XCTAssertTrue(sim.exists)
        XCTAssertTrue(web.staticTexts.matching(NSPredicate(format:"label CONTAINS '177'")).firstMatch.exists)
        press("Pause (Esc)")
        press("Finish ride")
        XCTAssertTrue(buttons["Save CSV"].firstMatch.waitForExistence(timeout:8))
    }
    #endif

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

    // The simulator-only mock crosses the native Bluetooth bridge. Opening
    // the course chooser must keep that measurement source and restore the
    // fullscreen renderer, even after a new WebKit preview.
    #if targetEnvironment(simulator)
    private func frame(_ name: String) {
        let shot = XCTAttachment(screenshot:XCUIScreen.main.screenshot())
        shot.name = name
        shot.lifetime = .keepAlways
        add(shot)
    }

    func testPlanRideBeforePairing() {
        continueAfterFailure = false
        XCUIDevice.shared.orientation = .portrait
        let app = XCUIApplication()
        app.launchArguments = ["--inspect","--course","coast","--lang","ko","--sensor"]
        app.launch()
        let web = app.webViews.firstMatch
        let buttons = web.buttons
        func press(_ label:String, _ seconds:TimeInterval = 15) {
            let b = buttons[label].firstMatch
            XCTAssertTrue(b.waitForExistence(timeout:seconds),label)
            b.tap()
        }
        XCTAssertTrue(buttons["한국 라이딩"].firstMatch.waitForExistence(timeout:65))
        frame("Mini Portrait")
        let waves = web.descendants(matching:.any).matching(NSPredicate(format:"label CONTAINS '청록빛 파도'")).firstMatch
        if !waves.waitForExistence(timeout:4) { XCTFail(web.debugDescription); return }
        waves.tap()
        frame("Mini Surf Menu")
        XCTAssertTrue(web.staticTexts["코스 03"].firstMatch.waitForExistence(timeout:8),web.debugDescription)
        press("라이딩 설정")
        press("닫기")
        press("국토종주")
        let start = web.staticTexts.matching(NSPredicate(format:"label CONTAINS '아라서해갑문'")).firstMatch
        XCTAssertTrue(start.waitForExistence(timeout:30))
        frame("Mini Choose")
        press("이 코스 선택")
        XCTAssertTrue(buttons["출발지 변경"].firstMatch.waitForExistence(timeout:25))
        frame("Mini Staged")
        XCTAssertFalse(buttons["일시정지 (Esc)"].firstMatch.exists)
        XCTAssertTrue(start.exists)
        func choose(_ title:String, _ value:String) {
            let field = web.descendants(matching:.any).matching(NSPredicate(format:"label == %@",title)).firstMatch
            XCTAssertTrue(field.waitForExistence(timeout:6),title)
            if field.value as? String == value { return }
            field.tap()
            let option = app.descendants(matching:.any).matching(NSPredicate(format:"label == %@",value)).firstMatch
            XCTAssertTrue(option.waitForExistence(timeout:6),value)
            option.tap()
            XCTAssertTrue(field.waitForExistence(timeout:4))
            XCTAssertEqual(field.value as? String,value)
        }
        choose("날씨","비")
        choose("시점","드론뷰")
        choose("화질","높음")
        frame("Mini Ready")
        press("출발지 변경")
        let stage = web.descendants(matching:.any).matching(NSPredicate(format:"label CONTAINS '아라서해갑문'")).firstMatch
        XCTAssertTrue(stage.waitForExistence(timeout:20))
        press("이 코스 선택")
        XCTAssertTrue(start.waitForExistence(timeout:15))
        for (name,value) in [("시점","드론뷰"),("날씨","비"),("화질","높음")] {
            let field = web.descendants(matching:.any).matching(NSPredicate(format:"label == %@",name)).firstMatch
            XCTAssertEqual(field.value as? String,value)
        }
        press("트레이너 연결")
        press("기기 연결")
        let watts = web.staticTexts.matching(NSPredicate(format:"label CONTAINS '177'")).firstMatch
        XCTAssertTrue(watts.waitForExistence(timeout:12))
        press("라이딩 시작")
        XCTAssertTrue(buttons["일시정지 (Esc)"].firstMatch.waitForExistence(timeout:30))
        XCTAssertTrue(watts.waitForExistence(timeout:12))
        frame("Mini Staged Live")
        press("일시정지 (Esc)")
        press("라이딩 종료")
        XCTAssertTrue(buttons["CSV 저장"].firstMatch.waitForExistence(timeout:15))
    }

    func testTraverseFromHome() {
        continueAfterFailure = false
        XCUIDevice.shared.orientation = .landscapeLeft
        defer { XCUIDevice.shared.orientation = .portrait }
        let app = XCUIApplication()
        app.launchArguments = ["--inspect","--course","coast","--lang","ko","--sensor"]
        app.launch()
        let web = app.webViews.firstMatch
        func press(_ title:String, _ timeout:TimeInterval = 20) {
            let b = web.buttons[title].firstMatch
            XCTAssertTrue(b.waitForExistence(timeout:timeout),title)
            b.tap()
        }
        XCTAssertTrue(web.buttons["국토종주"].firstMatch.waitForExistence(timeout:65))
        frame("Mini Home")
        press("한국 FM 라디오")
        let sbs = web.descendants(matching:.any).matching(NSPredicate(format:"label CONTAINS '파워FM' OR identifier CONTAINS '파워FM'")).firstMatch
        if !sbs.waitForExistence(timeout:7) {
            frame("FM dial missing")
            XCTFail(web.debugDescription)
            return
        }
        sbs.tap()
        // Verify the user gesture boundary without visiting a live station.
        let link = web.links.matching(NSPredicate(format:"label CONTAINS '파워FM'")).firstMatch
        XCTAssertTrue(link.waitForExistence(timeout:6))
        frame("Mini FM")
        press("라디오 닫기")
        press("트레이너 연결")
        press("기기 연결")
        let watts = web.staticTexts.matching(NSPredicate(format:"label CONTAINS '177'")).firstMatch
        XCTAssertTrue(watts.waitForExistence(timeout:12))
        press("닫기")
        press("국토종주")
        let start = web.staticTexts.matching(NSPredicate(format:"label CONTAINS '아라서해갑문'")).firstMatch
        XCTAssertTrue(start.waitForExistence(timeout:25))
        frame("Mini Traverse")
        press("라이딩 시작")
        XCTAssertTrue(web.buttons["일시정지 (Esc)"].firstMatch.waitForExistence(timeout:35))
        XCTAssertTrue(watts.waitForExistence(timeout:15))
        // The native test peripheral sends 32 km/h and 177 W. The power
        // model alone reaches only ~18 km/h on this opening incline.
        let source = web.staticTexts.matching(NSPredicate(format:"label CONTAINS '센서 속도'")).firstMatch
        XCTAssertTrue(source.waitForExistence(timeout:8))
        XCTAssertTrue(web.staticTexts.matching(NSPredicate(format:"label CONTAINS '32.0'")).firstMatch.waitForExistence(timeout:12))
        frame("Mini Ara Live")
        let camera = web.buttons.matching(NSPredicate(format:"label BEGINSWITH '시점 전환'")).firstMatch
        if !camera.waitForExistence(timeout:5) {
            frame("Missing camera")
            XCTFail(web.debugDescription)
            return
        }
        camera.tap()
        frame("Mini Ara")
        press("일시정지 (Esc)")
        press("한국 FM 라디오")
        press("라디오 닫기")
        press("계속 달리기")
        press("일시정지 (Esc)")
        press("라이딩 종료")
        XCTAssertTrue(web.buttons["CSV 저장"].firstMatch.waitForExistence(timeout:15))
    }

    func testMonsoonAtRailway() {
        continueAfterFailure = false
        XCUIDevice.shared.orientation = .landscapeLeft
        defer { XCUIDevice.shared.orientation = .portrait }
        let app = XCUIApplication()
        app.launchArguments = ["--inspect","--lang","ko","--korea","cross","--stop","3","--camera","drone","--weather","rain"]
        app.launch()
        let web = app.webViews.firstMatch
        let start = web.buttons["라이딩 시작"].firstMatch
        let caption = web.staticTexts.matching(NSPredicate(format:"label CONTAINS '능내역'")).firstMatch
        XCTAssertTrue(caption.waitForExistence(timeout:70))
        XCTAssertTrue(start.waitForExistence(timeout:10))
        frame("Mini Rain Preview")
        start.tap()
        let view = web.buttons["시점 전환 (C)"].firstMatch
        XCTAssertTrue(view.waitForExistence(timeout:35))
        let meters = web.staticTexts.matching(NSPredicate(format:"label CONTAINS '전체'")).firstMatch
        XCTAssertTrue(meters.waitForExistence(timeout:16))
        frame("Mini Rain Drone")
        view.tap()
        let bird = web.staticTexts.matching(NSPredicate(format:"label CONTAINS '버드'")).firstMatch
        XCTAssertTrue(bird.waitForExistence(timeout:5))
        frame("Mini Rain Bird")
        web.buttons["하늘과 빛 바꾸기 (V)"].firstMatch.tap()
        let pause = web.buttons["일시정지 (Esc)"].firstMatch
        XCTAssertTrue(pause.waitForExistence(timeout:10))
        pause.tap()
        XCTAssertTrue(web.buttons["계속 달리기"].firstMatch.waitForExistence(timeout:10))
    }

    func testSurfAerialInRain() {
        continueAfterFailure = false
        XCUIDevice.shared.orientation = .landscapeLeft
        defer { XCUIDevice.shared.orientation = .portrait }
        let app = XCUIApplication()
        app.launchArguments = ["--inspect","--lang","en","--course","surf","--view","drone","--weather","rain"]
        app.launch()
        let web = app.webViews.firstMatch
        let go = web.buttons["Demo ride"].firstMatch
        XCTAssertTrue(go.waitForExistence(timeout:70))
        go.tap()
        let camera = web.buttons["Change camera (C)"].firstMatch
        XCTAssertTrue(camera.waitForExistence(timeout:30))
        frame("Mini Surf Drone")
        camera.tap()
        let bird = web.staticTexts.matching(NSPredicate(format:"label CONTAINS 'Bird'")).firstMatch
        XCTAssertTrue(bird.waitForExistence(timeout:5))
        frame("Mini Surf Bird")
        camera.tap()
        let chase = web.staticTexts.matching(NSPredicate(format:"label == 'Chase'")).firstMatch
        XCTAssertTrue(chase.waitForExistence(timeout:5))
        web.buttons["Pause (Esc)"].firstMatch.tap()
        XCTAssertTrue(web.buttons["Resume"].firstMatch.waitForExistence(timeout:10))
    }

    func testKoreaTrainerHandoff() {
        exerciseSeongsu(dropAfterControl:false)
    }

    func testKoreaTrainerControlLoss() {
        XCUIDevice.shared.orientation = .landscapeLeft
        defer { XCUIDevice.shared.orientation = .portrait }
        exerciseSeongsu(dropAfterControl:true)
    }

    private func exerciseSeongsu(dropAfterControl:Bool) {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launchArguments = ["--inspect","--course","coast","--lang","ko","--sensor"]
        if dropAfterControl { app.launchArguments.append("--drop-signal") }
        app.launch()
        let web = app.webViews.firstMatch
        func press(_ name: String, _ timeout: TimeInterval = 20) {
            let button = web.buttons.matching(NSPredicate(format:"label BEGINSWITH %@",name)).firstMatch
            XCTAssertTrue(button.waitForExistence(timeout:timeout),name)
            button.tap()
        }
        press("트레이너 연결",65)
        press("기기 연결")
        let watts = web.staticTexts.matching(NSPredicate(format:"label CONTAINS '177'")).firstMatch
        XCTAssertTrue(watts.waitForExistence(timeout:12))
        func setting(_ title:String) -> XCUIElement {
            web.descendants(matching:.any).matching(NSPredicate(format:"label BEGINSWITH %@",title)).firstMatch
        }
        let terrain = setting("노면 저항 · FTMS")
        let grade = setting("경사 반영")
        if dropAfterControl {
            XCTAssertTrue(terrain.waitForExistence(timeout:10))
            terrain.tap()
            XCTAssertTrue(grade.waitForExistence(timeout:8))
        }
        press("닫기")
        press("한국 라이딩")
        let bank = web.descendants(matching:.any).matching(
            NSPredicate(format:"label CONTAINS '성수대교' OR identifier CONTAINS '성수대교'")).firstMatch
        if !bank.waitForExistence(timeout:10) { XCTFail(web.debugDescription); return }
        bank.tap()
        let course = web.staticTexts.matching(NSPredicate(format:"label CONTAINS '성수대교'")).firstMatch
        XCTAssertTrue(course.waitForExistence(timeout:20))
        press("라이딩 시작")
        let pause = web.buttons.matching(NSPredicate(format:"label BEGINSWITH '일시정지'")).firstMatch
        XCTAssertTrue(pause.waitForExistence(timeout:35))
        let sim = web.buttons.matching(NSPredicate(format:"label BEGINSWITH 'SIM '")).firstMatch
        if dropAfterControl {
            // The simulator drops packets only after the first Start command.
            // A new connection must never restore the old control opt-in.
            XCTAssertTrue(sim.waitForExistence(timeout:8))
            let again = web.buttons["다시 연결"].firstMatch
            XCTAssertTrue(again.waitForExistence(timeout:16))
            XCTAssertFalse(web.buttons["계속 달리기"].firstMatch.exists)
            again.tap()
            XCTAssertTrue(terrain.waitForExistence(timeout:8))
            press("다시 연결")
            XCTAssertTrue(web.buttons["계속 달리기"].firstMatch.waitForExistence(timeout:10))
            XCTAssertTrue(terrain.waitForExistence(timeout:8))
            XCTAssertFalse(grade.exists)
            press("계속 달리기")
            XCTAssertTrue(pause.waitForExistence(timeout:12))
        }
        XCTAssertFalse(sim.exists)
        XCTAssertTrue(watts.waitForExistence(timeout:15))
        let ride = XCTAttachment(screenshot:XCUIScreen.main.screenshot())
        ride.name = dropAfterControl ? "Seongsu Reconnected" : "Seongsu"
        ride.lifetime = .keepAlways
        add(ride)
        pause.tap()
        press("계속 달리기")
        press("일시정지")
        press("라이딩 종료")
        XCTAssertTrue(web.buttons["CSV 저장"].firstMatch.waitForExistence(timeout:12))
    }
    #endif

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

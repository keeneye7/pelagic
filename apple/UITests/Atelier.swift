import XCTest

// This path intentionally crosses the boundary between the studio
// WebGL context, the native ride and the same studio opened from Pause.
final class Atelier: XCTestCase {
    // The WebKit HUD can be ready before Metal has presented the first
    // drawable. Exclude controls and telemetry, then require contrast in
    // the actual ride or studio picture before accepting the attachment.
    private func waitForScene(snow: Bool = false) -> XCUIScreenshot {
        let deadline = Date().addingTimeInterval(18)
        var consecutive = 0
        repeat {
            let shot = XCUIScreen.main.screenshot()
            consecutive = hasScene(shot, snow: snow) ? consecutive + 1 : 0
            if consecutive >= 2 { return shot }
            RunLoop.current.run(until: Date().addingTimeInterval(0.18))
        } while Date() < deadline
        let last = XCUIScreen.main.screenshot()
        let failure = XCTAttachment(screenshot: last)
        failure.name = "NoScene"
        failure.lifetime = .keepAlways
        add(failure)
        XCTFail("Renderer never presented a scene behind the HUD")
        return last
    }

    private func hasScene(_ shot: XCUIScreenshot, snow: Bool) -> Bool {
        // Screenshots may have portrait storage plus a landscape orientation
        // tag. A centred crop with equal fractions excludes the HUD both ways.
        guard let image = shot.image.cgImage else { return false }
        let w = CGFloat(image.width), h = CGFloat(image.height)
        let area = CGRect(x: w * 0.325, y: h * 0.325, width: w * 0.35, height: h * 0.35)
        guard let region = image.cropping(to: area),
              let space = CGColorSpace(name: CGColorSpace.sRGB),
              let ctx = CGContext(data: nil, width: 32, height: 32, bitsPerComponent: 8,
                                  bytesPerRow: 128, space: space,
                                  bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue |
                                      CGBitmapInfo.byteOrder32Big.rawValue),
              let data = ctx.data else { return false }
        ctx.interpolationQuality = .high
        ctx.draw(region, in: CGRect(x: 0, y: 0, width: 32, height: 32))
        let pixels = data.assumingMemoryBound(to: UInt8.self)
        var gray: [Int] = []
        var slope = 0, shadow = 0
        for i in stride(from: 0, to: 4096, by: 4) {
            let r = Int(pixels[i]), g = Int(pixels[i+1]), b = Int(pixels[i+2])
            gray.append((3*r + 6*g + b) / 10)
            if r >= 84 && g >= r && b >= g && b-r <= 34 && g-r <= 17 { slope += 1 }
            if max(r,g,b) < 76 { shadow += 1 }
        }
        // The launch cover also has contrast, but its wave is turquoise.
        // Require both a large neutral snowfield and the dark rider/bike.
        gray.sort()
        if snow && (slope < 400 || shadow < 100) { return false }
        return gray[935]-gray[88] > 42 && gray[833]-gray[190] > 22
    }

    func testPortraitEffort() {
        continueAfterFailure = false
        XCUIDevice.shared.orientation = .landscapeLeft
        defer { XCUIDevice.shared.orientation = .portrait }
        let app = XCUIApplication()
        app.launchArguments = ["--inspect", "--course", "coast", "--lang", "ko",
                               "--studio", "portrait", "--rider", "yuna"]
        app.launch()
        let web = app.webViews.firstMatch
        func tap(_ label: String) {
            let target = web.descendants(matching: .any).matching(NSPredicate(format: "label == %@", label)).firstMatch
            XCTAssertTrue(target.waitForExistence(timeout: 35), label)
            target.tap()
        }
        tap("템포")
        tap("전력 질주")
        let image = XCTAttachment(screenshot: waitForScene())
        image.name = "Effort"
        image.lifetime = .keepAlways
        add(image)
        tap("휴식")
        tap("취소")
        XCTAssertFalse(web.buttons["취소"].exists)
    }

    func testSnowKit() {
        continueAfterFailure = false
        XCUIDevice.shared.orientation = .landscapeLeft
        defer { XCUIDevice.shared.orientation = .portrait }
        let app = XCUIApplication()
        app.launchArguments = ["--inspect", "--course", "powder", "--lang", "en",
                               "--demo", "yuna", "--team", "solo", "--mtb", "coil",
                               "--paint", "flare", "--snowWear", "warmShell", "--view", "drive"]
        app.launch()
        let web = app.webViews.firstMatch
        func item(_ label: String) -> XCUIElement {
            web.descendants(matching: .any).matching(NSPredicate(format: "label == %@", label)).firstMatch
        }
        func tap(_ name: String) {
            let element = item(name)
            guard element.waitForExistence(timeout: 14) else {
                add(XCTAttachment(screenshot: XCUIScreen.main.screenshot()))
                XCTFail(name+" unavailable · "+web.debugDescription)
                return
            }
            element.tap()
        }
        XCTAssertTrue(web.buttons["Pause (Esc)"].firstMatch.waitForExistence(timeout: 40))
        let photo = XCTAttachment(screenshot: waitForScene(snow: true))
        photo.name = "Powder"
        photo.lifetime = .keepAlways
        add(photo)
        tap("Pause (Esc)")
        tap("Rider & bike")
        tap("Kit")
        tap("Keep my kit")
        tap("Thermal shell")
        tap("Cancel")
        tap("Resume")
        tap("Pause (Esc)")
        tap("Finish ride")
        XCTAssertTrue(item("Save CSV").waitForExistence(timeout: 10))
    }

    func testFramesAndRide() {
        continueAfterFailure = false
        XCUIDevice.shared.orientation = .landscapeLeft
        defer { XCUIDevice.shared.orientation = .portrait }
        let app = XCUIApplication()
        app.launchArguments = ["--inspect", "--course", "trail", "--lang", "en",
                               "--studio", "bike", "--rider", "san", "--bike", "arch",
                               "--mtb", "hardtail", "--paint", "cobalt", "--view", "drive"]
        app.launch()
        let web = app.webViews.firstMatch
        func item(_ name: String) -> XCUIElement {
            web.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH %@", name)).firstMatch
        }
        func tap(_ name: String) {
            let exact = ["Save","Cancel","Bike","Resume","Finish ride","Pause (Esc)","Full","Extend"]
            let element = exact.contains(name) ?
                web.descendants(matching: .any).matching(NSPredicate(format: "label == %@", name)).firstMatch : item(name)
            XCTAssertTrue(element.waitForExistence(timeout: 18), name)
            element.tap()
        }
        func capture(_ name: String) {
            let photo = XCTAttachment(screenshot: waitForScene())
            photo.name = name
            photo.lifetime = .keepAlways
            add(photo)
        }
        tap("Coil enduro")
        tap("Test suspension")
        tap("Full")
        XCTAssertTrue(item("158 mm").waitForExistence(timeout: 6))
        XCTAssertTrue(item("133 mm").waitForExistence(timeout: 6))
        capture("Bottom")
        tap("Extend")
        tap("Test suspension")
        tap("Drive")
        XCTAssertTrue(item("MTB").exists)
        capture("Coil")
        tap("Fork")
        tap("Road")
        tap("Gravel")
        tap("Twin arch")
        capture("Road")
        tap("Save")
        tap("Demo ride")
        XCTAssertTrue(web.buttons["Pause (Esc)"].firstMatch.waitForExistence(timeout: 18))
        capture("Riding")
        tap("Change camera")
        capture("Chase")
        tap("Pause (Esc)")
        tap("Rider & bike")
        tap("Bike")
        XCTAssertTrue(item("MTB").waitForExistence(timeout: 9))
        tap("MTB")
        XCTAssertTrue(item("Coil enduro").exists)
        tap("Cancel")
        tap("Resume")
        tap("Pause (Esc)")
        tap("Finish ride")
        XCTAssertTrue(item("Save CSV").waitForExistence(timeout: 9))
    }
}

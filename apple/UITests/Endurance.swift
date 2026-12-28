#if PELAGIC_SOAK
import XCTest

// Optional long simulator test. No real radio, account or stored rider.
// The host validates the CSV in the simulator's private temporary folder.
final class Endurance: XCTestCase {
    func testMeterAndExport() {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launchArguments = ["--inspect","--course","tour","--lang","en","--sensor"]
        app.launch()
        let web = app.webViews.firstMatch
        let buttons = web.buttons
        func tap(_ title: String, _ timeout: TimeInterval = 12) {
            let button = buttons[title].firstMatch
            XCTAssertTrue(button.waitForExistence(timeout:timeout),title)
            button.tap()
        }
        func hold(_ seconds: Double) {
            let end = Date(timeIntervalSinceNow:seconds)
            let elapsed = NSPredicate { _,_ in Date() >= end }
            let tick = XCTNSPredicateExpectation(predicate:elapsed,object:nil)
            wait(for:[tick],timeout:seconds+5)
        }
        tap("Connect trainer",60)
        tap("Connect")
        XCTAssertTrue(web.staticTexts.matching(NSPredicate(format:"label CONTAINS '177'")).firstMatch.waitForExistence(timeout:12))
        tap("Start ride")
        hold(41)
        tap("Pause (Esc)")
        hold(3)
        tap("Resume")
        hold(83)
        XCTAssertFalse(buttons.matching(NSPredicate(format:"label BEGINSWITH 'SIM '")).firstMatch.exists)
        tap("Pause (Esc)")
        tap("Finish ride")
        tap("Save CSV")
        hold(8)
    }
}
#endif

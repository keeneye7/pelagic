import XCTest
@testable import PelagicCore

final class RideDisplayTests: XCTestCase {
    func testPresentationGapsDoNotCrossSessionsOrPauses() {
        var run = RideDisplay()
        run.start(fresh:true,thermal:0)
        let first = run.token
        for t in [100.0,100.05,100.101,100.218,100.219] {
            run.present(t,token:first)
        }
        XCTAssertEqual(run.over50MS,2)
        XCTAssertEqual(run.longestIntervalMS,117,accuracy:0.001)
        run.pause()
        run.present(250,token:first)
        run.start(fresh:false,thermal:1)
        run.present(251,token:first)
        run.present(600,token:run.token)
        run.present(600.016,token:run.token,generated:true)
        XCTAssertEqual(run.over50MS,2)
        XCTAssertEqual(run.longestIntervalMS,117,accuracy:0.001)
        run.start(fresh:true,thermal:0)
        XCTAssertEqual(run.over50MS,0)
        XCTAssertEqual(run.longestIntervalMS,0)
    }

    func testWeightedAverageAcrossPauseAndDelayedCallbacks() {
        var run = RideDisplay()
        run.start(fresh:true,thermal:0)
        let id = run.token
        for i in 0...120 { run.present(100 + Double(i)/60,token:id) }
        XCTAssertEqual(run.fps ?? 0,60,accuracy:1e-6)
        run.pressure(1)
        run.pause()
        run.pressure(3)
        run.present(103,token:id)
        run.start(fresh:false,thermal:0)
        run.present(104,token:id)
        for i in 0...120 { run.present(900 + Double(i)/30,token:run.token) }
        run.pause()
        XCTAssertEqual(run.fps ?? 0,40,accuracy:1e-6)
        XCTAssertEqual(run.count,240)
        XCTAssertEqual(run.peak,1)
        run.start(fresh:true,thermal:0)
        XCTAssertNil(run.fps)
        XCTAssertEqual(run.count,0)
        XCTAssertEqual(run.peak,0)
    }
    func testSynthesizedFramesAreCountedSeparatelyAcrossRides() {
        var run = RideDisplay()
        run.start(fresh:true,thermal:0)
        for i in 0...180 {
            run.present(100+Double(i)/60,token:run.token,generated:i%2==1)
        }
        XCTAssertEqual(run.generated,90)
        XCTAssertEqual(run.fps ?? 0,60,accuracy:1e-6)
        XCTAssertEqual(run.renderedFPS ?? 0,30,accuracy:1e-6)
        run.pause()
        run.present(104,token:run.token,generated:true)
        run.start(fresh:false,thermal:0)
        for i in 0...180 { run.present(105+Double(i)/60,token:run.token) }
        XCTAssertEqual(run.renderedFPS ?? 0,45,accuracy:1e-6)
        run.start(fresh:true,thermal:0)
        XCTAssertEqual(run.generated,0)
        XCTAssertNil(run.renderedFPS)
    }
    func testMinuteComparisonUsesActivePresentationTime() {
        var run = RideDisplay()
        run.start(fresh:true,thermal:0)
        for i in 0...3600 { run.present(100+Double(i)/60,token:run.token) }
        XCTAssertNil(run.trend)
        run.pause()
        run.start(fresh:false,thermal:1)
        for i in 0...30000 { run.present(5000+Double(i)/30,token:run.token) }
        run.pause()
        XCTAssertEqual(run.trend?.first ?? 0,60,accuracy:0.01)
        XCTAssertEqual(run.trend?.recent ?? 0,30,accuracy:0.01)
        run.start(fresh:true,thermal:0)
        XCTAssertNil(run.trend)
    }
    func testNoGuessFromCallbacksOrInvalidTimes() {
        var run = RideDisplay()
        run.start(fresh:true,thermal:1)
        for t in [Double.infinity,.nan,-1,0,1,1,0.9,1.02] { run.present(t,token:run.token) }
        run.pressure(9)
        XCTAssertEqual(run.peak,1)
        XCTAssertEqual(run.count,1)
        XCTAssertNil(run.fps)
        run.pressure(2)
        XCTAssertEqual(run.peak,2)
    }
}

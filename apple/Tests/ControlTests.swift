import XCTest
@testable import PelagicCore

final class ControlTests: XCTestCase {
    private func reply(_ code: UInt8) -> Data { Data([128,code,1]) }
    func testRequireBothAcknowledgementsAndNeutralExit() {
        var c = TrainerControl()
        XCTAssertNil(c.begin(now:0,valid:false))
        XCTAssertEqual(c.begin(now:0,valid:true),Data([0]))
        XCTAssertNil(c.didReceive(reply(7),now:0.1))
        XCTAssertNil(c.didReceive(reply(0),now:0.1))
        XCTAssertEqual(c.didWrite(now:0.14,success:true),Data([7]))
        XCTAssertNil(c.didWrite(now:0.18,success:true))
        XCTAssertEqual(c.didReceive(reply(7),now:0.22),TerrainLoad.flat.bytes)
        XCTAssertNil(c.didReceive(reply(17),now:0.27))
        XCTAssertFalse(c.live)
        XCTAssertNil(c.didWrite(now:0.29,success:true))
        XCTAssertTrue(c.live)
        let hill = TerrainLoad(grade:250)
        XCTAssertNil(c.road(now:1.00,valid:true,desired:hill))
        XCTAssertEqual(c.road(now:1.28,valid:true,desired:hill),TerrainLoad(grade:34).bytes)
        XCTAssertNil(c.end(now:1.30))
        XCTAssertNil(c.didWrite(now:1.34,success:true))
        XCTAssertEqual(c.didReceive(reply(17),now:1.38),TerrainLoad.flat.bytes)
        XCTAssertNil(c.didWrite(now:1.42,success:true))
        XCTAssertEqual(c.didReceive(reply(17),now:1.48),Data([1]))
        XCTAssertNil(c.didWrite(now:1.51,success:true))
        XCTAssertNil(c.didReceive(reply(1),now:1.6))
        XCTAssertEqual(c.phase,.off)
    }
    func testStopDuringClaim() {
        var c = TrainerControl()
        _ = c.begin(now:0,valid:true)
        _ = c.end(now:0.04)
        _ = c.didWrite(now:0.08,success:true)
        XCTAssertEqual(c.didReceive(reply(0),now:0.1),TerrainLoad.flat.bytes)
        XCTAssertEqual(c.phase,.releasing)
        c.revoked(2)
        XCTAssertFalse(c.active)
        XCTAssertNil(c.didReceive(reply(17),now:0.2))
    }
    func testNoRetryOnLostAcknowledgement() {
        var c = TrainerControl()
        _ = c.begin(now:0,valid:true)
        _ = c.didWrite(now:0.08,success:true)
        XCTAssertNil(c.watch(2,valid:true))
        XCTAssertTrue(c.uncertain)
        XCTAssertNil(c.begin(now:2.1,valid:true))
        XCTAssertNil(c.didReceive(reply(0),now:2.2))
    }
    private func activeControl() -> TrainerControl {
        var c = TrainerControl()
        _ = c.begin(now:0,valid:true)
        for code: UInt8 in [0,7,17] {
            _ = c.didWrite(now:0.1,success:true)
            _ = c.didReceive(reply(code),now:0.2)
        }
        XCTAssertTrue(c.live)
        return c
    }
    func testMissingSensorOrMissingPageHeartbeatBothRequestReset() {
        for valid in [true,false] {
            var c = activeControl()
            let time = valid ? 2.6:0.6
            XCTAssertEqual(c.watch(time,valid:valid),TerrainLoad.flat.bytes)
            XCTAssertNil(c.road(now:time+0.1,valid:true,desired:TerrainLoad(grade:300)))
            XCTAssertEqual(c.phase,.releasing)
            XCTAssertNil(c.didWrite(now:time+0.2,success:true))
            XCTAssertEqual(c.didReceive(reply(17),now:time+0.3),Data([1]))
            XCTAssertNil(c.didWrite(now:time+0.4,success:true))
            XCTAssertNil(c.didReceive(reply(1),now:time+0.5))
            XCTAssertFalse(c.active)
            XCTAssertFalse(c.uncertain)
        }
    }
    func testDisconnectRejectAndTimeoutCannotIssueNewLoads() {
        for reason in [0,1,2,3] {
            var c = activeControl()
            _ = c.road(now:1.21,valid:true,desired:TerrainLoad(grade:-150))
            switch reason {
            case 0: c.lost()
            case 1: _ = c.didWrite(now:1.3,success:false)
            case 2: _ = c.didReceive(Data([128,17,5]),now:1.28)
            default: _ = c.watch(3,valid:true)
            }
            XCTAssertEqual(c.phase,.lost)
            XCTAssertEqual(c.uncertain,reason != 2)
            XCTAssertNil(c.didReceive(reply(17),now:3.2))
            XCTAssertNil(c.road(now:3.3,valid:true,desired:TerrainLoad(grade:300)))
            XCTAssertNil(c.begin(now:4,valid:true))
        }
    }
}

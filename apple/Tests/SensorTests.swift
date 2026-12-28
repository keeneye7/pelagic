import XCTest
@testable import PelagicCore

final class SensorTests: XCTestCase {
    func testSourcesAndTimeout() {
        var f = SensorFeed()
        let p = Data([0x44,0,200,11,171,0,184,0])
        for n in 0..<p.count {
            XCTAssertNil(Packet.decode(p.prefix(n),type:.ftms,previous:nil,now:3))
        }
        f.receive(p,type:.ftms,now:2)
        XCTAssertEqual(f.input(2.1)?.power,184)
        XCTAssertEqual(f.input(2.1)?.cadence,85.5)
        f.receive(Data([0,0,200,0]),type:.cps,now:2.2)
        f.receive(p,type:.ftms,now:3)
        XCTAssertEqual(f.input(3.2)?.power,200)
        XCTAssertEqual(f.input(4.3)?.power,184)
        XCTAssertNil(f.input(5.6))
        f.receive(Data([0,0,255,255]),type:.cps,now:7)
        XCTAssertEqual(f.input(7)?.power,0)
    }
    func testRollover() {
        var f = SensorFeed()
        f.receive(Data([32,0,224,0,255,255,0,254]),type:.cps,now:0)
        f.receive(Data([32,0,224,0,0,0,0,2]),type:.cps,now:1)
        XCTAssertEqual(f.input(1.2)?.cadence,60)
        f.receive(Data([32,0,224,0,0,0,0,2]),type:.cps,now:4)
        XCTAssertEqual(f.input(4.1)?.cadence,0)
    }
    func testTerrainBounds() throws {
        XCTAssertTrue(TerrainLoad.supported(Data([0,0,0,0,0,32,0,0])))
        XCTAssertFalse(TerrainLoad.supported(Data([0,32,0,0])))
        XCTAssertEqual(TerrainLoad(grade:-701,rolling:123,wind:20).bytes,Data([17,0,0,106,255,84,23]))
        for n in -150...300 {
            let wanted = TerrainLoad(grade:n,rolling:84,wind:23)
            XCTAssertTrue((-150...300).contains(wanted.grade))
            let sent = TerrainLoad.flat.step(to:wanted)
            XCTAssertLessThanOrEqual(abs(sent.grade),34)
            XCTAssertLessThanOrEqual(abs(sent.rolling-40),7)
        }
    }
}

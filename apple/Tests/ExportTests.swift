import XCTest
@testable import PelagicCore

final class ExportTests: XCTestCase {
    func testFileNamesAndFormats() {
        let csv = Data("elapsed_s,distance_m,power_w,cadence_rpm,virtual_speed_kmh,chapter,grade_pct\r\n1,5,180,75,18,0,2\r\n".utf8)
        XCTAssertTrue(LocalExport.valid(name:"pelagic-power-2026-01-01T09-01-02.csv",bytes:csv))
        XCTAssertTrue(LocalExport.valid(name:"pelagic-demo-2026-01-01T09-01-02.csv",bytes:csv))
        XCTAssertTrue(LocalExport.valid(name:"Pelagic-character-lab.zip",bytes:Data([80,75,3,4])))
        XCTAssertTrue(LocalExport.valid(name:"pelagic.json",bytes:Data("{}".utf8)))
        XCTAssertTrue(LocalExport.valid(name:"Pelagic-studio.png",bytes:Data([137,80,78,71,13,10,26,10])))
        for name in ["../pelagic.csv","pelagic/ride.csv","pelagic.csv\n","pelagic.txt","Pelagic-sheet.jpg","pelagic.json","ride.csv","pelagic.zip"] {
            XCTAssertFalse(LocalExport.valid(name:name,bytes:csv))
        }
        XCTAssertFalse(LocalExport.valid(name:"pelagic.csv",bytes:Data()))
    }
}

import Foundation
import XCTest
@testable import PelagicCore

final class BundleTests: XCTestCase {
    private let root = URL(fileURLWithPath:"/app/PelagicData",isDirectory:true)
    func testLandscapeInLocalPlayer() throws {
        let maps = ["gravel", "pebbles", "litter", "bark", "leaves", "lichen", "stone"]
        for name in maps {
            let path = "art/wayside-\(name).webp"
            let url = try XCTUnwrap(URL(string:"pelagic://game/"+path))
            let (file, mime) = try XCTUnwrap(BundlePath.locate(url,root:root))
            XCTAssertEqual(file,root.appendingPathComponent(path))
            XCTAssertEqual(mime,"image/webp")
        }
    }
    func testEntryAndContentTypes() throws {
        for url in [BundlePath.main,URL(string:"pelagic://game/?lang=ko")!] {
            let (file, mime) = try XCTUnwrap(BundlePath.locate(url,root:root))
            XCTAssertEqual(file.path,"/app/PelagicData/index.html")
            XCTAssertEqual(mime,"text/html")
        }
        let url = URL(string:"pelagic://game/assets/index-e4.js?v=1")!
        let result = try XCTUnwrap(BundlePath.locate(url,root:root))
        XCTAssertEqual(result.0.path,"/app/PelagicData/assets/index-e4.js")
        XCTAssertEqual(result.1,"text/javascript")
        let clip = URL(string:"pelagic://game/korea/models/people/city/club-01.glb")!
        let (model, type) = try XCTUnwrap(BundlePath.locate(clip,root:root))
        XCTAssertEqual(model.path,"/app/PelagicData/korea/models/people/city/club-01.glb")
        XCTAssertEqual(type,"model/gltf-binary")
    }
    func testRejectsNonLocalAndAmbiguousPaths() throws {
        for target in [
            "https://game/index.html","pelagic://other/index.html","pelagic://game:80/index.html",
            "pelagic://user@game/index.html","pelagic://game/%2e%2e/Info.plist",
            "pelagic://game/assets/%2e%2e%2fsecret.txt","pelagic://game/%252e%252e/index.html",
            "pelagic://game/%5c..%5cindex.html","pelagic://game/%00test.js","pelagic://game//assets/foo.js",
            "pelagic://game/.hidden/file.json","pelagic://game/test.swift","pelagic://game/frame/100/100/1"
        ] {
            if let url = URL(string:target) { XCTAssertNil(BundlePath.locate(url,root:root),target) }
        }
    }
}

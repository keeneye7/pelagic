import XCTest
@testable import PelagicCore

final class RoomEndpointTests: XCTestCase {
    func testFixedPathWithoutSecretsOrUnencryptedRemoteConnections() {
        let valid = "wss://ride.example:8443/pelagic/live"
        XCTAssertEqual(RoomEndpoint.parse(valid)?.absoluteString, valid)
        for value in ["https://ride.example/pelagic/live","ws://ride.example/pelagic/live",
                      valid + "/other", valid + "?token=hello",valid + "#room",
                      "wss://name@ride.example/pelagic/live","wss:///pelagic/live",
                      "wss://host:65536/pelagic/live","wss://host/pelagic/%6cive"] {
            XCTAssertNil(RoomEndpoint.parse(value,testing:true))
        }
        let mock = "ws://127.0.0.1:4953/pelagic/live"
        XCTAssertNil(RoomEndpoint.parse(mock))
        XCTAssertNotNil(RoomEndpoint.parse(mock,testing:true))
        XCTAssertNil(RoomEndpoint.parse("ws://127.0.0.2:4953/pelagic/live",testing:true))
    }
}

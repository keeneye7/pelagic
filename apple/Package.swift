// swift-tools-version: 5.9
import PackageDescription
let package = Package(
    name: "PelagicCore",
    platforms: [.macOS(.v13), .iOS(.v17)],
    products: [.library(name: "PelagicCore", targets: ["PelagicCore"])],
    targets: [
        .target(name: "PelagicCore", path: "Core"),
        .testTarget(name: "PelagicTests", dependencies: ["PelagicCore"], path: "Tests")
    ]
)

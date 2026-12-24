// swift-tools-version:5.9
// iOS SDK of gamma-chart 2.7.0. Docs: https://github.com/fliang0099/gamma-chart#readme
import PackageDescription

let package = Package(
    name: "GammaChart",
    platforms: [.iOS(.v15)],
    products: [
        .library(name: "GammaChart", targets: ["GammaChart", "GammaChartEngine"]),
    ],
    targets: [
        .binaryTarget(
            name: "GammaChart",
            url: "https://github.com/fliang0099/gamma-chart/releases/download/2.7.0/GammaChart.xcframework.zip",
            checksum: "c84221aacbc0badfab63738193c20eff288cd3da9e8c8dad4c418b0ba32fbad6"
        ),
        .binaryTarget(
            name: "GammaChartEngine",
            url: "https://github.com/fliang0099/gamma-chart/releases/download/2.7.0/GammaChartEngine.xcframework.zip",
            checksum: "321d2f79b266396bcc1ae4e80ff448f79ce55ac95af5b4ce50f32b0f840c6b5d"
        ),
    ]
)

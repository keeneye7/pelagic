import Foundation

enum BundlePath {
    static let scheme = "pelagic"
    static let host = "game"
    static let main = URL(string:"pelagic://game/index.html")!
    static let types = [
        "js":"text/javascript", "json":"application/json", "css":"text/css", "html":"text/html",
        "jpg":"image/jpeg", "jpeg":"image/jpeg", "png":"image/png", "webp":"image/webp",
        "svg":"image/svg+xml", "ico":"image/x-icon", "woff2":"font/woff2", "woff":"font/woff",
        "ttf":"font/ttf", "bin":"application/octet-stream", "glb":"model/gltf-binary", "txt":"text/plain"
    ]

    static func local(_ url: URL) -> Bool {
        url.scheme == scheme && url.host == host && url.port == nil && url.user == nil && url.password == nil
    }

    // Only the packaged build is visible. No address on the network, no
    // access to the app sandbox, no evaluation of paths from a remote site.
    static func locate(_ url: URL, root: URL) -> (URL,String)? {
        guard local(url), let parts = URLComponents(url:url,resolvingAgainstBaseURL:false),
              let path = parts.percentEncodedPath.removingPercentEncoding else { return nil }
        let name = path.isEmpty || path == "/" ? "/index.html" : path
        let elements = name.split(separator:"/",omittingEmptySubsequences:false).dropFirst()
        guard name.hasPrefix("/"), !name.contains("\\"), !name.contains("%"),
              !name.contains("\0"), elements.allSatisfy({ !$0.isEmpty && !$0.hasPrefix(".") }) else { return nil }
        let file = root.appendingPathComponent(String(name.dropFirst()),isDirectory:false).standardizedFileURL
        guard file.path.hasPrefix(root.standardizedFileURL.path+"/"),
              let type = types[file.pathExtension.lowercased()] else { return nil }
        return (file,type)
    }
}

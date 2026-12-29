import Foundation

/// This is a fixed service route. Invitations cannot specify headers,
/// credentials, paths, query strings, fragments or browser navigation.
enum RoomEndpoint {
    static func parse(_ value: String, testing: Bool = false) -> URL? {
        guard value.utf8.count <= 320, let parts = URLComponents(string: value),
              let host = parts.host, !host.isEmpty, parts.user == nil, parts.password == nil,
              parts.query == nil, parts.fragment == nil, parts.percentEncodedPath == "/pelagic/live",
              (1...65535).contains(parts.port ?? 443) else { return nil }
        if parts.scheme == "wss" { return parts.url }
        #if targetEnvironment(simulator) || os(macOS)
        if testing, parts.scheme == "ws", host == "127.0.0.1", let port = parts.port, port >= 1024 {
            return parts.url
        }
        #endif
        return nil
    }
}

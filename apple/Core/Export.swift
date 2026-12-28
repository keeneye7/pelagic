import Foundation

enum LocalExport {
    // Match files produced by the player and rider studio. Do not accept
    // arbitrary paths, file types or user-supplied directory components.
    static func valid(name: String, bytes: Data) -> Bool {
        guard name.utf8.count<96, !bytes.isEmpty, bytes.count <= 64*1024*1024,
              name.range(of:#"^[Pp]elagic(-[A-Za-z0-9_-]+)?\.(csv|json|png|zip)$"#,options:.regularExpression) != nil,
              !name.contains("\n") else { return false }
        switch (name as NSString).pathExtension {
        case "csv": return bytes.starts(with:"elapsed_s,distance_m,power_w,cadence_rpm,".utf8)
        case "png": return bytes.starts(with:[137,80,78,71,13,10,26,10])
        case "zip": return bytes.starts(with:[80,75,3,4])
        case "json": return name == "pelagic.json" && bytes.first == 123
        default: return false
        }
    }
}

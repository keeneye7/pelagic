import Foundation

enum Source { case cps, ftms }

private struct Reader {
    var bytes: [UInt8]
    var i = 0
    mutating func skip(_ count: Int) { i += count }
    mutating func word() -> UInt16? {
        guard i+2 <= bytes.count else { return nil }
        defer { i += 2 }
        return UInt16(bytes[i]) | (UInt16(bytes[i+1]) << 8)
    }
    var valid: Bool { i <= bytes.count }
}

struct CrankEvent {
    var count: UInt16
    var time: UInt16
    var at: Double
    var rpm: Float?
}
struct Reading {
    var watts: Float?
    var cadence: Float?
    var crank: CrankEvent?
}

enum Packet {
    static func power(_ n: UInt16) -> Float? {
        let w = Int16(bitPattern:n)
        return w > 4000 ? nil : Float(max(0,w))
    }
    static func decode(_ data: Data, type: Source, previous: CrankEvent?, now: Double) -> Reading? {
        var bytes = Reader(bytes:Array(data))
        guard let flags = bytes.word() else { return nil }
        var result = Reading()
        func bit(_ mask: UInt16) -> Bool { (flags & mask) != 0 }
        switch type {
        case .cps:
            guard let raw = bytes.word() else { return nil }
            result.watts = power(raw)
            if bit(1) { bytes.skip(1) }
            if bit(4) { bytes.skip(2) }
            if bit(16) { bytes.skip(6) }
            if bit(32) {
                guard let rev = bytes.word(), let tick = bytes.word() else { return nil }
                var crank = CrankEvent(count:rev,time:tick,at:now)
                if let old = previous {
                    let count = rev &- old.count
                    let diff = tick &- old.time
                    if count == 0 || diff == 0 {
                        crank = old
                        result.cadence = now-old.at < 2.4 ? old.rpm : 0
                    } else if now >= old.at && now-old.at < 64 {
                        let value = Float(count) * 61440 / Float(diff)
                        if value <= 250 { crank.rpm = value; result.cadence = value }
                    }
                }
                result.crank = crank
            }
            for (i,n) in [4,4,3,2,2,2].enumerated() where bit(UInt16(64<<i)) { bytes.skip(n) }
        case .ftms:
            if !bit(1) { bytes.skip(2) }
            if bit(2) { bytes.skip(2) }
            if bit(4) {
                guard let raw = bytes.word() else { return nil }
                if raw <= 500 { result.cadence = Float(raw)*0.5 }
            }
            if bit(8) { bytes.skip(2) }
            if bit(16) { bytes.skip(3) }
            if bit(32) { bytes.skip(2) }
            if bit(64) {
                guard let raw = bytes.word() else { return nil }
                result.watts = power(raw)
            }
            for (i,n) in [2,5,1,1,2,2].enumerated() where bit(UInt16(128<<i)) { bytes.skip(n) }
        }
        return bytes.valid ? result : nil
    }
}

struct SensorInput {
    let power: Float
    let cadence: Float?
}

struct SensorFeed {
    private struct Sample {
        let at: Double
        let value: Float
    }
    private var watts: [Source:Sample] = [:]
    private var cadence: [Source:Sample] = [:]
    private var crank: CrankEvent?
    mutating func receive(_ data: Data, type: Source, now: Double) {
        guard let sample = Packet.decode(data,type:type,previous:crank,now:now) else { return }
        if let event = sample.crank { crank = event }
        if let value = sample.watts { watts[type] = Sample(at:now,value:value) }
        if let value = sample.cadence { cadence[type] = Sample(at:now,value:value) }
    }
    func input(_ now: Double) -> SensorInput? {
        func read(_ samples: [Source:Sample], primary: Source) -> Float? {
            if let s = samples[primary], now - s.at < 1.8 { return s.value }
            guard let latest = samples.values.max(by:{ $0.at < $1.at }), now-latest.at < 2.5 else { return nil }
            return latest.value
        }
        guard let power = read(watts,primary:.cps) else { return nil }
        return SensorInput(power:power,cadence:read(cadence,primary:.ftms))
    }
}

struct TerrainLoad: Equatable {
    var grade: Int = 0
    var rolling: Int = 40
    var wind: Int = 32
    static let flat = TerrainLoad()
    static func supported(_ data: Data) -> Bool {
        data.count >= 8 && (data[data.startIndex+5] & 0x20) != 0
    }
    func step(to goal: TerrainLoad) -> TerrainLoad {
        func next(_ a: Int,_ b: Int,_ k: Int) -> Int { a + min(k,max(-k,b-a)) }
        return TerrainLoad(grade:next(grade,goal.grade,34), rolling:next(rolling,goal.rolling,7),wind:next(wind,goal.wind,4))
    }
    var bytes: Data {
        let n = UInt16(bitPattern:Int16(min(300,max(-150,grade))))
        return Data([0x11,0,0,UInt8(truncatingIfNeeded:n),UInt8(n>>8),
                     UInt8(min(84,max(40,rolling))),UInt8(min(36,max(23,wind)))])
    }
}

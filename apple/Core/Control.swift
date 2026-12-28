import Foundation

// The ATT completion and the FTMS indication may arrive in either order.
// One in-flight operation, one opt-in, one ride. An uncertain claim is
// never retried on the same link and cannot send a terrain packet.
struct TrainerControl {
    enum Phase { case off, requesting, starting, live, releasing, lost }
    private struct Operation {
        var data: Data
        var started: Double
        var load: TerrainLoad?
        var wrote = false
        var confirmed = false
    }
    private(set) var phase: Phase = .off
    private var pending: Operation?
    private var owned = false
    private(set) var sent: TerrainLoad = .flat
    private var last: Double = 0
    private var heartbeat: Double = 0
    private(set) var uncertain = false
    var active: Bool { phase != .off && phase != .lost }
    var live: Bool { phase == .live }

    private mutating func send(_ data: Data, _ now: Double, _ load: TerrainLoad? = nil) -> Data {
        pending = Operation(data:data,started:now,load:load)
        last = now
        return data
    }
    mutating func begin(now: Double, valid: Bool) -> Data? {
        guard phase == .off, pending == nil, valid else { return nil }
        heartbeat = now; phase = .requesting; sent = .flat
        return send(Data([0]),now)
    }
    mutating func end(now: Double) -> Data? {
        guard active && phase != .releasing else { return nil }
        phase = .releasing
        if pending != nil { return nil }
        if owned { return send(TerrainLoad.flat.bytes,now,.flat) }
        phase = .off
        return nil
    }
    mutating func lost() {
        uncertain = owned || pending?.data.first == 0
        phase = .lost; owned = false; pending = nil
    }
    mutating func revoked(_ op: UInt8) {
        if !active || (op == 1 && phase == .releasing) { return }
        if [1,2,3,255].contains(op) {
            owned = false; pending = nil; phase = .lost
        }
    }
    mutating func watch(_ now: Double, valid: Bool) -> Data? {
        if let packet = pending, now - packet.started > 1.6 {
            lost()
            return nil
        }
        if active && (!valid || now-heartbeat > 2.5) { return end(now:now) }
        return nil
    }
    mutating func road(now: Double, valid: Bool, desired: TerrainLoad) -> Data? {
        if let stop = watch(now,valid:valid) { return stop }
        guard valid && active else { return nil }
        heartbeat = now
        guard live, pending == nil, now-last >= 1 else { return nil }
        let next = sent.step(to:desired)
        if abs(next.grade-sent.grade)<4 && next.wind==sent.wind && next.rolling==sent.rolling { return nil }
        return send(next.bytes,now,next)
    }
    mutating func didWrite(now: Double, success: Bool) -> Data? {
        guard pending != nil else { return nil }
        guard success else { lost();return nil }
        pending?.wrote = true
        return complete(now)
    }
    mutating func didReceive(_ data: Data, now: Double) -> Data? {
        let bytes = Array(data)
        guard bytes.count >= 3, bytes[0] == 128, pending?.data.first == bytes[1] else { return nil }
        guard bytes[2] == 1 else {
            if bytes[2] == 5 { owned = false; pending = nil }
            lost();return nil
        }
        pending?.confirmed = true
        return complete(now)
    }
    private mutating func complete(_ now: Double) -> Data? {
        guard let op = pending, op.wrote, op.confirmed, let code = op.data.first else { return nil }
        pending = nil
        if code == 0 { owned = true }
        if let load = op.load { sent = load }
        if phase == .releasing {
            if code == 1 {
                owned = false; phase = .off
                return nil
            }
            if code == 17 && sent == .flat { return send(Data([1]),now) }
            return send(TerrainLoad.flat.bytes,now,.flat)
        }
        guard owned else { lost();return nil }
        switch code {
        case 0:
            phase = .starting
            return send(Data([7]),now)
        case 7: return send(TerrainLoad.flat.bytes,now,.flat)
        case 17: phase = .live;return nil
        default: lost();return nil
        }
    }
}

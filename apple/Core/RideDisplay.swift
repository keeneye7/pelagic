// Keep totals and one minute of second marks in memory. A generation prevents
// late drawable completions crossing a pause, editor visit or a new start.
struct RideDisplay {
    private(set) var token: UInt64 = 0
    private(set) var active = false
    private(set) var count = 0
    private(set) var generated = 0
    private(set) var sampled = 0.0
    // Use the existing presentation timestamps, without storing a frame log.
    private(set) var longestIntervalMS = 0.0
    private(set) var over50MS = 0
    private(set) var peak = 0
    private var previous: Double?
    private var firstMinute: Double?
    private var nextMark = 1.0
    private var marks = [(time: Double, frames: Int)]()

    mutating func start(fresh: Bool, thermal: Int) {
        if fresh {
            count = 0; generated = 0; sampled = 0; peak = 0
            longestIntervalMS = 0; over50MS = 0
            marks.removeAll(keepingCapacity:true)
            firstMinute = nil; nextMark = 1
        }
        token &+= 1
        active = true
        previous = nil
        pressure(thermal)
    }
    mutating func pressure(_ value: Int) {
        if active && (0...3).contains(value) { peak = max(peak,value) }
    }
    mutating func present(_ time: Double, token id: UInt64, generated interpolated: Bool = false) {
        guard active, token == id, time.isFinite, time > 0 else { return }
        if let prior = previous {
            guard time > prior else { return }
            let interval = time-prior
            sampled += interval
            longestIntervalMS = max(longestIntervalMS,interval*1000)
            if (interval*1000).rounded() > 50 { over50MS += 1 }
            count += 1
            if interpolated { generated += 1 }
            if sampled >= nextMark {
                if firstMinute == nil && sampled >= 60 { firstMinute = Double(count)/sampled }
                marks.append((sampled,count))
                if marks.count > 62 { marks.removeFirst() }
                nextMark = sampled.rounded(.down)+1
            }
        }
        previous = time
    }
    mutating func pause() {
        active = false
        previous = nil
    }
    var trend: (first: Double, recent: Double)? {
        guard sampled >= 120, let firstMinute else { return nil }
        let start = sampled - 60
        guard let mark = marks.min(by:{abs($0.time-start)<abs($1.time-start)}),
              abs(mark.time-start)<1 else { return nil }
        return (firstMinute,Double(count-mark.frames)/(sampled-mark.time))
    }
    var renderedFPS: Double? { fps.map { _ in Double(count-generated)/sampled } }
    var fps: Double? { sampled >= 2 && count > 0 ? Double(count)/sampled : nil }
}

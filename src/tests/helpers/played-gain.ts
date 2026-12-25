// ============================================================
// A gain that keeps its schedule and plays it, for tests of fades
// ============================================================
//
// A recorder of calls says what was asked for, not what is heard. This one
// answers "how loud is it at 1.02 s", so a test can look for the jump itself.
//
// It reads back and cancels as Firefox does, the stricter way: `value` is the
// page's own copy of the schedule, and a cancel takes a running ramp, or a
// level written at the same moment, away with it.

interface Change {
  kind: 'set' | 'linear' | 'exponential' | 'target' | 'cancel'
  to: number
  at: number
  tau: number
  /** The clock when the page asked for it. */
  asked: number
}

export class PlayedGain {
  private changes: Change[] = []

  constructor(
    private readonly clock: () => number,
    /** From being asked for to being heard. */
    private readonly lateBy = 0,
  ) {}

  private ask(kind: Change['kind'], to: number, at: number, tau = 0): void {
    this.changes.push({ kind, to, at, tau, asked: this.clock() })
  }

  get value(): number {
    return this.level(this.clock(), 0)
  }
  set value(to: number) {
    this.ask('set', to, this.clock())
  }
  setValueAtTime(to: number, at: number): void {
    this.ask('set', to, at)
  }
  linearRampToValueAtTime(to: number, at: number): void {
    this.ask('linear', to, at)
  }
  exponentialRampToValueAtTime(to: number, at: number): void {
    this.ask('exponential', to, at)
  }
  setTargetAtTime(to: number, at: number, tau: number): void {
    this.ask('target', to, at, tau)
  }
  cancelScheduledValues(from: number): void {
    this.ask('cancel', 0, from)
  }

  /** What it plays at `time`, by the Web Audio spec's own curves. */
  level(time: number, lateBy = this.lateBy): number {
    let events: Change[] = []
    for (const change of this.changes) {
      if (change.asked + lateBy > time) break
      if (change.kind === 'cancel')
        events = events.filter((event) => event.at < change.at)
      else events.push(change)
    }
    events.sort((a, b) => a.at - b.at)
    let level = 1
    let since = 0
    let target: Change | null = null
    const settle = (at: number): void => {
      if (target === null) return
      level =
        target.to + (level - target.to) * Math.exp((since - at) / target.tau)
      since = at
    }
    for (const event of events) {
      if (event.at > time) {
        if (target !== null) break
        const part = (time - since) / (event.at - since)
        if (event.kind === 'linear') return level + (event.to - level) * part
        if (event.kind === 'exponential')
          return level * Math.pow(event.to / level, part)
        break
      }
      settle(event.at)
      target = event.kind === 'target' ? event : null
      if (event.kind !== 'target') level = event.to
      since = event.at
    }
    settle(time)
    return level
  }

  /** The same, silent until its source and its first change arrive. */
  heard(time: number): number {
    const first = this.changes[0]
    if (first === undefined || time < first.asked + this.lateBy) return 0
    return this.level(time)
  }

  /** When a change arrives or sets in: a schedule can only jump there. */
  private get moments(): number[] {
    return this.changes.flatMap(({ at, asked }) => [at, asked + this.lateBy])
  }

  /**
   * The largest jump from `from` on, over 20 microseconds: half a sample either
   * side. `into` is the gain this one plays into, which can hide it.
   */
  largestJump(from: number, into?: PlayedGain): number {
    const heard = (time: number): number =>
      this.heard(time) * (into?.heard(time) ?? 1)
    const jumps = [...this.moments, ...(into?.moments ?? [])]
      .filter((moment) => moment >= from)
      .map((moment) => Math.abs(heard(moment + 1e-5) - heard(moment - 1e-5)))
    return Math.max(0, ...jumps)
  }

  /** The largest move from one 48 kHz sample to the next in the fifth of a second after `from`. */
  largestStep(from: number, heardThen = this.heard(from)): number {
    let largest = 0
    let before = heardThen
    for (let i = 0; i <= 0.2 * 48_000; i++) {
      const now = this.heard(from + i / 48_000)
      largest = Math.max(largest, Math.abs(now - before))
      before = now
    }
    return largest
  }
}

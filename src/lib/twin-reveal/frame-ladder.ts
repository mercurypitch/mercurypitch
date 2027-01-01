// ============================================================
// Frame ladder — what the reveal gives up, and in which order
// ============================================================
//
// A device that cannot keep up gives up sharpness first (a turning card hides
// that best), then the reflection on the floor, and only then the movement:
// the end picture at once.
//
// Frames that come slowly are not always slow to draw. An iPhone saving its
// battery draws every page at 30 a second, whatever is on it. So when both
// cuts in sharpness bought nothing and the frames still come steadily, the
// card gets its sharpness back and the frame rate is left alone.

export interface LadderStep {
  /** The most device pixels for each CSS pixel. */
  readonly density: number
  /** Whether the floor reflects the card. */
  readonly mirror: boolean
}

export const LADDER: readonly LadderStep[] = [
  { density: 2, mirror: true },
  { density: 1.5, mirror: true },
  { density: 1, mirror: true },
  { density: 1, mirror: false },
]

/** The step at which both cuts in sharpness have been made. */
const SOFTEST = 2
/** A judgement takes this many frames: a fifth of a second at 60 a second. */
const WINDOW = 12
/** Hopeless shows sooner. */
const FIRST_LOOK = 5
/** Frames after a change that say more about the change than the device. */
const SETTLE = 3
/** Slower than this for most of a window, and the next thing goes. */
const SLOW_MS = 24
/** A steady 30 a second, with room for its jitter. */
const THIRTY_MS = 37
/** With everything given up, slower than this is no movement any more. */
const FLAT_MS = 50
const HOPELESS_MS = 140
/** A cut has to buy this much to count. */
const GAIN = 0.88

export type LadderVerdict = 'keep' | 'change' | 'flat'

export interface FrameLadder {
  readonly step: () => LadderStep
  /** Takes the time one frame took; says what to do before the next. */
  readonly feed: (ms: number) => LadderVerdict
}

const median = (values: readonly number[]): number =>
  [...values].sort((a, b) => a - b)[values.length >> 1]

export function createFrameLadder(start = 0): FrameLadder {
  let at = Math.min(Math.max(0, start), LADDER.length - 1)
  const first = at
  let times: number[] = []
  let skip = SETTLE
  let before = Number.POSITIVE_INFINITY
  let capped = false

  const move = (to: number): LadderVerdict => {
    at = to
    times = []
    skip = SETTLE
    return 'change'
  }

  return {
    step: () => LADDER[at],
    feed(ms) {
      if (skip > 0) {
        skip--
        return 'keep'
      }
      times.push(ms)
      if (times.length === FIRST_LOOK && median(times) > HOPELESS_MS) {
        return 'flat'
      }
      if (times.length < WINDOW) return 'keep'
      const now = median(times)
      times = []
      if (now <= SLOW_MS || (capped && now <= THIRTY_MS)) return 'keep'
      if (at === first) before = now
      if (at === SOFTEST && now > before * GAIN && now <= THIRTY_MS) {
        capped = true
        return at === first ? 'keep' : move(first)
      }
      if (at < LADDER.length - 1) return move(at + 1)
      return now > FLAT_MS ? 'flat' : 'keep'
    },
  }
}

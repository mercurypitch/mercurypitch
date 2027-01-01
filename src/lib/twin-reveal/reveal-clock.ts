// ============================================================
// Reveal clock — where the voice twin's card is at every moment
// ============================================================
//
// The reveal is one curve through 7.6 seconds: the card whirls in, shows the
// singer's range twice, whirls once more and lands on the twin. Everything
// that moves is read off this file by the time alone, so a picture of any
// moment can be drawn again (the comparison with mockup B does just that).
//
// Two looks at the range (0.75 and 1.5 s) are what makes it readable, and a
// tap ends it in half a second. Do not shorten the clock without a new look
// at the whole: maff picked this one by eye (mockup B, 26 December 2026).

export const clamp = (v: number, lo: number, hi: number): number =>
  Math.max(lo, Math.min(hi, v))

export const mix = (a: number, b: number, k: number): number => a + (b - a) * k

/** GLSL's smoothstep: 0 before `a`, 1 after `b`, eased at both ends. */
export const ease = (a: number, b: number, x: number): number => {
  const k = clamp((x - a) / (b - a), 0, 1)
  return k * k * (3 - 2 * k)
}

/** The whole sequence, in seconds. */
export const REVEAL_END = 7.6
/** The card stands still; one ring of light leaves it. */
export const REVEAL_LAND = 6.95
/** From here on the buttons are there. */
export const REVEAL_DONE = REVEAL_END - 0.18
/** A tap brings the card to its end in this long. */
export const SKIP_SECONDS = 0.52

/** One moment of the card, all of it. Angles are in degrees. */
export interface RevealLook {
  /** 0 is the twin's side, 180 the range side. */
  readonly angle: number
  /** 1 is the full size. */
  readonly size: number
  /** How much of the golden line is drawn. */
  readonly line: number
  /** The hidden side: 1 is night, 0 is the twin in full light. */
  readonly veil: number
  /** The print on the twin's side: keys, name, notes in common. */
  readonly caption: number
  readonly tilt: number
  readonly roll: number
  /** The sweep of light over the foil. */
  readonly band: number
  /** From the middle of the screen (0) to the place where it rests (1). */
  readonly settle: number
}

// Time, turn in degrees, speed in degrees a second. The curve between two of
// them is a Hermite spline, so the speed never jumps and the card never jerks.
type TurnKey = readonly [time: number, turn: number, speed: number]

const TURN: readonly TurnKey[] = [
  [0, 0, 640],
  [1.1, 704, 640],
  [2.25, 1232, 64],
  [3.0, 1284, 84],
  [3.62, 1593, 78],
  [5.15, 1656, 54],
  [5.6, 1772, 560],
  [REVEAL_LAND, 2153, 0],
]

export function turnAt(t: number): number {
  const last = TURN[TURN.length - 1]
  if (t >= last[0]) return last[1]
  let i = 0
  while (t > TURN[i + 1][0]) i++
  const [t0, a0, v0] = TURN[i]
  const [t1, a1, v1] = TURN[i + 1]
  const h = t1 - t0
  const u = (t - t0) / h
  const u2 = u * u
  const u3 = u2 * u
  return (
    (2 * u3 - 3 * u2 + 1) * a0 +
    (u3 - 2 * u2 + u) * h * v0 +
    (-2 * u3 + 3 * u2) * a1 +
    (u3 - u2) * h * v1
  )
}

/** The golden line climbs a third of the way at the first look, then the rest. */
export function lineAt(t: number): number {
  if (t < 1.35) return 0
  if (t < 2.3) return 0.04 * ease(1.35, 2.2, t)
  if (t < 3.1) return mix(0.04, 0.34, ease(2.25, 3.1, t))
  if (t < 3.7) return 0.34
  return mix(0.34, 1, ease(3.62, 4.85, t))
}

export function lookAt(t: number): RevealLook {
  const LAND = REVEAL_LAND
  return {
    angle: turnAt(t),
    size:
      mix(0.25, 1, ease(0.9, 2.3, t)) *
      (1 + 0.05 * ease(2.2, 3.6, t) - 0.05 * ease(6, LAND + 0.2, t)),
    line: lineAt(t),
    // Nothing, then a lit outline, then the person.
    veil:
      1 -
      0.16 * ease(3.0, 3.3, t) -
      0.34 * ease(5.15, 5.7, t) -
      0.5 * ease(6.1, LAND, t),
    caption: ease(LAND - 0.35, REVEAL_END - 0.05, t),
    tilt:
      9 * Math.sin(t * 1.9 + 0.6) * (1 - ease(5.2, LAND, t)) +
      3 * ease(6, LAND, t),
    roll:
      -7 * (1 - ease(0.8, 2.3, t)) +
      2 * Math.sin(t * 1.3) * (1 - ease(5.4, LAND, t)),
    // One sweep of light as it lands, then it rests.
    band:
      mix(-1.15, 0.95, ease(LAND - 0.35, REVEAL_END, t)) *
      ease(6, LAND - 0.35, t),
    settle: ease(6.3, REVEAL_END, t),
  }
}

/**
 * The look a skip starts from: the same moment, with the turn counted back to
 * less than one round before the end, so the card comes home the short way.
 */
export function skipFrom(t: number): RevealLook {
  const look = lookAt(t)
  const end = lookAt(REVEAL_END).angle
  const left = (((end - look.angle) % 360) + 360) % 360
  return { ...look, angle: end - left }
}

/** `k` of the way (0 to 1) from a skipped moment to the end, easing out. */
export function skipLook(from: RevealLook, k: number): RevealLook {
  const end = lookAt(REVEAL_END)
  const e = 1 - Math.pow(1 - clamp(k, 0, 1), 3)
  return {
    angle: mix(from.angle, end.angle, e),
    size: mix(from.size, end.size, e),
    line: mix(from.line, end.line, e),
    veil: mix(from.veil, end.veil, e),
    caption: mix(from.caption, end.caption, e),
    tilt: mix(from.tilt, end.tilt, e),
    roll: mix(from.roll, end.roll, e),
    band: mix(from.band, end.band, e),
    settle: mix(from.settle, end.settle, e),
  }
}

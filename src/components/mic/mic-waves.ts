// ============================================================
// The circles a listening mic sends out, and how they answer a voice
// ============================================================
//
// A mic says two things at a glance: that it is listening, and that it
// hears the singer. They are two different parts of its look, because one
// alone was read wrongly twice: a ring that pulsed the same for Merc and
// for the singer (October 2026), then a ring that stood still until a
// voice came, which did not look like listening at all (December 2026).
//
//   listening  circles leave the disc one after another, voice or none,
//              and fade as they go out. Off, there are none: nothing about
//              a mic that is off moves.
//   hearing    a voice sends them closer together, brighter and further,
//              lights the glow under the disc and swells the disc a little.
//
// The numbers are here, pure: a frame comes in as its length and the
// voice's level, so a test can feed it. MicFace.tsx draws them, writing
// only each part's scale and opacity.
//
// Distances are in the disc's radii, so one set of numbers draws the mic
// at every size. A circle's own box is part way out (waveBox) rather than
// at the disc: WebKit draws a moving layer once, at its box's size, and one
// scaled up from the disc to twice its size came out soft.

/** A part as drawn: its size against its own box, and how bright it is. */
export interface Look {
  readonly scale: number
  readonly opacity: number
}

/** How far the circles go, in the disc's radii. */
export interface WaveReach {
  /** Where each one starts. */
  readonly from: number
  /** Where one is gone: sent in the quiet, and by a full voice. */
  readonly quiet: number
  readonly loud: number
}

/** The big round mic: 50 px out to 82 or 94, on its 84 px disc. */
export const REACH: WaveReach = { from: 50 / 42, quiet: 82 / 42, loud: 94 / 42 }
/** A toolbar's mic, with other controls 5 to 10 px away. */
export const REACH_SMALL: WaveReach = { from: 1, quiet: 1.45, loud: 1.6 }

/** The radius of a circle's own box, which its scale is against. */
export const waveBox = (reach: WaveReach): number =>
  (reach.from + reach.loud) / 2

/** How long a circle lives, s. */
export const WAVE_LIFE = 2.3
/** From one leaving to the next, s: in the quiet, and to a full voice. */
const EVERY_QUIET = 0.8
const EVERY_LOUD = 0.36
/** Enough that none is taken back early: 2.3 / 0.36 are in the air at most. */
export const WAVE_COUNT = 8

export interface Wave {
  /** s since it left; from WAVE_LIFE on it is not in the air. */
  age: number
  /** How loud the voice was as it left, 0..1. */
  loud: number
}

export interface MicWaves {
  readonly waves: readonly Wave[]
  /** One frame, `dt` s after the last, the voice at `level`. Closed, none leaves. */
  step: (dt: number, level: number, open: boolean) => void
  /** None in the air, and the next leaves at once. */
  clear: () => void
}

const clamp = (x: number): number => Math.min(1, Math.max(0, x))
const mix = (a: number, b: number, k: number): number => a + (b - a) * k

/** How many circles leave in a second at a level. */
const rate = (level: number): number =>
  mix(1 / EVERY_QUIET, 1 / EVERY_LOUD, clamp(level))

export function createMicWaves(): MicWaves {
  const waves: Wave[] = Array.from({ length: WAVE_COUNT }, () => ({
    age: WAVE_LIFE,
    loud: 0,
  }))
  /** The next one leaves when this reaches 1. */
  let due = 1
  let next = 0
  return {
    waves,
    step: (dt, level, open) => {
      for (const wave of waves) if (wave.age < WAVE_LIFE) wave.age += dt
      if (!open) return
      due += dt * rate(level)
      if (due < 1) return
      due %= 1
      waves[next].age = 0
      waves[next].loud = clamp(level)
      next = (next + 1) % WAVE_COUNT
    },
    clear: () => {
      for (const wave of waves) wave.age = WAVE_LIFE
      due = 1
    },
  }
}

/** The circles of a mic held still: as ones sent steadily would stand. */
export function stillWaves(level: number): Wave[] {
  const loud = clamp(level)
  return Array.from({ length: WAVE_COUNT }, (_, i) => ({
    age: (i + 0.35) / rate(loud),
    loud,
  }))
}

/**
 * A circle at its age, the voice at `level` now. It slows as it goes out,
 * and one still near the mic answers a voice that came after it left.
 */
export function waveLook(wave: Wave, level: number, reach: WaveReach): Look {
  const done = clamp(wave.age / WAVE_LIFE)
  const left = 1 - done
  const strong = Math.max(wave.loud, clamp(level) * left ** 2)
  const end = mix(reach.quiet, reach.loud, strong)
  return {
    scale: mix(reach.from, end, 1 - left ** 1.6) / waveBox(reach),
    opacity:
      clamp(done / 0.06) *
      left ** mix(1.1, 0.95, strong) *
      mix(0.85, 1, strong),
  }
}

/** The glow under the disc: a little in the quiet, full with the voice. */
export function glowLook(level: number): Look {
  const l = clamp(level)
  return { scale: mix(0.88, 1.02, l), opacity: mix(0.3, 1, l) }
}

/** The disc's one pop as the mic opens, s, and how far it goes. */
const POP_LASTS = 0.26
const POP = 0.09
/** How much a full voice swells the disc. */
const SWELL = 0.035

/** The disc's scale: the voice at `level`, the mic open for `open` s. */
export function discScale(level: number, open: number): number {
  const pop =
    open < POP_LASTS ? POP * Math.sin((Math.PI * open) / POP_LASTS) : 0
  return (1 + SWELL * clamp(level)) * (1 + pop)
}

/** Reduced motion: how many circles there are, standing still. */
export const STEP_WAVES = 3
/**
 * And the levels at which one more of them lights, from the mic outward.
 * The first is low, so a quiet voice still shows.
 */
export const STEP_AT: readonly number[] = [0.06, 0.4, 0.75]

/** How many of the still circles the voice lights. */
export function stepsLit(level: number): number {
  let lit = 0
  for (const at of STEP_AT) if (level >= at) lit += 1
  return lit
}

/** Reduced motion: circle `i`, from the mic outward. It never moves. */
export function stepLook(i: number, level: number, reach: WaveReach): Look {
  if (i >= STEP_WAVES) return { scale: 1, opacity: 0 }
  const at = mix(reach.from, reach.quiet, (i + 0.4) / STEP_WAVES)
  const rest = mix(0.5, 0.2, i / (STEP_WAVES - 1))
  return {
    scale: at / waveBox(reach),
    opacity: stepsLit(level) > i ? mix(1, 0.8, i / (STEP_WAVES - 1)) : rest,
  }
}

/** Reduced motion: the glow, brighter by a step with each circle lit. */
export const stepGlow = (level: number): Look => ({
  scale: 1,
  opacity: glowLook(stepsLit(level) / STEP_WAVES).opacity,
})

/** How quickly the mic answers a louder voice, ms (time constant). */
const ATTACK_MS = 45
/** How slowly it lets go as the voice softens or stops, ms. */
const RELEASE_MS = 280

/** One frame of the voice's level as the mic shows it. */
export function smoothLevel(
  current: number,
  target: number,
  dtMs: number,
): number {
  const tau = target > current ? ATTACK_MS : RELEASE_MS
  const k = 1 - Math.exp(-Math.max(0, dtMs) / tau)
  return current + (target - current) * k
}

/**
 * Below this loudness (0..1, levelFromRms) the input is the room, not a
 * voice, and the mic shows none: 0.125 is -45 dBFS.
 */
export const LEVEL_FLOOR = 0.125

/** The voice's level the mic shows, 0..1: the room's floor taken away. */
export function voiceLevel(loudness: number): number {
  if (!(loudness > LEVEL_FLOOR)) return 0
  return Math.min(1, (loudness - LEVEL_FLOOR) / (1 - LEVEL_FLOOR))
}

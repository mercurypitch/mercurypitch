// ============================================================
// One song: the drums in Drum Night's picture (pure)
// ============================================================
//
// The kit is painted, so each drum is an ellipse in shares of the picture,
// one set for the upright picture and one for the wide one. A tap belongs to
// the nearest drum, and a little beside one still counts.

import type { Box, Layout } from './geometry'
import type { Drum } from './song'
import type { ShotName } from './song'
import { BEAT_SEC, DRUM_HITS, DRUMS, until } from './song'

/** Middle and half-axes, in shares of the picture. */
type Spot = readonly [number, number, number, number]

const TALL: Readonly<Record<Drum, Spot>> = {
  hat: [0.055, 0.535, 0.155, 0.03],
  crash: [0.165, 0.385, 0.17, 0.032],
  ride: [0.9, 0.425, 0.19, 0.05],
  tomh: [0.35, 0.495, 0.125, 0.037],
  tom2: [0.685, 0.495, 0.125, 0.037],
  snare: [0.25, 0.645, 0.17, 0.047],
  toml: [0.87, 0.64, 0.175, 0.047],
  kick: [0.53, 0.685, 0.13, 0.08],
}

const WIDE: Readonly<Record<Drum, Spot>> = {
  hat: [0.23, 0.415, 0.063, 0.04],
  crash: [0.325, 0.205, 0.078, 0.05],
  ride: [0.72, 0.27, 0.08, 0.055],
  tomh: [0.432, 0.395, 0.052, 0.045],
  tom2: [0.578, 0.395, 0.055, 0.045],
  snare: [0.362, 0.565, 0.068, 0.05],
  toml: [0.663, 0.575, 0.073, 0.055],
  kick: [0.507, 0.735, 0.075, 0.125],
}

export interface DrumSpot {
  x: number
  y: number
  rx: number
  ry: number
}

export function drumSpot(
  layout: Pick<Layout, 'shape' | 'kit'>,
  drum: Drum,
): DrumSpot {
  const [x, y, rx, ry] = (layout.shape === 'tall' ? TALL : WIDE)[drum]
  const box: Box = layout.kit
  return {
    x: box.x + x * box.w,
    y: box.y + y * box.h,
    rx: rx * box.w,
    ry: ry * box.h,
  }
}

/** The drum a tap is meant for, or null well beside the kit. */
export function drumUnder(
  layout: Pick<Layout, 'shape' | 'kit'>,
  x: number,
  y: number,
): Drum | null {
  let nearest: Drum | null = null
  let least = 2.2
  for (const drum of DRUMS) {
    const spot = drumSpot(layout, drum)
    const tall = spot.ry * (drum === 'kick' ? 1 : 1.5)
    const far = Math.hypot((x - spot.x) / spot.rx, (y - spot.y) / tall)
    if (far < least) {
      least = far
      nearest = drum
    }
  }
  return nearest
}

/** What a drum sounds like: a sound of shots.mp3, how loud and how fast. */
export const DRUM_SOUND: Readonly<
  Record<Drum, { shot: ShotName; gain: number; rate: number }>
> = {
  kick: { shot: 'kick', gain: 0.9, rate: 1 },
  snare: { shot: 'snare', gain: 0.9, rate: 1 },
  hat: { shot: 'hat', gain: 0.5, rate: 1 },
  tomh: { shot: 'tom', gain: 0.9, rate: 1.16 },
  tom2: { shot: 'tom', gain: 0.9, rate: 1 },
  toml: { shot: 'tom', gain: 0.9, rate: 0.8 },
  crash: { shot: 'crash', gain: 0.4, rate: 1 },
  ride: { shot: 'crash', gain: 0.4, rate: 1.2 },
}

/** How a hit sat on the beat. */
export type Timing = 'on' | 'bitEarly' | 'early' | 'bitLate' | 'late'

const ON_THE_BEAT_SEC = 0.035
const A_LITTLE_SEC = 0.09

/**
 * How far a hit at `now` is from the drummer's nearest stroke on this drum,
 * seconds, positive when it came late. Nowhere near one, the nearest half
 * beat is the measure: whoever plays a part of their own is on time too.
 */
export function offTheBeat(drum: Drum, now: number): number {
  const own = DRUM_HITS.filter((hit) => hit.drum === drum)
  let off = Number.POSITIVE_INFINITY
  for (const hit of own) {
    const away = until(hit.at, now)
    if (Math.abs(away) < Math.abs(off)) off = away
  }
  if (Math.abs(off) > 0.16) {
    const half = BEAT_SEC / 2
    off = until(Math.round(now / half) * half, now)
  }
  // -0 is not a lateness.
  return off === 0 ? 0 : -off
}

export function timingOf(offSec: number): Timing {
  const far = Math.abs(offSec)
  if (far <= ON_THE_BEAT_SEC) return 'on'
  if (offSec < 0) return far <= A_LITTLE_SEC ? 'bitEarly' : 'early'
  return far <= A_LITTLE_SEC ? 'bitLate' : 'late'
}

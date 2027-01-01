// ============================================================
// Level state: how an input's level reads (clipping, hot, good, quiet, silent, or a room as loud as the player)
// ============================================================
//
// Guitar Night reads its worklet's block peaks with this, and any room that
// meters an input should read them the same way: one set of thresholds, in
// one order.
//
// No words here. An audio worklet reads this file, and its bundle has no
// place for the language layer. What a state says to a player is in
// level-health.ts.
//
// Whether anything has come in at all since a take asked for input is a
// different question, with its own grace period: @/lib/input-health.

export type GuitarInputHealth =
  | 'silent'
  | 'quiet'
  | 'good'
  | 'hot'
  | 'clipping'
  | 'noisy'
  | 'uncertain'

/** What a level alone can say. That a note is uncertain takes an ear. */
export type InputLevelState = Exclude<GuitarInputHealth, 'uncertain'>

/**
 * Read a level against a background estimate. The order of the checks is the
 * order the problems matter in: a clipped signal is unusable, a room louder
 * than the guitar is unusable, and everything else is advice.
 */
export function inputLevelState(
  peak: number,
  noiseFloor: number,
): InputLevelState {
  if (peak >= 0.98) return 'clipping'
  if (peak < 0.012) return 'silent'
  if (noiseFloor > 0.03 && noiseFloor >= peak * 0.5) return 'noisy'
  if (peak >= 0.8) return 'hot'
  if (peak < 0.05) return 'quiet'
  return 'good'
}

/**
 * Background level, estimated from a stream of block peaks. Falls instantly and
 * rises slowly, so it settles onto the quietest thing heard recently rather
 * than onto the playing.
 */
export interface NoiseFloorFollower {
  push(blockPeak: number, blockSeconds: number): number
  value(): number
  reset(): void
}

export function createNoiseFloorFollower(riseSeconds = 3): NoiseFloorFollower {
  let floor = 0
  let seeded = false
  return {
    push(blockPeak, blockSeconds) {
      if (!seeded) {
        floor = blockPeak
        seeded = true
        return floor
      }
      if (blockPeak < floor) {
        floor = blockPeak
        return floor
      }
      const rise =
        riseSeconds > 0 ? 1 - Math.exp(-blockSeconds / riseSeconds) : 1
      floor += (blockPeak - floor) * rise
      return floor
    },
    value: () => floor,
    reset() {
      floor = 0
      seeded = false
    },
  }
}

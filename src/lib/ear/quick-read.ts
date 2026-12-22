// ============================================================
// quick-read — an ear's threshold from a dozen questions.
//
// The staircase (staircase.ts) reads an ear by where its track turns
// around, and wants about forty questions for it. A quiz has eight
// or twelve. This keeps a weight for every threshold the ear could
// have, asks at the size such an ear should mostly catch, and shifts
// the weights with each answer (QUEST: Watson and Pelli 1983). The
// reading is the middle of the weights and the band holds 80% of them.
//
// The threshold is the staircase's own, the size caught 70.7% of the
// time, so a quick reading and a calibrated one are one quantity, the
// first of them rougher. Sizes are worked in doublings (log2): from 20
// cents to 10 is as far as from 10 to 5.
//
// How well it reads is simulated in the test and set out in
// docs/plans/ear-quiz.md § 3.
//
// Pure.
// ============================================================

export interface QuickReadConfig {
  /** The first question's size, in the drill's unit. */
  start: number
  /** The smallest and largest size asked, or read. */
  min: number
  max: number
  /** The chance of being right by guessing: 1 over the choices. */
  guess: number
  /** How often the next question should be caught, 0 to 1. */
  aim: number
  /** How steeply right answers rise with size (Weibull). */
  slope: number
  /** Where people's thresholds are expected to sit, before a question. */
  middle: number
  /** How wide around it: one standard deviation, in doublings. */
  spread: number
}

export interface QuickReadState {
  readonly config: QuickReadConfig
  /** The size to ask next. */
  level: number
  /** How likely each threshold on the grid is, summing to 1. */
  weights: readonly number[]
}

export interface QuickReading {
  value: number
  /** The band the threshold is in 80% of the time. */
  low: number
  high: number
}

const POINTS = 121
/** Caught this often at threshold: what 2-down-1-up converges on. */
const AT_THRESHOLD = Math.SQRT1_2
/** Even an easy one is missed this often: a sneeze, a slipped thumb. */
const LAPSE = 0.03
/** A question is at most this many times larger or smaller than the last. */
const MOST_MOVE = 2
/** Weight left outside the band at each end. */
const TAIL = 0.1

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value))

/** The threshold at grid point `i`, in doublings. The grid runs an octave
 *  past the sizes asked, so the ends do not pile up. */
function thresholdAt(config: QuickReadConfig, i: number): number {
  const from = Math.log2(config.min / 2)
  const to = Math.log2(config.max * 2)
  return from + ((to - from) * i) / (POINTS - 1)
}

/** How large a size is caught `chance` of the time, over the Weibull's own
 *  scale. */
function reach(config: QuickReadConfig, chance: number): number {
  const seen = (chance - config.guess) / (1 - config.guess - LAPSE)
  return (-Math.log(1 - seen)) ** (1 / config.slope)
}

/** How often an ear with this threshold is right about this size. */
export function chanceRight(
  config: QuickReadConfig,
  size: number,
  threshold: number,
): number {
  const scaled = (size / threshold) * reach(config, AT_THRESHOLD)
  const seen = 1 - Math.exp(-(scaled ** config.slope))
  return config.guess + (1 - config.guess - LAPSE) * seen
}

/** The middle of the weights, in doublings. */
function middleOf(config: QuickReadConfig, weights: readonly number[]): number {
  return weights.reduce((sum, w, i) => sum + w * thresholdAt(config, i), 0)
}

function normalized(weights: readonly number[]): number[] {
  const total = weights.reduce((sum, w) => sum + w, 0)
  return weights.map((w) => w / total)
}

export function startQuickRead(config: QuickReadConfig): QuickReadState {
  const expected = Math.log2(config.middle)
  const weights = Array.from({ length: POINTS }, (_, i) => {
    const away = (thresholdAt(config, i) - expected) / config.spread
    return Math.exp(-0.5 * away * away)
  })
  return { config, level: config.start, weights: normalized(weights) }
}

export function answerQuickRead(
  read: QuickReadState,
  right: boolean,
): QuickReadState {
  const { config, level } = read
  const weights = normalized(
    read.weights.map((w, i) => {
      const chance = chanceRight(config, level, 2 ** thresholdAt(config, i))
      return w * (right ? chance : 1 - chance)
    }),
  )
  const easier = reach(config, config.aim) / reach(config, AT_THRESHOLD)
  const wanted = 2 ** middleOf(config, weights) * easier
  const next = clamp(wanted, level / MOST_MOVE, level * MOST_MOVE)
  return { config, level: clamp(next, config.min, config.max), weights }
}

export function quickReading(read: QuickReadState): QuickReading {
  const { config, weights } = read
  const sizeAt = (share: number): number => {
    let below = 0
    const i = weights.findIndex((w) => (below += w) >= share)
    return 2 ** thresholdAt(config, i === -1 ? POINTS - 1 : i)
  }
  const within = (size: number): number => clamp(size, config.min, config.max)
  return {
    value: within(2 ** middleOf(config, weights)),
    low: within(sizeAt(TAIL)),
    high: within(sizeAt(1 - TAIL)),
  }
}

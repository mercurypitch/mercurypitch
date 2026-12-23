// ============================================================
// beat — the arithmetic behind Beat Hunt and Drift.
//
// Beat Hunt detunes one tone of a unison pair by the staircase's
// level in cents; what the ear hunts is the beating, whose rate is
// the difference of the two frequencies. Drift keeps a click train
// steady for a few clicks and then lets its tempo gain or lose the
// level in percent — or hold — and asks which.
//
// Pure. Nothing here plays a sound.
// ============================================================

/** The partner of `freq` detuned by `cents`. */
export function detuneHz(freq: number, cents: number): number {
  return freq * 2 ** (cents / 1200)
}

/** Beats per second between a tone and its detuned partner. */
export function beatRateHz(freq: number, cents: number): number {
  return Math.abs(detuneHz(freq, cents) - freq)
}

/** The figure a beat rate is said by: the beats in a second, to one decimal
 *  and whole from ten up, or, slower than one a second, the seconds from a
 *  beat to the next. */
export type BeatFigure =
  | { readonly kind: 'second'; readonly beats: number }
  | { readonly kind: 'every'; readonly seconds: number }

/** The figure for a rate, or null where nothing beats. */
export function beatFigure(rateHz: number): BeatFigure | null {
  if (rateHz >= 0.95) {
    const beats =
      rateHz >= 10 ? Math.round(rateHz) : Math.round(rateHz * 10) / 10
    return { kind: 'second', beats }
  }
  if (rateHz <= 0) return null
  return { kind: 'every', seconds: Math.round((1 / rateHz) * 10) / 10 }
}

/** The beat rate said aloud in English: "5 beats a second", "a beat every
 *  4 s". The website's lessons say it so (kit/drone-beats.ts), and the older
 *  bench. Beat Hunt says it in the app's language, from the same figure
 *  (`beatRateWord` in src/features/ear-lab/beat-rate.ts): this file reads
 *  none of the language layer, which no page of the lessons loads. */
export function beatWord(rateHz: number): string {
  const figure = beatFigure(rateHz)
  if (figure === null) return 'no beating'
  if (figure.kind === 'every') return `a beat every ${figure.seconds} s`
  return `${figure.beats} beat${figure.beats === 1 ? '' : 's'} a second`
}

export type DriftWay = 'steady' | 'faster' | 'slower'

export const DRIFT_WAYS: readonly DriftWay[] = ['steady', 'faster', 'slower']

/** A third each; the steady third is the catch trial. */
export function pickDriftWay(random: () => number = Math.random): DriftWay {
  return DRIFT_WAYS[Math.min(2, Math.floor(random() * 3))]
}

/** Click onsets in ms: `steadyClicks` on the period, then `driftClicks`
 *  on the period the new tempo gives — tempo × (1 ± percent/100). */
export function driftOnsetsMs(
  periodMs: number,
  percent: number,
  way: DriftWay,
  steadyClicks: number,
  driftClicks: number,
): number[] {
  const factor =
    way === 'faster'
      ? 1 + percent / 100
      : way === 'slower'
        ? 1 - percent / 100
        : 1
  const driftPeriod = periodMs / Math.max(0.05, factor)
  const onsets: number[] = []
  for (let k = 0; k < steadyClicks; k++) onsets.push(k * periodMs)
  let t = (steadyClicks - 1) * periodMs
  for (let k = 0; k < driftClicks; k++) {
    t += driftPeriod
    onsets.push(t)
  }
  return onsets
}

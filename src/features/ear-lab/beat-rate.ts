// ============================================================
// beat-rate: how fast two tones beat, in the app's language
// ============================================================
//
// Beat Hunt says it in its verdict, and its instrument in Merc's room beside
// the pair that was beating. The figure is lib/ear/beat.ts's, which the
// website's lessons read too and say in English (`beatWord`).

import { beatFigure } from '@/lib/ear/beat'
import { formatPlain } from '@/lib/i18n/format'
import { BEAT_RATE } from './beat-rate.messages'

/** "5.6 beats a second", "a beat every 1.4 s": read it where it is drawn. */
export function beatRateWord(rateHz: number): string {
  const figure = beatFigure(rateHz)
  if (figure === null) return BEAT_RATE.none
  return figure.kind === 'every'
    ? BEAT_RATE.every({ seconds: formatPlain(figure.seconds) })
    : BEAT_RATE.second(figure.beats, { n: formatPlain(figure.beats) })
}

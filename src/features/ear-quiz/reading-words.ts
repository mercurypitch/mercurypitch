// ============================================================
// The words of a reading: what the ear does, "About 12 cents", and its band
// ============================================================

import type { RoundId } from '@/lib/ear/quiz-rounds'
import { TUNE } from '@/lib/ear/quiz-rounds'
import { EAR_QUIZ } from './ear-quiz.messages'
import type { EarReadings } from './quiz-ear'
import { atWidest, bestRound, nameEar, NO_TUNE, pianoStepOf, readingOf, } from './quiz-ear'

/** A value with its unit, to go after a word: "12 cents", "18 ms". */
export function valueWords(round: RoundId, value: number): string {
  if (round === 'tones') return EAR_QUIZ.cents(value)
  if (round === 'clicks') return EAR_QUIZ.ms({ n: value })
  return value <= NO_TUNE ? EAR_QUIZ.noTuneOf : EAR_QUIZ.notes(value)
}

/** A reading beside another in a match, after "You" or "Them". */
export function matchWords(ear: EarReadings, round: RoundId): string {
  const reading = readingOf(ear, round)
  const value = valueWords(round, reading)
  return atWidest(round, reading) ? EAR_QUIZ.orMore({ value }) : value
}

/** The reading on its own. A tune is counted, so it needs no "about". */
export function readingWords(ear: EarReadings, round: RoundId): string {
  if (round === 'tune') {
    return ear.notes <= NO_TUNE ? EAR_QUIZ.noTune : matchWords(ear, round)
  }
  const value = matchWords(ear, round)
  return atWidest(round, readingOf(ear, round))
    ? value
    : EAR_QUIZ.about({ value })
}

/** Where the ear most likely sits. Null when the reading has said it all: past
 *  the widest gap asked there is no telling how far. */
export function bandWords(
  round: 'tones' | 'clicks',
  band: { low: number; high: number },
): string | null {
  if (atWidest(round, band.low)) return null
  return atWidest(round, band.high)
    ? EAR_QUIZ.bandOrMore(round, { low: valueWords(round, band.low) })
    : EAR_QUIZ.band(round, {
        low: band.low,
        high: valueWords(round, band.high),
      })
}

/** Every length of a tune that was caught, from TUNE.min to TUNE.max. */
const CAUGHT = ['3', '4', '5', '6', '7', '8', '9'] as const

function pitchLike({ cents }: EarReadings, you: boolean): string {
  const step = pianoStepOf(cents)
  if (typeof step === 'number') {
    return you ? EAR_QUIZ.pitchYou(step) : EAR_QUIZ.pitchThey(step)
  }
  return you ? EAR_QUIZ.pitchWideYou(step) : EAR_QUIZ.pitchWideThey(step)
}

function timingLike({ ms }: EarReadings, you: boolean): string {
  if (atWidest('clicks', ms)) {
    return you ? EAR_QUIZ.timingFarYou : EAR_QUIZ.timingFarThey
  }
  return you ? EAR_QUIZ.timingYou(ms) : EAR_QUIZ.timingThey(ms)
}

function tuneLike({ notes }: EarReadings, you: boolean): string {
  if (notes <= NO_TUNE) return you ? EAR_QUIZ.noTuneYou : EAR_QUIZ.noTuneThey
  const song = EAR_QUIZ.song(CAUGHT[notes - TUNE.min])
  return you ? EAR_QUIZ.tuneYou({ song }) : EAR_QUIZ.tuneThey({ song })
}

const LIKE = { tones: pitchLike, clicks: timingLike, tune: tuneLike } as const

/** What the ear does, against something everybody knows. `whose` it is
 *  matters: "Hears gaps down to..." beside a match's score is read as the
 *  other player's. */
export function likeWords(
  ear: EarReadings,
  round: RoundId,
  whose: 'yours' | 'theirs',
): string {
  return LIKE[round](ear, whose === 'yours')
}

/** What goes with the card and the link: what the ear does best, and the
 *  dare. */
export function shareWords(ear: EarReadings, link: string): string {
  const best = nameEar(ear) === 'cat' ? null : bestRound(ear)
  const step = pianoStepOf(ear.cents)
  if (best === 'clicks') return EAR_QUIZ.shareClicks(ear.ms, { link })
  if (best === 'tune') return EAR_QUIZ.shareTune(ear.notes, { link })
  return best === 'tones' && typeof step === 'number'
    ? EAR_QUIZ.shareTones(step, { link })
    : EAR_QUIZ.shareCat({ link })
}

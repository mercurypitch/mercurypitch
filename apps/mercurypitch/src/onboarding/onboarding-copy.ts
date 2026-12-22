// ============================================================
// The onboarding's words, in one place
// ============================================================
//
// Every line the native onboarding shows or reads out. The English is in
// onboarding.messages.ts, and the skip question's in skip-ask.messages.ts,
// read through the language layer (src/lib/i18n/copy.ts) in the app's
// language; this module picks each line and fills it in. From
// the S7b copy deck (§6.1): Merc's lines are plain and specific, one
// sentence at a time, and never say "wrong", "failed" or "bad". The
// microphone's promise is said once, by the first ask for it, and plainly:
// "Your voice stays on this phone." (voicePromise). The house line, "Only
// you can hear you.", under every beat read as a riddle, and it stood under
// a mic that had been refused.
//
// The deck's lines are kept as written: the first note, the range's result,
// Merc's line on the reveal, the sung line's chip and Merc's band lines but
// the lowest, which ends on a statement under a big Once more rather than
// on "Once more?" over a big Continue. The rest are this build's own, in the
// same voice: the slides' nudges and the two ways a range can come up short,
// See my voice (concept 03's button), Find my range again for a range this
// phone already keeps and for one just revealed, what Share says when there
// is no share sheet, the sung line's turn, its no-voice line, the words
// Merc's band lines take where the data says something other than the deck's
// example (lineVerdict), and the last beat's, whose line on a singer's own
// songs is a build with Cloud's alone (onboarding.cloud.messages.ts,
// songLine). Keep, beat 7, says its own words (account-copy.ts); the Cloud
// offer, beat 9, its own (CloudOffer.tsx).
//
// NOTHING IS ASKED BEFORE IT IS EXPLAINED (the owner's walk, November 2026):
// a named note says what the name means, the range says over it what it is
// for, and the slides say how to slide and when to stop before the first
// try, not only after one that missed. The explaining is on the step itself:
// a line under the button that led there, "Down low, then up high. About 20
// seconds.", read as an afterthought (the owner's walk, December 2026). Note
// names are written with the sharp sign, "G♯4", never the hash
// (noteOnScreen).

import type { CaptureFailure } from '@/components/room-kit/useExerciseCapture'
import { deviceNoun } from '@/lib/device-noun'
import type { Copy } from '@/lib/i18n/copy'
import type { VoiceTypeName } from '@/lib/mirror/legend-catalog'
import { IS_NATIVE_BUILD, KARAOKE_IMPORT } from '@/lib/native-build'
import { noteArticle, noteOnScreen } from '@/lib/note-utils'
import type { LineFacts } from './line-score'
import { ONBOARDING_CLOUD } from './onboarding.cloud.messages'
import type { OnboardingMessages } from './onboarding.messages'
import { ONBOARDING } from './onboarding.messages'
import type { SkipAskMessages } from './skip-ask.messages'
import { SKIP_ASK } from './skip-ask.messages'
import type { TuneId } from './sung-line'

/**
 * The onboarding's words as its screens read them: every message of
 * onboarding.messages.ts, and the skip question's (skip-ask.messages.ts)
 * under `skipAsk`. Each read looks the app language up, as the messages do.
 */
export const ONBOARDING_COPY = /* @__PURE__ */ Object.defineProperties(
  {},
  {
    ...Object.getOwnPropertyDescriptors(ONBOARDING),
    skipAsk: { enumerable: true, value: SKIP_ASK },
  },
) as Copy<OnboardingMessages> & { readonly skipAsk: Copy<SkipAskMessages> }

/** "Step 2 of 4": the bars over the beats, to a screen reader. */
export function stepLine(step: number, steps: number): string {
  return ONBOARDING.stepOf({ step, steps })
}

/** "8 of 10 notes on pitch": the sung line's chip (S7b §6.1). */
export function lineScoreText(hit: number, total: number): string {
  return ONBOARDING.lineScore(total, { hit })
}

/** The counts English writes in words, as the number selects name them. */
const IN_WORDS = [
  '0',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
] as const

type InWords = (typeof IN_WORDS)[number]

/** A count's case in a number select, or null for one written in digits. */
function inWords(count: number): InWords | null {
  const key = String(count)
  return (IN_WORDS as readonly string[]).includes(key) ? (key as InWords) : null
}

/** Every note of a tune on pitch: "All ten. Clean." */
function allClean(total: number): string {
  const key = inWords(total)
  return key === null
    ? ONBOARDING.allCleanMany(total)
    : ONBOARDING.allClean(key)
}

/** Merc's words on what was sung, one for each thing he can say of it. */
export type VerdictLine =
  | 'all-clean'
  | 'nearly-hair-flat'
  | 'nearly-flat'
  | 'nearly-hair-sharp'
  | 'nearly-sharp'
  | 'nearly-unsung'
  | 'nearly-mixed'
  | 'start-high-flat'
  | 'start-flat-little'
  | 'start-flat'
  | 'start-sharp-little'
  | 'start-sharp'
  | 'start-unsung'
  | 'start-mixed'
  | 'warming-up'
  | 'warming-up-line'

/** The one he says of a take, with the counts some of them are worded by. */
export interface Verdict {
  readonly line: VerdictLine
  /** Notes not on pitch. */
  readonly missed: number
  /** Notes in the tune. */
  readonly total: number
}

/** Which word it is, by S7b's bands; the words are lineVerdict's. */
function bandOf(facts: LineFacts, tune: TuneId): VerdictLine {
  const { hit, total, trend, slight } = facts
  if (trend === null || hit >= total) return 'all-clean'
  const share = hit / total
  if (share >= 0.7) {
    switch (trend) {
      case 'flat':
        return slight ? 'nearly-hair-flat' : 'nearly-flat'
      case 'sharp':
        return slight ? 'nearly-hair-sharp' : 'nearly-sharp'
      case 'unsung':
        return 'nearly-unsung'
      case 'mixed':
        return 'nearly-mixed'
    }
  }
  if (share >= 0.4) {
    if (facts.highFlat) return 'start-high-flat'
    switch (trend) {
      case 'flat':
        return slight ? 'start-flat-little' : 'start-flat'
      case 'sharp':
        return slight ? 'start-sharp-little' : 'start-sharp'
      case 'unsung':
        return 'start-unsung'
      case 'mixed':
        return 'start-mixed'
    }
  }
  return tune === 'line' ? 'warming-up-line' : 'warming-up'
}

/** What Merc says of a take: the bubble's words (lineVerdict) and his own. */
export function verdictOf(facts: LineFacts, tune: TuneId = 'line'): Verdict {
  const { hit, total } = facts
  return { line: bandOf(facts, tune), missed: total - hit, total }
}

/**
 * Merc's word on what was sung, by S7b's bands (§3.6): all ten, 7 to 9, 4 to
 * 6, 0 to 3. The deck's lines are its examples, kept where the data says
 * the same; where it says otherwise, the same line with the data's word:
 * sharp for flat, no "hair" past a semitone, and no pitch at all for notes
 * nobody sang or for a mix. The three notes take the same bands, a note
 * missed said as one; under the lowest, the whole line points to them.
 */
export function lineVerdict(facts: LineFacts, tune: TuneId = 'line'): string {
  const { line, missed, total } = verdictOf(facts, tune)
  switch (line) {
    case 'all-clean':
      return allClean(total)
    case 'nearly-hair-flat':
      return ONBOARDING.nearlyHairFlat
    case 'nearly-flat':
      return ONBOARDING.nearlyFlat
    case 'nearly-hair-sharp':
      return ONBOARDING.nearlyHairSharp
    case 'nearly-sharp':
      return ONBOARDING.nearlySharp
    case 'nearly-unsung':
      return ONBOARDING.nearlyUnsung
    case 'nearly-mixed':
      return ONBOARDING.nearlyMixed
    case 'start-high-flat':
      return ONBOARDING.startHighFlat
    case 'start-flat-little':
      return ONBOARDING.startFlatLittle(missed)
    case 'start-flat':
      return ONBOARDING.startFlat(missed)
    case 'start-sharp-little':
      return ONBOARDING.startSharpLittle(missed)
    case 'start-sharp':
      return ONBOARDING.startSharp(missed)
    case 'start-unsung':
      return ONBOARDING.startUnsung(missed)
    case 'start-mixed':
      return ONBOARDING.startMixed
    case 'warming-up':
      return ONBOARDING.warmingUp
    case 'warming-up-line':
      return ONBOARDING.warmingUpLine
  }
}

/** The way on a result's big button takes. */
export type LineLead = 'continue' | 'again' | 'three'

/**
 * The way on Merc points to, so the big button, and the rest small under
 * it: Continue; but under four notes in ten (lineVerdict's lowest band) the
 * three notes after the whole line, and Once more after the three.
 */
export function lineLead(hit: number, total: number, tune: TuneId): LineLead {
  if (total === 0 || hit / total >= 0.4) return 'continue'
  return tune === 'line' ? 'three' : 'again'
}

/**
 * The microphone's promise, by the first ask for it: "Your voice stays on
 * this phone." (or this iPad, the device in hand).
 */
export function voicePromise(): string {
  return ONBOARDING.voicePromise(deviceNoun())
}

/**
 * Merc's word on a mic that would not open: why, in his own words, and,
 * once a retry has changed nothing, that it still has not.
 */
export function micBlockedLine(
  block: CaptureFailure | null,
  still: boolean,
): string {
  if (block === 'unavailable') {
    return still ? ONBOARDING.micStillFailed : ONBOARDING.micFailed
  }
  return still ? ONBOARDING.micStillOff : ONBOARDING.micOff
}

/** "That's an A3." The note named back, with its article. */
export function heardLine(note: string): string {
  return ONBOARDING.heard(noteArticle(note), { note: noteOnScreen(note) })
}

/**
 * Under a named note, what the name means to somebody who has never read
 * one: "A3 is the name of the note you sang. Higher notes get higher
 * numbers."
 */
export function noteMeaning(note: string): string {
  return ONBOARDING.noteMeaning({ note: noteOnScreen(note) })
}

/** "E2 to G4. That's your range today." Ranges move, hence "today". */
export function rangeLine(low: string, high: string): string {
  return ONBOARDING.rangeLine({
    low: noteOnScreen(low),
    high: noteOnScreen(high),
  })
}

/** The voice types the reveal names, each a case of its headline. */
const VOICE_TYPES: Readonly<Record<VoiceTypeName, true>> = {
  Bass: true,
  'Bass-baritone': true,
  Baritone: true,
  Tenor: true,
  Alto: true,
  'Mezzo-soprano': true,
  Soprano: true,
}

const isVoiceType = (type: string): type is VoiceTypeName =>
  Object.hasOwn(VOICE_TYPES, type)

/**
 * The reveal's headline: the voice type the range overlaps most, as plain
 * words ("You're a baritone", "You're an alto"), or "Your voice" when it
 * overlaps none, or names a type the reveal does not know.
 */
export function voiceHeadline(type: string | null): string {
  return type !== null && isVoiceType(type)
    ? ONBOARDING.voiceType(type)
    : ONBOARDING.revealTitle
}

/**
 * How wide a range is, in octaves a non-singer can picture: "about two
 * octaves", rounded to the nearest half, a tie going down so a range is
 * never said wider than it is; under twelve semitones, "under an octave".
 */
export function spanWords(semitones: number): string {
  if (semitones < 12) return ONBOARDING.spanUnder
  const halves = Math.ceil(semitones / 6 - 0.5)
  const whole = Math.floor(halves / 2)
  const key = inWords(whole)
  if (halves % 2 === 1) {
    return key === null || key === '0'
      ? ONBOARDING.spanAndHalfMany(whole)
      : ONBOARDING.spanAndHalf(key)
  }
  return key === null || key === '0'
    ? ONBOARDING.spanWholeMany(whole)
    : ONBOARDING.spanWhole(key)
}

/**
 * Under a range just measured, what its two pins mean: "Your lowest note to
 * your highest: about two octaves."
 */
export function rangeMeaning(range: {
  readonly lowMidi: number
  readonly highMidi: number
}): string {
  return ONBOARDING.rangeMeaning({
    span: spanWords(range.highMidi - range.lowMidi),
  })
}

/** "F2 to G4 · about two octaves": the reveal's range, in words. */
export function rangeSubline(range: {
  readonly lowNote: string
  readonly highNote: string
  readonly lowMidi: number
  readonly highMidi: number
}): string {
  return ONBOARDING.rangeSubline({
    low: noteOnScreen(range.lowNote),
    high: noteOnScreen(range.highNote),
    span: spanWords(range.highMidi - range.lowMidi),
  })
}

/** The share sheet's line: the twin when there is one, else the range. */
export function shareLine(
  twin: string | null,
  low: string,
  high: string,
): string {
  return twin === null
    ? ONBOARDING.shareRange({
        low: noteOnScreen(low),
        high: noteOnScreen(high),
      })
    : ONBOARDING.shareTwin({ twin })
}

/**
 * What the last step's Sing a song opens: with Cloud, a song the singer owns;
 * without it, the songs that come with the app, all its Karaoke room has. A
 * plain conditional on the constants, as the Karaoke door's line is
 * (alley-copy.ts), so a build without Cloud leaves Cloud's line out.
 */
export function songLine(): string {
  return IS_NATIVE_BUILD && !KARAOKE_IMPORT
    ? ONBOARDING.doorSongLine
    : ONBOARDING_CLOUD.doorSongLine
}

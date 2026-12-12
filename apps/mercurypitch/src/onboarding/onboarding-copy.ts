// ============================================================
// The onboarding's words, in one place
// ============================================================
//
// Every line the native onboarding shows or reads out, so a change of
// wording is one file (the owner's rule for Merc's lines, 9 Oct 2026). From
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
// on "Once more?" over a big Continue. The rest are this build's own, in the same voice: the slides'
// nudges and the two ways a range can come up short, See my voice (concept
// 03's button), Find my range again for a range this phone already keeps,
// what Share says when there is no share sheet, the sung line's turn, its
// no-voice line, and the words Merc's band lines take where the data says
// something other than the deck's example (lineVerdict). Keep, beat 7, says
// its own words (account-copy.ts); the Cloud offer, beat 9, its own
// (CloudOffer.tsx).
//
// NOTHING IS ASKED BEFORE IT IS EXPLAINED (the owner's walk, November 2026):
// a named note says what the name means, Find my range says what follows
// and how long it takes, and the slides say how to slide and when to stop
// before the first try, not only after one that missed. Note names are
// written with the sharp sign, "G♯4", never the hash (noteOnScreen).

import type { CaptureFailure } from '@/components/room-kit/useExerciseCapture'
import { thisDeviceLower } from '@/lib/device-noun'
import { noteArticle, noteOnScreen } from '@/lib/note-utils'
import type { LineFacts } from './line-score'

export const ONBOARDING_COPY = {
  /** The layer's accessible name. */
  title: 'Your first note',
  /** The one exit, top right, on every beat (S7b E1). */
  notNow: 'Not now',
  /**
   * Asked by Not now and Back before the first run is let go, until the
   * range is measured: First Light's own question and answers on the web
   * (skip-confirm.tsx), and a line of what staying gets on this phone.
   */
  skipAsk: {
    title: 'Skip your voiceprint?',
    body: 'About 20 seconds of singing gets you your range, your voiceprint and your voice twin.',
    keep: 'Keep going',
    skip: 'Yes, skip',
  },

  // ── The first note (S7b beats 2 and 3) ──
  /** Merc's first line, as he lands. */
  hello: "Hi, I'm Merc.",
  /** His second in the alley, once the open doors have lit in turn: where
   *  a new singer starts, the Sing door kept lit beside it. */
  startHere: 'Start here: the Sing room.',
  /** His ask, a beat later, and while he waits for a voice. */
  ask: 'Sing me one note, any note.',
  /** The demonstration line's label (REQ-NFL-021): a tap hums its note. */
  example: 'Example',
  /** Its name to a screen reader: what a tap does. */
  hearExample: 'Hear the example',
  /** Under the mic, and its name: what a tap does. */
  sing: 'Sing a note',
  /** Today's priming copy (the Sing room's), ending in the house promise. */
  // Merc is the one who listens, as he is the one who asked.
  listens: 'Merc listens while you sing and draws your pitch on screen.',
  /** The mic's name while it opens. */
  opening: 'Opening the microphone',
  /** The mic's name while it listens. */
  listening: 'Listening. Tap to stop',
  /** A voice is in, and the take runs. */
  hold: 'Hold it there.',
  /** Nine seconds and no voice yet. */
  nudge: 'Any note at all. Hold it for a few seconds.',
  /** A take with no settled note, listening again by itself. */
  wandered: "That one wandered. Hold one steady 'ahh'.",
  /** Two of those: the mic is shut, and a tap tries again. */
  missed: "I didn't catch that. Tap the mic and hold one 'ahh'.",
  /** The named note's two ways on (S7b §6.1, beat 3). */
  findRange: 'Find my range',
  /** Under Find my range: what follows, and how long. Two slides of at
   *  most eight seconds of voice each (range-take.ts). */
  findRangeHow: 'Down low, then up high. About 20 seconds.',
  skip: 'Skip for now',
  /** With a range already kept on this phone, under See my voice. */
  findRangeAgain: 'Find my range again',
  /** Merc, as a skipped range lets the singer go on: what comes instead,
   *  rather than "It's here when you want it." with no word of where. */
  skipped: "No problem. Let's sing a line instead.",
  /** The same, on the range Keep's "Find your range first" ran: Keep, with
   *  that row on it, is what comes back. */
  skippedToKeep: "It's here when you want it.",
  /** Under a refused mic's Try again: the one way on (REQ-NFL-043), in the
   *  web's words (BeatFirstLight.tsx). */
  withoutMic: 'Continue without the mic',
  /** Merc, when the phone has the mic turned off for the app. */
  micOff: "I can't hear you. The microphone is off in Settings.",
  /** And after a Try again that changed nothing: iOS never asks twice. */
  micStillOff: 'Still off. Turn on Microphone in Settings.',
  /** Merc, when the mic would not open for another reason. */
  micFailed: "The microphone didn't open. Another app may be using it.",
  /** And after a Try again that changed nothing. */
  micStillFailed: 'Still not open. Close the other app, then try again.',

  // ── The range (S7b beat 4) ──
  /** The layer's accessible name on the range. */
  rangeTitle: 'Your range',
  /** The first slide, and the ask before a tap starts it: how to slide,
   *  and when to stop, before the first try. */
  slideDown: "Sing 'ooo' and glide down until it gets hard.",
  /** The second slide. */
  slideUp: "Now glide up on 'ooo' until it gets hard.",
  /** Nine seconds and no voice, on each slide. */
  slideDownNudge: "Any note on 'ooo', then glide down.",
  slideUpNudge: "Start low on 'ooo', then glide up.",
  /** No range in what was heard: the mic is shut, a tap tries again. */
  unheard: "I couldn't follow that one. Tap the mic and glide on 'ooo'.",
  /** A range under MIN_RANGE_SEMITONES: one note, more or less. */
  narrow: 'That stayed close to one note. Tap the mic and glide further.',
  /** From the range to the reveal. */
  seeVoice: 'See my voice',

  // ── The reveal (S7b beat 5) ──
  /** The layer's name on the reveal, and the card's headline for a range
   *  no voice type overlaps. */
  revealTitle: 'Your voice',
  twinLabel: 'Your voice twin',
  /** Under the twin's name, what a voice twin is, not the name again; "a
   *  range" held together, so two lines never end on "a". */
  twinMeaning: 'A legend with a\u00a0range like yours.',
  voiceprint: "That's your voiceprint. It changes as you practice.",
  continue: 'Continue',
  share: 'Share',
  /** The share sheet's title. */
  shareTitle: 'My voiceprint',
  /** Where there is no share sheet, the link is copied instead. */
  linkCopied: 'Link copied.',
  /** Neither the sheet nor the clipboard would take it. */
  shareFailed: "Couldn't open the share sheet.",

  // ── The sung line (S7b beat 8) ──
  /** The layer's accessible name on the line. */
  lineTitle: 'Sing one line',
  /** Merc's ask, through his call: the deck's "Sing this line with me."
   *  stayed up while he sang alone, so the line says the order of turns. */
  lineAsk: 'Listen first, then sing it back.',
  /** Under the mic before the first tap: what the tap starts. */
  lineHow: "Merc sings it first, then it's your turn.",
  /** The mic's name: what a tap does. */
  singLine: 'Sing the line',
  /** Under the mic while Merc sings his call: whose turn it is. */
  mercsTurn: "Merc's turn",
  /** The mic's name for a screen reader through his call. */
  mercsTurnStop: "Merc's turn. Tap to stop",
  /** His call is over: the singer's turn, counted in. */
  yourTurn: 'Your turn.',
  /** No voice at all in the turn: the mic is shut, a tap tries again. */
  lineUnheard: "I couldn't hear that one. Tap the mic and sing it back.",
  /** Sing it again, from Merc's call. */
  again: 'Once more',
} as const

/** "8 of 10 notes on pitch": the sung line's chip (S7b §6.1). */
export function lineScoreText(hit: number, total: number): string {
  return `${hit} of ${total} notes on pitch`
}

const COUNTS = [
  'none',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
]

/**
 * Merc's word on a sung line, by S7b's bands (§3.6): all ten, 7 to 9, 4 to
 * 6, 0 to 3. The deck's lines are its examples, kept where the data says
 * the same; where it says otherwise, the same line with the data's word:
 * sharp for flat, no "hair" past a semitone, and no pitch at all for notes
 * nobody sang or for a mix.
 */
export function lineVerdict(facts: LineFacts): string {
  const { hit, total, trend, slight } = facts
  if (trend === null || hit >= total) {
    return `All ${COUNTS[total] ?? String(total)}. Clean.`
  }
  const share = hit / total
  if (share >= 0.7) {
    switch (trend) {
      case 'flat':
        return slight
          ? 'Nearly all. The rest sat a hair flat.'
          : 'Nearly all. The rest sat flat. Sing them higher.'
      case 'sharp':
        return slight
          ? 'Nearly all. The rest sat a hair sharp.'
          : 'Nearly all. The rest sat sharp. Sing them lower.'
      case 'unsung':
        return 'Nearly all. The rest went by unsung.'
      case 'mixed':
        return 'Nearly all. Listen once more for the rest.'
    }
  }
  if (share >= 0.4) {
    if (facts.highFlat) {
      return 'Good start. The high notes want a little more lift.'
    }
    switch (trend) {
      case 'flat':
        return `Good start. Some notes sat flat. Sing them ${slight ? 'a little ' : ''}higher.`
      case 'sharp':
        return `Good start. Some notes sat sharp. Sing them ${slight ? 'a little ' : ''}lower.`
      case 'unsung':
        return 'Good start. Some notes went by unsung. Sing every one.'
      case 'mixed':
        return 'Good start. Listen once more, then match Merc note for note.'
    }
  }
  return 'Your voice is still warming up. Try it once more.'
}

/**
 * Under four notes in ten (lineVerdict's lowest band): Once more is the
 * way on Merc points to, so it is the big button and Continue the plain
 * one under it.
 */
export function lineWarmingUp(hit: number, total: number): boolean {
  return total > 0 && hit / total < 0.4
}

/**
 * The microphone's promise, by the first ask for it: "Your voice stays on
 * this phone." (or this iPad, the device in hand).
 */
export function voicePromise(): string {
  return `Your voice stays on ${thisDeviceLower()}.`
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
    return still ? ONBOARDING_COPY.micStillFailed : ONBOARDING_COPY.micFailed
  }
  return still ? ONBOARDING_COPY.micStillOff : ONBOARDING_COPY.micOff
}

/** "That's an A3." The note named back, with its article. */
export function heardLine(note: string): string {
  return `That's ${noteArticle(note)} ${noteOnScreen(note)}.`
}

/**
 * Under a named note, what the name means to somebody who has never read
 * one: "A3 is the name of the note you sang. Higher notes get higher
 * numbers."
 */
export function noteMeaning(note: string): string {
  return `${noteOnScreen(note)} is the name of the note you sang. Higher notes get higher numbers.`
}

/** "E2 to G4": a range, as Merc says it. */
export function rangeWords(low: string, high: string): string {
  return `${noteOnScreen(low)} to ${noteOnScreen(high)}`
}

/** "E2 to G4. That's your range today." Ranges move, hence "today". */
export function rangeLine(low: string, high: string): string {
  return `${rangeWords(low, high)}. That's your range today.`
}

/**
 * The reveal's headline: the voice type the range overlaps most, as plain
 * words ("You're a baritone", "You're an alto"), or "Your voice" when it
 * overlaps none.
 */
export function voiceHeadline(type: string | null): string {
  if (type === null) return ONBOARDING_COPY.revealTitle
  const article = /^[aeiou]/iu.test(type) ? 'an' : 'a'
  return `You're ${article} ${type.toLowerCase()}`
}

/**
 * How wide a range is, in octaves a non-singer can picture: "about two
 * octaves", rounded to the nearest half, a tie going down so a range is
 * never said wider than it is; under twelve semitones, "under an octave".
 */
export function spanWords(semitones: number): string {
  if (semitones < 12) return 'under an octave'
  const halves = Math.ceil(semitones / 6 - 0.5)
  const whole = Math.floor(halves / 2)
  const half = halves % 2 === 1
  if (whole === 1)
    return half ? 'about an octave and a half' : 'about an octave'
  const count = COUNTS[whole] ?? String(whole)
  return half ? `about ${count} and a half octaves` : `about ${count} octaves`
}

/**
 * Under a range just measured, what its two pins mean: "Your lowest note to
 * your highest: about two octaves."
 */
export function rangeMeaning(range: {
  readonly lowMidi: number
  readonly highMidi: number
}): string {
  return `Your lowest note to your highest: ${spanWords(range.highMidi - range.lowMidi)}.`
}

/** "F2 to G4 · about two octaves": the reveal's range, in words. */
export function rangeSubline(range: {
  readonly lowNote: string
  readonly highNote: string
  readonly lowMidi: number
  readonly highMidi: number
}): string {
  const words = rangeWords(range.lowNote, range.highNote)
  return `${words} \u00b7 ${spanWords(range.highMidi - range.lowMidi)}`
}

/** The share sheet's line: the twin when there is one, else the range. */
export function shareLine(twin: string | null, range: string): string {
  return twin === null ? `My range is ${range}.` : `${twin} is my voice twin.`
}

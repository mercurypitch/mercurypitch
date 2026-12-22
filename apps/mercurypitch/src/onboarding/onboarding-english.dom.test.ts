// ============================================================
// The onboarding's English, pinned before it moves into messages
// ============================================================
//
// Every line the onboarding builds with values, called with sample values
// and held to its exact English: a count, "a" or "an" before a note, the
// device in hand, a voice type, a range in octaves, the line shared. These
// cases were written before the words moved into their messages module and
// stay as they are through the move, so the move is seen to change no word.
// A document, for the device's name: an iPad and a tablet are told apart by
// the navigator.

import { afterEach, describe, expect, it, vi } from 'vitest'
import type { RangeResult } from '@/lib/mirror/metrics'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import type { LineFacts } from './line-score'
import { heardLine, lineScoreText, lineVerdict, micBlockedLine, noteMeaning, ONBOARDING_COPY, rangeLine, rangeMeaning, rangeSubline, spanWords, voiceHeadline, voicePromise, } from './onboarding-copy'
import { revealPayload } from './reveal-share'

/** What an Android tablet's web view says it is: no "Mobile" in it. */
const ANDROID_TABLET =
  'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'

const facts = (over: Partial<LineFacts>): LineFacts => ({
  hit: 10,
  total: 10,
  trend: null,
  slight: false,
  highFlat: false,
  ...over,
})

const range = (
  lowNote: string,
  highNote: string,
  lowMidi: number,
  highMidi: number,
): RangeResult => ({
  lowNote,
  highNote,
  lowMidi,
  highMidi,
  semitones: highMidi - lowMidi,
  qualifyingMidis: [lowMidi, highMidi],
  voiceHint: null,
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe("the sung line's chip", () => {
  it('counts the notes on pitch, out of the line', () => {
    expect(lineScoreText(8, 10)).toBe('8 of 10 notes on pitch')
    expect(lineScoreText(0, 10)).toBe('0 of 10 notes on pitch')
    expect(lineScoreText(10, 10)).toBe('10 of 10 notes on pitch')
    expect(lineScoreText(1, 1)).toBe('1 of 1 notes on pitch')
  })
})

describe("Merc's word on the sung line", () => {
  it('says all of them in words, up to ten, and in digits past it', () => {
    const clean = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((total) =>
      lineVerdict(facts({ hit: total, total })),
    )

    expect(clean).toEqual([
      'All none. Clean.',
      'All one. Clean.',
      'All two. Clean.',
      'All three. Clean.',
      'All four. Clean.',
      'All five. Clean.',
      'All six. Clean.',
      'All seven. Clean.',
      'All eight. Clean.',
      'All nine. Clean.',
      'All ten. Clean.',
      'All 11. Clean.',
      'All 12. Clean.',
    ])
    // No trend to name reads as all of them, whatever the count.
    expect(lineVerdict(facts({ hit: 6, trend: null }))).toBe('All ten. Clean.')
  })

  it('says each band and trend in its own words, a hair or more off', () => {
    const said = (over: Partial<LineFacts>): string =>
      lineVerdict(facts({ ...over }))

    expect([
      said({ hit: 8, trend: 'flat', slight: true }),
      said({ hit: 8, trend: 'flat' }),
      said({ hit: 8, trend: 'sharp', slight: true }),
      said({ hit: 8, trend: 'sharp' }),
      said({ hit: 8, trend: 'unsung' }),
      said({ hit: 8, trend: 'mixed' }),
      said({ hit: 5, trend: 'flat', highFlat: true }),
      said({ hit: 5, trend: 'flat', slight: true }),
      said({ hit: 5, trend: 'flat' }),
      said({ hit: 5, trend: 'sharp', slight: true }),
      said({ hit: 5, trend: 'sharp' }),
      said({ hit: 5, trend: 'unsung' }),
      said({ hit: 5, trend: 'mixed' }),
      said({ hit: 3, trend: 'flat' }),
    ]).toEqual([
      'Nearly all. The rest sat a hair flat.',
      'Nearly all. The rest sat flat. Sing them higher.',
      'Nearly all. The rest sat a hair sharp.',
      'Nearly all. The rest sat sharp. Sing them lower.',
      'Nearly all. The rest went by unsung.',
      'Nearly all. Listen once more for the rest.',
      'Good start. The high notes want a little more lift.',
      'Good start. Some notes sat flat. Sing them a little higher.',
      'Good start. Some notes sat flat. Sing them higher.',
      'Good start. Some notes sat sharp. Sing them a little lower.',
      'Good start. Some notes sat sharp. Sing them lower.',
      'Good start. Some notes went by unsung. Sing every one.',
      'Good start. Listen once more, then match Merc note for note.',
      'Your voice is still warming up. Try three notes first.',
    ])
  })
})

describe("the microphone's promise, by the device in hand", () => {
  it('names a phone, an iPad or a tablet', () => {
    expect(voicePromise()).toBe('Your voice stays on this phone.')

    const restore = actAsIpad()
    try {
      expect(voicePromise()).toBe('Your voice stays on this iPad.')
    } finally {
      restore()
    }

    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(ANDROID_TABLET)
    expect(voicePromise()).toBe('Your voice stays on this tablet.')
  })

  it('says why the mic would not open, and that a retry changed nothing', () => {
    expect([
      micBlockedLine('denied', false),
      micBlockedLine('denied', true),
      micBlockedLine(null, false),
      micBlockedLine('unavailable', false),
      micBlockedLine('unavailable', true),
    ]).toEqual([
      "I can't hear you. The microphone is off in Settings.",
      'Still off. Turn on Microphone in Settings.',
      "I can't hear you. The microphone is off in Settings.",
      "The microphone didn't open. Another app may be using it.",
      'Still not open. Close the other app, then try again.',
    ])
  })
})

describe('a note named back', () => {
  it('takes "a" or "an" by how its letter is said, with the sharp sign', () => {
    expect(
      ['C4', 'D#3', 'E2', 'F#3', 'G#3', 'A3', 'A#2', 'B4'].map(heardLine),
    ).toEqual([
      "That's a C4.",
      "That's a D♯3.",
      "That's an E2.",
      "That's an F♯3.",
      "That's a G♯3.",
      "That's an A3.",
      "That's an A♯2.",
      "That's a B4.",
    ])
  })

  it('says what its name means', () => {
    expect(noteMeaning('C4')).toBe(
      'C4 is the name of the note you sang. Higher notes get higher numbers.',
    )
    expect(noteMeaning('F#2')).toBe(
      'F♯2 is the name of the note you sang. Higher notes get higher numbers.',
    )
  })
})

describe('the range in words', () => {
  it('names its two notes, as Merc says it', () => {
    expect(rangeLine('E2', 'G4')).toBe("E2 to G4. That's your range today.")
    expect(rangeLine('C#3', 'A#5')).toBe("C♯3 to A♯5. That's your range today.")
  })

  it('says how wide it is in octaves, in words up to ten and digits past it', () => {
    const widths: ReadonlyArray<readonly [number, string]> = [
      [0, 'under an octave'],
      [11, 'under an octave'],
      [12, 'about an octave'],
      [18, 'about an octave and a half'],
      [22, 'about two octaves'],
      [24, 'about two octaves'],
      [30, 'about two and a half octaves'],
      [36, 'about three octaves'],
      [42, 'about three and a half octaves'],
      [48, 'about four octaves'],
      [54, 'about four and a half octaves'],
      [60, 'about five octaves'],
      [66, 'about five and a half octaves'],
      [72, 'about six octaves'],
      [78, 'about six and a half octaves'],
      [84, 'about seven octaves'],
      [90, 'about seven and a half octaves'],
      [96, 'about eight octaves'],
      [102, 'about eight and a half octaves'],
      [108, 'about nine octaves'],
      [114, 'about nine and a half octaves'],
      [120, 'about ten octaves'],
      [126, 'about ten and a half octaves'],
      [132, 'about 11 octaves'],
      [138, 'about 11 and a half octaves'],
      [144, 'about 12 octaves'],
    ]

    expect(
      widths.map(([semitones]) => [semitones, spanWords(semitones)]),
    ).toEqual(widths)
  })

  it('says what the two pins mean, and the reveal puts both on one line', () => {
    expect(rangeMeaning({ lowMidi: 40, highMidi: 67 })).toBe(
      'Your lowest note to your highest: about two octaves.',
    )
    expect(rangeMeaning({ lowMidi: 48, highMidi: 55 })).toBe(
      'Your lowest note to your highest: under an octave.',
    )
    expect(rangeSubline(range('E2', 'A4', 40, 69))).toBe(
      'E2 to A4 · about two and a half octaves',
    )
    expect(rangeSubline(range('F#2', 'G#4', 42, 68))).toBe(
      'F♯2 to G♯4 · about two octaves',
    )
  })
})

describe('the reveal', () => {
  it('heads the card with every voice type the Mirror names, or the voice', () => {
    expect(
      [
        'Bass',
        'Bass-baritone',
        'Baritone',
        'Tenor',
        'Alto',
        'Mezzo-soprano',
        'Soprano',
        null,
      ].map(voiceHeadline),
    ).toEqual([
      "You're a bass",
      "You're a bass-baritone",
      "You're a baritone",
      "You're a tenor",
      "You're an alto",
      "You're a mezzo-soprano",
      "You're a soprano",
      ONBOARDING_COPY.revealTitle,
    ])
    expect(ONBOARDING_COPY.revealTitle).toBe('Your voice')
  })

  it('shares the twin, or the range with the sharp sign', () => {
    expect(revealPayload(range('E2', 'G4', 40, 67), 'Johnny Cash').text).toBe(
      'Johnny Cash is my voice twin.',
    )
    expect(revealPayload(range('E2', 'G4', 40, 67), null).text).toBe(
      'My range is E2 to G4.',
    )
    expect(revealPayload(range('F#2', 'G#4', 42, 68), null).text).toBe(
      'My range is F♯2 to G♯4.',
    )
  })
})

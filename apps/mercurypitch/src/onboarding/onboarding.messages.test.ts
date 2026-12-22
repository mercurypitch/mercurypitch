// ============================================================
// The onboarding's words, through their messages: wired, and in English
// ============================================================
//
// onboarding-english.dom.test.ts pins the English, and stays as it was.
// These cases cover what it cannot: that every line the onboarding builds
// reads its message, as the pseudo-language shows, with the values it is
// handed (note names, the twin's name) passed through as they are.

import { describe, expect, it } from 'vitest'
import { withLocale } from '@/lib/i18n/testing'
import type { LineFacts } from './line-score'
import { heardLine, lineScoreText, lineVerdict, micBlockedLine, noteMeaning, ONBOARDING_COPY, rangeLine, rangeMeaning, rangeSubline, shareLine, songLine, spanWords, voiceHeadline, voicePromise, } from './onboarding-copy'

/** A string the pseudo-language marked: bracketed, so it came from a message. */
const MARKED = /^⟦.*⟧$/su

/** A sung line's facts, for each of Merc's words on it. */
const facts = (
  hit: number,
  trend: LineFacts['trend'],
  slight = false,
  highFlat = false,
): LineFacts => ({ hit, total: 10, trend, slight, highFlat })

describe("the onboarding's lines, through their messages", () => {
  it('reads every plain message, the skip question too, in the language shown', () => {
    const plain = Object.entries(
      Object.getOwnPropertyDescriptors(ONBOARDING_COPY),
    )
      .filter(([, descriptor]) => descriptor.get !== undefined)
      .map(([key]) => key)
    const shown = withLocale('en-XA', () => [
      ...plain.map((key) => ONBOARDING_COPY[key as 'title']),
      ONBOARDING_COPY.skipAsk.title,
      ONBOARDING_COPY.skipAsk.body,
      ONBOARDING_COPY.skipAsk.keep,
      ONBOARDING_COPY.skipAsk.skip,
    ])

    expect(plain).toHaveLength(90)
    expect(shown.filter((text) => !MARKED.test(text))).toEqual([])
  })

  it("reads each of Merc's words on a sung line from its message", () => {
    const lines = withLocale('en-XA', () => [
      lineVerdict(facts(10, null)),
      lineVerdict({ ...facts(12, 'flat'), total: 12 }),
      ...(['flat', 'sharp'] as const).flatMap((trend) => [
        lineVerdict(facts(8, trend, true)),
        lineVerdict(facts(8, trend)),
        lineVerdict(facts(5, trend, true)),
        lineVerdict(facts(5, trend)),
      ]),
      lineVerdict(facts(8, 'unsung')),
      lineVerdict(facts(8, 'mixed')),
      lineVerdict(facts(5, 'flat', false, true)),
      lineVerdict(facts(5, 'unsung')),
      lineVerdict(facts(5, 'mixed')),
      lineVerdict(facts(2, 'flat')),
      lineVerdict(facts(2, 'flat'), 'three'),
    ])

    expect(lines).toHaveLength(17)
    expect(lines.filter((text) => !MARKED.test(text))).toEqual([])
    expect(new Set(lines).size).toBe(17)
  })

  it('passes the values it is handed through as they are', () => {
    const shown = withLocale('en-XA', () => ({
      score: lineScoreText(8, 10),
      heard: heardLine('F#3'),
      meaning: noteMeaning('A#3'),
      range: rangeLine('E2', 'G#4'),
      subline: rangeSubline({
        lowNote: 'E2',
        highNote: 'A4',
        lowMidi: 40,
        highMidi: 69,
      }),
      twin: shareLine('Johnny Cash', 'E2', 'G4'),
      noTwin: shareLine(null, 'C#3', 'A#5'),
    }))

    expect(Object.values(shown).filter((text) => !MARKED.test(text))).toEqual(
      [],
    )
    expect(shown.score).toMatch(/^⟦8 [^0-9]+ 10 /u)
    expect(shown.heard).toContain(' F♯3')
    expect(shown.meaning).toMatch(/^⟦A♯3 /u)
    expect(shown.range).toMatch(/^⟦E2 \S+ G♯4\. /u)
    // The span inside the subline is its own message, marked again.
    expect(shown.subline).toMatch(/^⟦E2 \S+ A4 · ⟦[^⟦⟧]+⟧[· ]*⟧$/u)
    expect(shown.twin).toMatch(/^⟦Johnny Cash /u)
    expect(shown.noTwin).toContain('C♯3')
    expect(shown.noTwin).toContain('A♯5')
  })

  it('reads the device, the mic and the voice type from their messages', () => {
    const shown = withLocale('en-XA', () => [
      voicePromise(),
      micBlockedLine('unavailable', false),
      micBlockedLine('unavailable', true),
      micBlockedLine('denied', false),
      micBlockedLine(null, true),
      voiceHeadline('Alto'),
      voiceHeadline(null),
    ])

    expect(shown.filter((text) => !MARKED.test(text))).toEqual([])
  })

  it("reads the last step's doors from their messages, the minutes and Cloud's line too", () => {
    const warmUp = withLocale('en-XA', () => ONBOARDING_COPY.doorWarmUpLine(4))

    expect(warmUp).toMatch(MARKED)
    expect(warmUp).toContain('4')
    // Cloud's line is a surface of its own (onboarding.cloud.messages.ts).
    expect(withLocale('en-XA', songLine)).toMatch(MARKED)
  })

  it('reads every span of a range, under an octave to past ten, from its message', () => {
    const spans = [7, 12, 18, 24, 30, 60, 66, 132, 138]
    const shown = withLocale('en-XA', () => spans.map(spanWords))

    expect(shown.filter((text) => !MARKED.test(text))).toEqual([])
    expect(shown[7]).toContain('11')
    expect(shown[8]).toContain('11')
    // The meaning around a span is its own message.
    expect(
      withLocale('en-XA', () => rangeMeaning({ lowMidi: 40, highMidi: 67 })),
    ).toMatch(/^⟦[^⟦⟧]+: ⟦[^⟦⟧]+⟧\.[· ]*⟧$/u)
  })

  it('goes back to English once the pseudo-language is put away', () => {
    withLocale('en-XA', () => heardLine('E2'))

    expect(heardLine('E2')).toBe("That's an E2.")
    expect(ONBOARDING_COPY.skipAsk.keep).toBe('Keep going')
  })

  it('says the plain headline for a voice type the reveal does not know', () => {
    expect(voiceHeadline('Countertenor')).toBe('Your voice')
  })
})

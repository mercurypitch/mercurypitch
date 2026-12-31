// An English count of one reads as one: "1 phrase", not "1 phrases".

import { describe, expect, it } from 'vitest'
import { MIRROR_RESULTS } from '@/features/mirror/mirror-results.messages'
import { RUN_CARDS } from '@/features/practice-intelligence/components/run-cards.messages'
import { VOICEPRINT } from '@/lib/voiceprint.messages'

describe('a count of one', () => {
  it('is one phrase, and one semitone, in Voice Mirror', () => {
    const secs = { median: '5.9', longest: '5.9' }
    expect(MIRROR_RESULTS.phrases(1, secs)).toBe(
      '1 phrase: median 5.9 s, longest 5.9 s.',
    )
    expect(MIRROR_RESULTS.phrases(2, secs)).toMatch(/^2 phrases: /)
    expect(MIRROR_RESULTS.semitones(1)).toBe('1 semitone')
    expect(MIRROR_RESULTS.semitones(26)).toBe('26 semitones')
  })

  it('is one semitone on a voiceprint card', () => {
    expect(VOICEPRINT.spans(1)).toBe('Range · 1 semitone')
    expect(VOICEPRINT.spans(26)).toBe('Range · 26 semitones')
  })

  it('is one note, and one item, on the cards after a run', () => {
    expect(RUN_CARDS.notes(1, { cents: '12¢' })).toBe('1 note · 12¢ avg')
    expect(RUN_CARDS.notes(8, { cents: '12¢' })).toBe('8 notes · 12¢ avg')
    expect(RUN_CARDS.items(1)).toBe('1 item completed')
    expect(RUN_CARDS.items(3)).toBe('3 items completed')
  })
})

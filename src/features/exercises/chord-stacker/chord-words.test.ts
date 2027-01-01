// ============================================================
// Chord Stacker's chords in words: the page's, beside the record's
// ============================================================

import { describe, expect, it } from 'vitest'
import { withLocale } from '@/lib/i18n/testing'
import { CHORD_SETS, chordsInWords, chordsOfMask, chordStackerRecord, } from './chord-stacker-chords'
import { chordName, chordsSaid, positionsSaid } from './chord-words'

const C4 = 60

describe('what a round calls its chord', () => {
  it('names the root, the quality and the position plainly', () => {
    expect(chordName(C4, 'major', 1)).toBe('C major, first inversion')
    expect(chordName(55, 'dom7', 3)).toBe('G dominant seventh, third inversion')
    expect(chordName(C4, 'min7', 0)).toBe('C minor seventh, root position')
  })

  it('leaves the position unsaid while a run plays root position only', () => {
    expect(chordName(61, 'augmented', null)).toBe('C# augmented')
    expect(chordName(57, 'maj6', null)).toBe('A major sixth')
  })
})

describe('the chords a run deals from', () => {
  it('have one English name on the page and in the record of the run', () => {
    // Every run there can be: a bit for each of the nine chords.
    const runs = Array.from({ length: 511 }, (_, i) => chordsOfMask(i + 1))

    const unlike = runs
      .map((chords) => [chordsSaid(chords), chordsInWords(chords)])
      .filter(([page, record]) => page !== record)

    expect(unlike).toEqual([])
  })

  it('keep their English in the record when the page is in another language', () => {
    const [page, record] = withLocale('en-XA', () => [
      `${chordsSaid(CHORD_SETS.triads)}, ${positionsSaid(true)}`,
      chordStackerRecord(CHORD_SETS.triads, true).words,
    ])

    expect(page).not.toContain('Triads')
    expect(record).toBe('Triads, with inversions')
  })
})

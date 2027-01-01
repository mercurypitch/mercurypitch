// ============================================================
// What the card says: the singer's notes, and whose notes they share
// ============================================================

import { describe, expect, it } from 'vitest'
import { VOICE_LEGENDS, VOICE_TYPE_BANDS } from '@/lib/mirror/legend-catalog'
import { singerForRange } from '@/lib/mirror/singer-match'
import type { TwinNotes } from './twin-card'
import { notesPhrase, rangeLine, revealCard, spanKey, twinNotes, } from './twin-card'

const TENOR = {
  range: { lowMidi: 49, highMidi: 71 },
  twin: 'Freddie Mercury',
}

const notesOf = (match: typeof TENOR): TwinNotes => {
  const notes = twinNotes(match)
  if (notes === null) throw new Error('No voice type')
  return notes
}

describe('the notes in common', () => {
  it('are counted with the voice type, and say so: nobody measured the singer', () => {
    const notes = notesOf(TENOR)
    const tenor = VOICE_TYPE_BANDS.find((b) => b.id === 'Tenor')
    expect(notes.bandId).toBe('Tenor')
    expect(notes.band).toEqual({ low: tenor?.lowMidi, high: tenor?.highMidi })
    expect(notesPhrase(notes)).toBe(`${notes.count} tenor notes`)

    const { words } = revealCard(TENOR, notes)
    expect(words.twinName).toBe('Freddie Mercury')
    // The violet bar is the type's, and carries the type's name.
    expect(words.bandName).toBe('Tenor')
    expect(words.common).toEqual([
      { text: `${notes.count} tenor notes`, gold: true },
      { text: ' in common', gold: false },
    ])
  })

  it('have words for every voice type', () => {
    for (const band of VOICE_TYPE_BANDS) {
      const match = {
        range: { lowMidi: band.lowMidi, highMidi: band.highMidi },
        twin: VOICE_LEGENDS[0].name,
      }
      const notes = notesOf(match)
      expect(notes.bandId).toBe(band.id)
      expect(notesPhrase(notes)).toContain(`${band.id.toLowerCase()} notes`)
      expect(notes.count).toBe(band.highMidi - band.lowMidi + 1)
    }
  })

  it('are one note for one', () => {
    expect(notesPhrase({ ...notesOf(TENOR), count: 1 })).toBe('1 tenor note')
  })
})

describe('a range without a twin', () => {
  it('has no card: the same ranges the catalogue finds nobody for', () => {
    for (const [lowMidi, highMidi] of [
      [20, 27],
      [60, 60],
      [57, 57],
    ]) {
      const range = { lowMidi, highMidi, voiceHint: null }
      expect(singerForRange(range)).toBeNull()
      expect(twinNotes({ range, twin: '' })).toBeNull()
    }
  })
})

describe('the singer’s side', () => {
  it('names the two notes as a musician writes them, and the type', () => {
    const { words } = revealCard(TENOR, notesOf(TENOR))
    expect(words.lowNote).toBe('C♯3')
    expect(words.highNote).toBe('B4')
    expect(words.type).toBe('Tenor')
    expect(words.span).toBe('Almost two octaves')
    expect(rangeLine(TENOR)).toBe('C♯3 to B4 · almost two octaves')
  })

  it.each([
    [7, 'under'],
    [11, 'one'],
    [12, 'one'],
    [13, 'overOne'],
    [20, 'overOne'],
    [21, 'nearTwo'],
    [24, 'two'],
    [25, 'overTwo'],
    [36, 'three'],
    [40, 'overThree'],
  ] as const)('calls %i half steps "%s"', (semitones, key) => {
    expect(spanKey(semitones)).toBe(key)
  })
})

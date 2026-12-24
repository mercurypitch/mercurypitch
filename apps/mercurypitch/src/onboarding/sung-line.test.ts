// ============================================================
// The sung line, its three-note start, and the key they are sung in
// ============================================================

import { describe, expect, it } from 'vitest'
import { HIGHEST_MIDI, LOWEST_MIDI, SAMPLE_SUSTAIN_END, SAMPLE_SUSTAIN_START, } from '@/features/echo/merc-voice-set'
import { highNote, LINE, LINE_TEXT, lineNotes, linePhrase, lineTonic, MIDDLE_TONIC, THREE, THREE_TEXT, TUNES, } from './sung-line'

describe.each([
  { tune: LINE, text: LINE_TEXT, notes: 10 },
  { tune: THREE, text: THREE_TEXT, notes: 3 },
])('"$text"', ({ tune, text, notes }) => {
  it('is one note a syllable, spelling its words in order', () => {
    expect(tune.notes).toHaveLength(notes)
    const words = tune.words.map((_, word) =>
      tune.notes
        .filter((note) => note.word === word)
        .map((note) => note.syllable)
        .join(''),
    )
    expect(words.join(' ').toLowerCase()).toBe(
      text.replace(',', '').toLowerCase(),
    )
  })

  it('moves at every note, so each is a note of its own to sing', () => {
    for (let i = 1; i < tune.notes.length; i++) {
      const [before, note] = [tune.notes[i - 1], tune.notes[i]]
      expect(note.degree).not.toBe(before.degree)
      expect(note.at).toBeGreaterThanOrEqual(before.at + before.seconds)
    }
  })

  it("holds no note longer than Merc's recorded voice does", () => {
    const held = SAMPLE_SUSTAIN_END - SAMPLE_SUSTAIN_START
    for (const note of tune.notes) {
      expect(note.seconds).toBeLessThanOrEqual(held)
    }
  })

  it('comes home: its last note is the tonic', () => {
    expect(tune.notes.at(-1)?.degree).toBe(0)
    expect(TUNES[tune.id]).toBe(tune)
  })
})

describe('the two of them', () => {
  it('have the line span a fifth, its two high notes on "win-dow"', () => {
    expect(LINE.span).toBe(7)
    expect(
      LINE.notes
        .filter((_, index) => highNote(index))
        .map((note) => note.syllable),
    ).toEqual(['win', 'dow'])
  })

  it('have the three be the notes the line ends on, and none of them high', () => {
    expect(THREE.notes.map((note) => note.degree)).toEqual(
      LINE.notes.slice(-3).map((note) => note.degree),
    )
    expect(THREE.notes.some((_, index) => highNote(index, THREE))).toBe(false)
  })

  it('give a new singer as long as a second on each of the three', () => {
    for (const note of THREE.notes) {
      expect(note.seconds).toBeGreaterThanOrEqual(1)
    }
  })
})

describe('lineTonic', () => {
  it('sings from C4 with no range', () => {
    expect(lineTonic(null)).toBe(MIDDLE_TONIC)
    expect(MIDDLE_TONIC).toBe(60)
  })

  it('sits inside a wide range, a little under its middle', () => {
    // E2 to G4, a baritone's, read as the exercises read it (practiceRange):
    // three over two octaves, two off the bottom and one off the top, F#2
    // to F#4. Its middle is F#3.
    const tonic = lineTonic({ lowMidi: 40, highMidi: 67 })
    expect(tonic).toBe(50)
    expect(tonic).toBeGreaterThanOrEqual(42)
    expect(tonic + LINE.span).toBeLessThanOrEqual(66)
    expect(tonic + LINE.span / 2).toBeLessThan((42 + 66) / 2)
  })

  it('is not pulled under the voice by a slide that dipped into a growl', () => {
    // F2 to D5, a near-tenor's whose slide down went past the voice: read
    // as B2 to B4, the line starts on G3, not the F3 the growl gave.
    expect(lineTonic({ lowMidi: 41, highMidi: 74 })).toBe(55)
  })

  it('stays inside a range only just wide enough', () => {
    expect(lineTonic({ lowMidi: 57, highMidi: 64 })).toBe(57)
  })

  it('centres the line on a range narrower than it', () => {
    // A4 to C#5, four semitones: the line overhangs both ends alike.
    const tonic = lineTonic({ lowMidi: 69, highMidi: 73 })
    expect(tonic).toBe(Math.round(71 - LINE.span / 2))
  })

  it("keeps every note within Merc's reach, whatever the range", () => {
    for (const range of [
      { lowMidi: 20, highMidi: 30 },
      { lowMidi: 28, highMidi: 50 },
      { lowMidi: 80, highMidi: 100 },
      { lowMidi: 70, highMidi: 96 },
    ]) {
      const tonic = lineTonic(range)
      expect(tonic).toBeGreaterThanOrEqual(LOWEST_MIDI)
      expect(tonic + LINE.span).toBeLessThanOrEqual(HIGHEST_MIDI)
    }
  })
})

describe('a tune on a clock', () => {
  it("is Merc's call from the tonic", () => {
    expect(linePhrase(60).map((note) => note.midi)).toEqual([
      60, 62, 64, 67, 65, 64, 62, 64, 62, 60,
    ])
    expect(linePhrase(60, THREE).map((note) => note.midi)).toEqual([64, 62, 60])
  })

  it('starts where it is told, in order', () => {
    const notes = lineNotes(55, 3)
    expect(notes[0]).toMatchObject({ midi: 55, from: 3, index: 0 })
    expect(notes[9].to).toBeCloseTo(3 + 7.7, 5)
    expect(LINE.seconds).toBeCloseTo(7.7, 5)
    const three = lineNotes(55, 3, THREE)
    expect(three.map((note) => note.from)).toEqual([3, 4, 5])
    expect(three[2].to).toBeCloseTo(3 + THREE.seconds, 5)
  })
})

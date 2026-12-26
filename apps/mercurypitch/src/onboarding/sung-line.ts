// ============================================================
// The sung line: its words, its melody and its key, and a shorter one
// ============================================================
//
// One line, ten notes, one a syllable, carried in the bundle: nothing is
// fetched to sing it. The words are the line the owner's storyboards sang
// (concept 06, 5 Oct: "Open the window, let the morning in"); the melody is
// this build's own, from the tonic up to the fifth and home again, by step
// but for one leap of a third. The example songs the app carries are not
// used: their notes are the vocal analysis's, never checked by ear, and
// their first lines read as one E3 with blips (Josephine) or jump octaves
// inside a word (Goodbye to Spring), nothing to score a first try against.
//
// THREE NOTES, TO START WITH. Ten notes once heard is a lot for somebody who
// has never sung one back (the owner's walk, December 2026), so there is a
// shorter tune beside it: "Come on in", three notes walking down to the
// tonic, a second and more each. They are the notes the line itself comes
// home on ("morning in"), in the same key, so whoever has them has the end
// of the line.
//
// IN THE SINGER'S KEY. The range the reveal showed (measured, or kept on
// this phone), as the exercises use it (practiceRange: two octaves at
// most), places the line a little under the middle of it, where a first
// try sits easy; a range too narrow for the line centres it. With no
// range (Skip) it is sung from C4, the middle of the keyboard. The
// score is the Karaoke engine's, which is octave-agnostic, so any voice can
// answer in its own octave; the key decides where Merc sings it.
//
// Merc sings it first (useLine.ts): his recorded "ooh" (merc-sampler.ts)
// reaches D#2 to G5, so the line is kept inside that.

import { COUNT_IN_BEAT_SEC } from '@/lib/count-in'
import { practiceRange } from '@/lib/hold/hold-target'
import type { PhraseNote } from '@/lib/sequence/sequence-engine'

/** The words, as the screen shows them. */
export const LINE_TEXT = 'Open the window, let the morning in'
export const THREE_TEXT = 'Come on in'

/** One note of a tune: its syllable, its word, its pitch and its time. */
export interface LineSyllable {
  readonly syllable: string
  /** Which of the tune's words it belongs to. */
  readonly word: number
  /** Semitones above the tonic. */
  readonly degree: number
  /** Its onset, seconds from the tune's first note. */
  readonly at: number
  readonly seconds: number
}

/** The whole line, or the three notes a new singer can start with. */
export type TuneId = 'line' | 'three'

/** What the singer sings back. */
export interface Tune {
  readonly id: TuneId
  /** Its words, in order, as the screen lights them. */
  readonly words: readonly string[]
  readonly notes: readonly LineSyllable[]
  /** From its first onset to its last note's end, s. */
  readonly seconds: number
  /** From the tonic to its highest note, semitones. */
  readonly span: number
}

function tune(id: TuneId, text: string, notes: readonly LineSyllable[]): Tune {
  return {
    id,
    words: text.split(' '),
    notes,
    seconds: Math.max(...notes.map((note) => note.at + note.seconds)),
    span: Math.max(...notes.map((note) => note.degree)),
  }
}

/**
 * At 60 beats a minute: a beat a second, the short syllables half a beat,
 * a breath before "let", and "in" held, but within the 1.3 s Merc's
 * recorded notes hold (merc-voice-set.ts).
 */
export const LINE: Tune = tune('line', LINE_TEXT, [
  { syllable: 'O', word: 0, degree: 0, at: 0, seconds: 0.5 },
  { syllable: 'pen', word: 0, degree: 2, at: 0.5, seconds: 0.5 },
  { syllable: 'the', word: 1, degree: 4, at: 1, seconds: 0.5 },
  { syllable: 'win', word: 2, degree: 7, at: 1.5, seconds: 1 },
  { syllable: 'dow', word: 2, degree: 5, at: 2.5, seconds: 1 },
  { syllable: 'let', word: 3, degree: 4, at: 4, seconds: 0.5 },
  { syllable: 'the', word: 4, degree: 2, at: 4.5, seconds: 0.5 },
  { syllable: 'mor', word: 5, degree: 4, at: 5, seconds: 1 },
  { syllable: 'ning', word: 5, degree: 2, at: 6, seconds: 0.5 },
  { syllable: 'in', word: 6, degree: 0, at: 6.5, seconds: 1.2 },
])

/** Three notes, a beat each and the last one held, down to the tonic. */
export const THREE: Tune = tune('three', THREE_TEXT, [
  { syllable: 'Come', word: 0, degree: 4, at: 0, seconds: 1 },
  { syllable: 'on', word: 1, degree: 2, at: 1, seconds: 1 },
  { syllable: 'in', word: 2, degree: 0, at: 2, seconds: 1.2 },
])

export const TUNES: Readonly<Record<TuneId, Tune>> = {
  line: LINE,
  three: THREE,
}

/** A beat, s: the count-in counts four of them (shared with the web). */
export const LINE_BEAT_SEC = COUNT_IN_BEAT_SEC

/** The tonic with no range to fit the line to: C4. */
export const MIDDLE_TONIC = 60

/** Below the middle of a range, semitones: a first try sits easy there. */
const UNDER_MIDDLE = 1

/**
 * The lowest and highest tonic Merc's voice can sing the line from: his
 * set reaches D#2 to G5 (MIDI 39 to 79, merc-voice-set.ts). Kept as
 * numbers here, so this file does not pull his recordings in.
 */
const LOWEST_TONIC = 39
const HIGHEST_TONIC = 79 - LINE.span

/** The ends of a range, MIDI. */
export interface LineRange {
  readonly lowMidi: number
  readonly highMidi: number
}

/**
 * The tonic both tunes are sung from, MIDI: the line a little under the
 * middle of the range, inside it where it is wide enough; from C4 with no
 * range.
 */
export function lineTonic(range: LineRange | null): number {
  if (range === null) return MIDDLE_TONIC
  // Read as the exercises read it: at most two octaves, so a slide that
  // dipped into a growl does not pull the line under the voice.
  const { low, high } = practiceRange({
    low: range.lowMidi,
    high: range.highMidi,
  })
  const middle = (low + high) / 2
  const centred = Math.round(middle - LINE.span / 2)
  const tonic =
    high - low >= LINE.span
      ? Math.min(high - LINE.span, Math.max(low, centred - UNDER_MIDDLE))
      : centred
  return Math.min(HIGHEST_TONIC, Math.max(LOWEST_TONIC, tonic))
}

/** A tune as Merc's call sings it, from `tonic`. */
export function linePhrase(tonic: number, sung: Tune = LINE): PhraseNote[] {
  return sung.notes.map((note) => ({
    midi: tonic + note.degree,
    at: note.at,
    seconds: note.seconds,
  }))
}

/** One note of a tune on the frames' clock, as it is sung or scored. */
export interface TimedNote {
  readonly midi: number
  /** Its onset and end, seconds on the frames' clock. */
  readonly from: number
  readonly to: number
  /** Its index in the tune. */
  readonly index: number
}

/** A tune from `tonic`, its first note at `start` on the frames' clock. */
export function lineNotes(
  tonic: number,
  start: number,
  sung: Tune = LINE,
): TimedNote[] {
  return sung.notes.map((note, index) => ({
    midi: tonic + note.degree,
    from: start + note.at,
    to: start + note.at + note.seconds,
    index,
  }))
}

/** Whether note `index` is a high one: the line's two, "win-dow". */
export function highNote(index: number, sung: Tune = LINE): boolean {
  return sung.notes[index].degree >= 5
}
